import { App, Button, Flex, Select, Spin } from 'antd';
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useStyles } from './styles';

import Loading from '@/components/Loading';
import type { PlayerProps } from '@/components/VodPalyer';
import useIsMobile from '@/hooks/useIsMobile';
import { playApi } from '@/services';
import usePlaybackSettingsStore from '@/store/usePlaybackSettingsStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';
import type { DetailData, VodPlayList, VodPlayUrl } from '@/types';
import type { PlaybackIdentity, PlaybackProgress } from '@/types/history';
import { episodeNumberOf, formatPlaybackTime, getHistoryId, resolveHistoryEpisode } from '@/utils/history';

const PlayerComponent = React.lazy(() => import('@/components/VodPalyer'));

interface PlayerWithEpisodesProps {
    detail: DetailData;
    site: string;
    identity?: PlaybackIdentity;
    sourceControls?: React.ReactNode;
    preferredEpisodeName?: string;
    onEpisodeChange?: (name: string) => void;
}

const PlayerWithEpisodes: React.FC<PlayerWithEpisodesProps> = ({ detail, site, identity, sourceControls, preferredEpisodeName, onEpisodeChange }) => {
    const { styles, cx } = useStyles();
    const { isMobile } = useIsMobile();
    const { message } = App.useApp();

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
        setPlayerUrl('');
        setPlayFailed(false);
        if (!activeUrl || !activePlayList) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        const loadPlayUrl = async () => {
            try {
                const res = await playApi(site, { url: activeUrl, parse_urls: activePlayList.parse_urls || [] });
                if (cancelled || requestId !== requestRef.current) return;
                if (res.code === 0 && res.data?.[0]?.play_url) setPlayerUrl(res.data[0].play_url);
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
            if (item.url === activeUrl) return;
            setPlayerUrl('');
            setInitialTime(0);
            setActiveUrl(item.url);
            setEpisodePage(Math.floor(Math.max(0, activePlayList?.urls.findIndex((episode) => episode.url === item.url) ?? 0) / 30));
            setSelectionNotice('');
        },
        [activeUrl, activePlayList]
    );

    const saveProgress = useCallback(
        (progress: PlaybackProgress) => {
            if (!activePlayList) return;
            const episode = activePlayList.urls.find((item) => item.url === activeUrl);
            if (!episode) return;
            const source = useVideoSourcesStore.getState().videoSources.find((item) => `custom_${item.id}` === site || item.id === site);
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

    return (
        <Flex vertical={isMobile} gap={24} style={{ height: '100%' }}>
            <div className={styles.player} style={{ width: isMobile ? '100%' : 'calc(100% - 400px)' }}>
                {playerUrl ? (
                    <Suspense fallback={<Loading />}>
                        <PlayerComponent
                            key={`${activePlayList?.name}-${activeUrl}`}
                            url={playerUrl}
                            initialTime={initialTime}
                            onProgress={saveProgress}
                            onEnded={() => {
                                if (usePlaybackSettingsStore.getState().autoNext && activeIndex >= 0 && activeIndex < episodes.length - 1) handleEpisodeClick(episodes[activeIndex + 1]);
                            }}
                            onError={(msg: string) => message.error(msg)}
                            showType={playerShowType}
                            style={{ width: '100%' }}
                        />
                    </Suspense>
                ) : (
                    <div className={styles.playerPlaceholder}>
                        <div className="state-message" role="status">
                            {playFailed ? (
                                <>
                                    <span>这条线路暂时无法播放</span>
                                    <Button onClick={() => setRetry((value) => value + 1)}>重试</Button>
                                    <span>也可以选择其他播放线路</span>
                                </>
                            ) : activeUrl ? (
                                <>
                                    <Spin />
                                    <span>正在准备播放…</span>
                                </>
                            ) : (
                                <span>暂无可播放的剧集，请换一个视频源</span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className={styles.playlist} style={{ flex: 1 }}>
                {sourceControls}
                <div role="status" style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>
                    {resume.missing
                        ? '未能匹配原来的线路或集数，请重新确认选集'
                        : initialTime > 0
                          ? `从上次 ${formatPlaybackTime(initialTime)} 继续播放`
                          : playerShowType === 'iframe' && playerUrl
                            ? '外部播放器仅记住集数，不支持进度续播'
                            : ''}
                </div>
                <div className={styles.header}>
                    <span className={styles.title}>选集播放</span>
                    <Select
                        style={{ width: 130 }}
                        aria-label="播放线路"
                        options={detail.vod_play_list.map((item) => ({
                            label: item.name,
                            value: item.name
                        }))}
                        defaultActiveFirstOption
                        variant="borderless"
                        value={activePlayList?.name}
                        onChange={(value) => {
                            const active = detail.vod_play_list.find((item) => item.name === value);
                            if (active) {
                                if (active === activePlayList) return;
                                const name = episodes[activeIndex]?.name;
                                const matches = active.urls.filter((item) => item.name === name);
                                const episode = matches.length === 1 ? matches[0] : active.urls[0];
                                setInitialTime(0);
                                setActivePlayList(active);
                                setActiveUrl(episode?.url || '');
                                setEpisodePage(Math.floor(Math.max(0, active.urls.indexOf(episode)) / 30));
                                setSelectionNotice(matches.length === 1 ? '已保留当前集数，新线路从头播放' : '新线路未能明确匹配当前集，请重新确认选集');
                                setPlayFailed(false);
                                setPlayerUrl('');
                            }
                        }}
                    />
                </div>
                <Flex gap={8} wrap style={{ marginBottom: 12 }}>
                    <Button disabled={activeIndex <= 0} onClick={() => handleEpisodeClick(episodes[activeIndex - 1])}>
                        上一集
                    </Button>
                    <Button disabled={activeIndex < 0 || activeIndex >= episodes.length - 1} onClick={() => handleEpisodeClick(episodes[activeIndex + 1])}>
                        下一集
                    </Button>
                    <Button aria-pressed={reversed} onClick={() => setReversed((value) => !value)}>
                        {reversed ? '切为正序' : '切为倒序'}
                    </Button>
                    {pageCount > 1 && (
                        <Select
                            aria-label="集数区间"
                            value={episodePage}
                            style={{ width: 130 }}
                            options={Array.from({ length: pageCount }, (_, index) => ({ value: index, label: `${index * 30 + 1}–${Math.min((index + 1) * 30, episodes.length)} 集` }))}
                            onChange={setEpisodePage}
                        />
                    )}
                </Flex>
                <p role="status" style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>
                    {selectionNotice || `当前${episodes[activeIndex]?.name || '未选集'} · 共 ${episodes.length} 集`}
                </p>

                <div className={styles.episodes} aria-busy={isLoading}>
                    {visibleEpisodes.map((item, index) => (
                        <div
                            key={`${item.url}-${index.toString()}`}
                            className={cx(styles.episode, activeUrl === item.url && styles.episodeActive)}
                            title={item.name}
                            role="button"
                            tabIndex={0}
                            aria-pressed={activeUrl === item.url}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    handleEpisodeClick(item);
                                }
                            }}
                            onClick={() => handleEpisodeClick(item)}
                        >
                            {item.name}
                        </div>
                    ))}
                </div>
            </div>
        </Flex>
    );
};

export default PlayerWithEpisodes;
