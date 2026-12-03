import { CompassOutlined, HistoryOutlined, SearchOutlined, SettingOutlined, StarOutlined } from '@ant-design/icons';
import { Link, useLocation } from 'react-router';

import { useStyles } from './styles';

import useAppConfigStore from '@/store/useAppConfigStore';

interface AppNavigationProps {
    expanded?: boolean;
    onNavigate?: () => void;
}
export default function AppNavigation({ expanded = false, onNavigate }: AppNavigationProps) {
    const { styles, cx } = useStyles();
    const { pathname } = useLocation();
    const tmdb = useAppConfigStore((state) => state.tmdb_enabled);
    const items = [
        { to: tmdb ? '/home' : '/cms', label: '发现', icon: <CompassOutlined /> },
        { to: '/search', label: '搜索中心', icon: <SearchOutlined /> },
        { to: '/favorites', label: '收藏夹', icon: <StarOutlined /> },
        { to: '/history', label: '观看记录', icon: <HistoryOutlined /> },
        { to: '/setting', label: '设置', icon: <SettingOutlined /> }
    ];
    const current = items.findIndex((item, index) =>
        index === 0 ? pathname === '/home' || pathname === '/discover' || pathname.startsWith('/cms') || pathname.startsWith('/detail') : pathname === item.to
    );
    return (
        <nav aria-label="主导航" className={cx(styles.nav, expanded && styles.expanded)}>
            {current >= 0 && <span aria-hidden="true" className={styles.indicator} style={{ transform: `translateY(${current * 48}px)` }} />}
            {items.map((item, index) => (
                <Link
                    key={item.to}
                    to={item.to}
                    className={styles.link}
                    aria-label={item.label}
                    title={!expanded ? item.label : undefined}
                    aria-current={index === current ? 'page' : undefined}
                    onClick={onNavigate}
                >
                    <span className={styles.icon}>{item.icon}</span>
                    <span className={styles.label}>{item.label}</span>
                </Link>
            ))}
        </nav>
    );
}
