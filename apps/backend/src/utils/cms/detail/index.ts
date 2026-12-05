import type { Context } from 'hono';

import request from '../request';

import { ERROR_CODE, SUCCESS_CODE, SYSTEM_ERROR_CODE } from '@/constant/code';
import { DETAIL_MESSAGE } from '@/constant/message';
import { USER_AGENT_CHROME } from '@/constant/userAgent';
import type { Namespace } from '@/types';
import { DetailData, VodPlayList } from '@/types';
import type { CMSDetailData } from '@/types/cms';
import { formatVodContent } from '@/utils/format';
import logger from '@/utils/logger';

function parseEpisodes(str: string): VodPlayList['urls'] {
    return str
        .split('#')
        .filter((item) => item.trim())
        .flatMap((item, index) => {
            const separator = item.indexOf('$');
            const url = (separator < 0 ? item : item.slice(separator + 1)).trim();
            if (!url) return [];
            return [{ name: (separator < 0 ? '' : item.slice(0, separator)).trim() || `第${index + 1}集`, url }];
        });
}

export const handler = async (ctx: Context, namespace: Namespace) => {
    try {
        const id = ctx.req.query('id') || '';
        logger.info(`${DETAIL_MESSAGE.INFO} - ${namespace.name} - id=${id}`);

        const res = await request.get<CMSDetailData>(`${namespace.url}/api.php/provide/vod`, {
            params: {
                ac: 'detail',
                ids: id
            },
            headers: {
                'User-Agent': USER_AGENT_CHROME,
                Referer: `${namespace.url}/`
            }
        });

        const { list, code } = res;

        if (code === 1 && list.length > 0) {
            const data = list[0];
            const detailData: DetailData = {
                type_name: data.type_name,
                vod_id: data.vod_id,
                vod_name: data.vod_name,
                vod_pic: data.vod_pic,
                vod_remarks: data.vod_remarks,
                vod_year: data.vod_year,
                vod_area: data.vod_area,
                vod_actor: data.vod_actor,
                vod_director: data.vod_director,
                vod_content: formatVodContent(data.vod_content),
                vod_play_list: data.vod_play_url
                    .split('$$$')
                    .map((line, index) => ({
                        name: data.vod_play_from.split('$$$')[index]?.trim() || `线路${index + 1}`,
                        urls: parseEpisodes(line),
                        parse_urls: []
                    }))
                    .filter((line) => line.urls.length > 0)
            };
            return {
                code: SUCCESS_CODE,
                message: DETAIL_MESSAGE.SUCCESS,
                data: [detailData]
            };
        }

        logger.error(`${DETAIL_MESSAGE.ERROR} - ${namespace.name} - ${JSON.stringify(res)}`);
        return {
            code: ERROR_CODE,
            message: DETAIL_MESSAGE.ERROR,
            data: []
        };
    } catch (error) {
        ctx.res.headers.set('Cache-Control', 'no-cache');
        logger.error(`${DETAIL_MESSAGE.ERROR} - ${namespace.name} - ${error instanceof Error ? error.message : String(error)}`);
        return {
            code: SYSTEM_ERROR_CODE,
            message: DETAIL_MESSAGE.ERROR,
            data: []
        };
    }
};
