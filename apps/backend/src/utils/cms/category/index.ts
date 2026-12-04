import type { Context } from 'hono';

import request from '../request';

import { ERROR_CODE, SUCCESS_CODE, SYSTEM_ERROR_CODE } from '@/constant/code';
import { CATEGORY_MESSAGE } from '@/constant/message';
import { USER_AGENT_CHROME } from '@/constant/userAgent';
import type { CategoryVodData, Namespace } from '@/types';
import type { CMSDetailData } from '@/types/cms';
import logger from '@/utils/logger';

export const handler = async (ctx: Context, namespace: Namespace) => {
    try {
        const id = ctx.req.query('id') || '';
        const positiveInteger = (value: unknown, fallback: number) => {
            const number = Number(value);
            return Number.isSafeInteger(number) && number > 0 ? number : fallback;
        };
        const page = positiveInteger(ctx.req.query('page'), 1);
        const limit = Math.min(positiveInteger(ctx.req.query('limit'), 50), 100);
        const categoryClass = (ctx.req.query('class') || '') as string;
        const area = ctx.req.query('area') || '';
        const lang = ctx.req.query('lang') || '';
        const year = ctx.req.query('year') || '';
        const order = ctx.req.query('order') || '';
        logger.info(`${CATEGORY_MESSAGE.INFO} - ${namespace.name} - id=${id}, page=${page}, class=${categoryClass}, area=${area}, lang=${lang}, year=${year}, order=${order}`);

        const res = await request.get<CMSDetailData>(`${namespace.url}/api.php/provide/vod`, {
            params: {
                ac: 'detail',
                t: id,
                pg: page,
                pagesize: limit,
                h: order,
                cat: categoryClass,
                area,
                lang,
                year
            },
            headers: {
                'User-Agent': USER_AGENT_CHROME,
                Referer: `${namespace.url}/`
            }
        });

        const { code, list } = res;

        if (code === 1) {
            const newList: CategoryVodData[] = list.map((item) => {
                return {
                    vod_id: item.vod_id,
                    vod_name: item.vod_name,
                    vod_pic: item.vod_pic,
                    vod_remarks: item.vod_remarks
                };
            });

            return {
                code: SUCCESS_CODE,
                message: CATEGORY_MESSAGE.SUCCESS,
                data: newList,
                pagination: {
                    page: positiveInteger(res.page, page),
                    page_size: positiveInteger(res.limit, limit),
                    page_count: positiveInteger(res.pagecount, Math.max(1, Math.ceil(Number(res.total) / positiveInteger(res.limit, limit)) || 1)),
                    total: Number.isSafeInteger(Number(res.total)) && Number(res.total) >= 0 ? Number(res.total) : newList.length
                }
            };
        }
        logger.error(`${CATEGORY_MESSAGE.ERROR} - ${namespace.name} - ${JSON.stringify(res)}`);
        return {
            code: ERROR_CODE,
            message: CATEGORY_MESSAGE.ERROR,
            data: []
        };
    } catch (error) {
        ctx.res.headers.set('Cache-Control', 'no-cache');
        logger.error(`${CATEGORY_MESSAGE.ERROR} - ${namespace.name} - ${error instanceof Error ? error.message : String(error)}`);
        return {
            code: SYSTEM_ERROR_CODE,
            message: CATEGORY_MESSAGE.ERROR,
            data: []
        };
    }
};
