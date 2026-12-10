import { RobotOutlined, StopOutlined } from '@ant-design/icons';
import { API_BASE_PATH } from '@daoyingtv/shared';
import { Button, Drawer, Space, Spin } from 'antd';
import { useEffect, useRef, useState } from 'react';

import readSummaryStream from './readSummaryStream';
import { useStyles } from './styles';

import useIsMobile from '@/hooks/useIsMobile';
import { apiFetch } from '@/utils/request/siteAccess';

interface AiSummaryProps {
    title: string;
    content: string;
    year?: string;
    area?: string;
    actor?: string;
    director?: string;
}

type SummaryStatus = 'idle' | 'loading' | 'ready' | 'stopped' | 'error';

export default function AiSummary(props: AiSummaryProps) {
    const { styles } = useStyles();
    const { isMobile } = useIsMobile();
    const [open, setOpen] = useState(false);
    const [summary, setSummary] = useState('');
    const [status, setStatus] = useState<SummaryStatus>('idle');
    const [error, setError] = useState('');
    const active = useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            const request = active.current;
            active.current = null;
            request?.abort();
        };
    }, []);

    const generate = async () => {
        if (active.current) return;
        const request = new AbortController();
        active.current = request;
        setSummary('');
        setError('');
        setStatus('loading');

        try {
            const response = await apiFetch(`${API_BASE_PATH}/ai/summarize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(props),
                signal: request.signal
            });
            if (!response.ok) {
                const data: { message?: unknown } | null = await response.json().catch(() => null);
                throw new Error(typeof data?.message === 'string' ? data.message : '暂时无法生成总结，请稍后重试');
            }
            if (!response.body || !response.headers.get('content-type')?.includes('text/event-stream')) {
                throw new Error('未收到有效的总结，请重试');
            }

            await readSummaryStream(response.body, (text) => {
                if (active.current === request) setSummary((previous) => previous + text);
            });
            if (active.current === request) setStatus('ready');
        } catch (cause) {
            if (active.current !== request || request.signal.aborted) return;
            setError(cause instanceof Error ? cause.message : '生成失败，请重试');
            setStatus('error');
        } finally {
            if (active.current === request) active.current = null;
        }
    };

    const stop = () => {
        const request = active.current;
        if (!request) return;
        active.current = null;
        request.abort();
        setStatus('stopped');
    };

    return (
        <>
            <Button
                type="text"
                icon={<RobotOutlined />}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => {
                    setOpen(true);
                    if (status === 'idle') void generate();
                }}
            >
                AI 总结
            </Button>
            <Drawer
                title="AI 总结"
                placement={isMobile ? 'bottom' : 'right'}
                size={isMobile ? 'min(78dvh, 640px)' : 420}
                open={open}
                onClose={() => {
                    stop();
                    setOpen(false);
                }}
                destroyOnHidden
            >
                <div className={styles.content}>
                    <h2>{props.title}</h2>
                    <p className={styles.note}>根据片源简介生成，仅供参考。</p>
                    {status === 'loading' && (
                        <Space role="status" className={styles.state}>
                            <Spin size="small" />
                            正在生成…
                        </Space>
                    )}
                    {status === 'stopped' && (
                        <p role="status" className={styles.note}>
                            {summary ? '已停止，以下内容未生成完。' : '已停止生成。'}
                        </p>
                    )}
                    {status === 'error' && (
                        <p role="alert" className={styles.error}>
                            {summary ? `生成中断，以下内容不完整。 ${error}` : error}
                        </p>
                    )}
                    {summary && <p className={styles.summary}>{summary}</p>}
                    {status === 'loading' && (
                        <Button className={styles.action} icon={<StopOutlined />} onClick={stop}>
                            停止生成
                        </Button>
                    )}
                    {(status === 'error' || status === 'stopped') && (
                        <Button className={styles.action} onClick={() => void generate()}>
                            {status === 'stopped' ? '重新生成' : '重试'}
                        </Button>
                    )}
                </div>
            </Drawer>
        </>
    );
}
