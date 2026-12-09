import { API_BASE_PATH } from '@daoyingtv/shared';
import type { MatchRequest, MatchSummary, SourceInput, SourceMatchResult, TmdbMediaItem } from '@daoyingtv/shared';

import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import { apiFetch } from '@/utils/request/siteAccess';
import { toSourceRef } from '@/utils/sourceRef';
const getSourcesFromStore = (): SourceInput[] => {
    const store = useVideoSourcesStore.getState();
    return store.videoSources
        .filter((s) => s.enabled)
        .map((s) => ({
            id: toSourceRef(s.id),
            url: s.url,
            name: s.name
        }));
};

const buildMatchRequest = (item: TmdbMediaItem, seasonNumber?: number): MatchRequest => ({
    seasonNumber,
    tmdbId: item.id,
    mediaType: item.mediaType,
    title: item.title,
    originalTitle: item.originalTitle,
    year: item.releaseDate ? Number(item.releaseDate.slice(0, 4)) : undefined,
    sources: getSourcesFromStore()
});

/** SSE stream match: call onMatch for each source result, returns abort function */
export function matchStream(
    item: TmdbMediaItem,
    callbacks: {
        onMatch: (result: SourceMatchResult) => void;
        onComplete: (summary: MatchSummary) => void;
        onError: (error: Error) => void;
    },
    seasonNumber?: number
): () => void {
    const sources = getSourcesFromStore();
    if (sources.length === 0) {
        callbacks.onComplete({ totalSources: 0, matchedSources: 0, totalResults: 0 });
        return () => {};
    }

    const controller = new AbortController();
    const body = buildMatchRequest(item, seasonNumber);

    apiFetch(`${API_BASE_PATH}/match/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal
    })
        .then(async (response) => {
            if (!response.ok || !response.body) {
                callbacks.onError(new Error(`HTTP ${response.status}`));
                return;
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            const processLine = (line: string) => {
                if (!controller.signal.aborted && line.startsWith('data: ')) {
                    const data = line.slice(6);
                    try {
                        const parsed = JSON.parse(data);
                        if (parsed.sourceId !== undefined) {
                            callbacks.onMatch(parsed as SourceMatchResult);
                        } else if (parsed.totalSources !== undefined) {
                            callbacks.onComplete(parsed as MatchSummary);
                        } else if (parsed.error) {
                            callbacks.onError(new Error(parsed.error));
                        }
                    } catch {
                        // skip unparseable data
                    }
                }
            };

            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || '';

                    for (const line of lines) {
                        processLine(line);
                    }
                }

                if (buffer.trim()) {
                    processLine(buffer);
                }
            } catch (error) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    callbacks.onError(error instanceof Error ? error : new Error(String(error)));
                }
            }
        })
        .catch((error) => {
            if (error instanceof Error && error.name !== 'AbortError') {
                callbacks.onError(error);
            }
        });

    return () => controller.abort();
}
