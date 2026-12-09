globalThis.process.env.DAOYINGTV_VERCEL_ENTRY = '1';
const { default: app } = await import('../apps/backend/dist/vercel/app.js');

export default {
    async fetch(request) {
        const response = await app.fetch(request);
        const headers = new globalThis.Headers(response.headers);
        headers.set('Vercel-CDN-Cache-Control', 'no-store');
        return new globalThis.Response(response.body, { status: response.status, statusText: response.statusText, headers });
    }
};
