import { useEffect } from 'react';

import useSubscriptionStore from '@/store/useSubscriptionStore';

export default function useSubscriptionRefresh() {
    useEffect(() => {
        const tick = () => {
            if (document.hidden) return;
            const { items, busy, refresh, paused } = useSubscriptionStore.getState();
            if (paused) return;
            for (const item of items) {
                if (item.intervalHours > 0 && !busy.includes(item.id) && Date.now() - (item.lastAttempt || 0) >= item.intervalHours * 3600000) void refresh(item.id);
            }
        };
        tick();
        const timer = setInterval(tick, 60000);
        window.addEventListener('focus', tick);
        document.addEventListener('visibilitychange', tick);
        return () => {
            clearInterval(timer);
            window.removeEventListener('focus', tick);
            document.removeEventListener('visibilitychange', tick);
        };
    }, []);
}
