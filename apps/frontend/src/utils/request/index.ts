import { API_BASE_PATH } from '@daoyingtv/shared';
import type { AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { merge } from 'lodash';

import { checkSiteAccessResponse, getSiteAccessGeneration, siteAccessHeader } from './siteAccess';

const client = axios.create();

export interface BaseRequestConfig extends AxiosRequestConfig {
    customPreFix?: string;
}

const request = {
    async get<T>(url: string, config?: BaseRequestConfig): Promise<T> {
        const options = merge({}, config, { method: 'get' });
        const prefix = options.customPreFix || `${API_BASE_PATH}/cms`;
        const generation = getSiteAccessGeneration();
        try {
            return (await client.request<T>({ ...options, url: `${prefix}${url}` })).data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                checkSiteAccessResponse(error.response.status, error.response.headers[siteAccessHeader], generation);
            }
            throw error;
        }
    }
};

export default request;
