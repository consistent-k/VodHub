import { DeleteOutlined } from '@ant-design/icons';
import { Button, Progress } from 'antd';
import { Link } from 'react-router';

import { useStyles } from './styles';

import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';
import { formatPlaybackTime, getHistoryPath } from '@/utils/history';

interface ContinueWatchingProps {
    full?: boolean;
}

export default function ContinueWatching({ full = false }: ContinueWatchingProps) {
    const { styles } = useStyles();
    const { items, remove, enabled, storageError } = useViewingHistoryStore();
    const sources = useVideoSourcesStore((state) => state.videoSources);
    const visible = full ? items : items.filter((item) => !item.completed).slice(0, 6);
    if (!full && (!enabled || !visible.length)) return null;

    return (
        <section className={styles.section}>
            {!full && (
                <div className={styles.header}>
                    <h2>继续观看</h2>
                    <Link to="/history">全部记录</Link>
                </div>
            )}
            {storageError && <p role="status">浏览器未能保存观看记录，本次进度可能在刷新后丢失。</p>}
            {!visible.length ? (
                <div className={styles.empty}>
                    <span>{enabled ? '还没有观看记录，播放后会自动记录' : '观看记录已关闭'}</span>
                    <Link to="/home">发现影片</Link>
                </div>
            ) : (
                <div className={styles.grid}>
                    {visible.map((item) => {
                        const available = sources.some((source) => (`custom_${source.id}` === item.site || source.id === item.site) && source.enabled);
                        return (
                            <article key={item.id} className={styles.card}>
                                <Link to={available ? getHistoryPath(item) : '/setting'} aria-label={available ? `继续观看${item.title} ${item.episodeName}` : `${item.title}的视频源已停用，前往设置`}>
                                    {item.posterUrl && (
                                        <img
                                            src={item.posterUrl}
                                            alt=""
                                            loading="lazy"
                                            onError={(event) => {
                                                event.currentTarget.style.visibility = 'hidden';
                                            }}
                                        />
                                    )}
                                    <div className={styles.info}>
                                        <strong>{item.title}</strong>
                                        <p>
                                            {item.identity?.mediaType === 'tv' ? `${item.identity.seasonNumber === 0 ? '特别篇' : `第 ${item.identity.seasonNumber ?? 1} 季`} · ` : ''}
                                            {item.episodeName} · {item.sourceName}
                                        </p>
                                        <p>
                                            {!available
                                                ? '视频源已删除或停用，前往设置'
                                                : item.completed
                                                  ? '已看完，可从头播放'
                                                  : item.progressSupported
                                                    ? `看到 ${formatPlaybackTime(item.position)} / ${formatPlaybackTime(item.duration)}`
                                                    : '已记住集数，外部播放器不支持进度续播'}
                                        </p>
                                    </div>
                                </Link>
                                {item.progressSupported && (
                                    <Progress percent={item.completed ? 100 : item.duration > 0 ? Math.min(100, (item.position / item.duration) * 100) : 0} showInfo={false} size="small" />
                                )}
                                <div className={styles.footer}>
                                    <time dateTime={new Date(item.updatedAt).toISOString()}>{new Date(item.updatedAt).toLocaleString('zh-CN')}</time>
                                    <Button type="text" size="small" icon={<DeleteOutlined />} aria-label={`删除${item.title}的观看记录`} onClick={() => remove(item.id)} />
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
