import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import type { TmdbMediaItem } from '@vodhub/shared';
import { useEffect, useState, useSyncExternalStore } from 'react';

import { useStyles } from './styles';

import useReducedMotion from '@/hooks/useReducedMotion';
import { getBackdropUrl } from '@/utils/tmdb';

interface FeaturedCarouselProps {
    items: TmdbMediaItem[];
    getItemHref: (item: TmdbMediaItem) => string;
}

const ROTATION_DELAY = 8000;
const subscribeToVisibility = (onChange: () => void) => {
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
};
const isPageVisible = () => document.visibilityState === 'visible';

export default function FeaturedCarousel({ items, getItemHref }: FeaturedCarouselProps) {
    const { cx, styles } = useStyles();
    const [index, setIndex] = useState(0);
    const [hasUserControl, setHasUserControl] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const prefersReducedMotion = useReducedMotion();
    const pageVisible = useSyncExternalStore(subscribeToVisibility, isPageVisible);
    const slideCount = Math.min(items.length, 10);
    const current = slideCount ? index % slideCount : 0;
    const isRotating = slideCount > 1 && !hasUserControl && !prefersReducedMotion && !isHovered && pageVisible;

    useEffect(() => {
        if (!isRotating) return;
        const timeout = window.setTimeout(() => {
            if (isPageVisible()) setIndex((previous) => (previous + 1) % slideCount);
        }, ROTATION_DELAY);
        return () => window.clearTimeout(timeout);
    }, [current, isRotating, slideCount]);

    if (!slideCount) return null;
    const item = items[current];
    const adjacentSlides = new Set([current, (current - 1 + slideCount) % slideCount, (current + 1) % slideCount]);
    const move = (offset: number) => {
        setHasUserControl(true);
        setIndex((previous) => (previous + offset + slideCount) % slideCount);
    };

    return (
        <section
            className={styles.hero}
            aria-label="精选推荐"
            onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setIsHovered(true);
            }}
            onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') setIsHovered(false);
            }}
            onFocus={(event) => {
                if (event.target.matches(':focus-visible')) setHasUserControl(true);
            }}
        >
            {items
                .slice(0, slideCount)
                .map(
                    (slide, position) =>
                        slide.backdropPath &&
                        adjacentSlides.has(position) && (
                            <img
                                key={`${slide.mediaType}:${slide.id}`}
                                className={cx(styles.backdrop, position === current && styles.activeBackdrop)}
                                src={getBackdropUrl(slide.backdropPath, 'w1280')}
                                alt=""
                                fetchPriority={position === current ? (current === 0 ? 'high' : 'auto') : 'low'}
                            />
                        )
                )}
            <div className={styles.scrim} />
            <div className={styles.content}>
                <div className={styles.kicker}>本周热门</div>
                <div aria-live={isRotating ? 'off' : 'polite'} aria-atomic="true">
                    <div key={`${item.mediaType}:${item.id}`} className={styles.slideCopy}>
                        <h1 className={styles.title}>{item.title}</h1>
                        <p className={styles.meta}>
                            {[item.mediaType === 'movie' ? '电影' : '剧集', item.releaseDate?.slice(0, 4), item.voteAverage > 0 ? `TMDB ${item.voteAverage.toFixed(1)}` : null]
                                .filter(Boolean)
                                .join(' · ')}
                        </p>
                        {item.overview && <p className={styles.overview}>{item.overview}</p>}
                    </div>
                </div>
                <a className={styles.action} href={getItemHref(item)} target="_blank" rel="noopener noreferrer" aria-label={`查看${item.title}详情（新标签页）`}>
                    查看详情 <ArrowRightOutlined />
                </a>
            </div>
            {slideCount > 1 && (
                <div className={styles.controls}>
                    <span aria-hidden="true">
                        {String(current + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
                    </span>
                    <button type="button" className={styles.controlButton} aria-label="上一部精选" onClick={() => move(-1)}>
                        <ArrowLeftOutlined />
                    </button>
                    <button type="button" className={styles.controlButton} aria-label="下一部精选" onClick={() => move(1)}>
                        <ArrowRightOutlined />
                    </button>
                </div>
            )}
        </section>
    );
}
