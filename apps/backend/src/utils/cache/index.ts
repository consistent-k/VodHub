import { createKeyvNonBlocking } from '@keyv/redis';
import { Keyv, KeyvMemoryAdapter } from 'keyv';
import { createLRU } from 'lru.min';

import { config } from '@/config';
import logger from '@/utils/logger';

const MAX_MEMORY_ENTRIES = 5000;
const REDIS_CONNECTION_TIMEOUT_MS = 500;
const REDIS_NAMESPACE = 'daoyingtv-cache-v1';

const memory = new Keyv<string>({
    store: new KeyvMemoryAdapter(createLRU({ max: MAX_MEMORY_ENTRIES }))
});

function createRedisStore(url: string | undefined) {
    if (!url) return undefined;

    try {
        const store = createKeyvNonBlocking(url, {
            namespace: REDIS_NAMESPACE,
            connectionTimeout: REDIS_CONNECTION_TIMEOUT_MS
        });
        let nextWarning = 0;
        store.on('error', () => {
            if (Date.now() < nextWarning) return;
            nextWarning = Date.now() + 60_000;
            logger.warn('Redis 缓存暂不可用，使用内存缓存');
        });
        return store;
    } catch {
        logger.warn('Redis 缓存配置无效，使用内存缓存');
        return undefined;
    }
}

const redis = createRedisStore(config.cache.redis);

const cache = {
    async get(key: string): Promise<string | undefined> {
        const value = await memory.get(key);
        // 不回填 Redis 命中，避免延长 TTL 或把其他进程的临时状态保留在本地。
        return value ?? (await redis?.get<string>(key));
    },
    async set(key: string, value: string, ttl = config.cache.ttl): Promise<void> {
        await memory.set(key, value, ttl);
        await redis?.set(key, value, ttl);
    },
    async disconnect(): Promise<void> {
        await Promise.all([memory.disconnect(), redis?.disconnect()]);
    }
};

export default cache;
