import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useState } from 'react';

import { useStyles } from './styles';

import type { TmdbMediaItem } from '@/types/tmdb';
import { getBackdropUrl } from '@/utils/tmdb';

interface FeaturedCarouselProps {
    items: TmdbMediaItem[];
    getItemHref: (item: TmdbMediaItem) => string;
}

export default function FeaturedCarousel({ items, getItemHref }: FeaturedCarouselProps) {
    const { styles } = useStyles();
    const [index, setIndex] = useState(0);
    const slides = items.slice(0, 10);
    if (!slides.length) return null;
    const current = index % slides.length;
    const item = slides[current];
    const move = (offset: number) => setIndex((previous) => (previous + offset + slides.length) % slides.length);

    return (
        <section className={styles.hero} aria-label="精选推荐">
            {item.backdropPath && <img key={item.backdropPath} className={styles.backdrop} src={getBackdropUrl(item.backdropPath, 'w1280')} alt="" fetchPriority={current === 0 ? 'high' : 'auto'} />}
            <div className={styles.scrim} />
            <div className={styles.content}>
                <div className={styles.kicker}>本周热门</div>
                <div aria-live="polite" aria-atomic="true">
                    <h1 className={styles.title}>{item.title}</h1>
                    <p className={styles.meta}>
                        {[item.mediaType === 'movie' ? '电影' : '剧集', item.releaseDate?.slice(0, 4), item.voteAverage > 0 ? `TMDB ${item.voteAverage.toFixed(1)}` : null].filter(Boolean).join(' · ')}
                    </p>
                    {item.overview && <p className={styles.overview}>{item.overview}</p>}
                </div>
                <a className={styles.action} href={getItemHref(item)} target="_blank" rel="noopener noreferrer" aria-label={`查看${item.title}详情（新标签页）`}>
                    查看详情 <ArrowRightOutlined />
                </a>
            </div>
            {slides.length > 1 && (
                <div className={styles.controls}>
                    <span aria-hidden="true">
                        {String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                    </span>
                    <button type="button" aria-label="上一部精选" onClick={() => move(-1)}>
                        <ArrowLeftOutlined />
                    </button>
                    <button type="button" aria-label="下一部精选" onClick={() => move(1)}>
                        <ArrowRightOutlined />
                    </button>
                </div>
            )}
        </section>
    );
}
