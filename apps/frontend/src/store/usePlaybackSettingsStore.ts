import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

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
        name: 'vodhub-playback-settings',
        version: 1,
        storage: createJSONStorage(() => safeStorage),
        partialize: ({ mini, gestures, autoNext, rate }) => ({ mini, gestures, autoNext, rate }),
        merge: (saved, current) => {
            const value = saved as Partial<PlaybackSettings> | undefined;
            return {
                ...current,
                mini: value?.mini === true,
                gestures: value?.gestures === true,
                autoNext: value?.autoNext === true,
                rate: [0.5, 1, 1.25, 1.5, 2].includes(value?.rate || 0) ? value!.rate! : 1
            };
        }
    })
);
export default usePlaybackSettingsStore;
