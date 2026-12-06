import type { CmsMatchResult } from '@daoyingtv/shared';

import type { SearcherResult } from './types';

interface MatchInput {
    title: string;
    originalTitle: string;
    year?: number;
    seasonNumber?: number;
    sourceId: string;
    sourceName: string;
    sourceResult: SearcherResult;
}

const normalize = (s: string): string => s.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

const chineseNumber = (text: string): number => {
    if (/^\d+$/.test(text)) return Number(text);
    const nums: Record<string, number> = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
    if (text.includes('十')) {
        const [a, b] = text.split('十');
        return (nums[a] || 1) * 10 + (nums[b] || 0);
    }
    return nums[text] || 0;
};
const seasonPattern = /第([零一二两三四五六七八九十\d]+)季|\bS(\d{1,3})(?:\b|E\d)|\bSeason\s*(\d{1,3})\b/iu;
export const getSeasonNumber = (name: string): number | undefined => {
    const match = name.match(seasonPattern);
    return match ? chineseNumber(match[1] || match[2] || match[3]) : undefined;
};
const stripSeason = (name: string): string => name.replace(seasonPattern, '');

const jaccard = (a: string, b: string): number => {
    const setA = new Set([...a]);
    const setB = new Set([...b]);
    const intersection = [...setA].filter((x) => setB.has(x)).length;
    const union = new Set([...setA, ...setB]).size;
    return union > 0 ? intersection / union : 0;
};

export function matchSource(input: MatchInput): { sourceId: string; sourceName: string; results: CmsMatchResult[] } {
    const titleNorm = normalize(stripSeason(input.title));
    const origNorm = normalize(stripSeason(input.originalTitle));
    const results: CmsMatchResult[] = [];

    for (const item of input.sourceResult.rawList) {
        const season = getSeasonNumber(item.vod_name);
        if (input.seasonNumber !== undefined && (season !== undefined ? season !== input.seasonNumber : input.seasonNumber !== 1)) continue;
        const nameNorm = normalize(input.seasonNumber !== undefined ? stripSeason(item.vod_name) : item.vod_name);
        if (!nameNorm || !titleNorm) continue;
        let score = 0;

        // Level 1: exact match
        if (nameNorm === titleNorm || (origNorm && nameNorm === origNorm)) {
            score = 100;
            // Level 2: one contains the other
        } else if (nameNorm.includes(titleNorm) || titleNorm.includes(nameNorm) || (origNorm && (nameNorm.includes(origNorm) || origNorm.includes(nameNorm)))) {
            score = 80;
            // Level 3: Jaccard similarity
        } else {
            const jScore = jaccard(nameNorm, titleNorm);
            if (jScore >= 0.7) {
                score = Math.round(jScore * 70);
            }
        }

        if (score > 0) {
            results.push({
                vod_id: item.vod_id,
                vod_name: item.vod_name,
                vod_pic: item.vod_pic,
                site: input.sourceId,
                sourceName: input.sourceName
            });
        }
    }

    return {
        sourceId: input.sourceId,
        sourceName: input.sourceName,
        results
    };
}
