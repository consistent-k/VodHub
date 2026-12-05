import { ArrowLeftOutlined } from '@ant-design/icons';
import { SUCCESS_CODE } from '@vodhub/shared';
import type { TmdbGenre, TmdbSearchData } from '@vodhub/shared';
import { Alert, Button, Empty, Select } from 'antd';
import { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';

import { useStyles } from './styles';

import Loading from '@/components/Loading';
import MediaList from '@/components/MediaList';
import PagePagination from '@/components/PagePagination';
import UtilityPage from '@/components/UtilityPage';
import { useUtilityPageStyles } from '@/components/UtilityPage/styles';
import useIsMobile from '@/hooks/useIsMobile';
import { tmdbDiscoverApi, tmdbGenresApi } from '@/services';
import useAppConfigStore from '@/store/useAppConfigStore';
import { tmdbDetailPath } from '@/utils/detailRoutes';
import { scrollPageToTop } from '@/utils/pageScroll';
import { getPosterUrl } from '@/utils/tmdb';

export default function DiscoverPage() {
    const { cx, styles } = useStyles();
    const { styles: utility } = useUtilityPageStyles();
    const { isMobile } = useIsMobile();
    const [params, setParams] = useSearchParams();
    const enabled = useAppConfigStore((s) => s.tmdb_enabled);
    const mediaType = params.get('mediaType') === 'tv' ? 'tv' : 'movie';
    const page = Math.max(1, Math.min(500, Number(params.get('page')) || 1));
    const [genres, setGenres] = useState<TmdbGenre[]>([]);
    const [data, setData] = useState<TmdbSearchData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [genreError, setGenreError] = useState(false);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        setGenres([]);
        setGenreError(false);
        void tmdbGenresApi(mediaType, controller.signal)
            .then((res) => {
                if (controller.signal.aborted) return;
                if (res.code !== SUCCESS_CODE || !res.data) throw new Error();
                setGenres(res.data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setGenreError(true);
            });
        return () => controller.abort();
    }, [mediaType, retry]);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        setData(null);
        void tmdbDiscoverApi(
            {
                mediaType,
                page,
                genre: params.get('genre') || undefined,
                year: params.get('year') || undefined,
                country: params.get('country') || undefined,
                rating: params.get('rating') || undefined,
                sort: params.get('sort') || undefined
            },
            controller.signal
        )
            .then((res) => {
                if (controller.signal.aborted) return;
                if (res.code !== SUCCESS_CODE || !res.data) throw new Error();
                setData(res.data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError('找片数据暂时无法加载，请检查筛选条件或稍后重试。');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [params, mediaType, page, retry]);
    const update = (field: string, value?: string) => {
        const next = new URLSearchParams(params);
        if (value) next.set(field, value);
        else next.delete(field);
        next.delete('page');
        if (field === 'mediaType') next.delete('genre');
        setParams(next);
    };
    if (!enabled) return <Navigate to="/cms" replace />;
    return (
        <UtilityPage
            title="分类找片"
            description="按类型、年份和制作地区筛选电影与剧集。"
            actions={
                <Link className={styles.backLink} to="/home">
                    <ArrowLeftOutlined aria-hidden="true" />
                    返回发现
                </Link>
            }
        >
            <div className={cx(utility.toolbar, styles.filters)} role="group" aria-label="找片筛选">
                <div className={styles.fields}>
                    <Select
                        aria-label="影片类型"
                        className={styles.select}
                        value={mediaType}
                        onChange={(v) => update('mediaType', v)}
                        options={[
                            { value: 'movie', label: '电影' },
                            { value: 'tv', label: '剧集' }
                        ]}
                    />
                    <Select
                        aria-label="题材"
                        className={styles.select}
                        placeholder="全部题材"
                        allowClear
                        value={params.get('genre') || undefined}
                        onChange={(v) => update('genre', v)}
                        options={genres.map((g) => ({ value: String(g.id), label: g.name }))}
                    />
                    <Select
                        aria-label="年份"
                        className={styles.select}
                        placeholder="全部年份"
                        allowClear
                        value={params.get('year') || undefined}
                        onChange={(v) => update('year', v)}
                        showSearch
                        options={Array.from({ length: new Date().getFullYear() - 1870 + 2 }, (_, i) => {
                            const year = String(new Date().getFullYear() + 1 - i);
                            return { value: year, label: year + ' 年' };
                        })}
                    />
                    <Select
                        aria-label="制作地区"
                        className={styles.select}
                        placeholder={isMobile ? '地区不限' : '全部制作地区'}
                        allowClear
                        value={params.get('country') || undefined}
                        onChange={(v) => update('country', v)}
                        options={[
                            ['CN', '中国大陆'],
                            ['HK', '中国香港'],
                            ['TW', '中国台湾'],
                            ['US', '美国'],
                            ['GB', '英国'],
                            ['JP', '日本'],
                            ['KR', '韩国'],
                            ['FR', '法国'],
                            ['IN', '印度'],
                            ['TH', '泰国']
                        ].map(([value, label]) => ({ value, label }))}
                    />
                    <Select
                        aria-label="最低评分"
                        className={styles.select}
                        placeholder="不限评分"
                        allowClear
                        value={params.get('rating') || undefined}
                        onChange={(v) => update('rating', v)}
                        options={[6, 7, 8, 9].map((n) => ({ value: String(n), label: n + ' 分以上' }))}
                    />
                    <Select
                        aria-label="排序"
                        className={styles.select}
                        value={params.get('sort') || 'popular'}
                        onChange={(v) => update('sort', v)}
                        options={[
                            { value: 'popular', label: '按热度' },
                            { value: 'rating', label: '按评分（至少 100 人评价）' },
                            { value: 'newest', label: '按首播 / 上映日期' }
                        ]}
                    />
                </div>
                <Button className={styles.reset} onClick={() => setParams({ mediaType })}>
                    重置筛选
                </Button>
            </div>
            {genreError && (
                <Alert
                    type="warning"
                    title="题材加载失败"
                    action={
                        <Button size="small" onClick={() => setRetry((n) => n + 1)}>
                            重试
                        </Button>
                    }
                />
            )}
            <div aria-busy={loading} className={styles.results}>
                {loading ? (
                    <Loading placement="page" description="加载找片结果中" />
                ) : error ? (
                    <Empty description={error}>
                        <Button onClick={() => setRetry((n) => n + 1)}>重试</Button>
                    </Empty>
                ) : !data?.results.length ? (
                    <Empty description="没有符合条件的作品，试试放宽筛选。" />
                ) : (
                    <>
                        <MediaList
                            title={`找到 ${data.totalResults} 部作品`}
                            items={data.results.map((item) => ({
                                id: `${item.mediaType}-${item.id}`,
                                title: item.title,
                                posterUrl: getPosterUrl(item.posterPath),
                                extra: `${item.releaseDate?.slice(0, 4) || '待定'} · ${item.voteAverage?.toFixed(1) || '暂无评分'}`
                            }))}
                            onItemClick={(item) => {
                                const media = data.results.find((result) => `${result.mediaType}-${result.id}` === item.id);
                                if (media) window.open(tmdbDetailPath(media.id, media.mediaType), '_blank', 'noopener,noreferrer');
                            }}
                        />
                        <PagePagination
                            label="分类找片分页"
                            current={page}
                            pageSize={20}
                            total={Math.min(data.totalResults, data.totalPages * 20)}
                            onChange={(page) => {
                                const next = new URLSearchParams(params);
                                next.set('page', String(page));
                                setParams(next);
                                scrollPageToTop();
                            }}
                        />
                    </>
                )}
            </div>
        </UtilityPage>
    );
}
