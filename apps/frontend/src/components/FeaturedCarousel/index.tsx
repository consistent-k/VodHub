import { Carousel, Rate, Tag } from 'antd';
import React, { useLayoutEffect, useRef } from 'react';

import { useStyles } from './styles';

import useReducedMotion from '@/hooks/useReducedMotion';
import type { TmdbMediaItem } from '@/types/tmdb';
import { getPageScrollContainer } from '@/utils/pageScroll';
import { getBackdropUrl } from '@/utils/tmdb';

interface FeaturedCarouselProps {
    items: TmdbMediaItem[];
    onItemClick: (item: TmdbMediaItem) => void;
}

const FeaturedCarousel: React.FC<FeaturedCarouselProps> = ({ items, onItemClick }) => {
    const reduceMotion = useReducedMotion();
    const { styles } = useStyles();
    const carouselRef = useRef<HTMLElement>(null);
    const hasItems = items.length > 0;

    useLayoutEffect(() => {
        const carousel = carouselRef.current;
        const container = getPageScrollContainer();
        if (!carousel || !container) return;
        const updateHeight = () => carousel.style.setProperty('--featured-available-height', `${container.clientHeight}px`);
        updateHeight();
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', updateHeight);
            return () => window.removeEventListener('resize', updateHeight);
        }
        const observer = new ResizeObserver(updateHeight);
        observer.observe(container);
        return () => observer.disconnect();
    }, [hasItems]);

    if (items.length === 0) return null;

    return (
        <section ref={carouselRef} className={styles.carousel} aria-label="精选推荐">
            <Carousel speed={reduceMotion ? 0 : 240} arrows dots dotPlacement="bottom" effect="fade">
                {items.slice(0, 10).map((item) => (
                    <div key={`${item.mediaType}-${item.id}`} className={styles.slide} onClick={() => onItemClick(item)}>
                        <div
                            className={styles.backdrop}
                            style={{
                                backgroundImage: item.backdropPath ? `url(${getBackdropUrl(item.backdropPath, 'w1280')})` : undefined
                            }}
                        />
                        <div className={styles.overlay}>
                            <div className={styles.content}>
                                <div className={styles.meta}>
                                    <Tag color="blue">{item.mediaType === 'movie' ? '电影' : '剧集'}</Tag>
                                    {item.releaseDate && <span className={styles.year}>{item.releaseDate.slice(0, 4)}</span>}
                                </div>
                                <h2 className={styles.title}>{item.title}</h2>
                                <div className={styles.rating}>
                                    <Rate disabled allowHalf defaultValue={item.voteAverage / 2} style={{ fontSize: 14 }} />
                                    <span className={styles.score}>{item.voteAverage.toFixed(1)}</span>
                                </div>
                                {item.overview && <p className={styles.overview}>{item.overview}</p>}
                            </div>
                        </div>
                    </div>
                ))}
            </Carousel>
        </section>
    );
};

export default FeaturedCarousel;
