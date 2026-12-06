import { stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { net } from 'electron';

export interface BackendApp {
    fetch(request: Request): Response | Promise<Response>;
}

export const APP_PROTOCOL = 'daoyingtv';

const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: http: data: blob:",
    "media-src 'self' https: http: blob:",
    "connect-src 'self' https: http:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'"
].join('; ');

/** 私有应用协议只接受固定主机，不允许窗口跳往任意地址。 */
export function isAppUrl(value: string): boolean {
    try {
        const url = new URL(value);
        return url.protocol === `${APP_PROTOCOL}:` && url.host === 'app' && !url.username && !url.password;
    } catch {
        return false;
    }
}

/** 将本地前端资源和现有 Hono API 置于同一个源，无需开放 HTTP 端口。 */
export function createAppHandler(webRoot: string, backend: BackendApp, devServer?: URL) {
    if (devServer && (devServer.protocol !== 'http:' || devServer.hostname !== '127.0.0.1' || !devServer.port || devServer.username || devServer.password)) {
        throw new Error('The desktop Vite server must be bound to loopback');
    }
    // Vite injects an inline React Refresh preamble. The packaged policy stays strict.
    const contentPolicy = devServer ? policy.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'").replace('connect-src', `connect-src ws://${devServer.host}`) : policy;
    return async (request: Request): Promise<Response> => {
        if (!isAppUrl(request.url)) return new Response('Not found', { status: 404 });
        const url = new URL(request.url);
        if (url.pathname.startsWith('/api/')) {
            const target = new URL('http://localhost');
            target.pathname = url.pathname;
            target.search = url.search;
            return backend.fetch(new Request(target, request));
        }

        if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
        if (devServer) {
            const target = new URL(devServer);
            target.pathname = url.pathname;
            target.search = url.search;
            const response = await fetch(target, {
                method: request.method,
                headers: { accept: request.headers.get('accept') ?? '*/*' }
            });
            return withPolicy(response, contentPolicy, request.method === 'HEAD');
        }

        let decoded: string;
        try {
            decoded = decodeURIComponent(url.pathname);
        } catch {
            return new Response('Invalid path', { status: 400 });
        }
        if (decoded.includes('\\') || decoded.includes('\0')) return new Response('Invalid path', { status: 400 });
        const candidate = path.resolve(webRoot, `.${decoded}`);
        const relative = path.relative(webRoot, candidate);
        if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) return new Response('Not found', { status: 404 });

        const file = (await stat(candidate).catch(() => null))?.isFile()
            ? candidate
            : request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')
              ? path.join(webRoot, 'index.html')
              : null;
        if (!file) return new Response('Not found', { status: 404 });

        const response = await net.fetch(pathToFileURL(file).href);
        return withPolicy(response, contentPolicy, request.method === 'HEAD');
    };
}

function withPolicy(response: Response, contentPolicy: string, head: boolean) {
    const headers = new Headers(response.headers);
    headers.set('Content-Security-Policy', contentPolicy);
    return new Response(head ? null : response.body, { status: response.status, headers });
}
