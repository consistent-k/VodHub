import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { LOCAL_PERSISTENCE } from '@/constant/localPersistence';

interface SettingStore {
    current_site: string;
    updateSetting: (setting: Partial<Pick<SettingStore, 'current_site'>>) => void;
}

const useSettingStore = create<SettingStore>()(
    persist(
        (set) => ({
            current_site: '',
            updateSetting: (setting) => set(setting)
        }),
        {
            ...LOCAL_PERSISTENCE.settings,
            partialize: (state) => ({ current_site: state.current_site }),
            merge: (persisted, current) =>
                persisted && typeof persisted === 'object' && 'current_site' in persisted && typeof persisted.current_site === 'string' ? { ...current, current_site: persisted.current_site } : current
        }
    )
);

export default useSettingStore;
