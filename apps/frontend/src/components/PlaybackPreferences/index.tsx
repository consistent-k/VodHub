import { Button, Popconfirm, Select, Switch } from 'antd';
import { Link } from 'react-router';

import { useStyles } from './styles';

import BackupManager from '@/components/BackupManager';
import { PLAYBACK_RATES } from '@/constant/playback';
import usePlaybackSettingsStore from '@/store/usePlaybackSettingsStore';
import useSearchHistoryStore from '@/store/useSearchHistoryStore';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';

interface PlaybackPreferencesProps {
    section: 'playback' | 'data';
}
export default function PlaybackPreferences({ section }: PlaybackPreferencesProps) {
    const { styles } = useStyles();
    const { mini, gestures, autoNext, rate, update } = usePlaybackSettingsStore();
    const history = useViewingHistoryStore();
    const searches = useSearchHistoryStore();
    return (
        <section aria-label={section === 'playback' ? '播放设置' : '数据管理'}>
            <header className={styles.heading}>
                <h2>{section === 'playback' ? '播放偏好' : '记录与存储'}</h2>
                <span>修改后自动保存</span>
            </header>
            <div className={styles.rows}>
                {section === 'playback' ? (
                    <>
                        <div className={styles.row}>
                            <div>
                                <label htmlFor="mini-player-enabled">迷你播放器</label>
                                <p>滚动离开视频后，继续在悬浮窗口观看。</p>
                            </div>
                            <Switch id="mini-player-enabled" checked={mini} onChange={(mini) => update({ mini })} />
                        </div>
                        <div className={styles.row}>
                            <div>
                                <label htmlFor="player-gestures-enabled">触摸手势</label>
                                <p>横滑快进，长按临时使用 2 倍速。</p>
                            </div>
                            <Switch id="player-gestures-enabled" checked={gestures} onChange={(gestures) => update({ gestures })} />
                        </div>
                        <div className={styles.row}>
                            <div>
                                <label htmlFor="auto-next-enabled">自动播放下一集</label>
                                <p>当前剧集播放结束后继续下一集。</p>
                            </div>
                            <Switch id="auto-next-enabled" checked={autoNext} onChange={(autoNext) => update({ autoNext })} />
                        </div>
                        <div className={styles.row}>
                            <div>
                                <label htmlFor="default-playback-rate">默认播放速度</label>
                                <p>下次加载视频时生效。</p>
                            </div>
                            <Select
                                id="default-playback-rate"
                                aria-label="默认播放速度"
                                value={rate}
                                className={styles.rate}
                                options={PLAYBACK_RATES.map((value) => ({ value, label: `${value} 倍速` }))}
                                onChange={(rate) => update({ rate })}
                            />
                        </div>
                    </>
                ) : (
                    <>
                        <div className={styles.row}>
                            <div>
                                <label htmlFor="settings-history-enabled">记录观看进度</label>
                                <p>保存看到的集数与内置播放器的播放位置。</p>
                            </div>
                            <Switch id="settings-history-enabled" checked={history.enabled} onChange={history.setEnabled} />
                        </div>
                        <div className={styles.row}>
                            <div>
                                <span className={styles.label}>观看记录与收藏</span>
                                <p>在各自页面查看、整理和移除内容。</p>
                            </div>
                            <div className={styles.links}>
                                <Link to="/history">观看记录（{history.items.length}）</Link>
                                <Link to="/favorites">收藏夹</Link>
                            </div>
                        </div>
                        <div className={styles.row}>
                            <div>
                                <span className={styles.label}>搜索历史</span>
                                <p>当前浏览器保存了 {searches.queries.length} 条搜索。</p>
                            </div>
                            <Popconfirm title="清空搜索历史？" description="观看记录与收藏会保留。" onConfirm={searches.clear} okText="清空" cancelText="取消">
                                <Button danger disabled={!searches.queries.length}>
                                    清空搜索历史
                                </Button>
                            </Popconfirm>
                        </div>
                    </>
                )}
            </div>
            <p className={styles.note}>{section === 'playback' ? '播放偏好仅对内置播放器生效，外部网页播放器不支持这些控制。' : '收藏、记录与偏好保存在当前浏览器，不会同步到其他设备。'}</p>
            {section === 'data' && <BackupManager />}
        </section>
    );
}
