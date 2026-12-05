import type { AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { merge } from 'lodash-es';

const client = axios.create();

export interface CMSResponse {
    code: number;
    msg: string;
    page: number;
    pagecount: number;
    limit: string;
    total: string;
}

const request = {
    async get<T>(url: string, config?: AxiosRequestConfig): Promise<CMSResponse & T> {
        return (await client<CMSResponse & T>(url, merge({}, config, { method: 'get' }))).data;
    }
};

export default request;
