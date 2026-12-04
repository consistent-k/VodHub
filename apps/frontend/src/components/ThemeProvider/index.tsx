import { App, ConfigProvider, theme as antdTheme } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import { useEffect } from 'react';

import useReducedMotion from '@/hooks/useReducedMotion';
import { useThemeStore } from '@/store/useThemeStore';
import { getTheme, ThemeCssVariables, ThemeId } from '@/themes';

function applyCssVariables(variables: ThemeCssVariables) {
    const root = document.documentElement;
    Object.entries(variables).forEach(([key, value]) => {
        root.style.setProperty(key, value);
    });
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const reduceMotion = useReducedMotion();
    const { themeId } = useThemeStore();
    const currentTheme = getTheme(themeId as ThemeId);

    const algorithm = currentTheme.isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm;

    useEffect(() => {
        applyCssVariables(currentTheme.cssVariables);
        document.documentElement.style.colorScheme = currentTheme.isDark ? 'dark' : 'light';
    }, [currentTheme]);

    return (
        <ConfigProvider
            theme={{
                algorithm,
                ...currentTheme.config,
                token: {
                    ...currentTheme.config.token,
                    motion: !reduceMotion,
                    motionDurationFast: '0.12s',
                    motionDurationMid: '0.2s',
                    motionDurationSlow: '0.24s',
                    motionEaseInOut: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
                    motionEaseOut: 'cubic-bezier(0.2, 0.8, 0.2, 1)'
                }
            }}
            wave={{ disabled: reduceMotion }}
            prefixCls="vod-next"
            locale={zhCN}
        >
            <App style={{ height: '100%', width: '100%' }}>{children}</App>
        </ConfigProvider>
    );
}
