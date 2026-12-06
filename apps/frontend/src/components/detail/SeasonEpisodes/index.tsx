import { SUCCESS_CODE } from '@daoyingtv/shared';
import type { TmdbSeasonData } from '@daoyingtv/shared';
import { Button, Empty, Flex, Spin } from 'antd';
import { useEffect, useState } from 'react';

import { useStyles } from './styles';

import { tmdbSeasonApi } from '@/services';
interface Props {
    id: number;
    season: number;
    onPlay: (episode: number) => void;
}
export default function SeasonEpisodes({ id, season, onPlay }: Props) {
    const { styles } = useStyles();
    const [data, setData] = useState<TmdbSeasonData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setData(null);
        setError(false);
        void tmdbSeasonApi(id, season, controller.signal)
            .then((res) => {
                if (controller.signal.aborted) return;
                if (res.code !== SUCCESS_CODE || !res.data) throw new Error();
                setData(res.data);
            })
            .catch(() => {
                if (!controller.signal.aborted) setError(true);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [id, season, retry]);
    if (loading)
        return (
            <Flex justify="center" style={{ padding: 32 }}>
                <Spin />
            </Flex>
        );
    if (error)
        return (
            <Empty description="本季资料加载失败">
                <Button onClick={() => setRetry((n) => n + 1)}>重试</Button>
            </Empty>
        );
    if (!data?.episodes.length) return <Empty description="本季暂无分集资料" />;
    return (
        <section aria-label="本季分集">
            <p style={{ color: 'var(--color-text-secondary)' }}>选择集数后，在本季匹配结果中选择播放源。未能对应的集数需要手动确认。</p>
            {data.overview && (
                <details>
                    <summary>本季简介</summary>
                    <p>{data.overview}</p>
                </details>
            )}
            {data.episodes.map((episode) => (
                <article key={episode.id} className={styles.entry}>
                    <Flex align="start" justify="space-between" gap={16}>
                        <div style={{ minWidth: 0 }}>
                            <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>
                                第 {episode.episodeNumber} 集 · {episode.name}
                            </h3>
                            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                                {episode.airDate || '播出日期待定'}
                                {episode.runtime ? ` · ${episode.runtime} 分钟` : ''}
                                {episode.voteAverage > 0 ? ` · ${episode.voteAverage.toFixed(1)} 分` : ''}
                            </div>
                        </div>
                        <Button aria-label={`查找第 ${episode.episodeNumber} 集播放源`} onClick={() => onPlay(episode.episodeNumber)}>
                            找源播放
                        </Button>
                    </Flex>
                    <p style={{ lineHeight: 1.8, marginBottom: 0 }}>{episode.overview || '暂无本集简介'}</p>
                </article>
            ))}
        </section>
    );
}
