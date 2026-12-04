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
import type { SourceMatchResult } from '@/services/match';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import type { DetailData } from '@/types';
import type { TmdbCastMember, TmdbDetail, TmdbDetailData, TmdbMediaItem } from '@/types/tmdb';
import { getHistoryId } from '@/utils/history';
import { scrollPageToTop } from '@/utils/pageScroll';
import { getPosterUrl } from '@/utils/tmdb';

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
                if (res.code === 0 && res.data) {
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
            if (res.code === 0 && res.data.length > 0) {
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
        return <Loading fullscreen />;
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

    return (
        <div className={styles.page}>
            <div className={styles.content}>
                {mediaType === 'tv' && (
                    <div style={{ marginBottom: 16 }}>
                        <label htmlFor="tmdb-season">选择季</label>
                        <Select
                            id="tmdb-season"
                            aria-label="选择季"
                            value={seasonNumber}
                            style={{ width: 220, maxWidth: '100%', marginLeft: 12 }}
                            options={(detail.seasons?.length ? detail.seasons : [{ seasonNumber: 1, name: '第 1 季', episodeCount: detail.numberOfEpisodes }]).map((season) => ({
                                value: season.seasonNumber,
                                label: `${season.name} · ${season.episodeCount || 0} 集`
                            }))}
                            onChange={changeSeason}
                        />
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>
                            按当前季匹配播放源；特别篇和第二季起仅显示明确标季的结果。{explicitEpisode ? `正在查找第 ${explicitEpisode} 集。` : ''}
                        </p>
                    </div>
                )}
                <div role="status" style={{ minHeight: 24, color: 'var(--color-text-secondary)' }}>
                    {isLoadingCms ? '正在准备播放源…' : sourceError ? '这个播放源暂时无法加载，请选择其他播放源' : ''}
                </div>

                {activeCmsDetail && activeSite && (
                    <PlayerWithEpisodes
                        key={`${tmdbId}-${seasonNumber}-${explicitEpisode || 0}-${activeSite}-${activeCmsDetail.vod_id}`}
                        detail={activeCmsDetail}
                        site={activeSite}
                        preferredEpisodeName={preferredEpisodeName}
                        onEpisodeChange={setPreferredEpisodeName}
                        sourceControls={
                            <div style={{ marginBottom: 16 }}>
                                <label>视频源</label>
                                <Select
                                    aria-label="视频源"
                                    style={{ width: '100%' }}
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
                )}

                <TmdbHeader detail={detail} />
                <FavoriteButton
                    target={{
                        id: getHistoryId('', '', { tmdbId: Number(tmdbId), mediaType: mediaType as 'movie' | 'tv', title: detail.title, posterUrl: getPosterUrl(detail.posterPath) }),
                        title: detail.title,
                        posterUrl: getPosterUrl(detail.posterPath),
                        identity: { tmdbId: Number(tmdbId), mediaType: mediaType as 'movie' | 'tv', title: detail.title, posterUrl: getPosterUrl(detail.posterPath) }
                    }}
                />

                {!activeCmsDetail && <SourceSelector sources={matchedSources} isMatching={isMatching} progress={matchingProgress} activeSourceId={activeSite} onSelect={handleSourceSelect} />}

                <Tabs
                    items={[
                        ...(mediaType === 'tv' ? [{ key: 'episodes', label: '分集', children: <SeasonEpisodes id={Number(tmdbId)} season={seasonNumber} onPlay={chooseEpisode} /> }] : []),
                        {
                            key: 'info',
                            label: '作品资料',
                            children: (
                                <section>
                                    <h2>剧情简介</h2>
                                    <p style={{ lineHeight: 1.9 }}>{detail.overview || '暂无简介'}</p>
                                    <p>
                                        状态：{detail.status || '未知'} · {detail.genres.map((g) => g.name).join(' / ')}
                                        {detail.numberOfSeasons ? ` · 共 ${detail.numberOfSeasons} 季 / ${detail.numberOfEpisodes} 集` : ''}
                                    </p>
                                </section>
                            )
                        },
                        { key: 'cast', label: '演员阵容', children: <CastSection cast={credits} /> },
                        { key: 'related', label: '相关推荐', children: <RelatedSection recommendations={recommendations} similar={similar} /> }
                    ]}
                />
            </div>
        </div>
    );
};

export default TmdbDetailPage;
