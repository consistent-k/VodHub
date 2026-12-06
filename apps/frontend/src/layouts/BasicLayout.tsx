import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import disclaimer from '@daoyingtv/shared/disclaimer.zh-CN.json';
import { Button, Layout } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';

import { useStyles } from './basicLayoutStyles';

import AppNavigation from '@/components/AppNavigation';
import Disclaimer from '@/components/Disclaimer';
import SiteHeader from '@/components/SiteHeader';
import { APP_NAME } from '@/constant/brand';
import { SIDEBAR_EXPANDED_KEY } from '@/constant/localPersistence';
import { safeStorage } from '@/utils/safeStorage';

const BasicLayout = () => {
    const { pathname } = useLocation();
    const [expanded, setExpanded] = useState(() => safeStorage.getItem(SIDEBAR_EXPANDED_KEY) === 'true');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [agreementOpen, setAgreementOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const { styles, cx } = useStyles();
    useLayoutEffect(() => {
        contentRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);
    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);
    useEffect(() => {
        const media = window.matchMedia('(max-width: 767px)');
        const close = () => {
            if (!media.matches) setMobileOpen(false);
        };
        media.addEventListener('change', close);
        return () => media.removeEventListener('change', close);
    }, []);
    useEffect(() => {
        const dialog = dialogRef.current;
        if (mobileOpen && !dialog?.open) dialog?.showModal();
        if (!mobileOpen && dialog?.open) dialog.close();
    }, [mobileOpen]);
    useEffect(() => {
        if (!mobileOpen) return;
        const old = document.body.style.overflow;
        const content = contentRef.current;
        const oldContentOverflow = content?.style.overflow || '';
        document.body.style.overflow = 'hidden';
        if (content) content.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
            if (content) content.style.overflow = oldContentOverflow;
        };
    }, [mobileOpen]);
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const animation = contentRef.current?.animate([{ opacity: 0.75 }, { opacity: 1 }], { duration: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
        return () => animation?.cancel();
    }, [pathname]);
    const toggleSidebar = () => {
        setExpanded((value) => {
            safeStorage.setItem(SIDEBAR_EXPANDED_KEY, String(!value));
            return !value;
        });
    };
    return (
        <Layout className={cx(styles.layout, expanded && styles.expanded)}>
            <a href="#app-main" className={styles.skip}>
                跳到页面内容
            </a>
            <Disclaimer open={agreementOpen} onClose={() => setAgreementOpen(false)} />
            <SiteHeader onToggleNavigation={() => setMobileOpen((value) => !value)} mobileNavigationOpen={mobileOpen} />
            <div className={styles.workspace}>
                <aside id="desktop-navigation" className={styles.sidebar} aria-label="桌面导航">
                    <AppNavigation expanded={expanded} />
                    <Button
                        className={styles.sidebarToggle}
                        type="text"
                        icon={<span className={styles.sidebarToggleIcon}>{expanded ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}</span>}
                        aria-label={expanded ? '收起侧栏' : '展开侧栏'}
                        title={expanded ? '收起侧栏' : '展开侧栏'}
                        aria-expanded={expanded}
                        aria-controls="desktop-navigation"
                        onClick={toggleSidebar}
                    >
                        {expanded && '收起侧栏'}
                    </Button>
                </aside>
                <main id="app-main" tabIndex={-1} ref={contentRef} className={styles.main}>
                    <Outlet />
                </main>
            </div>
            <dialog
                id="mobile-navigation"
                aria-label="主导航"
                ref={dialogRef}
                className={styles.drawer}
                onCancel={() => setMobileOpen(false)}
                onClick={(event) => {
                    if (event.target === dialogRef.current) setMobileOpen(false);
                }}
            >
                <div className={styles.drawerContent}>
                    <div className={styles.drawerHeader}>
                        <strong>浏览 {APP_NAME}</strong>
                        <Button onClick={() => setMobileOpen(false)} aria-label="关闭导航">
                            关闭
                        </Button>
                    </div>
                    <AppNavigation expanded onNavigate={() => setMobileOpen(false)} />
                </div>
            </dialog>
            <footer className={styles.footer}>
                <button className={styles.footerButton} type="button" aria-label={`查看${disclaimer.title}`} title={`查看${disclaimer.title}`} onClick={() => setAgreementOpen(true)}>
                    <span>
                        ©{dayjs().year()} {APP_NAME}
                    </span>
                    <span>仅供学习交流使用</span>
                </button>
            </footer>
        </Layout>
    );
};
export default BasicLayout;
