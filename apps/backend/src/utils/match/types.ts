export interface SearcherResult {
    sourceId: string;
    sourceName: string;
    rawList: Array<{
        vod_id: number;
        vod_name: string;
        vod_pic: string;
        vod_year?: string;
    }>;
}
