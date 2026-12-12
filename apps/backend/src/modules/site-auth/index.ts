import { createHash, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

import { getConnInfo } from '@hono/node-server/conninfo';
import type { Context } from 'hono';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import { sign, verify } from 'hono/jwt';

import { siteAccessConfig } from '@/config/site-auth';

const name = 'daoyingtv_session';
const lifetime = 60 * 60 * 24;
const { configured, password, secret } = siteAccessConfig;

export const siteAuthRequired = siteAccessConfig.required;

function constantTimeEqual(a: string, b: string) {
    const digest = (s: string) => createHash('sha256').update(s).digest();
    return timingSafeEqual(digest(a), digest(b));
}

async function authenticated(token: string | undefined, kind: 'web' | 'tv') {
    if (!token || token.length > 2048 || !configured) return false;
    try {
        const claims = await verify(token, secret, 'HS256');
        return claims.sub === kind && claims.iss === 'daoyingtv' && typeof claims.exp === 'number' && claims.exp > Date.now() / 1000;
    } catch {
        return false;
    }
}

function cookieOptions(ctx: Context) {
    // Browser Origin also describes the public scheme when an HTTPS proxy forwards over HTTP.
    const secure = siteAccessConfig.vercel || new URL(ctx.req.url).protocol === 'https:' || ctx.req.header('Origin')?.startsWith('https://') === true;
    return { httpOnly: true, secure, sameSite: 'Strict' as const, path: '/' };
}

function validBrowserAction(req: Request) {
    const site = req.headers.get('sec-fetch-site');
    return (!site || site === 'same-origin' || site === 'none') && req.headers.get('x-daoyingtv-browser') === '1';
}

const minuteMs = 60_000;
const clientFailureLimit = 5;
const globalFailureLimit = 20;
let minute = -1;
let globalFailures = 0;
const failuresByClient = new Map<string, number>();

function loginClient(ctx: Context) {
    if (siteAccessConfig.vercel) {
        // Vercel supplies this header at ingress. Never use forwarded headers on the direct Node server.
        const ip = ctx.req.header('x-vercel-forwarded-for')?.trim();
        return ip && isIP(ip) ? ip : 'unknown';
    }
    try {
        return getConnInfo(ctx).remote.address ?? 'unknown';
    } catch {
        return 'unknown';
    }
}

export const siteAuth = new Hono();
siteAuth.use('*', async (ctx, next) => {
    ctx.header('Cache-Control', 'no-store');
    await next();
});
siteAuth.get('/status', async (ctx) => {
    return ctx.json({
        required: siteAuthRequired,
        configured,
        authenticated: !siteAuthRequired || (await authenticated(getCookie(ctx, name), 'web'))
    });
});
siteAuth.post('/login', bodyLimit({ maxSize: 4096 }), async (ctx) => {
    if (!configured) return ctx.json({ message: '站点尚未完成配置。' }, 503);
    if (!siteAuthRequired) return ctx.json({ message: '此站点没有开启访问验证。' }, 409);
    if (ctx.req.header('Content-Type')?.split(';')[0].trim() !== 'application/json') return ctx.json({ message: '请求格式无效。' }, 415);
    const text = await ctx.req.text();
    if (text.length > 4096) return ctx.json({ message: '请求过大。' }, 413);
    let body: { password?: unknown; client?: unknown };
    try {
        body = JSON.parse(text) as typeof body;
    } catch {
        return ctx.json({ message: '请求格式无效。' }, 400);
    }
    if (!body || (body.client !== 'web' && body.client !== 'tv')) return ctx.json({ message: '请求格式无效。' }, 400);
    if (body.client === 'web' && !validBrowserAction(ctx.req.raw)) return ctx.json({ message: '请求来源不被允许。' }, 403);
    const now = Date.now();
    const currentMinute = Math.floor(now / minuteMs);
    if (currentMinute !== minute) {
        minute = currentMinute;
        globalFailures = 0;
        failuresByClient.clear();
    }
    const client = loginClient(ctx);
    const failures = failuresByClient.get(client) ?? 0;
    if (failures >= clientFailureLimit || globalFailures >= globalFailureLimit) {
        ctx.header('Retry-After', String(Math.ceil((minuteMs - (now % minuteMs)) / 1000)));
        return ctx.json({ message: '尝试次数过多，稍后再试。' }, 429);
    }
    if (typeof body.password !== 'string' || body.password.length > 256 || !constantTimeEqual(password, body.password)) {
        failuresByClient.set(client, failures + 1);
        globalFailures++;
        return ctx.json({ message: '访问密码不正确。' }, 401);
    }
    const exp = Math.floor(Date.now() / 1000) + lifetime;
    const token = await sign({ sub: body.client, iss: 'daoyingtv', exp }, secret, 'HS256');
    if (body.client === 'tv') return ctx.json({ token, expiresAt: exp });
    setCookie(ctx, name, token, { ...cookieOptions(ctx), maxAge: lifetime });
    return ctx.json({ authenticated: true });
});
siteAuth.post('/logout', (ctx) => {
    if (!validBrowserAction(ctx.req.raw)) return ctx.json({ message: '请求来源不被允许。' }, 403);
    setCookie(ctx, name, '', { ...cookieOptions(ctx), maxAge: 0 });
    return ctx.json({ authenticated: false });
});

export const requireSiteAuth = createMiddleware(async (ctx, next) => {
    if (!siteAuthRequired) return next();
    const source = ctx.req.header('sec-fetch-site');
    if (!configured) return ctx.json({ message: '站点尚未完成配置。' }, 503, { 'Cache-Control': 'no-store' });
    const bearer = ctx.req.header('Authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
    const cookie = getCookie(ctx, name);
    const sameSite = !source || source === 'same-origin' || source === 'none';
    const readOnly = ctx.req.method === 'GET' || ctx.req.method === 'HEAD';
    const browserOkay = sameSite && (readOnly || validBrowserAction(ctx.req.raw));
    if ((await authenticated(bearer, 'tv')) || (browserOkay && (await authenticated(cookie, 'web')))) {
        await next();
        ctx.header('Cache-Control', 'private, no-store');
        return;
    }
    return ctx.json({ message: '请验证站点访问密码。' }, 401, { 'Cache-Control': 'no-store', 'X-DaoYingTV-Auth-Required': '1' });
});
