import type { VideoSource } from '@vodhub/shared/types/video-source';

import { isSourceRefForId, sourceIdFromRef, toSourceRef } from './sourceRef';

import { LOCAL_PERSISTENCE, SEARCH_HISTORY_LIMIT, SIDEBAR_EXPANDED_KEY, VIEWING_HISTORY_LIMIT } from '@/constant/localPersistence';
import { PLAYBACK_RATES } from '@/constant/playback';
import { resolveThemeId } from '@/themes';
import type { BackupData, BackupImportMode, LocalBackup } from '@/types/backup';
import type { FavoriteItem } from '@/types/favorites';
import type { PlaybackIdentity, ViewingHistoryItem } from '@/types/history';
import type { SourceSubscription } from '@/types/subscriptions';
import { getHistoryId } from '@/utils/history';
import { validateHttpUrl } from '@/utils/subscriptions';

export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
const fail = (label: string): never => {
    throw new Error(`备份中的${label}格式不正确`);
};
const record = (value: unknown, label: string): Record<string, unknown> => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : fail(label));
const text = (value: unknown, label: string, max = 8192): string => (typeof value === 'string' && value.length <= max ? value : fail(label));
const nonempty = (value: unknown, label: string): string => {
    const result = text(value, label, 512);
    return result.trim() ? result : fail(label);
};
const number = (value: unknown, label: string): number => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fail(label));
const boolean = (value: unknown, label: string): boolean => (typeof value === 'boolean' ? value : fail(label));
const list = (value: unknown, label: string, limit: number): unknown[] => (Array.isArray(value) && value.length <= limit ? value : fail(`${label}（最多 ${limit} 条）`));
const date = (value: unknown, label: string): string => {
    const result = text(value, label, 100);
    return Number.isFinite(Date.parse(result)) ? result : fail(label);
};
const url = (value: unknown, label: string): string => {
    try {
        return validateHttpUrl(text(value, label));
    } catch {
        return fail(label);
    }
};
const image = (value: unknown): string => {
    const result = text(value, '封面地址');
    if (result) url(new URL(result, 'https://backup.invalid/').href, '封面地址');
    return result;
};
const unique = <T>(items: T[], key: (item: T) => string, label: string): T[] => {
    if (new Set(items.map(key)).size !== items.length) fail(`${label}（存在重复标识）`);
    return items;
};
const canonicalUrl = (value: string) => validateHttpUrl(value).replace(/\/+$/, '');

function parseIdentity(value: unknown): PlaybackIdentity | undefined {
    if (value === undefined) return;
    const entry = record(value, '影片身份');
    const id = number(entry.tmdbId, 'TMDB 编号');
    if (!Number.isInteger(id) || id <= 0 || !['movie', 'tv'].includes(String(entry.mediaType))) fail('影片身份');
    const season = entry.seasonNumber === undefined ? undefined : number(entry.seasonNumber, '季数');
    if (season !== undefined && (!Number.isInteger(season) || season > 1000)) fail('季数');
    return {
        tmdbId: id,
        mediaType: entry.mediaType as 'movie' | 'tv',
        title: nonempty(entry.title, '影片名称'),
        posterUrl: image(entry.posterUrl),
        ...(season !== undefined ? { seasonNumber: season } : {})
    };
}

function parseFavorite(value: unknown): FavoriteItem {
    const entry = record(value, '收藏');
    const identity = parseIdentity(entry.identity);
    const site = entry.site === undefined ? undefined : text(entry.site, '来源编号', 512);
    const vodId = entry.vodId === undefined ? undefined : text(entry.vodId, '影片编号', 512);
    if ((!identity && (!site || !vodId)) || !['planned', 'watching', 'completed'].includes(String(entry.status))) fail('收藏');
    return {
        id: getHistoryId(site || '', vodId || '', identity),
        title: nonempty(entry.title, '收藏名称'),
        posterUrl: image(entry.posterUrl),
        ...(site !== undefined ? { site } : {}),
        ...(vodId !== undefined ? { vodId } : {}),
        ...(identity ? { identity } : {}),
        status: entry.status as FavoriteItem['status'],
        addedAt: number(entry.addedAt, '收藏时间'),
        updatedAt: number(entry.updatedAt, '收藏更新时间')
    };
}

