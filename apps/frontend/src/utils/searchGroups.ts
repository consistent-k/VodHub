import type { SearchResult } from '@/types/search';

/** 完整标题、已知年份与类别共同匹配，不移除季数或解说等版本信息。 */
export function searchIdentity(item: Pick<SearchResult, 'vod_name' | 'vod_year' | 'type_name'>): string | undefined {
    const title = item.vod_name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
    const year = String(item.vod_year || '').trim();
    const type = item.type_name || '';
    if (!title || !/^(19|20)\d{2}$/.test(year) || /解说|预告|花絮|片段/.test(`${title} ${type}`)) return;
    const kind = /短剧/.test(type)
        ? 'short'
        : /综艺/.test(type)
          ? 'variety'
          : /纪录/.test(type)
            ? 'documentary'
            : /动漫/.test(type)
              ? 'anime'
              : /剧|电视/.test(type)
                ? 'tv'
                : /片|电影/.test(type)
                  ? 'movie'
                  : undefined;
    if (kind) return JSON.stringify([title, year, kind]);
}

export interface SearchGroup {
    key: string;
    name: string;
    poster: string;
    year?: string;
    remarks: string;
    items: SearchResult[];
}

/** 保留首个来源的顺序；缺失身份信息的结果独立呈现。 */
export function groupSearchResults(results: SearchResult[], sourceOrder: string[] = []): SearchGroup[] {
    const groups = new Map<string, SearchGroup>();
    const seen = new Set<string>();
    for (const item of results) {
        const itemKey = JSON.stringify([item.site, String(item.vod_id)]);
        if (seen.has(itemKey)) continue;
        seen.add(itemKey);
        const key = searchIdentity(item) || itemKey;
        const group = groups.get(key);
        if (group) {
            group.items.push(item);
            if (!group.poster) group.poster = item.vod_pic;
            if (group.remarks !== item.vod_remarks) group.remarks = '';
        } else groups.set(key, { key, name: item.vod_name, poster: item.vod_pic, year: item.vod_year, remarks: item.vod_remarks, items: [item] });
    }
    const rank = new Map(sourceOrder.map((site, index) => [site, index]));
    return [...groups.values()].map((group) => ({ ...group, items: group.items.sort((a, b) => (rank.get(a.site) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.site) ?? Number.MAX_SAFE_INTEGER)) }));
}

/** 同片聚合中的单个来源详情地址。 */
export function sourceDetailPath(item: SearchResult): string {
    return `/detail/cms/${encodeURIComponent(String(item.vod_id))}?site=${encodeURIComponent(item.site)}`;
}
