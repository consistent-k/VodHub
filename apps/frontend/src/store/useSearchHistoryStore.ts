import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { safeStorage } from '@/utils/safeStorage';

interface SearchHistory {
    queries: string[];
    add: (query: string) => void;
    clear: () => void;
}
const useSearchHistoryStore = create<SearchHistory>()(
    persist(
        (set) => ({
            queries: [],
            add: (query) => {
                const value = query.trim();
                if (value) set((state) => ({ queries: [value, ...state.queries.filter((item) => item !== value)].slice(0, 20) }));
            },
            clear: () => set({ queries: [] })
        }),
        {
            name: 'vodhub-search-history',
            version: 1,
            storage: createJSONStorage(() => safeStorage),
            partialize: ({ queries }) => ({ queries }),
            merge: (saved, current) => ({
                ...current,
                queries: Array.isArray((saved as SearchHistory)?.queries) ? (saved as SearchHistory).queries.filter((q) => typeof q === 'string' && q.trim()).slice(0, 20) : []
            })
        }
    )
);
export default useSearchHistoryStore;
