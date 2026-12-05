import { isAxiosError } from 'axios';

/** 只格式化有界状态和数量，不读取或输出上游响应内容。 */
export function describeCmsResponse(code: unknown, items: unknown): string {
    const status = code === 1 ? 'success' : code === 0 ? 'failure' : 'unexpected';
    const count = Array.isArray(items) ? items.length : 'unavailable';
    return `upstreamStatus=${status}, itemCount=${count}`;
}

/** 分类错误，避免转发 Axios 配置、上游消息和请求地址。 */
export function describeCmsError(error: unknown): string {
    if (!isAxiosError(error)) return 'handler';
    if (error.code === 'ERR_CANCELED') return 'cancelled';
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return 'timeout';

    const status = error.response?.status;
    if (typeof status === 'number' && Number.isInteger(status) && status >= 100 && status <= 599) return `upstream-http, status=${status}`;
    return 'transport';
}
