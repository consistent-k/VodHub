import axios, { AxiosRequestConfig } from 'axios';
import { merge } from 'lodash-es';

const request = axios.create({});

request.interceptors.request.use((config) => {
    return config;
});

export interface CMSResponse {
    code: number;
    msg: string;
    page: number;
    pagecount: number;
    limit: string;
    total: string;
}

const newRequest = {
    async get<T>(url: string, config?: AxiosRequestConfig): Promise<CMSResponse & T> {
        return (await request<CMSResponse & T>(url, merge({}, config, { method: 'get' }))).data;
    },

    async post<T>(url: string, config?: AxiosRequestConfig): Promise<CMSResponse & T> {
        return (await request<CMSResponse & T>(url, merge({}, config, { method: 'post' }))).data;
    }
};

export default newRequest;
