import { API_BASE_PATH } from '@daoyingtv/shared';
import type { AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { merge } from 'lodash';

import { checkSiteAccessResponse } from './siteAccess';

const client = axios.create();
client.interceptors.response.use(undefined, (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
        checkSiteAccessResponse(error.response.status, error.response.headers['x-daoyingtv-auth-required']);
    }
    return Promise.reject(error);
});

export interface BaseRequestConfig extends AxiosRequestConfig {
    customPreFix?: string;
}

const request = {
    async get<T>(url: string, config?: BaseRequestConfig): Promise<T> {
        const options = merge({}, config, { method: 'get' });
        const prefix = options.customPreFix || `${API_BASE_PATH}/cms`;
        return (await client.request<T>({ ...options, url: `${prefix}${url}` })).data;
    }
};

export default request;
