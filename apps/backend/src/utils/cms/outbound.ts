import { BlockList, isIP } from 'node:net';

import type { AxiosRequestConfig } from 'axios';
import { RequestFilteringHttpAgent, RequestFilteringHttpsAgent } from 'request-filtering-agent';
import type { RequestFilteringAgentFilter } from 'request-filtering-agent';

import { siteAccessConfig } from '@/config/site-auth';

const globalIpv6 = new BlockList();
globalIpv6.addSubnet('2000::', 3, 'ipv6');

// Preserve the existing IPv6 policy: only global unicast and no IPv4-mapped addresses.
// The agent classifies private and reserved addresses and checks the DNS answers used by the socket.
const filter: RequestFilteringAgentFilter = (_address, { raw, family }) => {
    const originalFamily = isIP(raw);
    return originalFamily === family && (family === 4 || globalIpv6.check(raw, 'ipv6'));
};
const agentOptions = { autoSelectFamily: true, filter };
const guarded: AxiosRequestConfig = {
    adapter: 'http',
    httpAgent: new RequestFilteringHttpAgent(agentOptions),
    httpsAgent: new RequestFilteringHttpsAgent(agentOptions),
    maxRedirects: 0,
    proxy: false
};

export function cmsOutbound(raw: string): AxiosRequestConfig {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Invalid CMS address');
    return siteAccessConfig.vercel || siteAccessConfig.required ? guarded : {};
}
