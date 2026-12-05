import { SUCCESS_CODE } from '@vodhub/shared';
import type { TmdbMediaItem } from '@vodhub/shared';
import { Button } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import MediaList from '@/components/MediaList';
import { tmdbDetailApi } from '@/services';
import useAppConfigStore from '@/store/useAppConfigStore';
import useFavoritesStore from '@/store/useFavoritesStore';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';
import { tmdbDetailPath } from '@/utils/detailRoutes';
import { getPosterUrl } from '@/utils/tmdb';

export default function PersonalRecommendations() {
    const favorites = useFavoritesStore((state) => state.items);
    const history = useViewingHistoryStore((state) => state.items);
    const enabled = useAppConfigStore((state) => state.tmdb_enabled);
    const candidates = [...favorites.map((item) => item.identity), ...history.map((item) => item.identity)].filter((item) => !!item);
    const seeds = [...new Map(candidates.map((item) => [`${item.mediaType}-${item.tmdbId}`, item])).values()].slice(0, 3);
    const seedKey = JSON.stringify(seeds.map((item) => [item.mediaType, item.tmdbId]));
    const [items, setItems] = useState<TmdbMediaItem[]>([]);
    const [failed, setFailed] = useState(false);
    const [retry, setRetry] = useState(0);
    const navigate = useNavigate();
    useEffect(() => {
        setItems([]);
        setFailed(false);
        if (!enabled || !seeds.length) return;
        const controller = new AbortController();
        const load = async () => {
            const responses = await Promise.allSettled(seeds.map((seed) => tmdbDetailApi({ id: seed.tmdbId, mediaType: seed.mediaType }, { signal: controller.signal, timeout: 10000 })));
            if (controller.signal.aborted) return;
            const seen = new Set(seeds.map((seed) => `${seed.mediaType}-${seed.tmdbId}`));
            const merged: TmdbMediaItem[] = [];
            for (const result of responses) {
                if (result.status !== 'fulfilled' || result.value.code !== SUCCESS_CODE) continue;
                for (const item of result.value.data?.recommendations || []) {
                    const id = `${item.mediaType}-${item.id}`;
                    if (!seen.has(id)) {
                        seen.add(id);
                        merged.push(item);
                    }
                }
            }
            setItems(merged.slice(0, 12));
            setFailed(responses.every((result) => result.status === 'rejected' || result.value.code !== SUCCESS_CODE));
        };
        void load();
        return () => controller.abort();
        // Seed identity is stable while playback progress changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [seedKey, enabled, retry]);
    if (failed)
        return (
            <div role="status">
                推荐暂时无法加载 <Button onClick={() => setRetry((value) => value + 1)}>重试推荐</Button>
            </div>
        );
    if (!items.length) return null;
    return (
        <MediaList
            title="根据你的收藏和观看推荐"
            items={items.map((item) => ({ id: `${item.mediaType}-${item.id}`, title: item.title, posterUrl: getPosterUrl(item.posterPath) }))}
            onItemClick={(item) => {
                const media = items.find((entry) => `${entry.mediaType}-${entry.id}` === item.id);
                if (media) navigate(tmdbDetailPath(media.id, media.mediaType));
            }}
        />
    );
}
