import { AppstoreOutlined, DatabaseOutlined, PlayCircleOutlined, SettingOutlined } from '@ant-design/icons';
import { App, Button, Collapse, Form, Input } from 'antd';
import React, { useState } from 'react';
import { useSearchParams } from 'react-router';

import { useStyles } from './styles';

import CmsManagement from '@/components/CmsManagement';
import PlaybackPreferences from '@/components/PlaybackPreferences';
import SubscriptionManager from '@/components/SubscriptionManager';
import { ThemeSelector } from '@/components/ThemeSelector';
import UtilityPage from '@/components/UtilityPage';
import { useUtilityPageStyles } from '@/components/UtilityPage/styles';
import useSettingStore from '@/store/useSettingStore';
import useSubscriptionStore from '@/store/useSubscriptionStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';

const sections = [
    { value: 'general', label: '基础与外观', icon: <SettingOutlined aria-hidden="true" /> },
    { value: 'sources', label: '视频源', icon: <AppstoreOutlined aria-hidden="true" /> },
    { value: 'playback', label: '播放', icon: <PlayCircleOutlined aria-hidden="true" /> },
    { value: 'data', label: '数据', icon: <DatabaseOutlined aria-hidden="true" /> }
];

const SettingPage: React.FC = () => {
    const [params, setParams] = useSearchParams();
    const current = sections.find((item) => item.value === params.get('section')) || sections[0];
    const { site_name, updateSetting } = useSettingStore();
    const sources = useVideoSourcesStore((state) => state.videoSources);
    const subscriptions = useSubscriptionStore((state) => state.items);
    const [dirty, setDirty] = useState(false);
    const [form] = Form.useForm<{ site_name: string }>();
    const { styles, cx } = useStyles();
    const { styles: utility } = useUtilityPageStyles();
    const { message } = App.useApp();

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
                    <section className={styles.section} aria-label="网站名称设置">
                        <div className={styles.sectionHeading}>
                            <h2>网站名称</h2>
                            {dirty && <span role="status">有未保存的修改</span>}
                        </div>
                        <Form
                            form={form}
                            layout="vertical"
                            initialValues={{ site_name: site_name || 'VodNext' }}
                            onValuesChange={(_, values) => setDirty(values.site_name !== (site_name || 'VodNext'))}
                            onFinish={(values) => {
                                const name = values.site_name.trim();
                                updateSetting({ site_name: name });
                                form.setFieldsValue({ site_name: name });
                                setDirty(false);
                                message.success('网站名称已保存');
                            }}
                            autoComplete="off"
                        >
                            <div className={styles.nameForm}>
                                <Form.Item name="site_name" rules={[{ required: true, whitespace: true, message: '请输入网站名称' }]}>
                                    <Input aria-label="网站名称" placeholder="请输入网站名称" />
                                </Form.Item>
                                <div className={styles.formActions}>
                                    <Button
                                        disabled={!dirty}
                                        onClick={() => {
                                            form.setFields([{ name: 'site_name', value: site_name || 'VodNext', errors: [] }]);
                                            setDirty(false);
                                        }}
                                    >
                                        撤销修改
                                    </Button>
                                    <Button type="primary" htmlType="submit" disabled={!dirty}>
                                        保存名称
                                    </Button>
                                </div>
                            </div>
                        </Form>
                    </section>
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
