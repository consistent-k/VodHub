import { Button, Flex, Popconfirm, Select } from 'antd';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { useStyles } from './styles';

import UtilityPage from '@/components/UtilityPage';
import { useUtilityPageStyles } from '@/components/UtilityPage/styles';
import useAppConfigStore from '@/store/useAppConfigStore';
import useFavoritesStore from '@/store/useFavoritesStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import type { WatchStatus } from '@/types/favorites';
import { WATCH_STATUS_LABELS } from '@/types/favorites';

export default function FavoritesPage() {
    const { styles, cx } = useStyles();
    const { styles: utility } = useUtilityPageStyles();
    const { items, remove, setStatus, storageError } = useFavoritesStore();
    const sources = useVideoSourcesStore((state) => state.videoSources);
    const tmdbEnabled = useAppConfigStore((state) => state.tmdb_enabled);
    const [params, setParams] = useSearchParams();
    const filter = Object.keys(WATCH_STATUS_LABELS).includes(params.get('status') || '') ? params.get('status')! : 'all';
    const sort = params.get('sort') === 'updated' ? 'updated' : 'added';
    const [selected, setSelected] = useState<string[]>([]);
    const visible = items.filter((item) => filter === 'all' || item.status === filter).sort((a, b) => (sort === 'updated' ? b.updatedAt - a.updatedAt : b.addedAt - a.addedAt));
    const selectedIds = selected.filter((id) => visible.some((item) => item.id === id));
    const updateFilter = (status: string) => {
        const next = new URLSearchParams(params);
        next.set('status', status);
        setParams(next);
        setSelected([]);
    };

    return (
        <UtilityPage title="收藏夹" description={`已收藏 ${items.length} 部作品，按观看状态整理你的片单。`}>
            {storageError && <p role="status">浏览器未能保存收藏，刷新后可能丢失。</p>}
            <div className={cx(utility.toolbar, styles.toolbar)}>
                <div className={cx(utility.switcher, styles.filters)} role="group" aria-label="按观看状态筛选">
                    {[['all', '全部'], ...Object.entries(WATCH_STATUS_LABELS)].map(([value, label]) => {
                        const count = items.filter((item) => value === 'all' || item.status === value).length;
                        return (
                            <Button
                                key={value}
                                type="text"
                                autoInsertSpace={false}
                                aria-label={`${label}（${count}）`}
                                aria-pressed={filter === value}
                                className={styles.filterButton}
                                onClick={() => updateFilter(value)}
                            >
                                <span>{label}</span>
                                <small>{count}</small>
                            </Button>
                        );
                    })}
                </div>
                <Select
                    aria-label="收藏排序"
                    style={{ width: 150 }}
                    value={sort}
                    options={[
                        { value: 'added', label: '最近收藏' },
                        { value: 'updated', label: '最近更新' }
                    ]}
                    onChange={(value) => {
                        const next = new URLSearchParams(params);
                        next.set('sort', value);
                        setParams(next);
                    }}
                />
                {visible.length > 0 && (
                    <Flex className={styles.bulk} gap={8} align="center" wrap>
                        <Button disabled={!visible.length} onClick={() => setSelected(selectedIds.length === visible.length ? [] : visible.map((item) => item.id))}>
                            {visible.length > 0 && selectedIds.length === visible.length ? '取消全选' : '全选当前列表'}
                        </Button>
                        <Select
                            aria-label="批量修改观看状态"
                            placeholder="批量设为"
                            value={null}
                            disabled={!selectedIds.length}
                            style={{ width: 130 }}
                            options={Object.entries(WATCH_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
                            onChange={(value: WatchStatus) => {
                                setStatus(selectedIds, value);
                                setSelected([]);
                            }}
                        />
                        <Popconfirm
                            title={`删除选中的 ${selectedIds.length} 部收藏？`}
                            onConfirm={() => {
                                remove(selectedIds);
                                setSelected([]);
                            }}
                            okText="删除"
                            cancelText="取消"
                        >
                            <Button danger disabled={!selectedIds.length}>
                                删除所选（{selectedIds.length}）
                            </Button>
                        </Popconfirm>
                    </Flex>
                )}
            </div>
            {!visible.length ? (
                <div className={utility.empty}>
                    <span>{items.length ? '这个分类还没有影片' : '暂无收藏，在影片详情页点击收藏即可加入'}</span>
                    <Link to="/search">搜索影片</Link>
                </div>
            ) : (
                <div className={styles.grid}>
                    {visible.map((item) => {
                        const available = item.identity ? tmdbEnabled : sources.some((source) => (source.id === item.site || `custom_${source.id}` === item.site) && source.enabled);
                        const path = item.identity
                            ? `/detail/tmdb/${item.identity.tmdbId}?mediaType=${item.identity.mediaType}`
                            : `/detail/cms/${encodeURIComponent(item.vodId!)}?site=${encodeURIComponent(item.site!)}`;
                        return (
                            <article className={styles.card} key={item.id}>
                                <small>{item.identity ? 'TMDB' : sources.find((source) => source.id === item.site || `custom_${source.id}` === item.site)?.name || '自定义视频源'}</small>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={selectedIds.includes(item.id)}
                                        aria-label={`选择${item.title}`}
                                        onChange={(event) => setSelected((previous) => (event.target.checked ? [...previous, item.id] : previous.filter((id) => id !== item.id)))}
                                    />
                                    {WATCH_STATUS_LABELS[item.status]}
                                </label>
                                <Link to={available ? path : '/setting'}>
                                    <div className={styles.poster}>
                                        暂无海报
                                        {item.posterUrl && (
                                            <img
                                                loading="lazy"
                                                src={item.posterUrl}
                                                alt={item.title}
                                                onError={(event) => {
                                                    event.currentTarget.style.visibility = 'hidden';
                                                }}
                                            />
                                        )}
                                    </div>
                                    <strong>{item.title}</strong>
                                </Link>
                                {!available && <small>{item.identity ? 'TMDB 未启用，前往设置' : '视频源已停用，前往设置'}</small>}
                                <Select
                                    aria-label={`${item.title}的观看状态`}
                                    value={item.status}
                                    options={Object.entries(WATCH_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
                                    onChange={(value: WatchStatus) => setStatus([item.id], value)}
                                />
                                <Button onClick={() => remove([item.id])}>取消收藏</Button>
                            </article>
                        );
                    })}
                </div>
            )}
        </UtilityPage>
    );
}
