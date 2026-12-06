/** 浏览器持久化键与 envelope 版本；普通 store 和完整恢复共用。 */
export const LOCAL_PERSISTENCE = {
    videoSources: { name: 'daoyingtv-video-sources-store', version: 0 },
    subscriptions: { name: 'daoyingtv-source-subscriptions', version: 1 },
    favorites: { name: 'daoyingtv-favorites', version: 1 },
    viewingHistory: { name: 'daoyingtv-viewing-history', version: 1 },
    searchHistory: { name: 'daoyingtv-search-history', version: 1 },
    settings: { name: 'daoyingtv-settings', version: 0 },
    playback: { name: 'daoyingtv-playback-settings', version: 1 },
    theme: { name: 'daoyingtv-theme', version: 0 }
} as const;

// 侧栏历史格式是裸布尔字符串，不使用 Zustand envelope。
export const SIDEBAR_EXPANDED_KEY = 'daoyingtv-sidebar-expanded';
export const VIEWING_HISTORY_LIMIT = 100;
export const SEARCH_HISTORY_LIMIT = 20;

export const LOCAL_BACKUP_FORMAT = { app: 'DaoYingTV', version: 2 } as const;
