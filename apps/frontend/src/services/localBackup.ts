import { APP_SLUG } from '@/constant/brand';
import { LOCAL_BACKUP_FORMAT, SIDEBAR_EXPANDED_KEY } from '@/constant/localPersistence';
import useFavoritesStore from '@/store/useFavoritesStore';
import usePlaybackSettingsStore from '@/store/usePlaybackSettingsStore';
import useSearchHistoryStore from '@/store/useSearchHistoryStore';
import useSettingStore from '@/store/useSettingStore';
import useSubscriptionStore from '@/store/useSubscriptionStore';
import { useThemeStore } from '@/store/useThemeStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';
import type { BackupData, BackupImportMode, LocalBackup } from '@/types/backup';
import { MAX_BACKUP_BYTES, parseBackup, prepareBackupImport, writeBackupData } from '@/utils/backup';
import { safeStorage } from '@/utils/safeStorage';

/** 从运行中的白名单状态读取，包含尚未成功持久化的收藏和观看记录。 */
export function captureBackup(): LocalBackup {
    const settings = useSettingStore.getState();
    const playback = usePlaybackSettingsStore.getState();
    const history = useViewingHistoryStore.getState();
    const data: BackupData = {
        sources: useVideoSourcesStore.getState().videoSources,
        subscriptions: useSubscriptionStore.getState().items,
        favorites: useFavoritesStore.getState().items,
        history: { enabled: history.enabled, items: history.items },
        searches: useSearchHistoryStore.getState().queries,
        settings: { current_site: settings.current_site },
        playback: { mini: playback.mini, gestures: playback.gestures, autoNext: playback.autoNext, rate: playback.rate },
        theme: useThemeStore.getState().themeId,
        sidebarExpanded: safeStorage.getItem(SIDEBAR_EXPANDED_KEY) === 'true'
    };
    return parseBackup(JSON.stringify({ ...LOCAL_BACKUP_FORMAT, createdAt: new Date().toISOString(), data }));
}

/** 导出标准完整备份，不读取任意 localStorage 键或服务端环境变量。 */
export function downloadBackup(): void {
    const backup = captureBackup();
    const content = new Blob([JSON.stringify(backup)], { type: 'application/json' });
    if (content.size > MAX_BACKUP_BYTES) throw new Error('完整备份超过 5 MB，请整理本地数据后重试');
    const objectUrl = URL.createObjectURL(content);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = `${APP_SLUG}-backup-${backup.createdAt.slice(0, 10)}.json`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

/** 导入成功后由调用方立即刷新页面，重新载入浏览器中的权威状态。 */
export function restoreBackup(backup: LocalBackup, mode: BackupImportMode): void {
    const subscriptionStore = useSubscriptionStore.getState();
    const current = captureBackup();
    const prepared = prepareBackupImport(current.data, backup.data, mode);
    const validated = parseBackup(JSON.stringify({ ...backup, data: prepared }));
    subscriptionStore.setPaused(true);
    try {
        writeBackupData(validated.data);
    } catch (error) {
        subscriptionStore.setPaused(false);
        throw error;
    }
}
