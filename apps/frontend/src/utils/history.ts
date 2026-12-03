import type { DetailData } from '@/types';
import type { PlaybackIdentity, ViewingHistoryItem } from '@/types/history';

/** 区分 CMS 来源身份与 TMDB 媒体身份。 */
export const getHistoryId = (site: string, vodId: string, identity?: PlaybackIdentity): string =>
    JSON.stringify(
        identity
            ? ['tmdb', identity.mediaType, identity.tmdbId, ...(identity.mediaType === 'tv' && identity.seasonNumber !== undefined && identity.seasonNumber !== 1 ? [identity.seasonNumber] : [])]
            : ['cms', site, vodId]
    );

/** 只在能够明确匹配线路和剧集时恢复进度，禁止按数组下标套用。 */
export function resolveHistoryEpisode(detail: DetailData, history?: ViewingHistoryItem) {
    const fallback = detail.vod_play_list.find((list) => list.urls.length > 0);
    const playlist = history && detail.vod_play_list.find((list) => list.name === history.playlistName);
    const byUrl = playlist?.urls.find((episode) => episode.url === history?.episodeUrl);
    const byName = playlist?.urls.filter((episode) => episode.name === history?.episodeName) || [];
    const episode = byUrl || (byName.length === 1 ? byName[0] : undefined);
    return {
        playlist: episode ? playlist : fallback,
        episode: episode || fallback?.urls[0],
        position: episode && !history?.completed && history?.progressSupported ? history.position : 0,
        missing: Boolean(history && !episode)
    };
}

export function getHistoryPath(item: ViewingHistoryItem): string {
    const params = new URLSearchParams({ site: item.site, resume: '1' });
    if (item.identity) {
        params.set('mediaType', item.identity.mediaType);
        params.set('vodId', item.vodId);
        if (item.identity.mediaType === 'tv') params.set('season', String(item.identity.seasonNumber ?? 1));
        return `/detail/tmdb/${item.identity.tmdbId}?${params}`;
    }
    return `/detail/cms/${encodeURIComponent(item.vodId)}?${params}`;
}

export function formatPlaybackTime(seconds: number): string {
    const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    const hours = Math.floor(safe / 3600);
    return `${hours ? `${hours}:` : ''}${String(Math.floor(safe / 60) % 60).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

/** 仅匹配单一且明确的集数标记，避免将番外或多个数字的名称当成正片。 */
export const episodeNumberOf = (name: string): number | undefined => {
    const match = name.trim().match(/^(?:第)?0*(\d+)(?:集|话|期)?$/);
    return match ? Number(match[1]) : undefined;
};
