import type { CmsProxyAction } from '@daoyingtv/shared';
import { CMS_PROXY_HEADERS, ERROR_CODE } from '@daoyingtv/shared';
import { Hono } from 'hono';
import type { Context } from 'hono';

import type { Namespace } from '@/types';
import { handler as categoryHandler } from '@/utils/cms/category';
import { handler as detailHandler } from '@/utils/cms/detail';
import { handler as homeHandler } from '@/utils/cms/home';
import { handler as homeVodHandler } from '@/utils/cms/homeVod';
import { handler as playHandler } from '@/utils/cms/play';
import { handler as searchHandler } from '@/utils/cms/search';
import logger from '@/utils/logger';

const app = new Hono();

const operations = {
    home: { handler: homeHandler, cacheable: true },
    homeVod: { handler: homeVodHandler, cacheable: true },
    detail: { handler: detailHandler, cacheable: true },
    category: { handler: categoryHandler, cacheable: false },
    play: { handler: playHandler, cacheable: false },
    search: { handler: searchHandler, cacheable: false }
} satisfies Record<CmsProxyAction, { handler: (ctx: Context, namespace: Namespace) => Promise<object>; cacheable: boolean }>;

app.get('/', async (ctx: Context): Promise<Response> => {
    const target = ctx.req.header(CMS_PROXY_HEADERS.target) || '';
    const action = ctx.req.header(CMS_PROXY_HEADERS.action) || '';

    const operation = Object.hasOwn(operations, action) ? operations[action as CmsProxyAction] : undefined;
    logger.info(`Proxy request: hasTarget=${Boolean(target)}, action=${operation ? action : action ? 'unknown' : 'missing'}`);

    if (!target) {
        ctx.res.headers.set('Cache-Control', 'no-cache');
        return ctx.json({ code: ERROR_CODE, message: `header ${CMS_PROXY_HEADERS.target} is required`, data: [] });
    }

    if (!action) {
        ctx.res.headers.set('Cache-Control', 'no-cache');
        return ctx.json({ code: ERROR_CODE, message: `header ${CMS_PROXY_HEADERS.action} is required`, data: [] });
    }

    if (!operation) {
        ctx.res.headers.set('Cache-Control', 'no-cache');
        return ctx.json({ code: ERROR_CODE, message: 'Unknown action: ' + action, data: [] });
    }

    if (!operation.cacheable) ctx.res.headers.set('Cache-Control', 'no-cache');

    return ctx.json(await operation.handler(ctx, { name: 'custom', url: target }));
});

export default app;
