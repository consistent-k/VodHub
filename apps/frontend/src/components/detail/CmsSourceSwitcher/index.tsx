import { Button, Drawer, Empty } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import { useStyles } from './styles';

import useIsMobile from '@/hooks/useIsMobile';
import { searchSourcesApi } from '@/services';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import type { DetailData } from '@/types';
import type { SearchResult, SearchSourceState } from '@/types/search';
import { searchIdentity } from '@/utils/searchGroups';

interface CmsSourceSwitcherProps {
    open: boolean;
    detail: DetailData;
    site: string;
    episodeName: string;
    onClose: () => void;
}

/** 从启用源查找完整同名作品，由用户明确选择，换源时保留待匹配的集数名称。 */
export default function CmsSourceSwitcher({ open, detail, site, episodeName, onClose }: CmsSourceSwitcherProps) {
    const { styles } = useStyles();
    const { isMobile } = useIsMobile();
    const navigate = useNavigate();
    const sources = useVideoSourcesStore((state) => state.videoSources);
    const [matches, setMatches] = useState<SearchResult[]>([]);
    const [jobs, setJobs] = useState<SearchSourceState[]>([]);
    const [retry, setRetry] = useState(0);
    const candidates = useMemo(() => sources.filter((source) => source.enabled && source.id !== site.replace(/^custom_/, '')), [sources, site]);
    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        const tasks: SearchSourceState[] = candidates.map((source) => ({ site: `custom_${source.id}`, name: source.name, url: source.url, status: 'idle', page: 0, hasMore: true }));
        setJobs(tasks);
        setMatches([]);
        const title = detail.vod_name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
        const expected = searchIdentity(detail);
        void searchSourcesApi(
            detail.vod_name,
            tasks,
            controller.signal,
            (site) => setJobs((jobs) => jobs.map((job) => (job.site === site ? { ...job, status: 'loading' } : job))),
            (task, items, error) => {
                if (controller.signal.aborted) return;
                setJobs((jobs) => jobs.map((job) => (job.site === task.site ? { ...job, status: error ? 'error' : 'success', error } : job)));
                const matched = items.filter((item) => {
                    if (item.vod_name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase() !== title) return false;
                    if (item.vod_year && detail.vod_year && item.vod_year !== detail.vod_year) return false;
                    const identity = searchIdentity(item);
                    return !(expected && identity && expected !== identity);
                });
                setMatches((previous) => [...previous, ...matched].sort((a, b) => candidates.findIndex((s) => `custom_${s.id}` === a.site) - candidates.findIndex((s) => `custom_${s.id}` === b.site)));
            }
        );
        return () => controller.abort();
    }, [open, detail, candidates, retry]);
    const preserveEpisode = Boolean(episodeName && detail.vod_play_list.some((list) => list.urls.length > 1));
    const busy = jobs.some((job) => job.status === 'loading' || job.status === 'idle');
    const failures = jobs.filter((job) => job.status === 'error').length;
    return (
        <Drawer title={`更换来源 · ${detail.vod_name}`} placement={isMobile ? 'bottom' : 'right'} size={isMobile ? 'min(80dvh, 700px)' : 440} open={open} onClose={onClose} destroyOnHidden>
            <p className={styles.hint}>
                当前来源：{sources.find((source) => source.id === site.replace(/^custom_/, ''))?.name || '当前视频源'}。
                {preserveEpisode ? `将尝试匹配${episodeName}，新来源从头播放。` : '选择来源后开始播放。'}
            </p>
            <p role="status" className={styles.hint}>
                {busy
                    ? `正在查找 ${jobs.filter((job) => job.status === 'success' || job.status === 'error').length}/${jobs.length} 个源…`
                    : `找到 ${matches.length} 个同名来源${failures ? `，${failures} 个源请求失败` : ''}`}
            </p>
            <div className={styles.list}>
                {matches.map((item) => (
                    <Button
                        className={styles.source}
                        key={JSON.stringify([item.site, item.vod_id])}
                        onClick={() => {
                            const params = new URLSearchParams({ site: item.site });
                            if (preserveEpisode) params.set('episode', episodeName);
                            onClose();
                            navigate(`/detail/cms/${encodeURIComponent(String(item.vod_id))}?${params}`);
                        }}
                    >
                        <strong>{item.sourceName}</strong>
                        <small>{[item.vod_year || '年份未提供，请确认版本', item.type_name, item.vod_remarks].filter(Boolean).join(' · ')}</small>
                        <span>切换到此源 ›</span>
                    </Button>
                ))}
            </div>
            {!busy && !matches.length && <Empty description={candidates.length ? '未找到可确认的同名来源，请尝试搜索其他片名' : '没有其他已启用的视频源'} />}
            {!busy && candidates.length > 0 && <Button onClick={() => setRetry((value) => value + 1)}>{failures ? '重新查找来源' : '刷新查找结果'}</Button>}
        </Drawer>
    );
}
