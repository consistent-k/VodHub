import type { PublicAppConfig } from '@vodhub/shared';
import { Hono } from 'hono';

import { config } from '@/config';

const app = new Hono();

app.get('/', (ctx) =>
    ctx.json({
        tmdb: {
            enabled: config.tmdb.enabled,
            hasToken: !!config.tmdb.apiToken
        }
    } satisfies PublicAppConfig)
);

export default app;