function parseHistory(value: unknown): ViewingHistoryItem {
    const entry = record(value, '观看记录');
    const identity = parseIdentity(entry.identity);
    const site = nonempty(entry.site, '来源编号');
    const vodId = nonempty(entry.vodId, '影片编号');
    return {
        id: getHistoryId(site, vodId, identity),
        site,
        vodId,
        title: nonempty(entry.title, '记录名称'),
        sourceName: text(entry.sourceName, '来源名称', 512),
        posterUrl: image(entry.posterUrl),
        playlistName: text(entry.playlistName, '播放线路', 512),
        episodeName: text(entry.episodeName, '集数名称', 512),
        // 仅作详情列表中的等值匹配；部分 CMS 使用不透明定位符或留空。
        episodeUrl: text(entry.episodeUrl, '播放定位'),
        position: number(entry.position, '播放位置'),
        duration: number(entry.duration, '影片时长'),
        completed: boolean(entry.completed, '完成状态'),
        progressSupported: boolean(entry.progressSupported, '续播状态'),
        updatedAt: number(entry.updatedAt, '记录更新时间'),
        ...(identity ? { identity } : {})
    };
}

/** 严格校验版本和白名单字段；校验过程中不写入存储。 */
export function parseBackup(content: string): LocalBackup {
    if (new Blob([content]).size > MAX_BACKUP_BYTES) throw new Error('备份文件超过 5 MB');
    let value: unknown;
    try {
        value = JSON.parse(content);
    } catch {
        throw new Error('文件不是有效的 JSON 备份');
    }
    const root = record(value, '文件');
    if (root.app !== 'VodNext') throw new Error('请选择 VodNext 完整数据备份；视频源列表请在视频源管理中导入');
    if (root.version !== 1) throw new Error('不支持此备份版本，请使用兼容版本的应用');
    const input = record(root.data, '数据');
    const subscriptions = unique(
        list(input.subscriptions, '订阅', 1000).map((value): SourceSubscription => {
            const entry = record(value, '订阅');
            if (![0, 1, 6, 24].includes(Number(entry.intervalHours))) fail('订阅刷新周期');
            return {
                id: nonempty(entry.id, '订阅编号'),
                name: nonempty(entry.name, '订阅名称'),
                url: url(entry.url, '订阅地址'),
                intervalHours: number(entry.intervalHours, '订阅刷新周期'),
                ...(entry.lastAttempt !== undefined ? { lastAttempt: number(entry.lastAttempt, '订阅尝试时间') } : {}),
                ...(entry.lastSuccess !== undefined ? { lastSuccess: number(entry.lastSuccess, '订阅成功时间') } : {})
            };
        }),
        (item) => item.id,
        '订阅'
    );
    unique(subscriptions, (item) => canonicalUrl(item.url), '订阅地址');
    const subIds = new Set(subscriptions.map((item) => item.id));
    const sources = unique(
        list(input.sources, '视频源', 1000).map((value): VideoSource => {
            const entry = record(value, '视频源');
            const subscriptionId = entry.subscriptionId === undefined ? undefined : nonempty(entry.subscriptionId, '所属订阅');
            if (subscriptionId && !subIds.has(subscriptionId)) fail('视频源的订阅关联');
            return {
                id: nonempty(entry.id, '视频源编号'),
                name: nonempty(entry.name, '视频源名称'),
                url: url(entry.url, '视频源地址').replace(/\/+$/, ''),
                description: entry.description === undefined ? '' : text(entry.description, '视频源描述', 10000),
                enabled: boolean(entry.enabled, '源启停状态'),
                createdAt: date(entry.createdAt, '源创建时间'),
                updatedAt: date(entry.updatedAt, '源更新时间'),
                ...(subscriptionId ? { subscriptionId } : {})
            };
        }),
        (item) => item.id,
        '视频源'
    );
    unique(sources, (item) => canonicalUrl(item.url), '视频源地址');
    const history = record(input.history, '观看记录');
    const settings = record(input.settings, '网站设置');
    const playback = record(input.playback, '播放偏好');
    const rate = number(playback.rate, '默认倍速');
    const theme = resolveThemeId(input.theme);
    if (!PLAYBACK_RATES.some((option) => option === rate)) fail('播放倍速');
    return {
        app: 'VodNext',
        version: 1,
        createdAt: date(root.createdAt, '备份时间'),
        data: {
            sources,
            subscriptions,
            favorites: unique(list(input.favorites, '收藏', 10000).map(parseFavorite), (item) => item.id, '收藏'),
            history: { enabled: boolean(history.enabled, '观看记录开关'), items: unique(list(history.items, '观看记录', VIEWING_HISTORY_LIMIT).map(parseHistory), (item) => item.id, '观看记录') },
            searches: unique(
                list(input.searches, '搜索历史', SEARCH_HISTORY_LIMIT).map((item) => nonempty(item, '搜索关键词')),
                (item) => item,
                '搜索历史'
            ),
            settings: { site_name: text(settings.site_name, '网站名称', 512), current_site: text(settings.current_site, '默认视频源', 512) },
            playback: { mini: boolean(playback.mini, '迷你播放器'), gestures: boolean(playback.gestures, '触摸手势'), autoNext: boolean(playback.autoNext, '自动连播'), rate },
            theme,
            sidebarExpanded: boolean(input.sidebarExpanded, '侧栏偏好')
        }
    };
}

