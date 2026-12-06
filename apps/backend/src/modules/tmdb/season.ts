import { ERROR_CODE, SUCCESS_CODE, SYSTEM_ERROR_CODE } from '@daoyingtv/shared';
import { Hono } from 'hono';

import { getTmdbClient, LANGUAGE } from './client';

const app = new Hono();
app.get('/', async (ctx) => {
    try {
        const { id, season } = ctx.req.query();
        if (!id || !/^\d+$/.test(id) || Number(id) <= 0 || !season || !/^\d+$/.test(season) || Number(season) > 1000) {
            ctx.header('Cache-Control', 'no-cache');
            return ctx.json({ code: ERROR_CODE, message: '剧集或季数无效', data: null });
        }
        const res = await getTmdbClient().tvSeasons.details({ tvShowID: Number(id), seasonNumber: Number(season) }, undefined, { language: LANGUAGE });
        return ctx.json({
            code: SUCCESS_CODE,
            message: 'success',
            data: {
                id: res.id,
                name: res.name,
                seasonNumber: res.season_number,
                overview: res.overview,
                episodes: res.episodes.map((e) => ({
                    id: e.id,
                    name: e.name,
                    episodeNumber: e.episode_number,
                    overview: e.overview,
                    airDate: e.air_date || null,
                    runtime: e.runtime ?? null,
                    stillPath: e.still_path || null,
                    voteAverage: e.vote_average
                }))
            }
        });
    } catch {
        ctx.header('Cache-Control', 'no-cache');
        return ctx.json({ code: SYSTEM_ERROR_CODE, message: '分季详情加载失败', data: null });
    }
});
export default app;
