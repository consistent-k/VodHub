import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LOCAL_PERSISTENCE } from '@/constant/localPersistence';
import { PLAYBACK_RATES } from '@/constant/playback';
import { safeStorage } from '@/utils/safeStorage';

interface PlaybackSettings {
    mini: boolean;
    gestures: boolean;
    autoNext: boolean;
    rate: number;
    update: (value: Partial<Pick<PlaybackSettings, 'mini' | 'gestures' | 'autoNext' | 'rate'>>) => void;
}
const usePlaybackSettingsStore = create<PlaybackSettings>()(
    persist((set) => ({ mini: false, gestures: false, autoNext: false, rate: 1, update: (value) => set(value) }), {
        ...LOCAL_PERSISTENCE.playback,
        storage: createJSONStorage(() => safeStorage),
        partialize: ({ mini, gestures, autoNext, rate }) => ({ mini, gestures, autoNext, rate }),
        merge: (saved, current) => {
            const value = saved as Partial<PlaybackSettings> | undefined;
            const rate = value?.rate ?? 1;
            return {
                ...current,
                mini: value?.mini === true,
                gestures: value?.gestures === true,
                autoNext: value?.autoNext === true,
                rate: PLAYBACK_RATES.some((option) => option === rate) ? rate : 1
            };
        }
    })
);
export default usePlaybackSettingsStore;
