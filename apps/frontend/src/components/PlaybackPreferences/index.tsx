import { Card, Flex, Select, Switch, Button } from 'antd';
import { Link } from 'react-router';

import usePlaybackSettingsStore from '@/store/usePlaybackSettingsStore';
import useSearchHistoryStore from '@/store/useSearchHistoryStore';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';

interface PlaybackPreferencesProps {
    section: 'playback' | 'data';
}
export default function PlaybackPreferences({ section }: PlaybackPreferencesProps) {
    const { mini, gestures, autoNext, rate, update } = usePlaybackSettingsStore();
    const history = useViewingHistoryStore();
    const searches = useSearchHistoryStore();
    return (
        <Card title={section === 'playback' ? '播放设置' : '数据管理'}>
            <Flex vertical gap={20}>
                {section === 'playback' ? (
                    <>
                        <Flex justify="space-between" align="center" gap={12}>
                            <label htmlFor="mini-player-enabled">滚动离开视频后显示迷你播放器</label>
                            <Switch id="mini-player-enabled" checked={mini} onChange={(mini) => update({ mini })} />
                        </Flex>
                        <Flex justify="space-between" align="center" gap={12}>
                            <label htmlFor="player-gestures-enabled">触摸手势（横滑快进、长按临时 2 倍速）</label>
                            <Switch id="player-gestures-enabled" checked={gestures} onChange={(gestures) => update({ gestures })} />
                        </Flex>
                        <Flex justify="space-between" align="center" gap={12}>
                            <label htmlFor="auto-next-enabled">播放结束后自动下一集</label>
                            <Switch id="auto-next-enabled" checked={autoNext} onChange={(autoNext) => update({ autoNext })} />
                        </Flex>
                        <Flex justify="space-between" align="center" gap={12}>
                            <span>默认播放速度</span>
                            <Select
                                aria-label="默认播放速度"
                                value={rate}
                                style={{ width: 110 }}
                                options={[0.5, 1, 1.25, 1.5, 2].map((value) => ({ value, label: `${value} 倍速` }))}
                                onChange={(rate) => update({ rate })}
                            />
                        </Flex>
                        <span style={{ color: 'var(--color-text-secondary)' }}>仅对内置播放器生效；外部网页播放器不支持这些控制。默认倍速在下次加载视频时生效。</span>
                    </>
                ) : (
                    <>
                        <Flex justify="space-between" align="center">
                            <label htmlFor="settings-history-enabled">记录观看进度</label>
                            <Switch id="settings-history-enabled" checked={history.enabled} onChange={history.setEnabled} />
                        </Flex>
                        <Flex gap={12} wrap>
                            <Link to="/history">管理观看记录（{history.items.length}）</Link>
                            <Link to="/favorites">管理收藏</Link>
                        </Flex>
                        <Button disabled={!searches.queries.length} onClick={searches.clear}>
                            清空搜索历史（{searches.queries.length}）
                        </Button>
                        <span style={{ color: 'var(--color-text-secondary)' }}>收藏、记录与偏好保存在当前浏览器，不会同步到其他设备。</span>
                    </>
                )}
            </Flex>
        </Card>
    );
}
