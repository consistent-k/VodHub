import { Button, Flex } from 'antd';
import { useEffect, useRef, useState } from 'react';

import useSourceHealthStore from '@/store/useSourceHealthStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';

export default function SourceHealth() {
    const { videoSources, reorderSources } = useVideoSourcesStore();
    const { results, check } = useSourceHealthStore();
    const controller = useRef<AbortController | null>(null);
    const [busy, setBusy] = useState(false);
    useEffect(() => () => controller.current?.abort(), []);
    const run = async () => {
        controller.current?.abort();
        const next = new AbortController();
        controller.current = next;
        setBusy(true);
        await check(videoSources, next.signal);
        if (controller.current === next) setBusy(false);
    };
    const sortByLatency = () =>
        reorderSources(
            [...videoSources]
                .sort((a, b) => {
                    const first = results[a.id],
                        second = results[b.id];
                    return (first?.url === a.url && first.status === 'online' ? first.latency! : Infinity) - (second?.url === b.url && second.status === 'online' ? second.latency! : Infinity);
                })
                .map((source) => source.id)
        );
    return (
        <Flex vertical gap={12} style={{ marginBottom: 24 }}>
            <Flex gap={8} wrap>
                <Button disabled={busy || !videoSources.length} onClick={run}>
                    检测全部源
                </Button>
                {busy && <Button onClick={() => controller.current?.abort()}>取消检测</Button>}
                <Button disabled={busy || !videoSources.some((source) => results[source.id]?.url === source.url && results[source.id]?.status === 'online')} onClick={sortByLatency}>
                    按接口延迟排序
                </Button>
            </Flex>
            <span style={{ color: 'var(--color-text-secondary)' }}>仅检测接口可达性，不代表影片可播放。列表越靠前，搜索越先请求；检测结果仅当前会话有效。</span>
            {videoSources.map((source, index) => {
                const result = results[source.id]?.url === source.url ? results[source.id] : undefined;
                const labels = { checking: '检测中', online: `接口可达 · ${result?.latency} ms`, error: '接口异常', timeout: '请求超时', cancelled: '已取消' };
                return (
                    <Flex key={source.id} align="center" justify="space-between" gap={8} wrap>
                        <span>
                            {index + 1}. {source.name} · <span role="status">{result ? labels[result.status] : '未检测'}</span>
                        </span>
                        <Flex gap={8}>
                            <Button
                                size="small"
                                disabled={busy || index === 0}
                                aria-label={`提高${source.name}优先级`}
                                onClick={() => {
                                    const ids = videoSources.map((item) => item.id);
                                    [ids[index - 1], ids[index]] = [ids[index], ids[index - 1]];
                                    reorderSources(ids);
                                }}
                            >
                                上移
                            </Button>
                            <Button
                                size="small"
                                disabled={busy || index === videoSources.length - 1}
                                aria-label={`降低${source.name}优先级`}
                                onClick={() => {
                                    const ids = videoSources.map((item) => item.id);
                                    [ids[index + 1], ids[index]] = [ids[index], ids[index + 1]];
                                    reorderSources(ids);
                                }}
                            >
                                下移
                            </Button>
                        </Flex>
                    </Flex>
                );
            })}
        </Flex>
    );
}
