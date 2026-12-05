/** CMS 请求协议由前端、路由及缓存共同使用。 */
export const CMS_PROXY_ROUTE = '/proxy';
export const CMS_PROXY_HEADERS = { target: 'x-proxy-target', action: 'x-proxy-action' } as const;
export type CmsProxyAction = 'home' | 'homeVod' | 'detail' | 'category' | 'play' | 'search';
