import { Button, Flex } from 'antd';
import { useEffect } from 'react';
import { Link } from 'react-router';

import { useStyles } from './styles';

import Loading from '@/components/Loading';
import { useUtilityPageStyles } from '@/components/UtilityPage/styles';
import { useTmdbSearch } from '@/hooks/useTmdb';
import { tmdbDetailPath } from '@/utils/detailRoutes';
import { getPosterUrl } from '@/utils/tmdb';

interface TmdbResultsProps {
    query: string;
}

export default function TmdbResults({ query }: TmdbResultsProps) {
    const { styles } = useStyles();
    const { styles: utility } = useUtilityPageStyles();
    const { results, isLoading, currentPage, totalPages, totalResults, error, search } = useTmdbSearch();

    useEffect(() => {
        void search(query);
    }, [query, search]);

    return (
        <section className={styles.tmdbResults} aria-label="TMDB 片库结果" aria-busy={isLoading}>
            {results.length > 0 && (
                <>
                    <div role="status">TMDB 共 {totalResults} 条片库结果</div>
                    <div className={styles.grid}>
                        {results.map((item) => (
                            <Link key={`${item.mediaType}-${item.id}`} className={styles.card} to={tmdbDetailPath(item.id, item.mediaType)}>
                                <div className={styles.poster}>
                                    暂无海报
                                    {item.posterPath && (
                                        <img
                                            src={getPosterUrl(item.posterPath, 'w342')}
                                            alt=""
                                            loading="lazy"
                                            onError={(event) => {
                                                event.currentTarget.style.visibility = 'hidden';
                                            }}
                                        />
                                    )}
                                </div>
                                <strong title={item.title}>{item.title}</strong>
                                <small>
                                    {[item.mediaType === 'movie' ? '电影' : '剧集', item.releaseDate?.slice(0, 4), item.voteAverage > 0 ? `评分 ${item.voteAverage.toFixed(1)}` : '']
                                        .filter(Boolean)
                                        .join(' · ')}
                                </small>
                            </Link>
                        ))}
                    </div>
                </>
            )}
            {error ? (
                <Flex align="center" justify="center" gap={8} wrap role="alert">
                    {error}
                    <Button onClick={() => void search(query, currentPage + 1)}>重试</Button>
                </Flex>
            ) : isLoading || currentPage === 0 ? (
                <Loading placement={results.length ? undefined : 'page'} size={results.length ? 'small' : 'default'} description="正在查询 TMDB 片库" />
            ) : results.length === 0 ? (
                <div className={utility.empty} role="status">
                    TMDB 片库没有找到相关影片
                </div>
            ) : currentPage < totalPages ? (
                <Flex justify="center">
                    <Button onClick={() => void search(query, currentPage + 1)}>加载更多</Button>
                </Flex>
            ) : null}
        </section>
    );
}
