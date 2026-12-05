import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { LOCAL_PERSISTENCE } from '@/constant/localPersistence';

interface SettingStore {
    site_name: string;
    current_site: string;
    updateSetting: (setting: Partial<Pick<SettingStore, 'site_name' | 'current_site'>>) => void;
}

const useSettingStore = create<SettingStore>()(
    persist(
        (set) => ({
            site_name: '',
            current_site: '',
            updateSetting: (setting) => set(setting)
        }),
        {
            ...LOCAL_PERSISTENCE.settings,
            partialize: (state) => ({
                site_name: state.site_name,
                current_site: state.current_site
            })
        }
    )
);

export default useSettingStore;
