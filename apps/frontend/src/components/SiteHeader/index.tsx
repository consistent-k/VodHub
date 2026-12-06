import { AppstoreOutlined, MenuOutlined, SearchOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { Button, Flex, Layout, Tooltip } from 'antd';
import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import { useStyles } from './styles';

import VodSites from '@/components/VodSites';
import { APP_NAME } from '@/constant/brand';
import { useIsTmdbView } from '@/hooks/useTmdb';
import useAppConfigStore from '@/store/useAppConfigStore';
import useSettingStore from '@/store/useSettingStore';
import useVideoSourcesStore from '@/store/useVideoSourcesStore';
import { sourceIdFromRef, toSourceRef } from '@/utils/sourceRef';

interface SiteHeaderProps {
    onToggleNavigation: () => void;
    mobileNavigationOpen: boolean;
}
export default function SiteHeader({ onToggleNavigation, mobileNavigationOpen }: SiteHeaderProps) {
    const { styles } = useStyles();
    const desktopTitleBar = window.location.protocol === 'daoyingtv:' ? (navigator.userAgent.includes('Macintosh') ? 'mac' : 'overlay') : undefined;
    const navigate = useNavigate();
    const { pathname, search } = useLocation();
    const currentSite = useSettingStore((state) => state.current_site);
    const tmdb = useAppConfigStore((state) => state.tmdb_enabled);
    const videoSources = useVideoSourcesStore((state) => state.videoSources);
    const sites = useMemo(() => videoSources.filter((source) => source.enabled).map((source) => ({ label: source.name, value: toSourceRef(source.id) })), [videoSources]);
    const isTmdbView = useIsTmdbView();
    const searchPage = pathname === '/search';
    const cmsSourceId = sourceIdFromRef(new URLSearchParams(search).get(pathname === '/cms/category' ? 'site' : 'id') || currentSite);
    useEffect(() => {
        if (searchPage) return;
        const openSearch = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                navigate('/search', { state: { focusSearch: true } });
            }
        };
        window.addEventListener('keydown', openSearch);
        return () => window.removeEventListener('keydown', openSearch);
    }, [navigate, searchPage]);
    const openSearchCenter = () => navigate('/search', { state: { focusSearch: true } });

    return (
        <Layout.Header className={styles.header} data-desktop-titlebar={desktopTitleBar}>
            <Flex gap={12} align="center" className={styles.brand}>
                <Button
                    className={styles.menuMobile}
                    type="text"
                    icon={<MenuOutlined />}
                    aria-label="打开导航"
                    aria-expanded={mobileNavigationOpen}
                    aria-controls="mobile-navigation"
                    onClick={onToggleNavigation}
                />
                <Link className={styles.logo} to={tmdb ? '/home' : '/cms'} aria-label="返回发现页">
                    <span className={styles.logoIcon}>
                        <VideoCameraOutlined />
                    </span>
                    <span className={styles.title}>{APP_NAME}</span>
                </Link>
            </Flex>
            <Flex gap={12} align="center" className={styles.actions}>
                {!isTmdbView && pathname.startsWith('/cms') && (
                    <VodSites
                        options={sites}
                        value={cmsSourceId ? toSourceRef(cmsSourceId) : ''}
                        onChange={(value) => {
                            const source = sites.find((s) => s.value === value);
                            navigate(`/cms?id=${encodeURIComponent(value)}&name=${encodeURIComponent(String(source?.label || ''))}`);
                        }}
                    />
                )}
                {tmdb && (
                    <Tooltip title={isTmdbView ? '按视频源浏览' : '发现电影、剧集'}>
                        <Button
                            type="text"
                            aria-label={isTmdbView ? '按视频源浏览' : '发现电影、剧集'}
                            icon={isTmdbView ? <AppstoreOutlined /> : <VideoCameraOutlined />}
                            onClick={() => navigate(isTmdbView ? '/cms' : '/home')}
                        />
                    </Tooltip>
                )}
                {!searchPage && (
                    <>
                        <Button className={styles.search} icon={<SearchOutlined />} aria-label="打开搜索中心" onClick={openSearchCenter}>
                            <span>搜索电影、剧集</span>
                        </Button>
                        <Button
                            className={styles.mobileSearch}
                            type="text"
                            aria-label="打开搜索中心"
                            icon={
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <circle cx="10.5" cy="10.5" r="5.5" />
                                    <path d="m14.5 14.5 5.5 5.5" />
                                </svg>
                            }
                            onClick={openSearchCenter}
                        />
                    </>
                )}
                {searchPage && <span className={styles.context}>搜索中心</span>}
            </Flex>
        </Layout.Header>
    );
}
