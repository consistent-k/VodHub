import { ERROR_CODE, SUCCESS_CODE, SYSTEM_ERROR_CODE } from '@daoyingtv/shared';
import type { Context } from 'hono';

import { describeCmsError, describeCmsResponse } from '../diagnostics';
import request from '../request';

import { HOME_MESSAGE } from '@/constant/message';
import { USER_AGENT_CHROME } from '@/constant/userAgent';
import type { HomeData, Namespace } from '@/types';
import type { CMSHomeData } from '@/types/cms';
import { filterHomeData } from '@/utils/filters';
import logger from '@/utils/logger';

export const handler = async (ctx: Context, namespace: Namespace) => {
    try {
        logger.info(HOME_MESSAGE.INFO);
        const res = await request.get<CMSHomeData>(`${namespace.url}/api.php/provide/vod`, {
            params: {
                ac: 'list'
            },
            headers: {
                'User-Agent': USER_AGENT_CHROME,
                Referer: `${namespace.url}/`
            }
        });
        const { code } = res;

        if (code === 1) {
            const newList: HomeData[] = res.class.map((item) => {
                return {
                    type_id: item.type_id,
                    type_name: item.type_name,
                    filters: []
                };
            });
            return {
                code: SUCCESS_CODE,
                message: HOME_MESSAGE.SUCCESS,
                data: filterHomeData(newList)
            };
        }

        logger.error(`${HOME_MESSAGE.ERROR} - ${describeCmsResponse(code, res.class)}`);
        return {
            code: ERROR_CODE,
            message: HOME_MESSAGE.ERROR,
            data: []
        };
    } catch (error) {
        ctx.res.headers.set('Cache-Control', 'no-cache');
        logger.error(`${HOME_MESSAGE.ERROR} - reason=${describeCmsError(error)}`);
        return {
            code: SYSTEM_ERROR_CODE,
            message: HOME_MESSAGE.ERROR,
            data: []
        };
    }
};
