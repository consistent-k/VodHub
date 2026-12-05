import { DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { App, Button, Modal, Radio, Upload } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { useStyles } from './styles';

import { downloadBackup, restoreBackup } from '@/services/localBackup';
import type { BackupImportMode, LocalBackup } from '@/types/backup';
import { MAX_BACKUP_BYTES, parseBackup } from '@/utils/backup';

/** 完整备份的文件选择、内容预览与显式导入。 */
export default function BackupManager() {
    const { styles } = useStyles();
    const { message } = App.useApp();
    const [pending, setPending] = useState<{ name: string; backup: LocalBackup }>();
    const [mode, setMode] = useState<BackupImportMode>('merge');
    const [reading, setReading] = useState(false);
    const [applying, setApplying] = useState(false);
    const [error, setError] = useState('');
    const requestRef = useRef(0);
    useEffect(
        () => () => {
            requestRef.current += 1;
        },
        []
    );
    const exportCurrent = () => {
        try {
            downloadBackup();
        } catch (error) {
            message.error(error instanceof Error ? error.message : '备份导出失败');
        }
    };
    const readFile = async (file: File) => {
        const request = ++requestRef.current;
        setReading(true);
        setError('');
        try {
            if (file.size > MAX_BACKUP_BYTES) throw new Error('备份文件超过 5 MB');
            const backup = parseBackup(await file.text());
            if (request !== requestRef.current) return;
            setMode('merge');
            setPending({ name: file.name, backup });
        } catch (error) {
            if (request === requestRef.current) setError(error instanceof Error ? error.message : '无法读取备份文件');
        } finally {
            if (request === requestRef.current) setReading(false);
        }
        return Upload.LIST_IGNORE;
    };
    const apply = () => {
        if (!pending || applying) return;
        setApplying(true);
        setError('');
        try {
            restoreBackup(pending.backup, mode);
            window.location.reload();
        } catch (error) {
            setError(error instanceof Error ? error.message : '导入失败，未能应用备份');
            setApplying(false);
        }
    };
    const data = pending?.backup.data;
    return (
        <section className={styles.section} aria-label="完整数据备份">
            <h2>完整数据备份</h2>
            <p>将视频源、订阅、收藏、观看记录、搜索历史及界面与播放偏好保存到文件，方便换设备或恢复数据。</p>
            <div className={styles.actions}>
                <Button icon={<DownloadOutlined />} onClick={exportCurrent}>
                    导出完整备份
                </Button>
                <Upload accept=".json,application/json" showUploadList={false} beforeUpload={readFile} disabled={reading || applying}>
                    <Button icon={<UploadOutlined />} loading={reading}>
                        从备份恢复
                    </Button>
                </Upload>
            </div>
            {error && !pending && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
            <small>备份直接保存到本机，不会上传服务器。单独的视频源列表请在视频源管理中导入。</small>
            <Modal
                title="恢复完整备份"
                open={Boolean(pending)}
                onCancel={
                    applying
                        ? undefined
                        : () => {
                              setPending(undefined);
                              setError('');
                          }
                }
                closable={!applying}
                keyboard={!applying}
                mask={{ closable: !applying }}
                destroyOnHidden
                footer={
                    <div className={styles.footer}>
                        <Button onClick={exportCurrent} disabled={applying}>
                            先备份当前数据
                        </Button>
                        <Button
                            onClick={() => {
                                setPending(undefined);
                                setError('');
                            }}
                            disabled={applying}
                        >
                            取消
                        </Button>
                        <Button type="primary" danger={mode === 'replace'} loading={applying} onClick={apply}>
                            {mode === 'replace' ? '覆盖并恢复' : '合并导入'}
                        </Button>
                    </div>
                }
            >
                {pending && data && (
                    <>
                        <p className={styles.file}>
                            {pending.name}
                            <small>备份时间：{new Date(pending.backup.createdAt).toLocaleString('zh-CN')}</small>
                        </p>
                        <dl className={styles.summary}>
                            {[
                                ['视频源', data.sources.length],
                                ['订阅', data.subscriptions.length],
                                ['收藏', data.favorites.length],
                                ['观看记录', data.history.items.length],
                                ['搜索历史', data.searches.length]
                            ].map(([label, count]) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{count} 条</dd>
                                </div>
                            ))}
                        </dl>
                        <Radio.Group className={styles.modes} value={mode} onChange={(event) => setMode(event.target.value)} disabled={applying}>
                            <Radio value="merge">
                                <strong>合并（推荐）</strong>
                                <small>保留当前偏好和源顺序，追加新数据；同条收藏或记录保留较新的版本。</small>
                            </Radio>
                            <Radio value="replace">
                                <strong>覆盖恢复</strong>
                                <small>以文件中的数据替换当前源、订阅、收藏、历史和偏好。空列表也会覆盖。</small>
                            </Radio>
                        </Radio.Group>
                        {error && (
                            <p role="alert" className={styles.error}>
                                {error}
                            </p>
                        )}
                        <p className={styles.note}>确认后会刷新页面。覆盖恢复前可先导出当前数据。</p>
                    </>
                )}
            </Modal>
        </section>
    );
}
