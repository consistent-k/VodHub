import type { ImportVideoSourceItem } from '@daoyingtv/shared/types/video-source';

export function validateHttpUrl(value: string): string {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('请输入有效的 HTTP(S) 地址，不支持地址内嵌账号密码');
    url.hash = '';
    return url.href;
}
export function parseSubscription(value: unknown): ImportVideoSourceItem[] {
    if (!Array.isArray(value) || value.length > 1000) throw new Error('订阅须为 JSON 数组，最多 1000 个视频源');
    return value.map((item) => {
        if (
            !item ||
            typeof item.name !== 'string' ||
            !item.name.trim() ||
            typeof item.url !== 'string' ||
            (item.enabled !== undefined && typeof item.enabled !== 'boolean') ||
            (item.description !== undefined && typeof item.description !== 'string')
        )
            throw new Error('订阅项目缺少名称、有效地址或字段格式错误');
        return { name: item.name.trim(), url: validateHttpUrl(item.url), description: item.description || '', enabled: item.enabled ?? true };
    });
}
export async function fetchSubscription(url: string, signal: AbortSignal): Promise<ImportVideoSourceItem[]> {
    const response = await fetch(url, { signal, cache: 'no-store', credentials: 'omit' });
    if (!response.ok) throw new Error(`订阅请求失败（${response.status}）`);
    const reader = response.body?.getReader();
    if (!reader) throw new Error('订阅响应为空');
    const decoder = new TextDecoder();
    let text = '',
        size = 0;
    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > 1024 * 1024) throw new Error('订阅文件超过 1 MB');
            text += decoder.decode(value, { stream: true });
        }
        text += decoder.decode();
        let parsed: unknown;
        try {
            parsed = JSON.parse(text);
        } catch {
            throw new Error('订阅不是有效的 JSON，请检查地址是否返回网页');
        }
        return parseSubscription(parsed);
    } finally {
        await reader.cancel().catch(() => {});
    }
}
