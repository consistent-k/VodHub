import type { SearchData } from '@/types';

export interface SearchSource {
    site: string;
    name: string;
    url: string;
}

export interface SearchSourceState extends SearchSource {
    status: 'idle' | 'loading' | 'success' | 'error' | 'cancelled';
    page: number;
    hasMore: boolean;
    error?: string;
}

export interface SearchResult extends SearchData {
    site: string;
    sourceName: string;
}

export interface SearchSession {
    query: string;
    results: SearchResult[];
    sources: SearchSourceState[];
    scrollY: number;
}
