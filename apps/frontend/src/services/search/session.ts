import type { SearchResult, SearchSession, SearchSource, SearchSourceState } from '@/types/search';

export function createSearchSession(query: string, sources: SearchSource[]): SearchSession {
    return {
        query,
        results: [],
        sources: sources.map((source) => ({ ...source, status: 'idle', page: 0, hasMore: true })),
        scrollY: 0
    };
}

export function resetSearchTasks(session: SearchSession, tasks: SearchSourceState[]): SearchSession {
    const sites = new Set(tasks.map((task) => task.site));
    return { ...session, sources: session.sources.map((source) => (sites.has(source.site) ? { ...source, status: 'idle', error: undefined } : source)) };
}

export function cancelPendingSearchTasks(session: SearchSession): SearchSession {
    return {
        ...session,
        sources: session.sources.map((source) => (source.status === 'loading' || source.status === 'idle' ? { ...source, status: 'cancelled' } : source))
    };
}

export function markSearchTaskLoading(session: SearchSession, site: string): SearchSession {
    return { ...session, sources: session.sources.map((source) => (source.site === site ? { ...source, status: 'loading' } : source)) };
}

const resultKey = (item: SearchResult): string => JSON.stringify([item.site, String(item.vod_id)]);

export function applySearchTaskResult(session: SearchSession, task: SearchSourceState, items: SearchResult[], error?: string): SearchSession {
    const seen = new Set(session.results.map(resultKey));
    const added = items.filter((item) => {
        const id = resultKey(item);
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
    });

    return {
        ...session,
        results: [...session.results, ...added],
        sources: session.sources.map((source) =>
            source.site === task.site ? { ...source, status: error ? 'error' : 'success', error, page: error ? task.page : task.page + 1, hasMore: error ? source.hasMore : added.length > 0 } : source
        )
    };
}
