import { SUCCESS_CODE } from '@daoyingtv/shared';
import type { VideoSource } from '@daoyingtv/shared/types/video-source';
import { create } from 'zustand';

import { probeCmsSourceApi } from '@/services/daoyingtv';

interface HealthResult {
    url: string;
    status: 'checking' | 'online' | 'error' | 'timeout' | 'cancelled';
    latency?: number;
    checkedAt: number;
}
interface HealthStore {
    results: Record<string, HealthResult>;
    check: (sources: VideoSource[], signal: AbortSignal) => Promise<void>;
}
let checkVersion = 0;
const useSourceHealthStore = create<HealthStore>((set) => ({
    results: {},
    check: async (sources, signal) => {
        const version = ++checkVersion;
        let cursor = 0;
        const worker = async () => {
            while (!signal.aborted && cursor < sources.length) {
                const source = sources[cursor++];
                const start = performance.now();
                const write = (result: HealthResult) => {
                    if (version === checkVersion) set((state) => ({ results: { ...state.results, [source.id]: result } }));
                };
                write({ url: source.url, status: 'checking', checkedAt: Date.now() });
                try {
                    const res = await probeCmsSourceApi(source.url, signal);
                    if (signal.aborted) throw new Error('cancelled');
                    if (res.code !== SUCCESS_CODE || !Array.isArray(res.data)) throw new Error('invalid');
                    write({ url: source.url, status: 'online', latency: Math.round(performance.now() - start), checkedAt: Date.now() });
                } catch (error) {
                    write({ url: source.url, status: signal.aborted ? 'cancelled' : error instanceof Error && /timeout/i.test(error.message) ? 'timeout' : 'error', checkedAt: Date.now() });
                }
            }
        };
        await Promise.allSettled(Array.from({ length: Math.min(3, sources.length) }, worker));
    }
}));
export default useSourceHealthStore;
