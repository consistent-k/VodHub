import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LOCAL_PERSISTENCE } from '@/constant/localPersistence';
import type { FavoriteItem, FavoriteTarget, WatchStatus } from '@/types/favorites';

interface FavoritesStore {
    items: FavoriteItem[];
    storageError: boolean;
    add: (target: FavoriteTarget) => void;
    remove: (ids: string[]) => void;
    setStatus: (ids: string[], status: WatchStatus) => void;
}

const storage = createJSONStorage(() => ({
    getItem: (name: string) => {
        try {
            return localStorage.getItem(name);
        } catch {
            return null;
        }
    },
    setItem: (name: string, value: string) => {
        try {
            localStorage.setItem(name, value);
        } catch {
            if (!useFavoritesStore.getState().storageError) useFavoritesStore.setState({ storageError: true });
        }
    },
    removeItem: (name: string) => {
        try {
            localStorage.removeItem(name);
        } catch {
            if (!useFavoritesStore.getState().storageError) useFavoritesStore.setState({ storageError: true });
        }
    }
}));

const useFavoritesStore = create<FavoritesStore>()(
    persist(
        (set) => ({
            items: [],
            storageError: false,
            add: (target) =>
                set((state) => (state.items.some((item) => item.id === target.id) ? state : { items: [{ ...target, status: 'planned', addedAt: Date.now(), updatedAt: Date.now() }, ...state.items] })),
            remove: (ids) => set((state) => ({ items: state.items.filter((item) => !ids.includes(item.id)) })),
            setStatus: (ids, status) => set((state) => ({ items: state.items.map((item) => (ids.includes(item.id) ? { ...item, status, updatedAt: Date.now() } : item)) }))
        }),
        {
            ...LOCAL_PERSISTENCE.favorites,
            storage,
            partialize: (state) => ({ items: state.items }),
            merge: (saved, current) => {
                const items = (saved as { items?: FavoriteItem[] } | undefined)?.items;
                return {
                    ...current,
                    items: Array.isArray(items)
                        ? items.filter(
                              (item) =>
                                  item &&
                                  typeof item.id === 'string' &&
                                  typeof item.title === 'string' &&
                                  ['planned', 'watching', 'completed'].includes(item.status) &&
                                  Number.isFinite(item.addedAt) &&
                                  Number.isFinite(item.updatedAt) &&
                                  (item.identity
                                      ? ['movie', 'tv'].includes(item.identity.mediaType) && Number.isFinite(item.identity.tmdbId)
                                      : typeof item.site === 'string' && typeof item.vodId === 'string')
                          )
                        : []
                };
            }
        }
    )
);

export default useFavoritesStore;
