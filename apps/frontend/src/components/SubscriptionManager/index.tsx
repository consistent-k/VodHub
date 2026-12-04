import { App, Button, Flex, Input, Popconfirm, Select } from 'antd';
import { useState } from 'react';

import { useStyles } from './styles';

import useSubscriptionStore from '@/store/useSubscriptionStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';

const intervals = [
    { value: 0, label: '仅手动刷新' },
    { value: 1, label: '每小时' },
    { value: 6, label: '每 6 小时' },
    { value: 24, label: '每天' }
];
export default function SubscriptionManager() {
    const { styles } = useStyles();
    const { items, busy, add, refresh, remove, updateInterval } = useSubscriptionStore();
    const sources = useVideoSourcesStore((state) => state.videoSources);
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [hours, setHours] = useState(6);
    const { message } = App.useApp();
    return (
        <section className={styles.section} aria-label="远程视频源订阅">
            <h2 style={{ fontSize: 18, marginTop: 0 }}>远程视频源订阅</h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>
                在应用打开期间自动同步。地址需允许跨域访问，格式为含 name、url 的 JSON 数组。刷新失败保留原列表；本地同地址源优先，已有启停和优先级保留。
            </p>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    try {
                        const id = add(name, url, hours);
                        setName('');
                        setUrl('');
                        void refresh(id);
                    } catch (error) {
                        message.error(error instanceof Error ? error.message : '无法添加订阅');
                    }
                }}
            >
                <div className={styles.form}>
                    <Input aria-label="订阅名称" placeholder="订阅名称" value={name} onChange={(e) => setName(e.target.value)} required />
                    <Input aria-label="订阅地址" placeholder="https://example.com/sources.json" value={url} onChange={(e) => setUrl(e.target.value)} required />
                    <Select aria-label="新订阅刷新周期" value={hours} options={intervals} onChange={setHours} style={{ width: 145 }} />
                    <Button type="primary" htmlType="submit">
                        添加订阅
                    </Button>
                </div>
            </form>
            {!items.length && <p>尚未添加订阅。</p>}
            {items.map((item) => (
                <article key={item.id} className={styles.entry}>
                    <Flex justify="space-between" align="center" gap={12} wrap>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <strong>{item.name}</strong>
                            <div style={{ wordBreak: 'break-all', color: 'var(--color-text-secondary)', fontSize: 12 }}>{item.url}</div>
                            <div style={{ fontSize: 12 }}>
                                包含 {sources.filter((source) => source.subscriptionId === item.id).length} 个源 ·{' '}
                                {item.lastSuccess ? `上次成功 ${new Date(item.lastSuccess).toLocaleString('zh-CN')}` : '尚未成功同步'}
                            </div>
                        </div>
                        <Flex gap={8} wrap>
                            <Select aria-label={`${item.name}刷新周期`} value={item.intervalHours} options={intervals} onChange={(hours) => updateInterval(item.id, hours)} style={{ width: 145 }} />
                            <Button disabled={busy.includes(item.id)} onClick={() => void refresh(item.id)}>
                                {busy.includes(item.id) ? '刷新中…' : '立即刷新'}
                            </Button>
                            <Popconfirm title="移除订阅及其视频源？" description="本地源、收藏和观看记录会保留。" onConfirm={() => remove(item.id)} okText="移除" cancelText="取消">
                                <Button danger>移除订阅</Button>
                            </Popconfirm>
                        </Flex>
                    </Flex>
                    {item.error && (
                        <p role="status" style={{ color: 'var(--color-text-secondary)' }}>
                            {item.error}
                        </p>
                    )}
                </article>
            ))}
        </section>
    );
}
