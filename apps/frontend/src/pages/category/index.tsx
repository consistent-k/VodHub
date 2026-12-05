import type { PaginationData } from '@vodhub/shared';
import { Button, Empty, Pagination } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router';
import store from 'store2';

import { useStyles } from './styles';

import MediaList, { MediaListItem } from '@/components/MediaList';
import PageHeading from '@/components/PageHeading';
import useIsMobile from '@/hooks/useIsMobile';
import { categoryApi, homeApi } from '@/services';
import { CategoryVodData, Filter, FilterItem, HomeData } from '@/types';
import { scrollPageToTop } from '@/utils/pageScroll';

const CategoryPage = () => {
    const [categoryList, setCategoryList] = useState<CategoryVodData[]>([]);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [retry, setRetry] = useState(0);
    const [pagination, setPagination] = useState<PaginationData>();
    const { isMobile } = useIsMobile();
    const { styles, cx } = useStyles();

    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const id = searchParams.get('id') || '';
    const name = searchParams.get('name') || '';
    const site = searchParams.get('site') || '';
    const requestedPage = Number(searchParams.get('page') || 1);
    const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const filters = useMemo(() => Object.fromEntries(['class', 'area', 'lang', 'year', 'order'].flatMap((key) => (searchParams.get(key) ? [[key, searchParams.get(key)!]] : []))), [searchParams]);
    const [currentData, setCurrentData] = useState<HomeData | undefined>();

    useEffect(() => {
        if (!id || !site) return;
        const controller = new AbortController();
        const getCategory = async () => {
            setLoading(true);
            setFailed(false);
            try {
                const res = await categoryApi(
                    site,
                    {
                        id: id,
                        page,
                        limit: 50,
                        ...filters
                    },
                    { signal: controller.signal, timeout: 15000 }
                );
                if (controller.signal.aborted) return;
                const { code, data } = res;
                if (code === 0) {
                    if (res.pagination && page > res.pagination.page_count) {
                        setSearchParams(
                            (params) => {
                                params.set('page', String(res.pagination!.page_count));
                                return params;
                            },
                            { replace: true }
                        );
                        return;
                    }
                    setPagination(res.pagination);
                    setCategoryList(
                        data.map((item) => {
                            return {
                                ...item,
                                type_name: name,
                                type_id: id
                            };
                        })
                    );
                } else {
                    throw new Error('分类加载失败');
                }
            } catch {
                if (!controller.signal.aborted) {
                    setCategoryList([]);
                    setFailed(true);
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };
        scrollPageToTop();
        void getCategory();
        return () => {
            controller.abort();
        };
    }, [id, site, page, filters, name, retry, setSearchParams]);

    useEffect(() => {
        if (typeof site !== 'string' || !site) {
            navigate('/home');
        }
    }, [site, navigate]);

    useEffect(() => {
        const homeData: HomeData[] = store.get('vod_next_home_data') || [];
        const found = homeData.find((item) => String(item.type_id) === id);
        if (found) {
            setCurrentData(found);
            return;
        }

        homeApi(site)
            .then((res) => {
                if (res.code === 0) {
                    store.set('vod_next_home_data', res.data);
                    const match = res.data.find((item) => String(item.type_id) === id);
                    if (match) setCurrentData(match);
                }
            })
            .catch(() => {});
    }, [id, site]);

    const typeMap: Record<string, string> = {
        class: '分类',
        area: '地区',
        lang: '语言',
        year: '年份',
        letter: '首字母',
        order: '排序'
    };

    const handleFilterChange = (type: string, value: string) => {
        setSearchParams((params) => {
            if (value) params.set(type, value);
            else params.delete(type);
            params.delete('page');
            return params;
        });
    };

    return (
        <div className={styles.category}>
            <PageHeading eyebrow="视频源 · 分类" title={name || '分类浏览'} description="在当前源里按条件筛选作品。" actions={<Link to={`/cms?id=${encodeURIComponent(site)}`}>查看当前源</Link>} />
            <>
                {currentData?.filters?.length ? (
                    <div className={styles.filters}>
                        {currentData.filters.map((item: Filter) => {
                            return (
                                <div key={item.type} className={styles.filter}>
                                    <div className={styles.label}>{typeMap[item.type]}</div>
                                    <div className={styles.options}>
                                        {item.children.map((cItem: FilterItem) => {
                                            const currentValue = filters[item.type] || '';
                                            return (
                                                <div
                                                    key={cItem.label}
                                                    className={cx(styles.option, currentValue === cItem.value && styles.active)}
                                                    role="button"
                                                    tabIndex={0}
                                                    aria-pressed={currentValue === cItem.value}
                                                    onKeyDown={(event) => {
                                                        if (event.key === 'Enter' || event.key === ' ') {
                                                            event.preventDefault();
                                                            handleFilterChange(item.type, cItem.label === '全部' ? '' : cItem.value);
                                                        }
                                                    }}
                                                    onClick={() => {
                                                        handleFilterChange(item.type, cItem.label === '全部' ? '' : cItem.value);
                                                    }}
                                                >
                                                    {cItem.label}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : null}

                <div role="status" style={{ height: 28, color: 'var(--color-text-secondary)', fontSize: 14 }}>
                    {loading ? '正在加载…' : failed ? '分类加载失败' : pagination ? `共 ${pagination.total} 部影片 · 第 ${page} / ${pagination.page_count} 页` : `找到 ${categoryList.length} 部影片`}
                </div>
                {!loading && failed ? (
                    <Empty description="暂时无法加载这个分类，请重试">
                        <Button onClick={() => setRetry((value) => value + 1)}>重试</Button>
                    </Empty>
                ) : (
                    !loading && !categoryList.length && <Empty description="没有符合条件的影片，试试其他筛选条件" />
                )}
                <div aria-busy={loading} style={{ opacity: loading ? 0.5 : 1, transition: 'opacity var(--motion-fast) var(--motion-ease)', pointerEvents: loading ? 'none' : undefined }}>
                    <MediaList
                        items={categoryList.map((vod): MediaListItem => ({
                            id: vod.vod_id,
                            title: vod.vod_name,
                            posterUrl: vod.vod_pic,
                            badge: vod.vod_remarks || undefined
                        }))}
                        onItemClick={(media) => {
                            window.open(`/detail/cms/${encodeURIComponent(String(media.id))}?site=${site}`, '_blank', 'noopener,noreferrer');
                        }}
                    />
                </div>
                {!failed && pagination && pagination.page_count > 1 && (
                    <nav className={styles.pagination} aria-label="影片分页">
                        <Pagination
                            current={page}
                            pageSize={pagination.page_size}
                            total={Math.max(pagination.total, (pagination.page_count - 1) * pagination.page_size + 1)}
                            simple={isMobile}
                            showSizeChanger={false}
                            showQuickJumper={!isMobile}
                            disabled={loading}
                            onChange={(nextPage) =>
                                setSearchParams((params) => {
                                    params.set('page', String(nextPage));
                                    return params;
                                })
                            }
                        />
                    </nav>
                )}
            </>
        </div>
    );
};

export default CategoryPage;
