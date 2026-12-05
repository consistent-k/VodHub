import store from 'store2';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { LOCAL_PERSISTENCE } from '@/constant/localPersistence';
import type { ThemeId } from '@/themes';
import { DEFAULT_THEME, resolveThemeId } from '@/themes';

interface ThemeStore {
    themeId: ThemeId;
    setThemeId: (themeId: ThemeId) => void;
}

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set) => ({
            themeId: DEFAULT_THEME,
            setThemeId: (themeId: ThemeId) => set({ themeId })
        }),
        {
            ...LOCAL_PERSISTENCE.theme,
            merge: (persisted, current) => ({
                ...current,
                themeId: resolveThemeId((persisted as { themeId?: unknown } | undefined)?.themeId)
            }),
            storage: {
                getItem: (name) => {
                    return store.get(name);
                },
                setItem: (name, value) => {
                    store.set(name, value);
                },
                removeItem: (name) => store.remove(name)
            }
        }
    )
);
