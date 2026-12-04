import type { PlaybackIdentity } from '@/types/history';

export type WatchStatus = 'planned' | 'watching' | 'completed';

export interface FavoriteTarget {
    id: string;
    title: string;
    posterUrl: string;
    site?: string;
    vodId?: string;
    identity?: PlaybackIdentity;
}

export interface FavoriteItem extends FavoriteTarget {
    status: WatchStatus;
    addedAt: number;
    updatedAt: number;
}

export const WATCH_STATUS_LABELS: Record<WatchStatus, string> = { planned: '想看', watching: '在看', completed: '看完' };
