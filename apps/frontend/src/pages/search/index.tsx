import { SearchOutlined } from '@ant-design/icons';
import { Button, Drawer, Flex, Input, Progress, Segmented, Select } from 'antd';
import type { InputRef } from 'antd';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';

import { useStyles } from './styles';
import TmdbResults from './TmdbResults';

import SearchSuggestions from '@/components/SearchSuggestions';
import UtilityPage from '@/components/UtilityPage';
import { useUtilityPageStyles } from '@/components/UtilityPage/styles';
import useIsMobile from '@/hooks/useIsMobile';
import { searchSourcesApi } from '@/services';
import useAppConfigStore from '@/store/useAppConfigStore';
import useSearchHistoryStore from '@/store/useSearchHistoryStore';
import useSearchStore from '@/store/useSearchStore';
import useSettingStore from '@/store/useSettingStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import type { SearchSourceState } from '@/types/search';
import { getPageScrollContainer } from '@/utils/pageScroll';
import { groupSearchResults, sourceDetailPath } from '@/utils/searchGroups';

const STATUS_LABELS = { idle: '等待中', loading: '搜索中', success: '已完成', error: '失败', cancelled: '已取消' };

export default function SearchPage() {
    const { styles, cx } = useStyles();
    const { styles: utility } = useUtilityPageStyles();
    const { isMobile } = useIsMobile();
    const [selectedGroupKey, setSelectedGroupKey] = useState<string>();
    const searchInputRef = useRef<InputRef>(null);
    const [params, setParams] = useSearchParams();
    const location = useLocation();
    const { tmdb_enabled: tmdbEnabled, isConfigLoaded } = useAppConfigStore();
    const isTmdb = params.get('mode') === 'tmdb';
    const query = (params.get('q') || '').trim();
    useEffect(() => {
        if (location.state?.focusSearch) searchInputRef.current?.focus();
    }, [location.key, location.state]);
    useEffect(() => {
        const focus = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', focus);
        return () => window.removeEventListener('keydown', focus);
    }, []);
    const scope = params.get('scope') === 'current' ? 'current' : 'all';
    const currentSite = useSettingStore((state) => state.current_site);
    const site = params.get('site') || currentSite;
    const [draft, setDraft] = useState(query);
    const videoSources = useVideoSourcesStore((state) => state.videoSources);
    const enabled = videoSources.filter((source) => source.enabled);
    const selected = enabled.filter((source) => scope === 'all' || `custom_${source.id}` === site || source.id === site);
    const sources = selected.map((source) => ({ site: `custom_${source.id}`, name: source.name, url: source.url }));
    const sessionKey = JSON.stringify([query, scope, sources]);
    const session = useSearchStore((state) => (isTmdb ? undefined : state.sessions[sessionKey]));
    const controllerRef = useRef<AbortController | null>(null);

    const run = useCallback((key: string, tasks: SearchSourceState[]) => {
        const store = useSearchStore.getState();
        const entry = store.sessions[key];
        if (!entry || !tasks.length) return;
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        const taskSites = new Set(tasks.map((source) => source.site));
        store.updateSession(key, (value) => ({ ...value, sources: value.sources.map((source) => (taskSites.has(source.site) ? { ...source, status: 'idle', error: undefined } : source)) }));
        controller.signal.addEventListener(
            'abort',
            () => {
                store.updateSession(key, (value) => ({
                    ...value,
                    sources: value.sources.map((source) => (source.status === 'loading' || source.status === 'idle' ? { ...source, status: 'cancelled' } : source))
                }));
            },
            { once: true }
        );
        void searchSourcesApi(
            entry.query,
            tasks,
            controller.signal,
            (siteId) => store.updateSession(key, (value) => ({ ...value, sources: value.sources.map((source) => (source.site === siteId ? { ...source, status: 'loading' } : source)) })),
            (task, items, error) =>
                store.updateSession(key, (value) => {
                    const seen = new Set(value.results.map((item) => JSON.stringify([item.site, String(item.vod_id)])));
                    const added = items.filter((item) => {
                        const id = JSON.stringify([item.site, String(item.vod_id)]);
                        if (seen.has(id)) return false;
                        seen.add(id);
                        return true;
                    });
                    return {
                        ...value,
                        results: [...value.results, ...added],
                        sources: value.sources.map((source) =>
                            source.site === task.site
                                ? { ...source, status: error ? 'error' : 'success', error, page: error ? task.page : task.page + 1, hasMore: error ? source.hasMore : added.length > 0 }
                                : source
                        )
                    };
                })
        );
    }, []);

    useEffect(() => {
        setDraft(query);
        if (isTmdb) {
            getPageScrollContainer()?.scrollTo({ top: 0, behavior: 'instant' });
            return;
        }
        const store = useSearchStore.getState();
        const cached = store.sessions[sessionKey];
        const scrollContainer = getPageScrollContainer();
        let lastScrollY = cached?.scrollY || 0;
        const rememberScroll = () => {
            lastScrollY = scrollContainer?.scrollTop || 0;
        };
        scrollContainer?.addEventListener('scroll', rememberScroll, { passive: true });
        const frame = requestAnimationFrame(() => {
            if (!cached && query && sources.length) {
                const tasks: SearchSourceState[] = sources.map((source) => ({ ...source, status: 'idle', page: 0, hasMore: true }));
                store.createSession(sessionKey, { query, results: [], sources: tasks, scrollY: 0 });
                run(sessionKey, tasks);
            }
            scrollContainer?.scrollTo({ top: cached?.scrollY || 0, behavior: 'instant' });
        });
        return () => {
            cancelAnimationFrame(frame);
            scrollContainer?.removeEventListener('scroll', rememberScroll);
            store.updateSession(sessionKey, (value) => ({ ...value, scrollY: lastScrollY }));
            controllerRef.current?.abort();
        };
        // sessionKey contains the submitted query, scope and full source configuration.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionKey, run, isTmdb]);

    const groups = useMemo(
        () =>
            groupSearchResults(
                session?.results || [],
                session?.sources.map((source) => source.site)
            ),
        [session?.results, session?.sources]
    );
    const selectedGroup = groups.find((group) => group.key === selectedGroupKey);
    useEffect(() => setSelectedGroupKey(undefined), [sessionKey]);
    const busy = session?.sources.some((source) => source.status === 'loading' || source.status === 'idle') || false;
    const failures = session?.sources.filter((source) => source.status === 'error') || [];
    const pending = session?.sources.filter((source) => source.status === 'cancelled') || [];
    const more = session?.sources.filter((source) => source.status === 'success' && source.hasMore) || [];
    const completed = session?.sources.filter((source) => source.status === 'success' || source.status === 'error').length || 0;
    const updateQuery = (nextScope = scope) => {
        useSearchHistoryStore.getState().add(draft);
        if (isTmdb) {
            const next = new URLSearchParams(params);
            if (draft.trim()) next.set('q', draft.trim());
            else next.delete('q');
            setParams(next);
            return;
        }
        if (draft.trim() && draft.trim() === query && nextScope === scope && sources.length) {
            controllerRef.current?.abort();
            const tasks: SearchSourceState[] = sources.map((source) => ({ ...source, status: 'idle', page: 0, hasMore: true }));
            useSearchStore.getState().createSession(sessionKey, { query, results: [], sources: tasks, scrollY: 0 });
            run(sessionKey, tasks);
            return;
        }
        const next = new URLSearchParams({ scope: nextScope });
        if (draft.trim()) next.set('q', draft.trim());
        if (nextScope === 'current' && site) next.set('site', site);
        setParams(next);
    };
    const changeMode = (mode: 'sources' | 'tmdb') => {
        const next = new URLSearchParams(params);
        if (mode === 'tmdb') next.set('mode', 'tmdb');
        else next.delete('mode');
        if (draft.trim()) {
            next.set('q', draft.trim());
            useSearchHistoryStore.getState().add(draft);
        } else next.delete('q');
        setParams(next);
    };
    const configurationMessage = !videoSources.length
        ? '还没有视频源，添加后即可搜索'
        : !enabled.length
          ? '所有视频源都已禁用，请先启用视频源'
          : !sources.length
            ? '当前视频源不可用，请切换到全部启用源或重新选择视频源'
            : '';

    const description = isTmdb
        ? '查评分、简介和演职员。片库结果不代表已有播放源。'
        : scope === 'current' && sources[0]
          ? '仅搜索 ' + sources[0].name + ' 的播放资源。'
          : '一次搜索多个视频源，同一部作品合并展示。';

    return (
        <UtilityPage title="搜索中心" description={description}>
            <div className={styles.workspace}>
                {(tmdbEnabled || isTmdb) && (
                    <Segmented<'sources' | 'tmdb'>
                        className={cx(utility.switcher, styles.mode)}
                        aria-label="搜索类型"
                        options={[
                            { label: '找播放源', value: 'sources' },
                            { label: '查片库（TMDB）', value: 'tmdb', disabled: !tmdbEnabled }
                        ]}
                        value={isTmdb ? 'tmdb' : 'sources'}
                        onChange={changeMode}
                    />
                )}
                <form
                    className={cx(utility.toolbar, styles.form)}
                    onSubmit={(event) => {
                        event.preventDefault();
                        updateQuery();
                    }}
                >
                    <Input
                        ref={searchInputRef}
                        className={styles.queryInput}
                        size="large"
                        prefix={<SearchOutlined />}
                        placeholder="输入电影或剧集名称"
                        aria-label="搜索片名"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        allowClear
                    />
                    {!isTmdb && (
                        <Select
                            className={styles.scopeSelect}
                            size="large"
                            aria-label="搜索范围"
                            value={scope}
                            options={[
                                { value: 'all', label: '全部启用源' },
                                { value: 'current', label: '当前视频源' }
                            ]}
                            onChange={(value) => updateQuery(value)}
                        />
                    )}
                    <Button size="large" type="primary" htmlType="submit" disabled={!draft.trim() || (isTmdb ? !tmdbEnabled : !sources.length)}>
                        搜索
                    </Button>
                </form>
                <SearchSuggestions
                    query={draft}
                    suggestFromTmdb={isTmdb && draft.trim() !== query}
                    onSelect={(query) => {
                        setDraft(query);
                        useSearchHistoryStore.getState().add(query);
                        const next = new URLSearchParams(params);
                        next.set('q', query);
                        setParams(next);
                    }}
                />
            </div>
            {session && (
                <div className={styles.status}>
                    <Flex align="center" justify="space-between" gap={12} wrap>
                        <span role="status" aria-live="polite">
                            {busy ? '正在搜索' : pending.length ? '搜索已取消' : '搜索完成'} · 已完成 {completed}/{session.sources.length} 个源 · {groups.length} 部作品 / {session.results.length}{' '}
                            条来源结果
                        </span>
                        <Flex gap={8} wrap>
                            {busy && <Button onClick={() => controllerRef.current?.abort()}>取消搜索</Button>}
                            {!busy && pending.length > 0 && <Button onClick={() => run(sessionKey, pending)}>继续搜索</Button>}
                            {!busy && failures.length > 0 && <Button onClick={() => run(sessionKey, failures)}>重试失败源（{failures.length}）</Button>}
                        </Flex>
                    </Flex>
                    {busy && <Progress percent={Math.round((completed / session.sources.length) * 100)} showInfo={false} size="small" />}
                    <details className={styles.sourceDetails}>
                        <summary>查看各源状态</summary>
                        <div className={styles.sourceList}>
                            {session.sources.map((source) => (
                                <span key={source.site}>
                                    {source.name} · {source.error || STATUS_LABELS[source.status]}
                                </span>
                            ))}
                        </div>
                    </details>
                </div>
            )}
            {isTmdb ? (
                tmdbEnabled ? (
                    query && <TmdbResults key={query} query={query} />
                ) : (
                    <div className={utility.empty} role="status">
                        {isConfigLoaded ? 'TMDB 片库未启用，请切换到「找播放源」。' : '正在检查 TMDB 配置…'}
                    </div>
                )
            ) : configurationMessage ? (
                <div className={utility.empty}>
                    <span>{configurationMessage}</span>
                    <Link to="/setting?section=sources">管理视频源</Link>
                </div>
            ) : session?.results.length ? (
                <>
                    <div className={styles.grid}>
                        {groups.map((group) => {
                            const multi = group.items.length > 1;
                            const content = (
                                <>
                                    <div className={styles.poster}>
                                        暂无海报
                                        {group.poster && (
                                            <img
                                                src={group.poster}
                                                alt={group.name}
                                                loading="lazy"
                                                onError={(event) => {
                                                    event.currentTarget.style.visibility = 'hidden';
                                                }}
                                            />
                                        )}
                                        {group.remarks && <span>{group.remarks}</span>}
                                        {multi && <b className={styles.sourceCount}>{group.items.length} 个来源</b>}
                                    </div>
                                    <strong title={group.name}>{group.name}</strong>
                                    <small>
                                        {group.year ? `${group.year} · ` : ''}
                                        {multi ? '选择播放来源' : group.items[0].sourceName}
                                    </small>
                                </>
                            );
                            return multi ? (
                                <button
                                    type="button"
                                    key={group.key}
                                    className={cx(styles.card, styles.groupButton)}
                                    aria-label={`${group.name}，${group.items.length} 个来源`}
                                    aria-haspopup="dialog"
                                    aria-expanded={selectedGroupKey === group.key}
                                    onClick={() => setSelectedGroupKey(group.key)}
                                >
                                    {content}
                                </button>
                            ) : (
                                <Link key={group.key} className={styles.card} to={sourceDetailPath(group.items[0])}>
                                    {content}
                                </Link>
                            );
                        })}
                    </div>
                    {!busy && more.length > 0 && (
                        <Flex justify="center">
                            <Button onClick={() => run(sessionKey, more)}>加载更多</Button>
                        </Flex>
                    )}
                    {!busy && !more.length && !pending.length && !failures.length && <p>已加载全部结果</p>}
                </>
            ) : query ? (
                <div className={utility.empty} role="status">
                    {!query
                        ? '输入片名开始搜索'
                        : busy
                          ? '正在查找影片，结果会逐步显示…'
                          : pending.length
                            ? '搜索已取消，可以继续搜索'
                            : failures.length === session?.sources.length
                              ? '视频源请求均失败，请重试或检查视频源配置'
                              : '没有找到相关影片，试试其他片名'}
                </div>
            ) : null}
            <Drawer
                title={selectedGroup?.name || '选择播放来源'}
                placement={isMobile ? 'bottom' : 'right'}
                size={isMobile ? 'min(78dvh, 680px)' : 440}
                open={Boolean(selectedGroup)}
                onClose={() => setSelectedGroupKey(undefined)}
                destroyOnHidden
            >
                <p className={styles.drawerHint}>同片共 {selectedGroup?.items.length || 0} 个来源，选择一个开始播放。</p>
                <div className={styles.variants}>
                    {selectedGroup?.items.map((item) => (
                        <Link key={JSON.stringify([item.site, item.vod_id])} to={sourceDetailPath(item)} className={styles.variant} onClick={() => setSelectedGroupKey(undefined)}>
                            <div>
                                <strong>{item.sourceName}</strong>
                                <small>{[item.vod_year, item.type_name, item.vod_remarks].filter(Boolean).join(' · ')}</small>
                            </div>
                            <span>播放 ›</span>
                        </Link>
                    ))}
                </div>
            </Drawer>
        </UtilityPage>
    );
}
