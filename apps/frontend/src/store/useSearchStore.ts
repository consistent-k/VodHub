import { create } from 'zustand';

import type { SearchSession } from '@/types/search';

interface SearchStore {
    sessions: Record<string, SearchSession>;
    createSession: (key: string, session: SearchSession) => void;
    updateSession: (key: string, update: (session: SearchSession) => SearchSession) => void;
}

const useSearchStore = create<SearchStore>((set) => ({
    sessions: {},
    createSession: (key, session) =>
        set((state) => {
            const entries = Object.entries(state.sessions)
                .filter(([entryKey]) => entryKey !== key)
                .slice(-7);
            return { sessions: { ...Object.fromEntries(entries), [key]: session } };
        }),
    updateSession: (key, update) => set((state) => (state.sessions[key] ? { sessions: { ...state.sessions, [key]: update(state.sessions[key]) } } : state))
}));

export default useSearchStore;
