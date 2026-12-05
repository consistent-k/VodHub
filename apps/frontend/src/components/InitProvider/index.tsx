import { useEffect } from 'react';
import { useLocation } from 'react-router';

import Loading from '../Loading';

import useSubscriptionRefresh from '@/hooks/useSubscriptionRefresh';
import useAppConfigStore from '@/store/useAppConfigStore';

export default function InitProvider({ children }: { children: React.ReactNode }) {
    useSubscriptionRefresh();
    const { isConfigLoaded, fetchConfig } = useAppConfigStore();

    const location = useLocation();

    useEffect(() => {
        fetchConfig();
    }, [fetchConfig]);

    if (!isConfigLoaded && location.pathname !== '/setting') {
        return <Loading placement="screen" />;
    }

    return <>{children}</>;
}
