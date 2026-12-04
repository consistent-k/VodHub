const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

export default {
    async fetch(request) {
        if (request.method === 'OPTIONS') {
            return new Response(null, { status: 204, headers: CORS_HEADERS });
        }

        try {
            const url = new URL(request.url);
            const targetUrl = `https://api.themoviedb.org${url.pathname}${url.search}`;
            const headers = new Headers(request.headers);
            headers.delete('Host');

            const response = await fetch(
                new Request(targetUrl, {
                    method: request.method,
                    headers,
                    body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body
                })
            );
            const responseHeaders = new Headers(response.headers);
            for (const [name, value] of Object.entries(CORS_HEADERS)) {
                responseHeaders.set(name, value);
            }
            return new Response(response.body, {
                status: response.status,
                statusText: response.statusText,
                headers: responseHeaders
            });
        } catch {
            return new Response(JSON.stringify({ error: 'TMDB proxy request failed' }), {
                status: 502,
                headers: {
                    ...CORS_HEADERS,
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': 'no-store'
                }
            });
        }
    }
};
