import { API_BASE_PATH, CMS_PROXY_HEADERS, CMS_PROXY_ROUTE } from '@daoyingtv/shared';
import CryptoJS from 'crypto-js';
import dayjs from 'dayjs';
import type { MiddlewareHandler } from 'hono';

import RequestInProgressError from '@/types/error';
import cache from '@/utils/cache';
import logger from '@/utils/logger';

const { Hex } = CryptoJS.enc;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const middleware: MiddlewareHandler = async (ctx, next) => {
    const cacheDirectives = (ctx.req.header('Cache-Control') || '').split(',').map((directive) => directive.trim().toLowerCase());
    if (cacheDirectives.some((directive) => directive === 'no-cache' || directive === 'no-store')) {
        ctx.header('Cache-Control', 'no-cache');
        await next();
        return;
    }

    const path = ctx.req.path;
    const query = ctx.req.query();
    const queryHash = '-' + CryptoJS.MD5(JSON.stringify(query)).toString(Hex);

    let cacheKey = `daoyingtv:redis-cache:${path}${queryHash}`;
    let pathKey = `daoyingtv:path-requested:${path}${queryHash}`;

    if (path === `${API_BASE_PATH}/cms` + CMS_PROXY_ROUTE) {
        const target = ctx.req.header(CMS_PROXY_HEADERS.target) || '';
        const action = ctx.req.header(CMS_PROXY_HEADERS.action) || '';
        const headerHash = '-' + CryptoJS.MD5(`${target}:${action}`).toString(Hex);
        cacheKey = `daoyingtv:redis-cache:${path}${headerHash}${queryHash}`;
        pathKey = `daoyingtv:path-requested:${path}${headerHash}${queryHash}`;
    }

    const isRequesting = await cache.get(pathKey);

    if (isRequesting === '1') {
        let retryTimes = 10;
        let bypass = false;
        while (retryTimes > 0) {
            await new Promise((resolve) => setTimeout(resolve, 6000));
            const currentStatus = await cache.get(pathKey);
            if (currentStatus !== '1') {
                bypass = true;
                break;
            }
            retryTimes--;
        }
        if (!bypass) {
            throw new RequestInProgressError('This path is currently fetching, please come back later!');
        }
    }

    const value = await cache.get(cacheKey);

    if (value) {
        ctx.status(200);
        ctx.header('DaoYingTV-Cache-Status', 'HIT');
        logger.info(`Cache hit for ${ctx.req.method} ${ctx.req.path}`);
        try {
            return ctx.json(JSON.parse(value as string));
        } catch {
            logger.error(`Cache parse error for ${cacheKey}`);
        }
    }

    await cache.set(pathKey, '1');
    try {
        await next();

        const response = ctx.res;
        if (!response.body || !response.headers.get('Content-Type')?.includes('application/json')) return;

        const data: unknown = await response.clone().json();
        if (response.headers.get('Cache-Control') === 'no-cache' || !data) return;

        if (isRecord(data)) {
            data.update_time = dayjs().format('YYYY-MM-DD HH:mm:ss');
        }
        const body = JSON.stringify(data);
        await cache.set(cacheKey, body);

        const headers = new Headers(response.headers);
        headers.set('Content-Type', 'application/json');
        headers.set('DaoYingTV-Cache-Status', 'MISS');
        ctx.res = new Response(body, { headers, status: response.status });
    } catch (error) {
        logger.error(`Cache middleware error for ${path}: ${error instanceof Error ? error.message : String(error)}`);
        throw error;
    } finally {
        await cache.set(pathKey, '0');
    }
};

export default middleware;
