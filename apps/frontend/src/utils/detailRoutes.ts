import type { TmdbMediaType } from '@daoyingtv/shared';

interface TmdbResumeDetails {
    site: string;
    vodId: string;
    seasonNumber?: number;
}

/** 生成 TMDB 详情地址；仅续播需要附带播放器来源与季数。 */
export function tmdbDetailPath(id: number, mediaType: TmdbMediaType, resume?: TmdbResumeDetails): string {
    const path = `/detail/tmdb/${id}`;
    if (!resume) return `${path}?mediaType=${mediaType}`;
    const params = new URLSearchParams({ site: resume.site, resume: '1', mediaType, vodId: resume.vodId });
    if (mediaType === 'tv') params.set('season', String(resume.seasonNumber ?? 1));
    return `${path}?${params}`;
}

interface CmsDetailOptions {
    resume?: true;
    episode?: string;
}

/** 生成 CMS 详情地址；编号和来源必须独立编码，避免参杂查询分隔符。 */
export function cmsDetailPath(vodId: string | number, site: string, options?: CmsDetailOptions): string {
    const params = new URLSearchParams({ site });
    if (options?.resume) params.set('resume', '1');
    if (options?.episode) params.set('episode', options.episode);
    return `/detail/cms/${encodeURIComponent(String(vodId))}?${params}`;
}
