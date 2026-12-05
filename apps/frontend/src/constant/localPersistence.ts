/** 浏览器持久化键与 envelope 版本；普通 store 和完整恢复共用。 */
export const LOCAL_PERSISTENCE = {
    videoSources: { name: 'vodhub-video-sources-store', version: 0 },
    subscriptions: { name: 'vodhub-source-subscriptions', version: 1 },
    favorites: { name: 'vodhub-favorites', version: 1 },
    viewingHistory: { name: 'vodhub-viewing-history', version: 1 },
    searchHistory: { name: 'vodhub-search-history', version: 1 },
    settings: { name: 'vod_next_setting', version: 0 },
    playback: { name: 'vodhub-playback-settings', version: 1 },
    theme: { name: 'vod_next_theme_storage', version: 0 }
} as const;

// 侧栏历史格式是裸布尔字符串，不使用 Zustand envelope。
export const SIDEBAR_EXPANDED_KEY = 'vodhub-sidebar-expanded';
export const VIEWING_HISTORY_LIMIT = 100;
export const SEARCH_HISTORY_LIMIT = 20;
