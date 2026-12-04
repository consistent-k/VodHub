import { create } from 'zustand';

import useVideoSourcesStore from './useVideoSourcesStore';

import type { CmsMatchResult } from '@/types/tmdb';

interface MatchCacheEntry {
    results: CmsMatchResult[];
    timestamp: number;
}

interface TmdbMatchStore {
    cache: Record<string, MatchCacheEntry>;
    getMatch: (mediaType: string, id: number) => CmsMatchResult[] | undefined;
    setMatch: (mediaType: string, id: number, results: CmsMatchResult[]) => void;
    clearExpired: () => void;
}

const CACHE_TTL = 10 * 60 * 1000;

const useTmdbMatchStore = create<TmdbMatchStore>()((set, get) => ({
    cache: {},
    getMatch: (mediaType, id) => {
        const key = JSON.stringify([
            mediaType,
            id,
            useVideoSourcesStore
                .getState()
                .videoSources.filter((s) => s.enabled)
                .map((s) => [s.id, s.url, s.name])
        ]);
        const entry = get().cache[key];
        if (!entry) return undefined;
        if (Date.now() - entry.timestamp > CACHE_TTL) {
            const { [key]: _, ...rest } = get().cache;
            set({ cache: rest });
            return undefined;
        }
        return entry.results;
    },
    setMatch: (mediaType, id, results) => {
        const key = JSON.stringify([
            mediaType,
            id,
            useVideoSourcesStore
                .getState()
                .videoSources.filter((s) => s.enabled)
                .map((s) => [s.id, s.url, s.name])
        ]);
        set({
            cache: {
                ...get().cache,
                [key]: { results, timestamp: Date.now() }
            }
        });
    },
    clearExpired: () => {
        const now = Date.now();
        const { cache } = get();
        const valid: Record<string, MatchCacheEntry> = {};
        for (const [k, v] of Object.entries(cache)) {
            if (now - v.timestamp <= CACHE_TTL) {
                valid[k] = v;
            }
        }
        set({ cache: valid });
    }
}));

export default useTmdbMatchStore;
