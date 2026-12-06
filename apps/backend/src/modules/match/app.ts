import { SUCCESS_CODE, ERROR_CODE, SYSTEM_ERROR_CODE } from '@daoyingtv/shared';
import type { MatchRequest } from '@daoyingtv/shared';
import { Hono } from 'hono';
import type { Context } from 'hono';
import { compress } from 'hono/compress';
import { cors } from 'hono/cors';
import { streamSSE } from 'hono/streaming';
import { trimTrailingSlash } from 'hono/trailing-slash';

import { MATCH_MESSAGE } from '@/constant/match';
import logger from '@/utils/logger';
import { matchAll, matchStream } from '@/utils/match';

function validateMatchRequest(body: MatchRequest): string | undefined {
    if (!body.sources?.length) return 'sources is required';
    if (body.seasonNumber !== undefined && (body.mediaType !== 'tv' || !Number.isInteger(body.seasonNumber) || body.seasonNumber < 0 || body.seasonNumber > 1000)) {
        return 'seasonNumber 无效';
    }
    if (!body.title) return 'title is required';
    return undefined;
}

const matchApp = new Hono();

matchApp.use('/*', cors());
matchApp.use(trimTrailingSlash());
matchApp.use(compress());

matchApp.post('/', async (ctx: Context) => {
    try {
        const body = await ctx.req.json<MatchRequest>();

        const validationMessage = validateMatchRequest(body);
        if (validationMessage) {
            return ctx.json({ code: ERROR_CODE, message: validationMessage, data: [] });
        }

        logger.info(`${MATCH_MESSAGE.INFO} - tmdbId=${body.tmdbId}, mediaType=${body.mediaType}, sources=${body.sources.length}`);

        const { results } = await matchAll(body);

        return ctx.json({
            code: SUCCESS_CODE,
            message: MATCH_MESSAGE.SUCCESS,
            data: results
        });
    } catch (error) {
        logger.error(`${MATCH_MESSAGE.ERROR} - ${error instanceof Error ? error.message : String(error)}`);
        return ctx.json({
            code: SYSTEM_ERROR_CODE,
            message: MATCH_MESSAGE.ERROR,
            data: []
        });
    }
});

matchApp.post('/stream', async (ctx: Context) => {
    try {
        const body = await ctx.req.json<MatchRequest>();

        const validationMessage = validateMatchRequest(body);
        if (validationMessage) {
            return ctx.json({ code: ERROR_CODE, message: validationMessage, data: [] });
        }

        logger.info(`${MATCH_MESSAGE.INFO}(SSE) - tmdbId=${body.tmdbId}, mediaType=${body.mediaType}, sources=${body.sources.length}`);

        ctx.header('Content-Type', 'text/event-stream');
        ctx.header('Cache-Control', 'no-cache');
        ctx.header('Connection', 'keep-alive');
        ctx.header('X-Accel-Buffering', 'no');

        return streamSSE(ctx, async (stream) => {
            try {
                const { summary } = await matchStream(body, async (sourceResult) => {
                    await stream.writeSSE({
                        event: 'match',
                        data: JSON.stringify(sourceResult)
                    });
                });

                await stream.writeSSE({
                    event: 'complete',
                    data: JSON.stringify(summary)
                });
            } catch (error) {
                logger.error(`${MATCH_MESSAGE.ERROR}(SSE) - ${error instanceof Error ? error.message : String(error)}`);
                await stream.writeSSE({
                    event: 'error',
                    data: JSON.stringify({ error: MATCH_MESSAGE.ERROR })
                });
            }
        });
    } catch (error) {
        logger.error(`${MATCH_MESSAGE.ERROR}(SSE) - ${error instanceof Error ? error.message : String(error)}`);
        return ctx.json({
            code: SYSTEM_ERROR_CODE,
            message: MATCH_MESSAGE.ERROR,
            data: []
        });
    }
});

export default matchApp;
