import { SUCCESS_CODE } from '@daoyingtv/shared';

import { searchApi } from '@/services/daoyingtv';
import type { SearchResult, SearchSourceState } from '@/types/search';

/** 按源限制并发并逐步返回结果，取消会中止正在执行和排队的请求。 */
export async function searchSourcesApi(
    query: string,
    sources: SearchSourceState[],
    signal: AbortSignal,
    onStart: (site: string) => void,
    onResult: (source: SearchSourceState, items: SearchResult[], error?: string) => void
): Promise<void> {
    let cursor = 0;
    const worker = async () => {
        while (!signal.aborted && cursor < sources.length) {
            const source = sources[cursor++];
            onStart(source.site);
            try {
                const response = await searchApi(source.site, { keyword: query, page: source.page + 1 }, { signal, timeout: 15000 });
                if (signal.aborted) return;
                if (response.code !== SUCCESS_CODE || !Array.isArray(response.data)) throw new Error(response.message || '视频源返回异常');
                onResult(
                    source,
                    response.data.map((item) => ({ ...item, site: source.site, sourceName: source.name }))
                );
            } catch (error) {
                if (signal.aborted) return;
                const timedOut = error instanceof Error && /timeout/i.test(error.message);
                onResult(source, [], timedOut ? '请求超时' : '请求失败');
            }
        }
    };
    await Promise.allSettled(Array.from({ length: Math.min(4, sources.length) }, worker));
}
