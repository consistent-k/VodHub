import type { CreateVideoSourceInput, ImportMode, ImportVideoSourceItem, UpdateVideoSourceInput, VideoSource } from '@daoyingtv/shared/types/video-source';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { LOCAL_PERSISTENCE } from '@/constant/localPersistence';

// 安全的ID生成器：支持非安全上下文（HTTP/LAN环境）
const generateId = (): string => {
    try {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }
    } catch {
        // 在非安全上下文中 crypto.randomUUID 会抛出异常
    }
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
};

const normalizeUrl = (url: string): string => {
    try {
        return new URL(url.trim()).href.replace(/\/+$/, '');
    } catch {
        return url.trim().replace(/\/+$/, '');
    }
};

const dedupByUrl = (sources: VideoSource[]): VideoSource[] => {
    const map = new Map<string, VideoSource>();
    for (const source of sources) {
        map.set(normalizeUrl(source.url), source);
    }
    return Array.from(map.values());
};

interface VideoSourcesStore {
    syncSubscription: (id: string, items: ImportVideoSourceItem[]) => void;
    videoSources: VideoSource[];
    isLoading: boolean;
    error: string | null;

    getVideoSourceById: (id: string) => VideoSource | undefined;
    addVideoSource: (input: CreateVideoSourceInput) => Promise<VideoSource>;
    updateVideoSource: (input: UpdateVideoSourceInput) => Promise<VideoSource>;
    deleteVideoSource: (id: string) => Promise<void>;
    toggleVideoSource: (id: string) => Promise<void>;
    importVideoSources: (items: ImportVideoSourceItem[], mode?: ImportMode) => { imported: number };

    clearError: () => void;
    clearVideoSources: () => void;
    reorderSources: (ids: string[]) => void;
}

