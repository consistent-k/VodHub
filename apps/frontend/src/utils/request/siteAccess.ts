import { API_BASE_PATH } from '@daoyingtv/shared';

export const SITE_ACCESS_REQUIRED = 'daoyingtv:site-access-required';
export const siteAccessHeader = 'x-daoyingtv-auth-required';
let generation = 0;

export function getSiteAccessGeneration() {
    return generation;
}

export function checkSiteAccessResponse(status: number, required: unknown, requestGeneration: number) {
    if (requestGeneration === generation && status === 401 && required === '1') {
        generation++;
        window.dispatchEvent(new Event(SITE_ACCESS_REQUIRED));
    }
}

export async function apiFetch(input: string, init?: RequestInit) {
    const requestGeneration = generation;
    const headers = new Headers(init?.headers);
    if (init?.method && !['GET', 'HEAD'].includes(init.method.toUpperCase())) headers.set('X-DaoYingTV-Browser', '1');
    const response = await fetch(input, { ...init, headers });
    checkSiteAccessResponse(response.status, response.headers.get(siteAccessHeader), requestGeneration);
    return response;
}

export interface SiteAccessStatus {
    required: boolean;
    configured: boolean;
    authenticated: boolean;
}

export async function readSiteAccess(signal: AbortSignal): Promise<SiteAccessStatus> {
    const response = await fetch(`${API_BASE_PATH}/auth/status`, { signal, cache: 'no-store' });
    if (!response.ok) throw new Error('无法检查站点状态，请重试。');
    const result: SiteAccessStatus = await response.json();
    if (typeof result.authenticated !== 'boolean' || typeof result.configured !== 'boolean' || typeof result.required !== 'boolean') {
        throw new Error('无法识别站点状态，请重试。');
    }
    return result;
}

export async function unlockSite(password: string) {
    const response = await fetch(`${API_BASE_PATH}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-DaoYingTV-Browser': '1' },
        body: JSON.stringify({ password, client: 'web' })
    });
    if (!response.ok) {
        const data: { message?: string } | null = await response.json().catch(() => null);
        throw new Error(data?.message || '验证失败，请重试。');
    }
    const session = await readSiteAccess(new AbortController().signal);
    if (!session.authenticated) throw new Error('未能保存会话，请检查浏览器 Cookie 设置。');
    generation++;
}
