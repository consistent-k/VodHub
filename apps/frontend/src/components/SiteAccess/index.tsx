import { Button, Input, Spin } from 'antd';
import type { FormEvent, ReactNode } from 'react';
import { useEffect, useState } from 'react';

import './index.css';

import { readSiteAccess, SITE_ACCESS_REQUIRED, unlockSite } from '@/utils/request/siteAccess';

type Phase = 'checking' | 'ready' | 'locked' | 'unconfigured' | 'offline';

export default function SiteAccess({ children }: { children: ReactNode }) {
    const [phase, setPhase] = useState<Phase>('checking');
    const [attempt, setAttempt] = useState(0);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        readSiteAccess(controller.signal)
            .then((data) => {
                setPhase(!data.configured ? 'unconfigured' : data.authenticated ? 'ready' : 'locked');
            })
            .catch(() => {
                if (!controller.signal.aborted) setPhase('offline');
            });
        const expired = () => {
            setError('会话已过期，请重新验证。');
            setPhase('locked');
        };
        window.addEventListener(SITE_ACCESS_REQUIRED, expired);
        return () => {
            controller.abort();
            window.removeEventListener(SITE_ACCESS_REQUIRED, expired);
        };
    }, [attempt]);

    async function submit(event: FormEvent) {
        event.preventDefault();
        if (!password || submitting) return;
        setError('');
        setSubmitting(true);
        try {
            await unlockSite(password);
            setPassword('');
            setPhase('ready');
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : '验证失败，请重试。');
        } finally {
            setSubmitting(false);
        }
    }

    if (phase === 'ready') return children;

    return (
        <main className="site-access">
            <section className="site-access-panel" aria-labelledby="site-access-title">
                <h1 id="site-access-title">倒映TV</h1>
                {phase === 'checking' && <Spin aria-label="正在检查站点状态" />}
                {phase === 'unconfigured' && <p role="status">站点尚未完成配置，请联系部署者。</p>}
                {phase === 'offline' && (
                    <>
                        <p role="alert">无法检查站点状态，请检查网络后重试。</p>
                        <Button
                            onClick={() => {
                                setPhase('checking');
                                setAttempt((value) => value + 1);
                            }}
                        >
                            重试
                        </Button>
                    </>
                )}
                {phase === 'locked' && (
                    <form onSubmit={submit}>
                        <label htmlFor="site-access-password">此站点需要访问密码</label>
                        <Input.Password
                            id="site-access-password"
                            autoComplete="current-password"
                            placeholder="输入访问密码"
                            value={password}
                            disabled={submitting}
                            maxLength={256}
                            onChange={(event) => setPassword(event.target.value)}
                            autoFocus
                        />
                        {error && (
                            <p className="site-access-error" role="alert">
                                {error}
                            </p>
                        )}
                        <Button type="primary" htmlType="submit" loading={submitting} disabled={!password} block>
                            进入倒映TV
                        </Button>
                    </form>
                )}
            </section>
        </main>
    );
}
