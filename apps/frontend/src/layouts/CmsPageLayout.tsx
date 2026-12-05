import { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';

import { useStyles } from './cmsPageLayoutStyles';

import VodTypes from '@/components/VodTypes';
import useSettingStore from '@/store/useSettingStore';

const CmsPageLayout = () => {
    const { current_site } = useSettingStore();
    const { styles } = useStyles();
    const { pathname, search } = useLocation();
    const params = new URLSearchParams(search);
    const site = (pathname === '/cms/category' ? params.get('site') : params.get('id')) || current_site;
    const contentRef = useRef<HTMLElement>(null);

    useLayoutEffect(() => {
        contentRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname, search]);

    return (
        <div className={styles.layout} data-cms-layout>
            <VodTypes site={site} />
            <section className={styles.content} ref={contentRef} aria-label="视频源内容" tabIndex={0}>
                <div className={styles.main}>
                    <Outlet />
                </div>
            </section>
        </div>
    );
};

export default CmsPageLayout;
