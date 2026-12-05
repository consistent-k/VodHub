export interface Namespace {
    name: string;
    url?: string;
    description?: string;
}

export interface FilterItem {
    label: string;
    value: string;
}

export interface Filter {
    type: 'area' | 'lang' | 'year' | 'class' | 'order';
    children: FilterItem[];
}

export interface HomeData {
    type_id: string | number;
    type_name: string;
    filters: Filter[];
}

export interface HomeVodData {
    vod_id: number | string;
    vod_name: string;
    vod_pic: string;
    vod_pic_thumb: string;
    vod_remarks: string;
    type_id: number | string;
    type_name: string;
}

export interface CategoryVodData {
    vod_id: number | string;
    vod_name: string;
    vod_pic: string;
    vod_remarks: string;
}

export interface VodPlayUrl {
    name: string;
    url: string;
}

export interface VodPlayList {
    name: string;
    urls: VodPlayUrl[];
    parse_urls?: string[];
}

export interface DetailData {
    type_name?: string;
    vod_id: number | string;
    vod_name: string;
    vod_pic: string;
    vod_remarks: string;
    vod_year: string;
    vod_area: string;
    vod_actor: string;
    vod_director: string;
    vod_content: string;
    vod_play_list: VodPlayList[];
}

export interface PlayData {
    play_type: string;
    play_url: string;
}

export interface SearchData {
    /** 来源提供的年份；缺失时不据此合并同名作品。 */
    vod_year?: string;
    type_id?: number | string;
    type_name?: string;
    vod_id: number | string;
    vod_name: string;
    vod_pic: string;
    vod_remarks: string;
}

export interface ApiResponse<T> {
    code: number;
    message: string;
    data: T;
}

/** CMS 上游分页信息，经后端统一为数字。 */
export interface PaginationData {
    page: number;
    page_size: number;
    page_count: number;
    total: number;
}

export interface CategoryResponse extends ApiResponse<CategoryVodData[]> {
    pagination?: PaginationData;
}

/** Public capability flags; credentials remain on the server. */
export interface PublicAppConfig {
    tmdb: {
        enabled: boolean;
        hasToken: boolean;
    };
}
