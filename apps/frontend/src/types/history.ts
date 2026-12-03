export interface PlaybackIdentity {
    seasonNumber?: number;
    tmdbId: number;
    mediaType: 'movie' | 'tv';
    title: string;
    posterUrl: string;
}

export interface ViewingHistoryItem {
    id: string;
    site: string;
    vodId: string;
    sourceName: string;
    title: string;
    posterUrl: string;
    playlistName: string;
    episodeName: string;
    episodeUrl: string;
    position: number;
    duration: number;
    completed: boolean;
    progressSupported: boolean;
    updatedAt: number;
    identity?: PlaybackIdentity;
}

export interface PlaybackProgress {
    position: number;
    duration: number;
    completed: boolean;
}