function referencedSourceIds(data: BackupData): string[] {
    return [...data.favorites, ...data.history.items].map((item) => sourceIdFromRef(item.site)).filter(Boolean);
}

/** 合并时保留本机源的启停和优先级，同时映射导入记录中的源与订阅编号。 */
export function prepareBackupImport(current: BackupData, incoming: BackupData, mode: BackupImportMode): BackupData {
    const replace = mode === 'replace';
    const sources = replace ? [] : current.sources.map((item) => ({ ...item }));
    const subscriptions = replace ? [] : current.subscriptions.map((item) => ({ ...item }));
    const currentSourceIds = new Set(current.sources.map((item) => item.id));
    const currentRefs = replace ? [] : referencedSourceIds(current);
    // 已删除源的本机记录不应因新导入的同号来源而被重新绑定。
    const claimedSourceIds = new Set(replace ? [] : [...currentSourceIds, ...currentRefs]);
    const sourceIds = new Map<string, string>();
    const subIds = new Map<string, string>();
    const reserved = new Set([
        ...current.sources.map((item) => item.id),
        ...incoming.sources.map((item) => item.id),
        ...current.subscriptions.map((item) => item.id),
        ...incoming.subscriptions.map((item) => item.id),
        ...currentRefs,
        ...referencedSourceIds(incoming),
        sourceIdFromRef(current.settings.current_site),
        sourceIdFromRef(incoming.settings.current_site)
    ]);
    let nextId = 0;
    const allocate = () => {
        let id: string;
        do {
            id = `import-${Date.now()}-${++nextId}`;
        } while (reserved.has(id));
        reserved.add(id);
        return id;
    };
    for (const item of incoming.subscriptions) {
        const existing = subscriptions.find((entry) => canonicalUrl(entry.url) === canonicalUrl(item.url));
        if (existing) subIds.set(item.id, existing.id);
        else {
            const id = subscriptions.some((entry) => entry.id === item.id) ? allocate() : item.id;
            subscriptions.push({ ...item, id });
            subIds.set(item.id, id);
        }
    }
    for (const item of incoming.sources) {
        const existing = sources.find((entry) => canonicalUrl(entry.url) === canonicalUrl(item.url));
        if (existing) sourceIds.set(item.id, existing.id);
        else {
            const id = claimedSourceIds.has(item.id) ? allocate() : item.id;
            claimedSourceIds.add(id);
            sources.push({ ...item, id, ...(item.subscriptionId ? { subscriptionId: subIds.get(item.subscriptionId)! } : {}) });
            sourceIds.set(item.id, id);
        }
    }
    const orphanIds = new Map<string, string>();
    const remapSite = (site: string) => {
        const id = sourceIdFromRef(site);
        let mapped = sourceIds.get(id);
        // 已删除源的历史不能因编号冲突误指向本机另一个源。
        if (!mapped && sources.some((item) => item.id === id)) {
            if (!orphanIds.has(id)) orphanIds.set(id, allocate());
            mapped = orphanIds.get(id);
        }
        return mapped ? toSourceRef(mapped) : site;
    };
    const favoriteItems = incoming.favorites.map((item) => {
        const site = item.site ? remapSite(item.site) : undefined;
        return { ...item, ...(site ? { site } : {}), id: getHistoryId(site || '', item.vodId || '', item.identity) };
    });
    const historyItems = incoming.history.items.map((item) => {
        const site = remapSite(item.site);
        return { ...item, site, id: getHistoryId(site, item.vodId, item.identity) };
    });
    const canonicalCurrentSite = (site: string) => {
        const id = sourceIdFromRef(site);
        return currentSourceIds.has(id) ? toSourceRef(id) : site;
    };
    const currentFavorites = current.favorites.map((item) => {
        const site = item.site ? canonicalCurrentSite(item.site) : undefined;
        return { ...item, ...(site ? { site } : {}), id: getHistoryId(site || '', item.vodId || '', item.identity) };
    });
    const currentHistory = current.history.items.map((item) => {
        const site = canonicalCurrentSite(item.site);
        return { ...item, site, id: getHistoryId(site, item.vodId, item.identity) };
    });
    const newest = <T extends { id: string; updatedAt: number }>(old: T[], added: T[]) => {
        const items = new Map<string, T>();
        for (const item of [...old, ...added]) {
            const existing = items.get(item.id);
            if (!existing || existing.updatedAt < item.updatedAt) items.set(item.id, item);
        }
        return [...items.values()].sort((a, b) => b.updatedAt - a.updatedAt);
    };
    const settings = replace ? { ...incoming.settings, current_site: incoming.settings.current_site ? remapSite(incoming.settings.current_site) : '' } : { ...current.settings };
    if (settings.current_site && !sources.some((item) => item.enabled && isSourceRefForId(settings.current_site, item.id))) {
        const firstEnabled = sources.find((item) => item.enabled);
        settings.current_site = firstEnabled ? toSourceRef(firstEnabled.id) : '';
    }
    return {
        ...(replace ? incoming : current),
        sources,
        subscriptions,
        settings,
        favorites: newest(replace ? [] : currentFavorites, favoriteItems),
        history: { enabled: replace ? incoming.history.enabled : current.history.enabled, items: newest(replace ? [] : currentHistory, historyItems).slice(0, VIEWING_HISTORY_LIMIT) },
        searches: replace ? incoming.searches : [...new Set([...current.searches, ...incoming.searches])].slice(0, SEARCH_HISTORY_LIMIT)
    };
}

