import { Form, Input, Button, Flex, App, Card, Typography, Space } from 'antd';
import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { useStyles } from './styles';

import CmsManagement from '@/components/CmsManagement';
import PlaybackPreferences from '@/components/PlaybackPreferences';
import SourceHealth from '@/components/SourceHealth';
import SubscriptionManager from '@/components/SubscriptionManager';
import { ThemeSelector } from '@/components/ThemeSelector';
import useSettingStore from '@/store/useSettingStore';

const { Text } = Typography;

const SettingPage: React.FC = () => {
    const [params, setParams] = useSearchParams();
    const section = ['general', 'sources', 'playback', 'data'].includes(params.get('section') || '') ? params.get('section')! : 'general';
    const { site_name, updateSetting } = useSettingStore();
    const [dirty, setDirty] = useState(false);
    const [form] = Form.useForm();
    const { styles } = useStyles();

    const { message } = App.useApp();
    const navigate = useNavigate();

    const handleSubmit = async () => {
        try {
            await form.validateFields();
            const values = form.getFieldsValue(true);

            updateSetting(values);
            setDirty(false);
            message.success('已保存');
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className={styles.setting}>
            <div className={styles.page}>
                <Flex gap={24} vertical>
                    <Flex gap={8} wrap role="group" aria-label="设置分区">
                        {[
                            ['general', '基础与外观'],
                            ['sources', '视频源'],
                            ['playback', '播放'],
                            ['data', '数据']
                        ].map(([value, label]) => (
                            <Button key={value} type={section === value ? 'primary' : 'default'} aria-pressed={section === value} onClick={() => setParams({ section: value })}>
                                {label}
                            </Button>
                        ))}
                    </Flex>
                    {/* 操作按钮 */}
                    <Card
                        className={styles.card}
                        styles={{
                            body: { padding: '24px' }
                        }}
                    >
                        <Flex justify="space-between" align="center" wrap gap={12}>
                            <Button
                                onClick={() => navigate('/home')}
                                style={{
                                    fontWeight: 500
                                }}
                            >
                                返回首页
                            </Button>

                            <Space>
                                <Button
                                    disabled={!dirty}
                                    onClick={() => {
                                        form.resetFields();
                                        setDirty(false);
                                    }}
                                    style={{
                                        fontWeight: 500
                                    }}
                                >
                                    撤销修改
                                </Button>
                                <Button
                                    type="primary"
                                    disabled={!dirty}
                                    onClick={handleSubmit}
                                    style={{
                                        fontWeight: 500
                                    }}
                                >
                                    保存配置
                                </Button>
                            </Space>
                        </Flex>
                    </Card>
                    {/* 基础配置卡片 */}
                    <Card
                        style={{ display: section === 'general' ? undefined : 'none' }}
                        title={
                            <Flex align="center" gap={8}>
                                <span style={{ fontSize: '16px', fontWeight: 600, letterSpacing: '-0.32px' }}>基础配置</span>
                            </Flex>
                        }
                        className={styles.card}
                        styles={{
                            body: { padding: '24px' }
                        }}
                    >
                        <Form
                            form={form}
                            onValuesChange={(_, values) => setDirty(values.site_name !== (site_name || 'VodNext'))}
                            layout="vertical"
                            initialValues={{
                                site_name: site_name || 'VodNext'
                            }}
                            autoComplete="off"
                        >
                            <Form.Item
                                label={<Text style={{ fontWeight: 500, color: 'var(--color-text-secondary)' }}>网站名称</Text>}
                                name="site_name"
                                rules={[{ required: true, message: '请输入网站名称' }]}
                            >
                                <Input
                                    placeholder="请输入网站名称"
                                    style={{
                                        width: '100%',
                                        maxWidth: 280,
                                        height: 40
                                    }}
                                />
                            </Form.Item>
                        </Form>

                        <Flex vertical gap={12}>
                            <Text style={{ fontWeight: 500, color: 'var(--color-text-secondary)' }}>主题设置</Text>
                            <ThemeSelector />
                            <Text type="secondary">主题和视频源的修改会自动保存</Text>
                        </Flex>
                    </Card>
                    {/* 视频源管理 */}
                    <Card
                        style={{ display: section === 'sources' ? undefined : 'none' }}
                        title={
                            <Flex align="center" gap={8}>
                                <span style={{ fontSize: '16px', fontWeight: 600, letterSpacing: '-0.32px' }}>视频源管理</span>
                            </Flex>
                        }
                        className={styles.card}
                        styles={{
                            body: { padding: '24px' }
                        }}
                    >
                        {section === 'sources' && (
                            <>
                                <SubscriptionManager />
                                <SourceHealth />
                                <CmsManagement />
                            </>
                        )}
                    </Card>
                    {(section === 'playback' || section === 'data') && <PlaybackPreferences section={section} />}
                </Flex>
            </div>
        </div>
    );
};

export default SettingPage;
