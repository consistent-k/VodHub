import { Button, Flex, Popconfirm, Switch } from 'antd';

import { useStyles } from './styles';

import ContinueWatching from '@/components/ContinueWatching';
import PageHeading from '@/components/PageHeading';
import useViewingHistoryStore from '@/store/useViewingHistoryStore';

export default function HistoryPage() {
    const { styles } = useStyles();
    const { enabled, setEnabled, items, clear } = useViewingHistoryStore();
    return (
        <section className={styles.page}>
            <PageHeading
                eyebrow="我的片库"
                title="观看记录"
                description="接着上次的进度看，最多保留最近 100 部影片。"
                actions={
                    <Flex align="center" gap={16} wrap>
                        <Flex align="center" gap={8}>
                            <label htmlFor="viewing-history-enabled">记录观看进度</label>
                            <Switch id="viewing-history-enabled" checked={enabled} onChange={setEnabled} />
                        </Flex>
                        <Popconfirm title="清空全部观看记录？" description="清空后将无法恢复原来的续播位置。" onConfirm={clear} okText="清空" cancelText="取消">
                            <Button danger disabled={!items.length}>
                                清空记录
                            </Button>
                        </Popconfirm>
                    </Flex>
                }
            />
            {!enabled && items.length > 0 && <p role="status">记录已关闭，已有记录仍可查看，新进度不会保存。</p>}
            <ContinueWatching full />
        </section>
    );
}
