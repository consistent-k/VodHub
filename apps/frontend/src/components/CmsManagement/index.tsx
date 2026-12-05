import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    DownloadOutlined,
    UploadOutlined,
    LinkOutlined,
    ClearOutlined,
    ArrowUpOutlined,
    ArrowDownOutlined,
    MoreOutlined
} from '@ant-design/icons';
import type { CreateVideoSourceInput, ImportMode, ImportVideoSourceItem, VideoSource } from '@vodhub/shared/types/video-source';
import { App, Button, Dropdown, Empty, Pagination, Table, Tag, Space, Modal, Form, Input, Switch, Typography, Descriptions, Radio, Upload } from 'antd';
import type { Breakpoint, TableProps } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { useStyles } from './styles';

import useIsMobile from '@/hooks/useIsMobile';
import useSettingStore from '@/store/useSettingStore';
import useSourceHealthStore from '@/store/useSourceHealthStore';
import useSubscriptionStore from '@/store/useSubscriptionStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import { useVodSitesStore } from '@/store/useVodSitesStore';

const { Text } = Typography;

const TEMPLATE_DATA: ImportVideoSourceItem[] = [
    {
        name: '示例资源',
        url: 'https://example.com',
        description: '示例描述',
        enabled: true
    }
];

const downloadJson = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 4)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
};

