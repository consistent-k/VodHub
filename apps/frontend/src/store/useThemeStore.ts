import store from 'store2';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { ThemeId } from '@/themes';
import { DEFAULT_THEME, parseThemeId } from '@/themes';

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
            name: 'vod_next_theme_storage',
            merge: (persisted, current) => ({
                ...current,
                themeId: parseThemeId((persisted as { themeId?: unknown } | undefined)?.themeId) ?? current.themeId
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