const useVideoSourcesStore = create<VideoSourcesStore>()(
    persist(
        (set, get) => ({
            videoSources: [],
            syncSubscription: (id, items) =>
                set((state) => {
                    const now = new Date().toISOString();
                    const existing = state.videoSources.filter((source) => source.subscriptionId === id);
                    const occupied = new Set(state.videoSources.filter((source) => source.subscriptionId !== id).map((source) => normalizeUrl(source.url)));
                    const incoming = new Map(items.filter((item) => !occupied.has(normalizeUrl(item.url))).map((item) => [normalizeUrl(item.url), item]));
                    const updated = state.videoSources.flatMap((source) => {
                        if (source.subscriptionId !== id) return [source];
                        const item = incoming.get(normalizeUrl(source.url));
                        if (!item) return [];
                        incoming.delete(normalizeUrl(source.url));
                        return [{ ...source, name: item.name, url: item.url, description: item.description || '', updatedAt: now }];
                    });
                    for (const item of incoming.values()) {
                        const old = existing.find((source) => normalizeUrl(source.url) === normalizeUrl(item.url));
                        updated.push({ ...item, id: old?.id || generateId(), enabled: old?.enabled ?? item.enabled ?? true, createdAt: old?.createdAt || now, updatedAt: now, subscriptionId: id });
                    }
                    return { videoSources: updated };
                }),
            reorderSources: (ids) =>
                set((state) => {
                    const rank = new Map(ids.map((id, index) => [id, index]));
                    return { videoSources: [...state.videoSources].sort((a, b) => (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity)) };
                }),
            isLoading: false,
            error: null,

            getVideoSourceById: (id) => {
                return get().videoSources.find((source) => source.id === id);
            },

            addVideoSource: async (input) => {
                set({ isLoading: true, error: null });
                try {
                    const newSource: VideoSource = {
                        id: generateId(),
                        name: input.name,
                        url: input.url,
                        description: input.description || '',
                        enabled: input.enabled ?? true,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };

                    set((state) => ({
                        videoSources: [...state.videoSources, newSource],
                        isLoading: false
                    }));

                    return newSource;
                } catch (error) {
                    set({
                        error: error instanceof Error ? error.message : '添加视频源失败',
                        isLoading: false
                    });
                    throw error;
                }
            },

            updateVideoSource: async (input) => {
                set({ isLoading: true, error: null });
                try {
                    const existingSource = get().videoSources.find((source) => source.id === input.id);
                    if (!existingSource) {
                        throw new Error('视频源未找到');
                    }
                    if (existingSource.subscriptionId && (input.name !== undefined || input.url !== undefined || input.description !== undefined))
                        throw new Error('订阅源的内容由订阅更新，请在订阅管理中刷新');

                    const updatedSource: VideoSource = {
                        ...existingSource,
                        name: input.name ?? existingSource.name,
                        url: input.url ?? existingSource.url,
                        description: input.description ?? existingSource.description,
                        enabled: input.enabled ?? existingSource.enabled,
                        updatedAt: new Date().toISOString()
                    };

                    set((state) => ({
                        videoSources: state.videoSources.map((source) => (source.id === input.id ? updatedSource : source)),
                        isLoading: false
                    }));

                    return updatedSource;
                } catch (error) {
                    set({
                        error: error instanceof Error ? error.message : '更新视频源失败',
                        isLoading: false
                    });
                    throw error;
                }
            },

            deleteVideoSource: async (id) => {
                set({ isLoading: true, error: null });
                try {
                    const source = get().videoSources.find((s) => s.id === id);
                    if (!source) {
                        throw new Error('视频源未找到');
                    }
                    if (source.subscriptionId) throw new Error('请从订阅管理移除所属订阅');

                    set((state) => ({
                        videoSources: state.videoSources.filter((source) => source.id !== id),
                        isLoading: false
                    }));
                } catch (error) {
                    set({
                        error: error instanceof Error ? error.message : '删除视频源失败',
                        isLoading: false
                    });
                    throw error;
                }
            },

            toggleVideoSource: async (id) => {
                const source = get().getVideoSourceById(id);
                if (!source) {
                    throw new Error('视频源未找到');
                }
                await get().updateVideoSource({ id, enabled: !source.enabled });
            },

            importVideoSources: (items, mode = 'merge') => {
                for (const item of items) {
                    if (
                        !item ||
                        typeof item.name !== 'string' ||
                        !item.name.trim() ||
                        typeof item.url !== 'string' ||
                        (item.enabled !== undefined && typeof item.enabled !== 'boolean') ||
                        (item.description !== undefined && typeof item.description !== 'string')
                    ) {
                        throw new Error('每条视频源需要名称和有效的 HTTP 地址');
                    }
                    const url = new URL(item.url);
                    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('视频源地址仅支持 HTTP 或 HTTPS');
                }
                const now = new Date().toISOString();

                // 将导入项转换为 VideoSource，生成新 ID
                const newSources: VideoSource[] = items.map((item) => ({
                    id: generateId(),
                    name: item.name,
                    url: item.url,
                    description: item.description || '',
                    enabled: item.enabled ?? true,
                    createdAt: now,
                    updatedAt: now
                }));

                // 按 URL 去重（保留最后一个）
                const deduped = dedupByUrl(newSources);

                set((state) => {
                    if (mode === 'overwrite') {
                        const localUrls = new Set(deduped.map((item) => normalizeUrl(item.url)));
                        return { videoSources: [...deduped, ...state.videoSources.filter((source) => source.subscriptionId && !localUrls.has(normalizeUrl(source.url)))], isLoading: false };
                    }

                    // 合并模式：与已有源合并，同 URL 的旧源被替换
                    const merged = [...state.videoSources];
                    for (const newSource of deduped) {
                        const normalizedUrl = normalizeUrl(newSource.url);
                        const existingIndex = merged.findIndex((s) => normalizeUrl(s.url) === normalizedUrl);
                        if (existingIndex >= 0) {
                            merged[existingIndex] = { ...newSource, id: merged[existingIndex].id, createdAt: merged[existingIndex].createdAt };
                        } else {
                            merged.push(newSource);
                        }
                    }
                    return { videoSources: merged, isLoading: false };
                });

                return { imported: deduped.length };
            },

            clearError: () => set({ error: null }),

            clearVideoSources: () => set({ videoSources: [] })
        }),
        {
            ...LOCAL_PERSISTENCE.videoSources,
            merge: (saved, current) => {
                const restored = (saved as { videoSources?: unknown } | null)?.videoSources;
                if (!Array.isArray(restored)) return current;
                return {
                    ...current,
                    videoSources: restored.filter((source: unknown): source is VideoSource => {
                        if (!source || typeof source !== 'object') return false;
                        const entry = source as Partial<VideoSource>;
                        return typeof entry.id === 'string' && typeof entry.name === 'string' && typeof entry.url === 'string' && typeof entry.enabled === 'boolean';
                    })
                };
            },
            partialize: (state) => ({
                videoSources: state.videoSources
            })
        }
    )
);

export default useVideoSourcesStore;