const CmsManagement = () => {
    const { message, modal } = App.useApp();
    const { styles } = useStyles();
    const { isMobile } = useIsMobile();
    const healthController = useRef<AbortController | null>(null);
    const [healthJob, setHealthJob] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const { results: healthResults, check: checkHealth } = useSourceHealthStore();
    const healthBusy = healthJob !== null;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [editingCms, setEditingCms] = useState<VideoSource | null>(null);
    const [viewingCms, setViewingCms] = useState<VideoSource | null>(null);
    const [pendingImportItems, setPendingImportItems] = useState<ImportVideoSourceItem[] | null>(null);
    const [importMode, setImportMode] = useState<ImportMode>('merge');
    const [importUrl, setImportUrl] = useState('');
    const [isUrlImportMode, setIsUrlImportMode] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [form] = Form.useForm();

    const resetImportState = () => {
        setIsImportModalOpen(false);
        setPendingImportItems(null);
        setImportUrl('');
        setIsUrlImportMode(false);
        setIsImporting(false);
    };

    const {
        videoSources,
        isLoading,
        error,
        fetchVideoSources,
        addVideoSource,
        updateVideoSource,
        deleteVideoSource,
        toggleVideoSource,
        importVideoSources,
        clearVideoSources,
        clearError,
        reorderSources
    } = useVideoSourcesStore();
    const { site_name, current_site, updateSetting } = useSettingStore();
    const { getVodTypes } = useVodSitesStore();

    useEffect(() => {
        fetchVideoSources();
    }, [fetchVideoSources]);

    useEffect(() => {
        if (error) {
            message.error(error);
            clearError();
        }
    }, [error, clearError, message]);

    useEffect(
        () => () => {
            healthController.current?.abort();
            healthController.current = null;
        },
        []
    );

    useEffect(() => {
        setPage((current) => Math.max(1, Math.min(current, Math.ceil(videoSources.length / 10))));
    }, [videoSources.length]);

    const runHealthCheck = async (sources: VideoSource[], job: string) => {
        if (!sources.length) return;
        healthController.current?.abort();
        const controller = new AbortController();
        healthController.current = controller;
        setHealthJob(job);
        try {
            await checkHealth(sources, controller.signal);
        } finally {
            if (healthController.current === controller) {
                healthController.current = null;
                setHealthJob(null);
            }
        }
    };

    const sortByLatency = () => {
        const sources = useVideoSourcesStore.getState().videoSources;
        const results = useSourceHealthStore.getState().results;
        const latency = (source: VideoSource) => (results[source.id]?.url === source.url && results[source.id].status === 'online' ? (results[source.id].latency ?? Infinity) : Infinity);
        reorderSources([...sources].sort((a, b) => latency(a) - latency(b)).map((source) => source.id));
        setPage(1);
    };

    const moveSource = (id: string, direction: -1 | 1) => {
        const ids = useVideoSourcesStore.getState().videoSources.map((source) => source.id);
        const current = ids.indexOf(id);
        const target = current + direction;
        if (current < 0 || target < 0 || target >= ids.length) return;
        [ids[current], ids[target]] = [ids[target], ids[current]];
        reorderSources(ids);
        setPage(Math.floor(target / 10) + 1);
    };

    const healthStatus = (source: VideoSource) => {
        const result = healthResults[source.id]?.url === source.url ? healthResults[source.id] : undefined;
        const labels = { checking: '检测中', online: `接口可达 · ${result?.latency} ms`, error: '接口异常', timeout: '请求超时', cancelled: '已取消' };
        const colors = { checking: 'processing', online: 'success', error: 'error', timeout: 'warning', cancelled: 'default' };
        return (
            <span role="status">
                <Tag color={result ? colors[result.status] : 'default'} title={result ? `上次检测 ${new Date(result.checkedAt).toLocaleString('zh-CN')}` : undefined}>
                    {result ? labels[result.status] : '未检测'}
                </Tag>
            </span>
        );
    };

    const handleAdd = () => {
        setEditingCms(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (cms: VideoSource) => {
        setEditingCms(cms);
        form.setFieldsValue({
            name: cms.name,
            url: cms.url,
            description: cms.description,
            enabled: cms.enabled
        });
        setIsModalOpen(true);
    };

    const handleView = (cms: VideoSource) => {
        setViewingCms(cms);
        setIsViewModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteVideoSource(id);
            message.success('删除成功');

            if (current_site === `custom_${id}`) {
                updateSetting({
                    site_name: site_name || '',
                    current_site: ''
                });
            }

            await getVodTypes();
        } catch {
            // 错误已在store中处理
        }
    };

    const handleModalOk = async () => {
        try {
            const values = await form.validateFields();
            const input: CreateVideoSourceInput = {
                name: values.name,
                url: values.url,
                description: values.description,
                enabled: values.enabled ?? true
            };

            if (editingCms) {
                await updateVideoSource({ ...input, id: editingCms.id });
                message.success('更新成功');

                if (!input.enabled && current_site === `custom_${editingCms.id}`) {
                    updateSetting({
                        site_name: site_name || '',
                        current_site: ''
                    });
                }
            } else {
                await addVideoSource(input);
                message.success('添加成功');
            }

            await getVodTypes();

            setIsModalOpen(false);
            form.resetFields();
        } catch (error) {
            console.error('表单验证失败:', error);
        }
    };

    const handleModalCancel = () => {
        setIsModalOpen(false);
        form.resetFields();
    };

    const handleViewModalCancel = () => {
        setIsViewModalOpen(false);
        setViewingCms(null);
    };

    const handleToggle = async (id: string) => {
        try {
            await toggleVideoSource(id);

            const updated = useVideoSourcesStore.getState().videoSources.find((s) => s.id === id);
            if (updated && !updated.enabled && current_site === `custom_${id}`) {
                updateSetting({
                    site_name: site_name || '',
                    current_site: ''
                });
            }

            await getVodTypes();
        } catch {
            // 错误已在store中处理
        }
    };

    const handleDownloadTemplate = () => {
        downloadJson(TEMPLATE_DATA, 'video-sources-template.json');
        message.success('模板已下载');
    };

    const handleExport = () => {
        if (!videoSources.some((source) => !source.subscriptionId)) {
            message.info('没有可导出的本地视频源');
            return;
        }
        const exportData = videoSources
            .filter((s) => !s.subscriptionId)
            .map((s) => ({
                name: s.name,
                url: s.url,
                description: s.description,
                enabled: s.enabled
            }));
        downloadJson(exportData, 'video-sources-export.json');
        message.success('导出成功');
    };

    const handleClearAll = async () => {
        useSubscriptionStore.getState().clear();
        clearVideoSources();
        updateSetting({
            site_name: site_name || '',
            current_site: ''
        });
        await getVodTypes();
        message.success('已清空所有视频源');
    };

    const handleSetDefault = async (source: VideoSource) => {
        if (!source.enabled) {
            message.warning('禁用的视频源不能设为默认');
            return;
        }

        updateSetting({
            site_name: site_name || '',
            current_site: `custom_${source.id}`
        });
        await getVodTypes();
        message.success(`已将 ${source.name} 设为默认`);
    };

    const executeImport = (items: ImportVideoSourceItem[], mode: ImportMode) => {
        if (items.length === 0) {
            message.warning('导入数据为空');
            return;
        }
        try {
            const { imported } = importVideoSources(items, mode);
            const enabledSources = useVideoSourcesStore.getState().videoSources.filter((source) => source.enabled);
            if (!enabledSources.some((source) => current_site === source.id || current_site === `custom_${source.id}`)) {
                updateSetting({ current_site: enabledSources[0] ? `custom_${enabledSources[0].id}` : '' });
            }
            message.success(`成功导入 ${imported} 条视频源`);
        } catch (error) {
            message.error(error instanceof Error ? error.message : '导入失败，请检查文件内容');
            return;
        }
        resetImportState();
        getVodTypes().catch(() => {});
    };

    const handleFileImport = () => {
        setIsUrlImportMode(false);
        setImportMode('merge');
        setPendingImportItems(null);
        setIsImportModalOpen(true);
    };

    const handleFileUpload = async (file: File) => {
        try {
            const text = await file.text();
            const items = JSON.parse(text) as ImportVideoSourceItem[];
            if (!Array.isArray(items)) {
                message.error('JSON 格式错误，应为数组');
                return false;
            }
            setPendingImportItems(items);
            message.success(`已加载 ${items.length} 条视频源`);
        } catch {
            message.error('解析 JSON 文件失败');
        }
        return false;
    };

    const handleUrlImport = () => {
        setIsUrlImportMode(true);
        setImportMode('merge');
        setImportUrl('');
        setPendingImportItems(null);
        setIsImportModalOpen(true);
    };

    const handleImportModalOk = async () => {
        if (isUrlImportMode) {
            if (!importUrl.trim()) {
                message.warning('请输入 JSON 地址');
                return;
            }
            setIsImporting(true);
            try {
                const res = await fetch(importUrl.trim());
                const items = (await res.json()) as ImportVideoSourceItem[];
                if (!Array.isArray(items)) {
                    message.error('返回数据格式错误，应为数组');
                    return;
                }
                executeImport(items, importMode);
            } catch {
                message.error('获取或解析 JSON 失败');
            } finally {
                setIsImporting(false);
            }
        } else if (pendingImportItems) {
            executeImport(pendingImportItems, importMode);
        } else {
            message.warning('请先选择 JSON 文件');
        }
    };

    const handleImportModalCancel = () => {
        resetImportState();
    };

    const confirmDelete = (record: VideoSource) => {
        modal.confirm({ title: `删除${record.name}？`, content: '收藏和观看记录会保留。', okText: '删除', cancelText: '取消', okButtonProps: { danger: true }, onOk: () => handleDelete(record.id) });
    };
    const renderActions = (record: VideoSource) => (
        <div className={styles.sourceActions}>
            <Button
                type="text"
                aria-label={`检测${record.name}`}
                loading={healthJob === record.id}
                disabled={healthBusy && healthJob !== record.id}
                onClick={() => void runHealthCheck([record], record.id)}
            >
                检测
            </Button>
            <Button
                type="text"
                icon={<ArrowUpOutlined />}
                aria-label={`提高${record.name}优先级`}
                title="上移"
                disabled={healthBusy || videoSources[0]?.id === record.id}
                onClick={() => moveSource(record.id, -1)}
            />
            <Button
                type="text"
                icon={<ArrowDownOutlined />}
                aria-label={`降低${record.name}优先级`}
                title="下移"
                disabled={healthBusy || videoSources[videoSources.length - 1]?.id === record.id}
                onClick={() => moveSource(record.id, 1)}
            />
            <Dropdown
                trigger={['click']}
                menu={{
                    items: [
                        { key: 'view', label: '查看详情', icon: <EyeOutlined />, onClick: () => handleView(record) },
                        { key: 'edit', label: '编辑视频源', icon: <EditOutlined />, disabled: Boolean(record.subscriptionId), onClick: () => handleEdit(record) },
                        { key: 'default', label: '设为默认', disabled: !record.enabled || current_site === `custom_${record.id}`, onClick: () => handleSetDefault(record) },
                        { type: 'divider' },
                        { key: 'delete', label: '删除视频源', icon: <DeleteOutlined />, danger: true, disabled: Boolean(record.subscriptionId), onClick: () => confirmDelete(record) }
                    ]
                }}
            >
                <Button type="text" icon={<MoreOutlined />} aria-label={`管理${record.name}`} title="更多操作" />
            </Dropdown>
        </div>
    );

    const columns: TableProps<VideoSource>['columns'] = [
        {
            title: '名称',
            dataIndex: 'name',
            key: 'name',
            width: 180,
            render: (text: string, record: VideoSource) => (
                <Space size={4} wrap>
                    <Text type="secondary">{videoSources.findIndex((source) => source.id === record.id) + 1}.</Text>
                    <Text strong>{text}</Text>
                    {current_site === `custom_${record.id}` && <Tag color="processing">默认</Tag>}
                    {!record.enabled && <Tag color="default">已禁用</Tag>}
                    {record.subscriptionId && <Tag>订阅</Tag>}
                </Space>
            )
        },
        {
            title: '地址',
            dataIndex: 'url',
            key: 'url',
            ellipsis: true,
            responsive: ['md'] as Breakpoint[],
            render: (text: string) => (
                <Text type="secondary" copyable>
                    {text}
                </Text>
            )
        },
        {
            title: '描述',
            dataIndex: 'description',
            key: 'description',
            responsive: ['lg'] as Breakpoint[],
            render: (text?: string) => text || '-'
        },
        {
            title: '状态',
            dataIndex: 'enabled',
            key: 'enabled',
            width: 100,
            render: (enabled: boolean, record: VideoSource) => (
                <Switch aria-label={`启用${record.name}`} checked={enabled} onChange={() => handleToggle(record.id)} checkedChildren="启用" unCheckedChildren="禁用" />
            )
        },
        {
            title: '检测状态',
            key: 'health',
            width: 150,
            render: (_: unknown, record: VideoSource) => healthStatus(record)
        },
        {
            title: '操作',
            key: 'action',
            width: 220,
            render: (_: unknown, record: VideoSource) => renderActions(record)
        }
    ];

    return (
        <div className={styles.root}>
            <div className={styles.toolbar}>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    添加视频源
                </Button>
                <Button disabled={healthBusy || !videoSources.length} loading={healthJob === 'all'} onClick={() => void runHealthCheck(videoSources, 'all')}>
                    检测全部源
                </Button>
                {healthBusy && <Button onClick={() => healthController.current?.abort()}>取消检测</Button>}
                <Dropdown
                    trigger={['click']}
                    menu={{
                        items: [
                            {
                                key: 'sort',
                                label: '按接口延迟排序',
                                disabled: healthBusy || !videoSources.some((source) => healthResults[source.id]?.url === source.url && healthResults[source.id]?.status === 'online'),
                                onClick: sortByLatency
                            },
                            { type: 'divider' },
                            { key: 'file', label: '导入文件', icon: <UploadOutlined />, onClick: handleFileImport },
                            { key: 'url', label: '从 URL 导入', icon: <LinkOutlined />, onClick: handleUrlImport },
                            { key: 'export', label: '导出本地源', icon: <DownloadOutlined />, disabled: !videoSources.length, onClick: handleExport },
                            { key: 'template', label: '下载模板', icon: <DownloadOutlined />, onClick: handleDownloadTemplate },
                            { type: 'divider' },
                            {
                                key: 'clear',
                                label: '清空全部视频源',
                                icon: <ClearOutlined />,
                                danger: true,
                                disabled: !videoSources.length,
                                onClick: () =>
                                    modal.confirm({
                                        title: '清空全部视频源？',
                                        content: '此操作无法撤销，建议先导出备份。',
                                        okText: '清空全部',
                                        cancelText: '取消',
                                        okButtonProps: { danger: true },
                                        onOk: handleClearAll
                                    })
                            }
                        ]
                    }}
                >
                    <Button icon={<MoreOutlined />} aria-label="更多视频源操作" title="导入、导出与更多操作" />
                </Dropdown>
            </div>
            <p className={styles.hint}>编号越小，搜索优先级越高。检测仅代表接口可达，不保证影片可播放；结果仅在本次会话保留。</p>
            {isMobile ? (
                <div aria-label="视频源列表" aria-busy={isLoading}>
                    {!videoSources.length && <Empty description="暂无视频源，请添加或导入" />}
                    <div className={styles.sourceList}>
                        {videoSources.slice((page - 1) * 10, page * 10).map((record, index) => (
                            <article className={styles.sourceCard} key={record.id} aria-label={record.name}>
                                <div className={styles.sourceHeading}>
                                    <strong>
                                        <span className={styles.sourceNumber}>{(page - 1) * 10 + index + 1}.</span> {record.name}
                                    </strong>
                                    <Switch aria-label={`启用${record.name}`} checked={record.enabled} onChange={() => handleToggle(record.id)} />
                                </div>
                                <div className={styles.sourceMeta}>
                                    {current_site === `custom_${record.id}` && <Tag color="processing">默认</Tag>}
                                    {!record.enabled && <Tag>已禁用</Tag>}
                                    {record.subscriptionId && <Tag>订阅</Tag>}
                                    {healthStatus(record)}
                                </div>
                                <div className={styles.sourceUrl} title={record.url}>
                                    {record.url}
                                </div>
                                <div className={styles.sourceFooter}>{renderActions(record)}</div>
                            </article>
                        ))}
                    </div>
                    <Pagination
                        className={styles.pagination}
                        current={page}
                        total={videoSources.length}
                        pageSize={10}
                        simple={{ readOnly: true }}
                        hideOnSinglePage
                        showSizeChanger={false}
                        onChange={setPage}
                    />
                </div>
            ) : (
                <Table<VideoSource>
                    columns={columns}
                    dataSource={videoSources}
                    rowKey="id"
                    loading={isLoading}
                    scroll={{ x: 900 }}
                    pagination={{ current: page, pageSize: 10, hideOnSinglePage: true, showSizeChanger: false, onChange: setPage }}
                />
            )}

            {/* 添加/编辑模态框 */}
            <Modal
                title={editingCms ? '编辑视频源' : '添加视频源'}
                open={isModalOpen}
                onOk={handleModalOk}
                onCancel={handleModalCancel}
                confirmLoading={isLoading}
                width={600}
                centered
                destroyOnHidden
            >
                <Form form={form} layout="vertical" initialValues={{ enabled: true }} autoComplete="off">
                    <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
                        <Input placeholder="例如: 我的视频源" />
                    </Form.Item>

                    <Form.Item
                        name="url"
                        label="地址"
                        rules={[
                            { required: true, message: '请输入地址' },
                            { type: 'url', message: '请输入有效的URL' }
                        ]}
                    >
                        <Input placeholder="例如: https://api.example.com" />
                    </Form.Item>

                    <Form.Item name="description" label="描述">
                        <Input.TextArea placeholder="可选描述" rows={3} />
                    </Form.Item>

                    <Form.Item name="enabled" label="状态" valuePropName="checked">
                        <Switch checkedChildren="启用" unCheckedChildren="禁用" />
                    </Form.Item>
                </Form>
            </Modal>

            {/* 查看模态框 */}
            <Modal
                title="视频源详情"
                open={isViewModalOpen}
                onCancel={handleViewModalCancel}
                footer={[
                    <Button key="close" onClick={handleViewModalCancel}>
                        关闭
                    </Button>
                ]}
                width={600}
            >
                {viewingCms && (
                    <Descriptions column={1} bordered className={styles.sourceDetails}>
                        <Descriptions.Item label="ID">
                            <Text copyable>{viewingCms.id}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="名称">{viewingCms.name}</Descriptions.Item>
                        <Descriptions.Item label="地址">
                            <Text copyable>{viewingCms.url}</Text>
                        </Descriptions.Item>
                        <Descriptions.Item label="描述">{viewingCms.description || '-'}</Descriptions.Item>
                        <Descriptions.Item label="状态">
                            <Tag color={viewingCms.enabled ? 'success' : 'default'}>{viewingCms.enabled ? '启用' : '禁用'}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="创建时间">{new Date(viewingCms.createdAt).toLocaleString()}</Descriptions.Item>
                        <Descriptions.Item label="更新时间">{new Date(viewingCms.updatedAt).toLocaleString()}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>

            {/* 导入模式选择模态框 */}
            <Modal
                title={isUrlImportMode ? '从 URL 导入' : '导入视频源'}
                open={isImportModalOpen}
                onOk={handleImportModalOk}
                onCancel={isImporting ? undefined : handleImportModalCancel}
                keyboard={!isImporting}
                closable={!isImporting}
                mask={{ closable: !isImporting }}
                confirmLoading={isImporting}
                okText={importMode === 'overwrite' ? '覆盖并导入' : '合并导入'}
                okButtonProps={{ danger: importMode === 'overwrite', disabled: isUrlImportMode ? !importUrl.trim() : !pendingImportItems?.length }}
                cancelButtonProps={{ disabled: isImporting }}
                width={500}
                centered
                destroyOnHidden
            >
                {isUrlImportMode ? (
                    <Form.Item label="JSON 地址" style={{ marginBottom: 16 }}>
                        <Input placeholder="https://example.com/video-sources.json" value={importUrl} onChange={(e) => setImportUrl(e.target.value)} />
                    </Form.Item>
                ) : (
                    <Form.Item label="选择 JSON 文件" style={{ marginBottom: 16 }}>
                        <Upload accept=".json" maxCount={1} beforeUpload={handleFileUpload}>
                            <Button icon={<UploadOutlined />}>选择文件</Button>
                        </Upload>
                        {pendingImportItems && <Text type="success">已加载 {pendingImportItems.length} 条视频源</Text>}
                    </Form.Item>
                )}
                <Form.Item label="导入模式">
                    <Radio.Group value={importMode} onChange={(e) => setImportMode(e.target.value)}>
                        <Space orientation="vertical">
                            <Radio value="overwrite">
                                <Text strong>全覆盖</Text>
                                <br />
                                <Text type="secondary">替换本地视频源，保留订阅源；同地址导入项转为本地管理</Text>
                            </Radio>
                            <Radio value="merge">
                                <Text strong>合并（推荐）</Text>
                                <br />
                                <Text type="secondary">将导入数据合并到现有列表，相同 URL 的源会被替换</Text>
                            </Radio>
                        </Space>
                    </Radio.Group>
                </Form.Item>
            </Modal>
        </div>
    );
};

export default CmsManagement;
