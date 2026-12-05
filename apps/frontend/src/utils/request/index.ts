import type { AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { merge } from 'lodash';

const client = axios.create();

export interface BaseRequestConfig extends AxiosRequestConfig {
    customPreFix?: string;
}

const request = {
    async get<T>(url: string, config?: BaseRequestConfig): Promise<T> {
        const options = merge({}, config, { method: 'get' });
        const prefix = options.customPreFix || '/api/vodhub/cms';
        return (await client.request<T>({ ...options, url: `${prefix}${url}` })).data;
    }
};

export default request;
