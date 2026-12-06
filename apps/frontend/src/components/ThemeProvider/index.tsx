import { App, ConfigProvider, theme as antdTheme } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import { useLayoutEffect } from 'react';

import useReducedMotion from '@/hooks/useReducedMotion';
import { useThemeStore } from '@/store/useThemeStore';
import { getTheme, ThemeCssVariables } from '@/themes';

function applyCssVariables(variables: ThemeCssVariables) {
    const root = document.documentElement;
    const keys = Object.keys(variables) as (keyof ThemeCssVariables)[];
    keys.forEach((key) => {
        const value = variables[key];
        if (value !== undefined) root.style.setProperty(key, value);
    });
    return () => keys.forEach((key) => root.style.removeProperty(key));
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    const reduceMotion = useReducedMotion();
    const { themeId } = useThemeStore();
    const currentTheme = getTheme(themeId);

    const algorithm = currentTheme.isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm;

    useLayoutEffect(() => {
        const root = document.documentElement;
        const reset = applyCssVariables(currentTheme.cssVariables);
        root.dataset.theme = currentTheme.id;
        root.style.colorScheme = currentTheme.id;
        return () => {
            reset();
            delete root.dataset.theme;
            root.style.removeProperty('color-scheme');
        };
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
            prefixCls="daoyingtv"
            locale={zhCN}
        >
            <App style={{ height: '100%', width: '100%' }}>{children}</App>
        </ConfigProvider>
    );
}
