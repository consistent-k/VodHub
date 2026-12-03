import { SearchOutlined } from '@ant-design/icons';
import { Button, Empty, Flex, Input, Spin } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import MediaList from '../MediaList';
import SearchTmdb from '../SearchTmdb';

import SearchDialog from '@/components/SearchDialog';
import { useIsTmdbView } from '@/hooks/useTmdb';
import { searchApi } from '@/services';
import type { SearchData } from '@/types';

export interface VodSearchProps {
    style?: React.CSSProperties;
    site: string;
}

function SearchContent({ site, onClose }: { site: string; onClose: () => void }) {
    const [value, setValue] = useState('');
    const [items, setItems] = useState<SearchData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const requestRef = useRef(0);
    const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const search = useCallback(
        async (query: string) => {
            clearTimeout(timerRef.current);
            const requestId = ++requestRef.current;
            if (!query.trim()) {
                setLoading(false);
                return;
            }
            setLoading(true);
            setError(false);
            try {
                const res = await searchApi(site, { keyword: query.trim(), page: 1 });
                if (requestId !== requestRef.current) return;
                if (res.code !== 0) throw new Error('搜索失败');
                setItems(res.data);
            } catch {
                if (requestId === requestRef.current) setError(true);
            } finally {
                if (requestId === requestRef.current) setLoading(false);
            }
        },
        [site]
    );

    useEffect(
        () => () => {
            clearTimeout(timerRef.current);
            requestRef.current++;
        },
        []
    );

    return (
        <Flex vertical style={{ height: '100%' }} gap={16}>
            <Input
                autoFocus
                aria-label="搜索电影、剧集"
                prefix={<SearchOutlined />}
                placeholder="输入片名，自动搜索"
                allowClear
                value={value}
                onChange={(event) => {
                    const query = event.target.value;
                    setValue(query);
                    requestRef.current++;
                    clearTimeout(timerRef.current);
                    setItems([]);
                    setError(false);
                    setLoading(!!query.trim());
                    if (query.trim()) timerRef.current = setTimeout(() => search(query), 300);
                }}
                onPressEnter={() => search(value)}
            />
            <div style={{ overflowY: 'auto', flex: 1 }} aria-busy={loading}>
                {loading ? (
                    <div className="state-message" role="status">
                        <Spin />
                        正在搜索…
                    </div>
                ) : error ? (
                    <Empty description="搜索失败，请检查网络后重试">
                        <Button onClick={() => search(value)}>重试</Button>
                    </Empty>
                ) : items.length ? (
                    <MediaList
                        items={items.map((vod) => ({ id: vod.vod_id, title: vod.vod_name, posterUrl: vod.vod_pic, badge: vod.vod_remarks || undefined }))}
                        onItemClick={(item) => {
                            onClose();
                            window.open(`/detail/cms/${encodeURIComponent(String(item.id))}?site=${encodeURIComponent(site)}`, '_blank', 'noopener,noreferrer');
                        }}
                    />
                ) : (
                    <div className="state-message" role="status">
                        {value.trim() ? '没有找到相关影片，试试其他片名' : '输入片名，搜索当前视频源'}
                    </div>
                )}
            </div>
        </Flex>
    );
}

export default function VodSearch({ style, site }: VodSearchProps) {
    const isTmdbView = useIsTmdbView();
    if (isTmdbView) return <SearchTmdb style={style} />;
    return <SearchDialog style={style}>{(onClose) => <SearchContent site={site} onClose={onClose} />}</SearchDialog>;
}
