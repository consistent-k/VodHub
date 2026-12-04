import { Empty } from 'antd';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import store from 'store2';

import { useStyles } from './styles';

import MediaList, { MediaListItem } from '@/components/MediaList';
import { categoryApi, homeApi } from '@/services';
import { CategoryVodData, Filter, FilterItem, HomeData } from '@/types';

const CategoryPage = () => {
    const [categoryList, setCategoryList] = useState<CategoryVodData[]>([]);
    const [loading, setLoading] = useState(true);
    const { styles, cx } = useStyles();

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const id = searchParams.get('id') || '';
    const name = searchParams.get('name') || '';
    const site = searchParams.get('site') || '';
    const requestRef = useRef(0);
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [currentData, setCurrentData] = useState<HomeData | undefined>();

    const getCategory = useCallback(
        async (id: string | number) => {
            const requestId = ++requestRef.current;
            setLoading(true);
            try {
                const res = await categoryApi(site, {
                    id: id,
                    page: 1,
                    limit: 30,
                    ...filters
                });
                if (requestId !== requestRef.current) return;
                const { code, data } = res;
                if (code === 0) {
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
                    setCategoryList([]);
                }
            } catch (error) {
                if (requestId === requestRef.current) setCategoryList([]);
                console.log(error);
            } finally {
                if (requestId === requestRef.current) setLoading(false);
            }
        },
        [site, filters, name]
    );

    useEffect(() => {
        if (typeof site !== 'string' || !site) {
            navigate('/home');
        }
    }, [site, navigate]);

    useEffect(() => {
        if (typeof id === 'string' && id) {
            if (site) {
                getCategory(id);
            }
        }
    }, [filters, id, site, getCategory]);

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

    useEffect(
        () => () => {
            requestRef.current++;
        },
        []
    );

    const typeMap: Record<string, string> = {
        class: '分类',
        area: '地区',
        lang: '语言',
        year: '年份',
        letter: '首字母',
        order: '排序'
    };

    const handleFilterChange = (type: string, value: string) => {
        setFilters((prev) => {
            if (value === '') {
                const { [type]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [type]: value };
        });
    };

    return (
        <div className={styles.category}>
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
                    {loading ? '正在筛选…' : `找到 ${categoryList.length} 部影片`}
                </div>
                {!loading && !categoryList.length && <Empty description="没有符合条件的影片，试试其他筛选条件" />}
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
            </>
        </div>
    );
};

export default CategoryPage;
