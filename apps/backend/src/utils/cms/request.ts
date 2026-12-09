import type { AxiosRequestConfig } from 'axios';
import axios from 'axios';

import { cmsOutbound } from './outbound';

const client = axios.create();

export interface CMSResponse {
    code: number;
    msg: string;
    page: number;
    pagecount: number;
    limit: string;
    total: string;
}

type CMSRequestOptions = Pick<AxiosRequestConfig, 'headers' | 'params' | 'signal'>;

const request = {
    async get<T>(url: string, config?: CMSRequestOptions): Promise<CMSResponse & T> {
        return (await client.get<CMSResponse & T>(url, { ...config, ...cmsOutbound(url) })).data;
    }
};

export default request;
