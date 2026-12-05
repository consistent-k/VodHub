import { AppstoreOutlined, DatabaseOutlined, PlayCircleOutlined, SettingOutlined } from '@ant-design/icons';
import { App, Button, Collapse, Form, Input } from 'antd';
import React, { useState } from 'react';
import { useSearchParams } from 'react-router';

import { useStyles } from './styles';

import CmsManagement from '@/components/CmsManagement';
import PageHeading from '@/components/PageHeading';
import PlaybackPreferences from '@/components/PlaybackPreferences';
import SubscriptionManager from '@/components/SubscriptionManager';
import { ThemeSelector } from '@/components/ThemeSelector';
import useSettingStore from '@/store/useSettingStore';
import useSubscriptionStore from '@/store/useSubscriptionStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';

const sections = [
    { value: 'general', label: '基础与外观', description: '调整网站名称与观影界面。', icon: <SettingOutlined aria-hidden="true" /> },
    { value: 'sources', label: '视频源', description: '管理播放源、检测可用性与调整搜索优先级。', icon: <AppstoreOutlined aria-hidden="true" /> },
    { value: 'playback', label: '播放', description: '按你的习惯调整内置播放器。', icon: <PlayCircleOutlined aria-hidden="true" /> },
    { value: 'data', label: '数据', description: '管理保存在当前浏览器中的记录。', icon: <DatabaseOutlined aria-hidden="true" /> }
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
    const { message } = App.useApp();

    return (
        <div className={styles.page}>
            <PageHeading eyebrow="偏好管理" title="设置" description="管理界面、视频源、播放偏好和本机数据。" />
            <div className={styles.workspace}>
                <nav className={styles.navigation} aria-label="设置分区">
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
                    <header className={styles.context}>
                        <h2>{current.label}</h2>
                        <p>{current.description}</p>
                    </header>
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
                        <>
                            <section className={styles.section} aria-label="视频源管理">
                                <div className={styles.sectionHeading}>
                                    <h2>视频源管理</h2>
                                    <span>
                                        共 {sources.length} 个 · 已启用 {sources.filter((source) => source.enabled).length} 个
                                    </span>
                                </div>
                                <CmsManagement />
                            </section>
                            <Collapse
                                className={styles.subscription}
                                expandIconPlacement="end"
                                items={[
                                    {
                                        key: 'subscriptions',
                                        label: '远程订阅',
                                        extra: <span className={styles.muted}>{subscriptions.length ? `${subscriptions.length} 个订阅` : '按需添加'}</span>,
                                        children: <SubscriptionManager />
                                    }
                                ]}
                            />
                        </>
                    )}
                    {(current.value === 'playback' || current.value === 'data') && <PlaybackPreferences section={current.value} />}
                </div>
            </div>
        </div>
    );
};

export default SettingPage;
