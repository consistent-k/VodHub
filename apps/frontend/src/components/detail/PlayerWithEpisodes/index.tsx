import { SwapOutlined } from '@ant-design/icons';
import { SUCCESS_CODE } from '@daoyingtv/shared';
import { useSize } from 'ahooks';
import { Button, Collapse, Drawer, Select } from 'antd';
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useStyles } from './styles';

import type { PlayerProps } from '@/components/VodPalyer';
import useIsMobile from '@/hooks/useIsMobile';
import { playApi } from '@/services';
import usePlaybackSettingsStore from '@/store/usePlaybackSettingsStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';
import type { DetailData, VodPlayList, VodPlayUrl } from '@/types';
import type { PlaybackIdentity, PlaybackProgress } from '@/types/history';
import type { PlaybackRecoveryState } from '@/types/player';
import { episodeNumberOf, formatPlaybackTime, getHistoryId, resolveHistoryEpisode } from '@/utils/history';
import { isSourceRefForId } from '@/utils/sourceRef';

const PlayerComponent = React.lazy(() => import('@/components/VodPalyer'));

interface PlayerWithEpisodesProps {
    detail: DetailData;
    site: string;
    identity?: PlaybackIdentity;
    sourceControls?: React.ReactNode;
    seasonControls?: React.ReactNode;
    actions?: React.ReactNode;
    meta?: React.ReactNode;
    busy?: boolean;
    sourceError?: boolean;
    preferredEpisodeName?: string;
    onEpisodeChange?: (name: string) => void;
    onRequestSource?: () => void;
}

