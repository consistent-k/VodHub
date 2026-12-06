import { SUCCESS_CODE } from '@daoyingtv/shared';
import type { SourceMatchResult, TmdbCastMember, TmdbDetail, TmdbDetailData, TmdbMediaItem } from '@daoyingtv/shared';
import { Button, Empty, Select, Tabs } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

import { useStyles } from './styles';

import CastSection from '@/components/detail/CastSection';
import PlayerWithEpisodes from '@/components/detail/PlayerWithEpisodes';
import RelatedSection from '@/components/detail/RelatedSection';
import SeasonEpisodes from '@/components/detail/SeasonEpisodes';
import SourceSelector from '@/components/detail/SourceSelector';
import TmdbHeader from '@/components/detail/TmdbHeader';
import FavoriteButton from '@/components/FavoriteButton';
import Loading from '@/components/Loading';
import { detailApi, tmdbDetailApi } from '@/services';
import { matchStream } from '@/services/match';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import type { DetailData } from '@/types';
import { getHistoryId } from '@/utils/history';
import { scrollPageToTop } from '@/utils/pageScroll';
import { getBackdropUrl, getPosterUrl } from '@/utils/tmdb';

const TmdbDetailPage: React.FC = () => {
    const { tmdbId } = useParams<{ tmdbId: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const mediaType = searchParams.get('mediaType') || '';
    const requestedSeason = Number(searchParams.get('season') ?? 1);
    const seasonNumber = Number.isInteger(requestedSeason) && requestedSeason >= 0 && requestedSeason <= 1000 ? requestedSeason : 1;
    const requestedEpisode = Number(searchParams.get('episode'));
    const explicitEpisode = Number.isInteger(requestedEpisode) && requestedEpisode > 0 ? requestedEpisode : undefined;
    const sourceScope = useVideoSourcesStore((state) => JSON.stringify(state.videoSources.filter((s) => s.enabled).map((s) => [s.id, s.url, s.name])));

    const preSite = searchParams.get('site');
    const preVodId = searchParams.get('vodId');
    const navigate = useNavigate();
    const { styles } = useStyles();

    const [detail, setDetail] = useState<TmdbDetail | null>(null);
    const [credits, setCredits] = useState<TmdbCastMember[]>([]);
    const [recommendations, setRecommendations] = useState<TmdbMediaItem[]>([]);
    const [similar, setSimilar] = useState<TmdbMediaItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const [matchedSources, setMatchedSources] = useState<SourceMatchResult[]>([]);
    const [isMatching, setIsMatching] = useState(false);
    const [matchingProgress, setMatchingProgress] = useState({ total: 0, matched: 0 });

    const [activeCmsDetail, setActiveCmsDetail] = useState<DetailData | null>(null);
    const [activeSite, setActiveSite] = useState<string | null>(null);
    const [preferredEpisodeName, setPreferredEpisodeName] = useState('');
    const [isLoadingCms, setIsLoadingCms] = useState(false);

    const sourceRequestRef = useRef(0);
    const [sourceError, setSourceError] = useState(false);
    const abortMatchRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        setDetail(null);
        setPreferredEpisodeName('');
        if (!tmdbId || !mediaType) {
            setLoading(false);
            setError(true);
            return;
        }
        let cancelled = false;

        const fetchTmdb = async () => {
            setLoading(true);
            setError(false);
            try {
                const res = await tmdbDetailApi({ id: Number(tmdbId), mediaType: mediaType as 'movie' | 'tv' });
                if (cancelled) return;
                if (res.code === SUCCESS_CODE && res.data) {
                    const d: TmdbDetailData = res.data;
                    setDetail(d.detail);
                    setCredits(d.credits?.cast || []);
                    setRecommendations(d.recommendations || []);
                    setSimilar(d.similar || []);
                } else {
                    setError(true);
                }
            } catch {
                if (!cancelled) setError(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchTmdb();
        return () => {
            cancelled = true;
        };
    }, [tmdbId, mediaType]);

    useEffect(() => {
        if (!detail || detail.id !== Number(tmdbId) || detail.mediaType !== mediaType || !tmdbId || !mediaType) return;

        const item: TmdbMediaItem = {
            id: Number(tmdbId),
            mediaType: mediaType as 'movie' | 'tv',
            title: detail.title,
            originalTitle: detail.originalTitle || detail.title,
            overview: detail.overview || '',
            posterPath: detail.posterPath,
            backdropPath: detail.backdropPath,
            releaseDate: detail.releaseDate || '',
            voteAverage: detail.voteAverage || 0,
            voteCount: detail.voteCount || 0,
            genreIds: detail.genreIds || [],
            popularity: detail.popularity || 0,
            originalLanguage: detail.originalLanguage || ''
        };

        let cancelled = false;
        setMatchedSources([]);
        setMatchingProgress({ total: 0, matched: 0 });
        setIsMatching(true);
        const totalSources = useVideoSourcesStore.getState().videoSources.filter((s) => s.enabled).length;
        const accumulated: SourceMatchResult[] = [];

        abortMatchRef.current = matchStream(
            item,
            {
                onMatch: (sourceResult) => {
                    if (cancelled) return;
                    const existing = accumulated.findIndex((s) => s.sourceId === sourceResult.sourceId);
                    if (existing >= 0) {
                        accumulated[existing] = sourceResult;
                    } else {
                        accumulated.push(sourceResult);
                    }
                    setMatchedSources([...accumulated]);
                    setMatchingProgress((prev) => ({
                        total: Math.max(prev.total, totalSources),
                        matched: accumulated.length
                    }));
                },
                onComplete: () => {
                    if (!cancelled) setIsMatching(false);
                },
                onError: () => {
                    if (!cancelled) setIsMatching(false);
                }
            },
            mediaType === 'tv' ? seasonNumber : undefined
        );

        return () => {
            cancelled = true;
            abortMatchRef.current?.();
        };
    }, [detail, tmdbId, mediaType, seasonNumber, sourceScope]);

    const loadCmsSource = useCallback(async (site: string, vodId: string | number) => {
        const requestId = ++sourceRequestRef.current;
        setIsLoadingCms(true);
        setSourceError(false);
        try {
            const res = await detailApi(site, { id: vodId });
            if (requestId !== sourceRequestRef.current) return;
            if (res.code === SUCCESS_CODE && res.data.length > 0) {
                setActiveCmsDetail(res.data[0]);
                setActiveSite(site);
            } else {
                setSourceError(true);
            }
        } catch {
            if (requestId === sourceRequestRef.current) setSourceError(true);
        } finally {
            if (requestId === sourceRequestRef.current) setIsLoadingCms(false);
        }
    }, []);

    const handleSourceSelect = useCallback(
        (site: string, vodId: string | number) => {
            loadCmsSource(site, vodId);
        },
        [loadCmsSource]
    );

    useEffect(() => {
        ++sourceRequestRef.current;
        setActiveCmsDetail(null);
        setActiveSite(null);
        setSourceError(false);
        setIsLoadingCms(false);
        setPreferredEpisodeName(explicitEpisode ? `第${explicitEpisode}集` : '');
    }, [tmdbId, mediaType, seasonNumber, explicitEpisode]);

    useEffect(
        () => () => {
            sourceRequestRef.current += 1;
        },
        []
    );

    useEffect(() => {
        if (preSite && preVodId && detail && detail.id === Number(tmdbId)) void loadCmsSource(preSite, preVodId);
    }, [preSite, preVodId, detail, tmdbId, seasonNumber, loadCmsSource]);

    const changeSeason = (season: number) => {
        const next = new URLSearchParams(searchParams);
        next.set('season', String(season));
        next.delete('episode');
        next.delete('site');
        next.delete('vodId');
        next.delete('resume');
        setSearchParams(next);
    };
    const chooseEpisode = (episode: number) => {
        const next = new URLSearchParams(searchParams);
        next.set('episode', String(episode));
        next.delete('site');
        next.delete('vodId');
        next.delete('resume');
        setSearchParams(next);
        scrollPageToTop();
    };

    if (loading) {
        return <Loading placement="page" />;
    }

    if (error || !detail || !mediaType) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
                <Empty description="加载失败">
                    <Button type="primary" onClick={() => navigate('/home')}>
                        返回首页
                    </Button>
                </Empty>
            </div>
        );
    }

    const playbackSourceOptions = matchedSources.flatMap((source) =>
        source.results.map((result) => ({ value: JSON.stringify([result.site, String(result.vod_id)]), label: `${result.sourceName} · ${result.vod_name}` }))
    );
    const activeSourceValue = activeCmsDetail && activeSite ? JSON.stringify([activeSite, String(activeCmsDetail.vod_id)]) : undefined;
    if (activeSourceValue && !playbackSourceOptions.some((option) => option.value === activeSourceValue))
        playbackSourceOptions.unshift({ value: activeSourceValue, label: `当前视频源 · ${activeCmsDetail!.vod_name}` });

    const favorite = (
        <FavoriteButton
            compact
            target={{
                id: getHistoryId('', '', { tmdbId: Number(tmdbId), mediaType: mediaType as 'movie' | 'tv', title: detail.title, posterUrl: getPosterUrl(detail.posterPath) }),
                title: detail.title,
                posterUrl: getPosterUrl(detail.posterPath),
                identity: { tmdbId: Number(tmdbId), mediaType: mediaType as 'movie' | 'tv', title: detail.title, posterUrl: getPosterUrl(detail.posterPath) }
            }}
        />
    );
    const seasonControls =
        mediaType === 'tv' ? (
            <div className={styles.controlField}>
                <label htmlFor="tmdb-season">当前季</label>
                <Select
                    id="tmdb-season"
                    aria-label="选择季"
                    value={seasonNumber}
                    options={(detail.seasons?.length ? detail.seasons : [{ seasonNumber: 1, name: '第 1 季', episodeCount: detail.numberOfEpisodes }]).map((season) => ({
                        value: season.seasonNumber,
                        label: `${season.name} · ${season.episodeCount || 0} 集`
                    }))}
                    onChange={changeSeason}
                />
                <p className={styles.hint}>切换季后重新查找播放源。{explicitEpisode ? `当前查找第 ${explicitEpisode} 集。` : ''}</p>
            </div>
        ) : undefined;

    return (
        <div className={styles.page}>
            <div className={styles.content}>
                {activeCmsDetail && activeSite ? (
                    <PlayerWithEpisodes
                        key={`${tmdbId}-${seasonNumber}-${explicitEpisode || 0}-${activeSite}-${activeCmsDetail.vod_id}`}
                        detail={activeCmsDetail}
                        site={activeSite}
                        preferredEpisodeName={preferredEpisodeName}
                        onEpisodeChange={setPreferredEpisodeName}
                        actions={favorite}
                        meta={
                            <>
                                {detail.voteAverage > 0 && <span>★ {detail.voteAverage.toFixed(1)}</span>}
                                {detail.releaseDate && <span>{detail.releaseDate.slice(0, 4)}</span>}
                                {detail.runtime ? <span>{detail.runtime} 分钟</span> : null}
                            </>
                        }
                        seasonControls={seasonControls}
                        busy={isLoadingCms}
                        sourceError={sourceError}
                        sourceControls={
                            <div className={styles.controlField}>
                                <label htmlFor="playback-source">视频源</label>
                                <Select
                                    id="playback-source"
                                    aria-label="视频源"
                                    value={activeSourceValue}
                                    loading={isMatching}
                                    options={playbackSourceOptions}
                                    onChange={(value) => {
                                        const [site, vodId] = JSON.parse(value) as [string, string];
                                        handleSourceSelect(site, vodId);
                                    }}
                                />
                            </div>
                        }
                        identity={{
                            seasonNumber: mediaType === 'tv' ? seasonNumber : undefined,
                            tmdbId: Number(tmdbId),
                            mediaType: mediaType as 'movie' | 'tv',
                            title: detail.title,
                            posterUrl: getPosterUrl(detail.posterPath)
                        }}
                    />
                ) : (
                    <section className={styles.pending} aria-label="查找播放源">
                        <div className={styles.pendingSurface}>
                            {detail.backdropPath && <img className={styles.pendingBackdrop} src={getBackdropUrl(detail.backdropPath, 'w1280')} alt="" fetchPriority="high" />}
                            <div className={styles.pendingTitle}>
                                <div>
                                    <p>
                                        {[mediaType === 'tv' ? '剧集' : '电影', detail.releaseDate?.slice(0, 4), detail.voteAverage > 0 ? `TMDB ${detail.voteAverage.toFixed(1)}` : null]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                    <h1>{detail.title}</h1>
                                    <span role="status">{isLoadingCms ? '正在准备播放…' : isMatching ? '正在查找可用播放源…' : '选择播放源，开始观看'}</span>
                                </div>
                                {favorite}
                            </div>
                        </div>
                        {sourceError && <p role="alert">这个播放源暂时无法加载，请选择其他播放源</p>}
                        {seasonControls}
                        <SourceSelector sources={matchedSources} isMatching={isMatching} progress={matchingProgress} activeSourceId={activeSite} onSelect={handleSourceSelect} />
                    </section>
                )}
                <Tabs
                    className={styles.details}
                    items={[
                        { key: 'info', label: '作品资料', children: <TmdbHeader detail={detail} /> },
                        ...(mediaType === 'tv' ? [{ key: 'episodes', label: '分集资料', children: <SeasonEpisodes id={Number(tmdbId)} season={seasonNumber} onPlay={chooseEpisode} /> }] : []),
                        { key: 'cast', label: '演员阵容', children: <CastSection cast={credits} /> },
                        { key: 'related', label: '相关推荐', children: <RelatedSection recommendations={recommendations} similar={similar} /> }
                    ]}
                />
            </div>
        </div>
    );
};

export default TmdbDetailPage;
