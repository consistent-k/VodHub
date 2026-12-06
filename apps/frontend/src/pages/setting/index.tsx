import { AppstoreOutlined, DatabaseOutlined, PlayCircleOutlined, SettingOutlined } from '@ant-design/icons';
import { Button, Collapse } from 'antd';
import type { FC } from 'react';
import { useSearchParams } from 'react-router';

import { useStyles } from './styles';

import CmsManagement from '@/components/CmsManagement';
import PlaybackPreferences from '@/components/PlaybackPreferences';
import SubscriptionManager from '@/components/SubscriptionManager';
import { ThemeSelector } from '@/components/ThemeSelector';
import UtilityPage from '@/components/UtilityPage';
import { useUtilityPageStyles } from '@/components/UtilityPage/styles';
import useSubscriptionStore from '@/store/useSubscriptionStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';

const sections = [
    { value: 'general', label: '外观', icon: <SettingOutlined aria-hidden="true" /> },
    { value: 'sources', label: '视频源', icon: <AppstoreOutlined aria-hidden="true" /> },
    { value: 'playback', label: '播放', icon: <PlayCircleOutlined aria-hidden="true" /> },
    { value: 'data', label: '数据', icon: <DatabaseOutlined aria-hidden="true" /> }
];

const SettingPage: FC = () => {
    const [params, setParams] = useSearchParams();
    const current = sections.find((item) => item.value === params.get('section')) || sections[0];
    const sources = useVideoSourcesStore((state) => state.videoSources);
    const subscriptions = useSubscriptionStore((state) => state.items);
    const { styles, cx } = useStyles();
    const { styles: utility } = useUtilityPageStyles();

    return (
        <UtilityPage title="设置">
            <nav className={cx(utility.switcher, styles.navigation)} aria-label="设置分区">
                {sections.map(({ value, label, icon }) => (
                    <Button
                        key={value}
                        type="text"
                        icon={icon}
                        autoInsertSpace={false}
                        className={cx(styles.navButton, current.value === value && styles.active)}
                        aria-pressed={current.value === value}
                        onClick={() =>
                            setParams((previous) => {
                                const next = new URLSearchParams(previous);
                                next.set('section', value);
                                return next;
                            })
                        }
                    >
                        {label}
                    </Button>
                ))}
            </nav>
            <div className={styles.content}>
                <div style={{ display: current.value === 'general' ? undefined : 'none' }}>
                    <section className={styles.section} aria-label="主题设置">
                        <div className={styles.sectionHeading}>
                            <h2>界面主题</h2>
                            <span>选择后自动保存</span>
                        </div>
                        <ThemeSelector />
                    </section>
                </div>
                {current.value === 'sources' && (
                    <section className={styles.section} aria-label="视频源管理">
                        <div className={styles.sectionHeading}>
                            <h2>视频源管理</h2>
                            <span>
                                共 {sources.length} 个 · 已启用 {sources.filter((source) => source.enabled).length} 个
                            </span>
                        </div>
                        <Collapse
                            className={styles.subscription}
                            expandIconPlacement="end"
                            styles={{
                                header: { alignItems: 'center', minHeight: 56, paddingInline: 16, fontWeight: 500 },
                                body: { padding: '12px 16px 16px' }
                            }}
                            items={[
                                {
                                    key: 'subscriptions',
                                    label: '远程订阅',
                                    extra: <span className={styles.muted}>{subscriptions.length ? `${subscriptions.length} 个订阅` : '按需添加'}</span>,
                                    children: <SubscriptionManager />
                                }
                            ]}
                        />
                        <CmsManagement />
                    </section>
                )}
                {(current.value === 'playback' || current.value === 'data') && <PlaybackPreferences section={current.value} />}
            </div>
        </UtilityPage>
    );
};

export default SettingPage;
