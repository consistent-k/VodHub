import type { TmdbMediaItem } from '@daoyingtv/shared';
import React from 'react';

import { useStyles } from './styles';

import MediaList, { type MediaListItem } from '@/components/MediaList';
import { tmdbDetailPath } from '@/utils/detailRoutes';
import { getPosterUrl } from '@/utils/tmdb';

interface RelatedSectionProps {
    recommendations: TmdbMediaItem[];
    similar: TmdbMediaItem[];
}

const toMediaListItems = (items: TmdbMediaItem[]): MediaListItem[] =>
    items.map((item) => ({
        id: `${item.mediaType}-${item.id}`,
        title: item.title,
        posterUrl: getPosterUrl(item.posterPath),
        extra: item.releaseDate?.slice(0, 4),
        to: tmdbDetailPath(item.id, item.mediaType)
    }));

const RelatedSection: React.FC<RelatedSectionProps> = ({ recommendations, similar }) => {
    const { styles } = useStyles();

    const hasContent = recommendations.length > 0 || similar.length > 0;
    if (!hasContent) return null;

    return (
        <>
            {recommendations.length > 0 && (
                <div className={styles.section}>
                    <div className={styles.title}>推荐内容</div>
                    <MediaList items={toMediaListItems(recommendations)} />
                </div>
            )}
            {similar.length > 0 && (
                <div className={styles.section}>
                    <div className={styles.title}>相似内容</div>
                    <MediaList items={toMediaListItems(similar)} />
                </div>
            )}
        </>
    );
};

export default RelatedSection;
