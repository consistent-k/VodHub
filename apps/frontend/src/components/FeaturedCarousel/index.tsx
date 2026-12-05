import { ArrowLeftOutlined, ArrowRightOutlined, CaretRightOutlined, PauseOutlined } from '@ant-design/icons';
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
    const [rotationPreference, setRotationPreference] = useState<boolean | null>(null);
    const [isHovered, setIsHovered] = useState(false);
    const prefersReducedMotion = useReducedMotion();
    const pageVisible = useSyncExternalStore(subscribeToVisibility, isPageVisible);
    const slideCount = Math.min(items.length, 10);
    const current = slideCount ? index % slideCount : 0;
    const rotationEnabled = rotationPreference ?? !prefersReducedMotion;
    const isRotating = slideCount > 1 && rotationEnabled && !isHovered && pageVisible;

    useEffect(() => {
        if (!isRotating) return;
        const timeout = window.setTimeout(() => {
            if (isPageVisible()) setIndex((previous) => (previous + 1) % slideCount);
        }, ROTATION_DELAY);
        return () => window.clearTimeout(timeout);
    }, [current, isRotating, slideCount]);

    if (!slideCount) return null;
    const item = items[current];
    const initialImage = current === 0;
    const move = (offset: number) => setIndex((previous) => (previous + offset + slideCount) % slideCount);
    const rotationLabel = rotationEnabled ? '暂停自动轮播' : '继续自动轮播';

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
                if (event.target.matches(':focus-visible')) setRotationPreference(false);
            }}
        >
            {item.backdropPath && <img key={item.backdropPath} className={styles.backdrop} src={getBackdropUrl(item.backdropPath, 'w1280')} alt="" fetchPriority={initialImage ? 'high' : 'auto'} />}
            <div className={styles.scrim} />
            {slideCount > 1 && (
                <button type="button" className={cx(styles.controlButton, styles.rotation)} aria-label={rotationLabel} title={rotationLabel} onClick={() => setRotationPreference(!rotationEnabled)}>
                    {rotationEnabled ? <PauseOutlined /> : <CaretRightOutlined />}
                </button>
            )}
            <div className={styles.content}>
                <div className={styles.kicker}>本周热门</div>
                <div aria-live={isRotating ? 'off' : 'polite'} aria-atomic="true">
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
