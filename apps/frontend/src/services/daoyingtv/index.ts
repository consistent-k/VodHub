import { API_BASE_PATH, CMS_PROXY_HEADERS, CMS_PROXY_ROUTE } from '@daoyingtv/shared';
import type { CmsProxyAction } from '@daoyingtv/shared';
import type { ApiResponse, CategoryResponse, PublicAppConfig, TmdbDetailData, TmdbGenre, TmdbHomeData, TmdbSearchData, TmdbSeasonData } from '@daoyingtv/shared';

import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import { HomeData, HomeVodData, DetailData, PlayData, SearchData } from '@/types';
import request from '@/utils/request';
import type { BaseRequestConfig } from '@/utils/request';
import { sourceIdFromRef } from '@/utils/sourceRef';

const getCmsUrl = (site: string): string | undefined => {
    const id = sourceIdFromRef(site);
    return useVideoSourcesStore.getState().videoSources.find((source) => source.enabled && source.id === id)?.url;
};

export interface CategoryParams {
    id: string | number;
    page: number;
    limit: number;
    class?: string;
    area?: string;
    lang?: string;
    year?: string;
    order?: string;
}

interface PlayParams {
    url: string;
    parse_urls: string[];
}

interface SearchParams {
    keyword: string;
    page: number;
}

export const configApi = () => {
    return request.get<PublicAppConfig>(``, {
        customPreFix: `${API_BASE_PATH}/config`
    });
};

type CmsRequestOptions = Pick<BaseRequestConfig, 'params' | 'signal' | 'timeout'>;

function requestCms<T>(target: string, action: CmsProxyAction, { bypassCache, ...config }: CmsRequestOptions & { bypassCache?: boolean } = {}): Promise<T> {
    return request.get<T>(CMS_PROXY_ROUTE, {
        ...config,
        headers: { [CMS_PROXY_HEADERS.target]: target, [CMS_PROXY_HEADERS.action]: action, ...(bypassCache ? { 'Cache-Control': 'no-cache' } : {}) }
    });
}

async function requestSite<T>(site: string, action: CmsProxyAction, config?: CmsRequestOptions): Promise<T> {
    const target = getCmsUrl(site);
    if (!target) throw new Error('CMS source not found');
    return requestCms<T>(target, action, config);
}

export const homeApi = (site: string) => requestSite<ApiResponse<HomeData[]>>(site, 'home');

export const homeVodApi = (site: string) => requestSite<ApiResponse<HomeVodData[]>>(site, 'homeVod');

export const categoryApi = (site: string, params: CategoryParams, config?: Pick<BaseRequestConfig, 'signal' | 'timeout'>) => requestSite<CategoryResponse>(site, 'category', { ...config, params });

export const detailApi = (site: string, params: { id: string | number }) => requestSite<ApiResponse<DetailData[]>>(site, 'detail', { params });

export const playApi = (site: string, params: PlayParams, config?: Pick<BaseRequestConfig, 'signal' | 'timeout'>) => requestSite<ApiResponse<PlayData[]>>(site, 'play', { ...config, params });

export const searchApi = (site: string, params: SearchParams, config?: Pick<BaseRequestConfig, 'signal' | 'timeout'>) => requestSite<ApiResponse<SearchData[]>>(site, 'search', { ...config, params });

/** 健康检查使用显式目标，也能测试禁用的来源，且不读写缓存。 */
export const probeCmsSourceApi = (target: string, signal: AbortSignal) => requestCms<ApiResponse<HomeData[]>>(target, 'home', { bypassCache: true, signal, timeout: 8000 });

export const tmdbHomeApi = () => {
    return request.get<ApiResponse<TmdbHomeData | null>>(`/home`, {
        customPreFix: `${API_BASE_PATH}/tmdb`
    });
};

export const tmdbSearchApi = (params: { query: string; page?: number }, config?: Pick<BaseRequestConfig, 'signal' | 'timeout'>) => {
    return request.get<ApiResponse<TmdbSearchData | null>>(`/search`, {
        customPreFix: `${API_BASE_PATH}/tmdb`,
        ...config,
        params
    });
};

export const tmdbDetailApi = (params: { id: number; mediaType: 'movie' | 'tv' }, config?: Pick<BaseRequestConfig, 'signal' | 'timeout'>) => {
    return request.get<ApiResponse<TmdbDetailData | null>>(`/detail`, {
        customPreFix: `${API_BASE_PATH}/tmdb`,
        ...config,
        params
    });
};

export interface DiscoverParams {
    mediaType: 'movie' | 'tv';
    genre?: string;
    year?: string;
    country?: string;
    rating?: string;
    sort?: string;
    page?: number;
}
export const tmdbDiscoverApi = (params: DiscoverParams, signal?: AbortSignal) =>
    request.get<ApiResponse<TmdbSearchData | null>>('/discover', { customPreFix: `${API_BASE_PATH}/tmdb`, params, signal });
export const tmdbGenresApi = (mediaType: 'movie' | 'tv', signal?: AbortSignal) =>
    request.get<ApiResponse<TmdbGenre[] | null>>('/discover/genres', { customPreFix: `${API_BASE_PATH}/tmdb`, params: { mediaType }, signal });
export const tmdbSeasonApi = (id: number, season: number, signal?: AbortSignal) =>
    request.get<ApiResponse<TmdbSeasonData | null>>('/season', { customPreFix: `${API_BASE_PATH}/tmdb`, params: { id, season }, signal });
