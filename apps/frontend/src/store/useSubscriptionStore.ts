import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import useSettingStore from './useSettingStore';
import useVideoSourcesStore from './useVideoSourcesStore';

import { useVodSitesStore } from '@/store/useVodSitesStore';
import type { SourceSubscription } from '@/types/subscriptions';
import { safeStorage } from '@/utils/safeStorage';
import { fetchSubscription, validateHttpUrl } from '@/utils/subscriptions';

const refreshSites = () => {
    const state = useSettingStore.getState();
    const enabled = useVideoSourcesStore.getState().videoSources.filter((s) => s.enabled);
    if (state.current_site && !enabled.some((s) => `custom_${s.id}` === state.current_site || s.id === state.current_site))
        state.updateSetting({ current_site: enabled[0] ? `custom_${enabled[0].id}` : '' });
    void useVodSitesStore
        .getState()
        .getVodTypes()
        .catch(() => {});
};
const requests = new Map<string, AbortController>();
interface SubscriptionsStore {
    paused: boolean;
    setPaused: (paused: boolean) => void;
    items: SourceSubscription[];
    busy: string[];
    add: (name: string, url: string, intervalHours: number) => string;
    updateInterval: (id: string, hours: number) => void;
    refresh: (id: string) => Promise<void>;
    remove: (id: string) => void;
    clear: () => void;
}
const useSubscriptionStore = create<SubscriptionsStore>()(
    persist(
        (set, get) => ({
            paused: false,
            setPaused: (paused) => {
                if (paused) {
                    const active = [...requests.values()];
                    requests.clear();
                    active.forEach((controller) => controller.abort());
                }
                set({ paused, ...(paused ? { busy: [] } : {}) });
            },
            items: [],
            busy: [],
            add: (name, url, intervalHours) => {
                const normalized = validateHttpUrl(url);
                if (!name.trim()) throw new Error('请输入订阅名称');
                if (get().items.some((item) => item.url === normalized)) throw new Error('该订阅地址已添加');
                const id = globalThis.crypto?.randomUUID?.() || `sub-${Date.now()}-${Math.random().toString(36).slice(2)}`;
                set((state) => ({ items: [...state.items, { id, name: name.trim(), url: normalized, intervalHours }] }));
                return id;
            },
            updateInterval: (id, hours) => set((state) => ({ items: state.items.map((item) => (item.id === id ? { ...item, intervalHours: hours } : item)) })),
            refresh: async (id) => {
                if (get().paused) return;
                const item = get().items.find((item) => item.id === id);
                if (!item) return;
                requests.get(id)?.abort();
                const controller = new AbortController();
                requests.set(id, controller);
                const timer = setTimeout(() => controller.abort(), 10000);
                set((state) => ({
                    busy: [...state.busy.filter((key) => key !== id), id],
                    items: state.items.map((entry) => (entry.id === id ? { ...entry, lastAttempt: Date.now(), error: undefined } : entry))
                }));
                try {
                    const items = await fetchSubscription(item.url, controller.signal);
                    if (controller.signal.aborted || requests.get(id) !== controller || !get().items.some((entry) => entry.id === id)) return;
                    useVideoSourcesStore.getState().syncSubscription(id, items);
                    refreshSites();
                    set((state) => ({ items: state.items.map((entry) => (entry.id === id ? { ...entry, lastSuccess: Date.now(), error: undefined } : entry)) }));
                } catch (error) {
                    if (requests.get(id) === controller)
                        set((state) => ({
                            items: state.items.map((entry) =>
                                entry.id === id
                                    ? {
                                          ...entry,
                                          error: controller.signal.aborted
                                              ? '刷新超时，保留上次列表'
                                              : error instanceof Error && !(error instanceof TypeError)
                                                ? error.message
                                                : '读取失败，请检查网络、地址或跨域许可；保留上次列表'
                                      }
                                    : entry
                            )
                        }));
                } finally {
                    clearTimeout(timer);
                    if (requests.get(id) === controller) {
                        requests.delete(id);
                        set((state) => ({ busy: state.busy.filter((key) => key !== id) }));
                    }
                }
            },
            remove: (id) => {
                requests.get(id)?.abort();
                requests.delete(id);
                useVideoSourcesStore.getState().syncSubscription(id, []);
                set((state) => ({ items: state.items.filter((item) => item.id !== id), busy: state.busy.filter((key) => key !== id) }));
                refreshSites();
            },
            clear: () => {
                for (const item of get().items) get().remove(item.id);
            }
        }),
        {
            name: 'vodhub-source-subscriptions',
            version: 1,
            storage: createJSONStorage(() => safeStorage),
            partialize: ({ items }) => ({ items }),
            merge: (saved, current) => ({
                ...current,
                items: Array.isArray((saved as SubscriptionsStore)?.items)
                    ? (saved as SubscriptionsStore).items.filter(
                          (item) => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.url === 'string' && [0, 1, 6, 24].includes(item.intervalHours)
                      )
                    : []
            })
        }
    )
);
export default useSubscriptionStore;
