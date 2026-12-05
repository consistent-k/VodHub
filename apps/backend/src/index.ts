import { serve } from '@hono/node-server';

import app from '@/app';
import { config } from '@/config';
import { getLocalhostAddress } from '@/utils/common-utils';
import logger from '@/utils/logger';

const isDev = process.env.NODE_ENV !== 'production';
logger.info(`🚀 Server running in ${isDev ? 'development' : 'production'} mode`);

const port = config.connect.port;
const hostIPList = getLocalhostAddress();

if (config.connect.listenInaddrAny) {
    for (const ip of hostIPList) {
        logger.info(`🔗 Network: 👉 http://${ip}:${port}`);
    }
}

// 只记录诊断需要的配置状态，不序列化实际配置。
const configSummary = {
    port,
    listenInaddrAny: config.connect.listenInaddrAny,
    logLevel: config.logger.level,
    cacheTtlMs: config.cache.ttl,
    redisConfigured: Boolean(config.cache.redis),
    tmdbEnabled: config.tmdb.enabled,
    tmdbTokenConfigured: Boolean(config.tmdb.apiToken),
    aiConfigured: Boolean(config.ai.apiKey && config.ai.model)
};
logger.info(`⚙ Config: 👉 ${JSON.stringify(configSummary)}`);

const server = serve({
    fetch: app.fetch,
    hostname: config.connect.listenInaddrAny ? '::' : '127.0.0.1',
    port
});

export default server;
