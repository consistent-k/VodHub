import type { VideoSource } from '@vodhub/shared/types/video-source';

import type { ThemeId } from '@/themes';
import type { FavoriteItem } from '@/types/favorites';
import type { ViewingHistoryItem } from '@/types/history';
import type { SourceSubscription } from '@/types/subscriptions';

/** 可跨设备迁移的本地数据白名单。 */
export interface BackupData {
    sources: VideoSource[];
    subscriptions: SourceSubscription[];
    favorites: FavoriteItem[];
    history: { enabled: boolean; items: ViewingHistoryItem[] };
    searches: string[];
    settings: { site_name: string; current_site: string };
    playback: { mini: boolean; gestures: boolean; autoNext: boolean; rate: number };
    theme: ThemeId;
    sidebarExpanded: boolean;
}

export interface LocalBackup {
    app: 'VodNext';
    version: 1;
    createdAt: string;
    data: BackupData;
}

export type BackupImportMode = 'merge' | 'replace';
