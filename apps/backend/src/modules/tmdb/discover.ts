import { ERROR_CODE, SUCCESS_CODE, SYSTEM_ERROR_CODE } from '@daoyingtv/shared';
import { Hono } from 'hono';

import { getTmdbClient, LANGUAGE, normalizeMovie, normalizeTv } from './client';

const app = new Hono();
app.get('/', async (ctx) => {
    try {
        const { mediaType = 'movie', genre, year, country, rating = '0', sort = 'popular', page = '1' } = ctx.req.query();
        const valid =
            ['movie', 'tv'].includes(mediaType) &&
            ['popular', 'rating', 'newest'].includes(sort) &&
            /^\d+$/.test(page) &&
            Number(page) >= 1 &&
            Number(page) <= 500 &&
            (!genre || /^\d+$/.test(genre)) &&
            (!year || (/^\d{4}$/.test(year) && Number(year) >= 1870 && Number(year) <= 2200)) &&
            (!country || /^[A-Z]{2}$/.test(country)) &&
            Number.isFinite(Number(rating)) &&
            Number(rating) >= 0 &&
            Number(rating) <= 10;
        if (!valid) {
            ctx.header('Cache-Control', 'no-cache');
            return ctx.json({ code: ERROR_CODE, message: '筛选条件无效', data: null });
        }
        const client = getTmdbClient();
        const common = {
            language: LANGUAGE,
            page: Number(page),
            include_adult: false,
            with_genres: genre || undefined,
            with_origin_country: country || undefined,
            'vote_average.gte': Number(rating),
            ...(sort === 'rating' ? { 'vote_count.gte': 100 } : {})
        };
        const sortBy =
            sort === 'rating'
                ? ('vote_average.desc' as const)
                : sort === 'newest'
                  ? mediaType === 'movie'
                      ? ('primary_release_date.desc' as const)
                      : ('first_air_date.desc' as const)
                  : ('popularity.desc' as const);
        const res =
            mediaType === 'movie'
                ? await client.discover.movie({ ...common, primary_release_year: year ? Number(year) : undefined, sort_by: sortBy })
                : await client.discover.tvShow({ ...common, first_air_date_year: year ? Number(year) : undefined, sort_by: sortBy });
        return ctx.json({
            code: SUCCESS_CODE,
            message: 'success',
            data: {
                results: mediaType === 'movie' ? (res.results as Parameters<typeof normalizeMovie>[0][]).map(normalizeMovie) : (res.results as Parameters<typeof normalizeTv>[0][]).map(normalizeTv),
                page: res.page,
                totalPages: Math.min(res.total_pages, 500),
                totalResults: res.total_results
            }
        });
    } catch {
        ctx.header('Cache-Control', 'no-cache');
        return ctx.json({ code: SYSTEM_ERROR_CODE, message: '找片数据加载失败', data: null });
    }
});
app.get('/genres', async (ctx) => {
    try {
        const type = ctx.req.query('mediaType');
        if (type !== 'movie' && type !== 'tv') {
            ctx.header('Cache-Control', 'no-cache');
            return ctx.json({ code: ERROR_CODE, message: 'mediaType 无效', data: null });
        }
        const client = getTmdbClient();
        const data = type === 'movie' ? await client.genres.movies({ language: LANGUAGE }) : await client.genres.tvShows({ language: LANGUAGE });
        return ctx.json({ code: SUCCESS_CODE, message: 'success', data: data.genres });
    } catch {
        ctx.header('Cache-Control', 'no-cache');
        return ctx.json({ code: SYSTEM_ERROR_CODE, message: '分类加载失败', data: null });
    }
});
export default app;