/** 所有写入成功后才刷新应用；写入失败时恢复已写入的键。 */
export function writeBackupData(data: BackupData, storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = localStorage): void {
    const persisted = ({ name, version }: { name: string; version: number }, state: unknown): [string, string] => [name, JSON.stringify({ state, version })];
    const values: [string, string][] = [
        persisted(LOCAL_PERSISTENCE.videoSources, { videoSources: data.sources }),
        persisted(LOCAL_PERSISTENCE.subscriptions, { items: data.subscriptions }),
        persisted(LOCAL_PERSISTENCE.favorites, { items: data.favorites }),
        persisted(LOCAL_PERSISTENCE.viewingHistory, data.history),
        persisted(LOCAL_PERSISTENCE.searchHistory, { queries: data.searches }),
        persisted(LOCAL_PERSISTENCE.settings, data.settings),
        persisted(LOCAL_PERSISTENCE.playback, data.playback),
        persisted(LOCAL_PERSISTENCE.theme, { themeId: data.theme }),
        [SIDEBAR_EXPANDED_KEY, String(data.sidebarExpanded)]
    ];
    const previous = new Map(values.map(([key]) => [key, storage.getItem(key)]));
    const written: string[] = [];
    try {
        for (const [key, value] of values) {
            storage.setItem(key, value);
            written.push(key);
        }
    } catch {
        let failed = false;
        for (const key of written) {
            try {
                storage.removeItem(key);
            } catch {
                failed = true;
            }
        }
        for (const key of written) {
            try {
                const value = previous.get(key);
                if (value !== null && value !== undefined) storage.setItem(key, value);
            } catch {
                failed = true;
            }
        }
        throw new Error(failed ? '导入失败，浏览器未能完整恢复原数据，请保留备份文件并检查存储权限' : '导入未完成，原数据已保留。请检查浏览器存储空间与权限');
    }
}
