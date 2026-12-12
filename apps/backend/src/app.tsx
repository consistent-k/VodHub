import { API_BASE_PATH, CMS_PROXY_ROUTE } from '@daoyingtv/shared';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { cors } from 'hono/cors';
import { trimTrailingSlash } from 'hono/trailing-slash';

import configRoutes from '@/api/config';
import { siteAccessConfig } from '@/config/site-auth';
import cache from '@/middleware/cache';
import aiSummaryApp from '@/modules/ai-summary/app';
import proxyRoutes from '@/modules/cms/proxy';
import matchApp from '@/modules/match/app';
import { requireSiteAuth, siteAuth, siteAuthRequired } from '@/modules/site-auth';
import tmdbApp from '@/modules/tmdb/app';
import logger from '@/utils/logger';

const app = new Hono().basePath(API_BASE_PATH);
const cmsApp = new Hono();

app.use(async (ctx, next) => {
    const { method, path } = ctx.req;
    logger.info(`<-- ${method} ${path}`);
    const start = Date.now();
    await next();
    logger.info(`--> ${method} ${path} ${ctx.res.status} ${Date.now() - start}ms`);
});

app.route('/auth', siteAuth);
app.use('*', requireSiteAuth);

if (!siteAccessConfig.vercel && !siteAuthRequired) cmsApp.use('/*', cors());
cmsApp.use(trimTrailingSlash());
cmsApp.use(compress());

cmsApp.use(cache);

cmsApp.route(CMS_PROXY_ROUTE, proxyRoutes);

app.route('/ai', aiSummaryApp);
app.route('/cms', cmsApp);
app.route('/config', configRoutes);
app.route('/match', matchApp);
app.route('/tmdb', tmdbApp);

export default app;
