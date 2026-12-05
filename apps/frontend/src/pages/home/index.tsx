import { ArrowRightOutlined, PictureOutlined } from '@ant-design/icons';
import type { TmdbMediaItem } from '@vodhub/shared';
import { Button } from 'antd';
import { Link, Navigate } from 'react-router';

import { useStyles } from './styles';

import ContinueWatching from '@/components/ContinueWatching';
import FeaturedCarousel from '@/components/FeaturedCarousel';
import Loading from '@/components/Loading';
import PersonalRecommendations from '@/components/PersonalRecommendations';
import { useTmdbHome } from '@/hooks/useTmdb';
import useAppConfigStore from '@/store/useAppConfigStore';
import useTmdbStore from '@/store/useTmdbStore';
import { tmdbDetailPath } from '@/utils/detailRoutes';
import { getBackdropUrl, getPosterUrl } from '@/utils/tmdb';

const mediaKey = ({ mediaType, id }: TmdbMediaItem) => `${mediaType}-${id}`;
const detailHref = ({ mediaType, id }: TmdbMediaItem) => tmdbDetailPath(id, mediaType);

export default function TmdbHomePage() {
    const store = useTmdbStore();
    const { refetch } = useTmdbHome();
    const { styles } = useStyles();
    const tmdbEnabled = useAppConfigStore((state) => state.tmdb_enabled);

    const sections = [
        { title: '热门电影', items: store.popularMovies },
        { title: '热门剧集', items: store.popularTvShows },
        { title: '正在上映', items: store.nowPlaying },
        { title: '即将上映', items: store.upcoming },
        { title: '高分电影', items: store.topRatedMovies },
        { title: '高分剧集', items: store.topRatedTv }
    ];
    const catalog = sections.flatMap(({ items }) => items);
    const featured = store.trending.length ? store.trending : catalog.filter((item) => item.backdropPath).slice(0, 10);
    const backdrops = new Map([...store.trending, ...catalog].filter((item) => item.backdropPath).map((item) => [mediaKey(item), getBackdropUrl(item.backdropPath)]));

    const loadingCatalog = store.isLoading && !store.isLoaded;
    const emptyCatalog = store.isLoaded && !featured.length && !catalog.length;

    if (!tmdbEnabled) return <Navigate to="/cms" replace />;
    return (
        <div className={styles.home}>
            {!loadingCatalog && !store.error && !emptyCatalog && <FeaturedCarousel items={featured} getItemHref={detailHref} />}
            <ContinueWatching backdrops={backdrops} />
            {loadingCatalog ? (
                <Loading placement="page" description="加载 TMDB 数据中" />
            ) : store.error ? (
                <div className={styles.empty}>
                    <p>影片暂时加载失败，请检查网络后重试</p>
                    <Button onClick={refetch}>重新加载</Button>
                </div>
            ) : emptyCatalog ? (
                <div className={styles.empty}>
                    <p>TMDB 数据为空，请检查网络连接或 API Token 配置</p>
                </div>
            ) : (
                <>
                    <div className={styles.discover}>
                        <h2>发现更多作品</h2>
                        <Link to="/discover">
                            分类找片 <ArrowRightOutlined />
                        </Link>
                    </div>
                    <PersonalRecommendations />
                    {sections.map(({ title, items }) =>
                        items.length ? (
                            <section key={title} aria-label={title}>
                                <h2 className={styles.shelfTitle}>{title}</h2>
                                <ul className={styles.shelf}>
                                    {items.map((item) => (
                                        <li key={mediaKey(item)}>
                                            <a className={styles.card} href={detailHref(item)} target="_blank" rel="noopener noreferrer" aria-label={`查看${item.title}（新标签页）`}>
                                                <div className={styles.poster}>
                                                    <PictureOutlined aria-hidden="true" />
                                                    {item.posterPath && (
                                                        <img
                                                            src={getPosterUrl(item.posterPath)}
                                                            alt=""
                                                            loading="lazy"
                                                            decoding="async"
                                                            onError={(event) => {
                                                                event.currentTarget.hidden = true;
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                                <strong title={item.title}>{item.title}</strong>
                                                {item.releaseDate && <span>{item.releaseDate.slice(0, 4)}</span>}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ) : null
                    )}
                </>
            )}
        </div>
    );
}