const PlayerWithEpisodes: React.FC<PlayerWithEpisodesProps> = ({
    detail,
    site,
    identity,
    sourceControls,
    seasonControls,
    actions,
    meta,
    busy = false,
    sourceError = false,
    preferredEpisodeName,
    onEpisodeChange,
    onRequestSource
}) => {
    const { styles, cx } = useStyles();
    const { isMobile } = useIsMobile();
    const rootRef = useRef<HTMLDivElement>(null);
    const availableSize = useSize(rootRef);
    const settingsRef = useRef<HTMLDivElement>(null);
    const lastProgressRef = useRef<{ episodeUrl: string; position: number } | undefined>(undefined);
    const [recovery, setRecovery] = useState<PlaybackRecoveryState>();

    const historyId = getHistoryId(site, String(detail.vod_id), identity);
    const [resume] = useState(() => {
        if (preferredEpisodeName) {
            const playlist = detail.vod_play_list.find((list) => list.urls.length > 0);
            const matches =
                playlist?.urls.filter(
                    (episode) =>
                        episode.name === preferredEpisodeName || (episodeNumberOf(preferredEpisodeName) !== undefined && episodeNumberOf(episode.name) === episodeNumberOf(preferredEpisodeName))
                ) || [];
            return { playlist, episode: matches.length === 1 ? matches[0] : undefined, position: 0, missing: matches.length !== 1 };
        }
        const history = useViewingHistoryStore.getState().items.find((item) => item.id === historyId && item.site === site && item.vodId === String(detail.vod_id));
        return resolveHistoryEpisode(detail, history);
    });
    const [activePlayList, setActivePlayList] = useState<VodPlayList | undefined>(resume.playlist);
    const [activeUrl, setActiveUrl] = useState(resume.episode?.url || '');
    const [initialTime, setInitialTime] = useState(resume.position);
    const [playerUrl, setPlayerUrl] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [playFailed, setPlayFailed] = useState(false);
    const [reversed, setReversed] = useState(false);
    const [episodePage, setEpisodePage] = useState(() => Math.floor(Math.max(0, resume.playlist?.urls.findIndex((item) => item.url === resume.episode?.url) ?? 0) / 30));
    const [selectionNotice, setSelectionNotice] = useState('');
    const [selectionConfirmed, setSelectionConfirmed] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [activePanel, setActivePanel] = useState(resume.playlist && resume.playlist.urls.length > 1 ? 'episodes' : 'sources');
    const episodes = activePlayList?.urls || [];
    const activeIndex = episodes.findIndex((item) => item.url === activeUrl);
    const pageCount = Math.ceil(episodes.length / 30);
    const visibleEpisodes = episodes.slice(episodePage * 30, (episodePage + 1) * 30);
    if (reversed) visibleEpisodes.reverse();

    const requestRef = useRef(0);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        onEpisodeChange?.(activePlayList?.urls.find((episode) => episode.url === activeUrl)?.name || '');
    }, [activePlayList, activeUrl, onEpisodeChange]);

    useEffect(() => {
        const requestId = ++requestRef.current;
        let cancelled = false;
        const controller = new AbortController();
        setPlayerUrl('');
        setPlayFailed(false);
        setRecovery(undefined);
        if (!activeUrl || !activePlayList) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        const loadPlayUrl = async () => {
            try {
                const res = await playApi(site, { url: activeUrl, parse_urls: activePlayList.parse_urls || [] }, { signal: controller.signal, timeout: 15000 });
                if (cancelled || requestId !== requestRef.current) return;
                if (res.code === SUCCESS_CODE && res.data?.[0]?.play_url) setPlayerUrl(res.data[0].play_url);
                else setPlayFailed(true);
            } catch {
                if (!cancelled && requestId === requestRef.current) setPlayFailed(true);
            } finally {
                if (!cancelled && requestId === requestRef.current) setIsLoading(false);
            }
        };
        void loadPlayUrl();
        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [site, activeUrl, activePlayList, retry]);

    const playerShowType = useMemo((): PlayerProps['showType'] => {
        if (!playerUrl) return 'xgplayer';
        if (playerUrl.includes('m3u8')) return 'xgplayer';
        if (playerUrl.includes('mp4')) return 'xgplayer';
        return 'iframe';
    }, [playerUrl]);

    const handleEpisodeClick = useCallback(
        (item: VodPlayUrl) => {
            setSelectionConfirmed(true);
            if (item.url === activeUrl) return;
            setPlayerUrl('');
            setInitialTime(0);
            setActiveUrl(item.url);
            setEpisodePage(Math.floor(Math.max(0, activePlayList?.urls.findIndex((episode) => episode.url === item.url) ?? 0) / 30));
            setSelectionNotice('');
        },
        [activeUrl, activePlayList]
    );

    const nextEpisode = activeIndex >= 0 ? episodes[activeIndex + 1] : undefined;
    const playNextEpisode = nextEpisode ? () => handleEpisodeClick(nextEpisode) : undefined;

    const saveProgress = useCallback(
        (progress: PlaybackProgress) => {
            if (!activePlayList) return;
            const episode = activePlayList.urls.find((item) => item.url === activeUrl);
            if (!episode) return;
            lastProgressRef.current = { episodeUrl: episode.url, position: progress.completed ? 0 : progress.position };
            const source = useVideoSourcesStore.getState().videoSources.find((item) => isSourceRefForId(site, item.id));
            useViewingHistoryStore.getState().save({
                id: historyId,
                site,
                vodId: String(detail.vod_id),
                sourceName: source?.name || site,
                title: identity?.title || detail.vod_name,
                posterUrl: identity?.posterUrl || detail.vod_pic,
                identity,
                playlistName: activePlayList.name,
                episodeName: episode.name,
                episodeUrl: episode.url,
                ...progress,
                progressSupported: playerShowType === 'xgplayer',
                updatedAt: Date.now()
            });
        },
        [activePlayList, activeUrl, detail, historyId, identity, playerShowType, site]
    );

    const hasEpisodes = episodes.length > 1;
    const hasSettings = Boolean(sourceControls || onRequestSource || seasonControls || detail.vod_play_list.length > 1);
    const isSplit = hasEpisodes && !isMobile && (availableSize?.width || 0) >= 1000;
    const episodeListHeight = isSplit ? Math.max(180, ((availableSize?.width || 0) - 340) * (9 / 16) - (seasonControls ? 170 : hasSettings ? 115 : 60)) : undefined;
    const sourceName = useVideoSourcesStore((state) => state.videoSources.find((source) => isSourceRefForId(site, source.id))?.name);
    const notice =
        selectionNotice ||
        (!selectionConfirmed && resume.missing
            ? '未能匹配原来的线路或集数，请重新确认选集'
            : initialTime > 0
              ? `从上次 ${formatPlaybackTime(initialTime)} 继续播放`
              : playerShowType === 'iframe' && playerUrl
                ? '外部播放器仅记住集数，不支持进度续播'
                : '');

    const lineControl = detail.vod_play_list.length > 1 && (
        <div className={styles.controlField}>
            <label htmlFor="playback-line">播放线路</label>
            <Select
                id="playback-line"
                aria-label="播放线路"
                options={detail.vod_play_list.map((item, index) => ({ label: `线路 ${index + 1} · ${item.name}`, value: item.name }))}
                value={activePlayList?.name}
                onChange={(value) => {
                    const active = detail.vod_play_list.find((item) => item.name === value);
                    if (!active || active === activePlayList) return;
                    const name = episodes[activeIndex]?.name;
                    const matches = active.urls.filter((item) => item.name === name);
                    const episode = matches.length === 1 ? matches[0] : active.urls[0];
                    setInitialTime(0);
                    setSelectionConfirmed(true);
                    setActivePlayList(active);
                    setActiveUrl(episode?.url || '');
                    setEpisodePage(Math.floor(Math.max(0, active.urls.indexOf(episode)) / 30));
                    setSelectionNotice(matches.length === 1 ? '已保留当前集数，新线路从头播放' : '新线路未能明确匹配当前集，请重新确认选集');
                    setPlayFailed(false);
                    setPlayerUrl('');
                }}
            />
        </div>
    );
    const retryPlayback = () => {
        if (lastProgressRef.current?.episodeUrl === activeUrl) setInitialTime(lastProgressRef.current.position);
        setRecovery(undefined);
        setRetry((value) => value + 1);
    };
    const openSettings = () => {
        if (onRequestSource && detail.vod_play_list.length <= 1) {
            onRequestSource();
            return;
        }
        setActivePanel('sources');
        if (isMobile) setDrawerOpen(true);
        else requestAnimationFrame(() => settingsRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    };
    const failureActions = (
        <div className={styles.failureActions}>
            <Button onClick={retryPlayback}>重试播放</Button>
            {hasSettings && <Button onClick={openSettings}>换线路 / 源</Button>}
            {onRequestSource && <Button onClick={onRequestSource}>查找其他源</Button>}
        </div>
    );
    const episodeControls = (
        <>
            <div className={styles.episodeToolbar}>
                <div className={styles.stepButtons}>
                    <Button disabled={activeIndex <= 0} onClick={() => handleEpisodeClick(episodes[activeIndex - 1])}>
                        上一集
                    </Button>
                    <Button disabled={!playNextEpisode} onClick={playNextEpisode}>
                        下一集
                    </Button>
                </div>
                <div className={styles.orderControls}>
                    <Button type="text" aria-pressed={reversed} onClick={() => setReversed((value) => !value)}>
                        {reversed ? '正序' : '倒序'}
                    </Button>
                    {pageCount > 1 && (
                        <Select
                            aria-label="集数区间"
                            value={episodePage}
                            options={Array.from({ length: pageCount }, (_, index) => ({ value: index, label: `${index * 30 + 1}–${Math.min((index + 1) * 30, episodes.length)} 集` }))}
                            onChange={setEpisodePage}
                        />
                    )}
                </div>
            </div>
            <div className={styles.episodes} style={{ maxHeight: episodeListHeight }} aria-label="播放选集" aria-busy={isLoading}>
                {visibleEpisodes.map((item, index) => (
                    <button
                        type="button"
                        key={`${item.url}-${index}`}
                        className={cx(styles.episode, activeUrl === item.url && styles.episodeActive)}
                        title={item.name}
                        aria-label={`播放${item.name}`}
                        aria-current={activeUrl === item.url ? 'true' : undefined}
                        onClick={() => {
                            handleEpisodeClick(item);
                            setDrawerOpen(false);
                        }}
                    >
                        {item.name}
                    </button>
                ))}
            </div>
        </>
    );
    const panels = [
        ...(hasSettings
            ? [
                  {
                      key: 'sources',
                      label: '播放设置',
                      children: (
                          <div className={styles.controlFields}>
                              {sourceControls ||
                                  (onRequestSource && (
                                      <Button
                                          block
                                          onClick={() => {
                                              setDrawerOpen(false);
                                              onRequestSource();
                                          }}
                                      >
                                          查找同片的其他视频源
                                      </Button>
                                  ))}
                              {lineControl}
                          </div>
                      )
                  }
              ]
            : []),
        ...(seasonControls ? [{ key: 'season', label: '选择季', children: seasonControls }] : []),
        ...(hasEpisodes
            ? [
                  {
                      key: 'episodes',
                      label: (
                          <span className={styles.panelHeading}>
                              <span>选集</span>
                              <span className={styles.count}>共 {episodes.length} 集</span>
                          </span>
                      ),
                      children: episodeControls
                  }
              ]
            : [])
    ];
    const panelContent = (
        <Collapse
            className={styles.panels}
            ghost
            accordion
            expandIconPlacement="end"
            activeKey={activePanel}
            onChange={(key) => setActivePanel(Array.isArray(key) ? String(key[0] || '') : String(key))}
            items={panels}
        />
    );
    const placeholder = (text: string) => (
        <div className={styles.playerPlaceholder} role="status">
            <span className={styles.loader} aria-hidden="true" />
            {text}
        </div>
    );

    return (
        <div className={styles.root} ref={rootRef}>
            <div className={cx(styles.layout, isSplit && styles.withEpisodes)}>
                <section className={styles.watch} aria-label="视频播放">
                    <div className={styles.player}>
                        {playerUrl ? (
                            <Suspense fallback={placeholder('正在加载播放器…')}>
                                <PlayerComponent
                                    key={`${activePlayList?.name}-${activeUrl}-${retry}`}
                                    url={playerUrl}
                                    initialTime={initialTime}
                                    onProgress={saveProgress}
                                    onNextEpisode={playNextEpisode}
                                    onEnded={() => {
                                        if (usePlaybackSettingsStore.getState().autoNext) playNextEpisode?.();
                                    }}
                                    onRecoveryChange={setRecovery}
                                    showType={playerShowType}
                                />
                            </Suspense>
                        ) : playFailed ? (
                            <div className={styles.playerPlaceholder} role="status">
                                <span>这条线路暂时无法播放</span>
                                {failureActions}
                                <small>也可以选择其他播放线路</small>
                            </div>
                        ) : activeUrl ? (
                            placeholder('正在准备播放…')
                        ) : (
                            <div className={styles.playerPlaceholder} role="status">
                                暂无可播放的剧集，请换一个视频源
                            </div>
                        )}
                        {playerUrl && (recovery?.phase === 'retrying' || recovery?.phase === 'failed') && (
                            <div className={styles.recovery} role={recovery.phase === 'failed' ? 'alert' : 'status'}>
                                {recovery.phase === 'retrying' && <span className={styles.loader} aria-hidden="true" />}
                                <strong>{recovery.phase === 'failed' ? '暂时无法播放' : `自动重连 ${recovery.attempt} / 2`}</strong>
                                <span>{recovery.message}</span>
                                {recovery.phase === 'failed' ? failureActions : <Button onClick={openSettings}>选择其他线路 / 来源</Button>}
                            </div>
                        )}
                        {busy && (
                            <div className={styles.switching} role="status">
                                <span className={styles.loader} aria-hidden="true" />
                                正在切换播放源…
                            </div>
                        )}
                    </div>
                    <div className={styles.nowPlaying}>
                        <div className={styles.titleBlock}>
                            <h1 className={styles.title}>{identity?.title || detail.vod_name}</h1>
                            <div className={styles.meta}>
                                {hasEpisodes && <span className={styles.currentEpisode}>{episodes[activeIndex]?.name || '请选择剧集'}</span>}
                                {meta}
                                {sourceName && <span>{sourceName}</span>}
                            </div>
                        </div>
                        {(actions || (!isMobile && hasSettings)) && (
                            <div className={styles.actions}>
                                {!isMobile && hasSettings && (
                                    <Button icon={<SwapOutlined aria-hidden="true" />} onClick={openSettings}>
                                        换源 / 线路
                                    </Button>
                                )}
                                {actions}
                            </div>
                        )}
                    </div>
                    {(notice || sourceError) && (
                        <p className={styles.notice} role={sourceError ? 'alert' : 'status'}>
                            {sourceError ? '这个播放源暂时无法加载，请选择其他播放源' : notice}
                        </p>
                    )}
                    {isMobile && (hasSettings || hasEpisodes) && (
                        <div className={styles.quickActions}>
                            {hasEpisodes && (
                                <Button
                                    className={styles.episodeTrigger}
                                    onClick={() => {
                                        setActivePanel('episodes');
                                        setDrawerOpen(true);
                                    }}
                                >
                                    <span>选集</span>
                                    <span>
                                        {activeIndex + 1} / {episodes.length} 集
                                    </span>
                                    <span aria-hidden="true">›</span>
                                </Button>
                            )}
                            {hasSettings && <Button onClick={openSettings}>换源 / 线路</Button>}
                        </div>
                    )}
                    {!isMobile && !hasEpisodes && hasSettings && (
                        <div className={styles.movieControls} ref={settingsRef}>
                            {panelContent}
                        </div>
                    )}
                </section>
                {!isMobile && hasEpisodes && (
                    <aside className={styles.playlist} aria-label="播放设置和选集">
                        <header className={styles.playlistHeading}>
                            <div>
                                <h2>播放列表</h2>
                                <p>{[sourceName, activePlayList?.name].filter(Boolean).join(' · ') || '当前线路'}</p>
                            </div>
                            <span>{episodes.length} 集</span>
                        </header>
                        <div ref={settingsRef}>{panelContent}</div>
                    </aside>
                )}
            </div>
            <Drawer
                title={identity?.title || detail.vod_name}
                placement="bottom"
                size="min(78dvh, 720px)"
                open={isMobile && drawerOpen}
                onClose={() => setDrawerOpen(false)}
                className={styles.drawer}
                destroyOnHidden
            >
                {panelContent}
            </Drawer>
        </div>
    );
};

export default PlayerWithEpisodes;
