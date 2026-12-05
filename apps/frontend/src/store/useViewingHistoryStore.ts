import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LOCAL_PERSISTENCE, VIEWING_HISTORY_LIMIT } from '@/constant/localPersistence';
import type { ViewingHistoryItem } from '@/types/history';

interface ViewingHistoryStore {
    enabled: boolean;
    items: ViewingHistoryItem[];
    storageError: boolean;
    setEnabled: (enabled: boolean) => void;
    save: (item: ViewingHistoryItem) => void;
    remove: (id: string) => void;
    clear: () => void;
}

// 存储额度或浏览器策略不应使播放器事件抛错。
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
            if (!useViewingHistoryStore.getState().storageError) useViewingHistoryStore.setState({ storageError: true });
        }
    },
    removeItem: (name: string) => {
        try {
            localStorage.removeItem(name);
        } catch {
            if (!useViewingHistoryStore.getState().storageError) useViewingHistoryStore.setState({ storageError: true });
        }
    }
}));

const useViewingHistoryStore = create<ViewingHistoryStore>()(
    persist(
        (set, get) => ({
            enabled: true,
            items: [],
            storageError: false,
            setEnabled: (enabled) => set({ enabled }),
            save: (item) => {
                if (!get().enabled || !Number.isFinite(item.position) || !Number.isFinite(item.duration)) return;
                set((state) => ({
                    items: [{ ...item, position: Math.max(0, item.position), duration: Math.max(0, item.duration) }, ...state.items.filter((entry) => entry.id !== item.id)].slice(
                        0,
                        VIEWING_HISTORY_LIMIT
                    )
                }));
            },
            remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
            clear: () => set({ items: [] })
        }),
        {
            ...LOCAL_PERSISTENCE.viewingHistory,
            storage,
            partialize: (state) => ({ enabled: state.enabled, items: state.items }),
            merge: (persisted, current) => {
                const saved = persisted as Partial<ViewingHistoryStore> | undefined;
                return {
                    ...current,
                    enabled: typeof saved?.enabled === 'boolean' ? saved.enabled : true,
                    items: Array.isArray(saved?.items)
                        ? saved.items
                              .filter(
                                  (item) =>
                                      item &&
                                      typeof item.id === 'string' &&
                                      typeof item.site === 'string' &&
                                      typeof item.vodId === 'string' &&
                                      typeof item.title === 'string' &&
                                      typeof item.sourceName === 'string' &&
                                      typeof item.playlistName === 'string' &&
                                      typeof item.episodeName === 'string' &&
                                      typeof item.episodeUrl === 'string' &&
                                      Number.isFinite(item.updatedAt) &&
                                      item.updatedAt > 0 &&
                                      Number.isFinite(item.position) &&
                                      Number.isFinite(item.duration)
                              )
                              .slice(0, VIEWING_HISTORY_LIMIT)
                        : []
                };
            }
        }
    )
);

export default useViewingHistoryStore;
