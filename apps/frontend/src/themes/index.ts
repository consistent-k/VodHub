import { ThemeConfig } from 'antd';

export type ThemeId = 'vercel' | 'dark';

export const DEFAULT_THEME: ThemeId = 'dark';

export interface ThemeCssVariables {
    '--color-primary': string;
    '--color-primary-light': string;
    '--color-bg': string;
    '--color-bg-container': string;
    '--color-bg-elevated': string;
    '--color-text': string;
    '--color-text-secondary': string;
    '--color-text-tertiary': string;
    '--color-border': string;
    '--color-border-secondary': string;
    '--color-bg-container-alpha': string;
    '--color-bg-elevated-alpha': string;
    '--color-bg-elevated-hover': string;
    '--color-primary-alpha-low': string;
    '--color-primary-alpha-medium': string;
    '--color-primary-alpha-hover': string;
    '--color-primary-shadow': string;
    '--color-overlay': string;
    '--color-overlay-border': string;
}

export interface ThemeDefinition {
    id: ThemeId;
    name: string;
    description: string;
    isDark: boolean;
    preview: {
        primary: string;
        background: string;
        accent: string;
    };
    cssVariables: ThemeCssVariables;
    config: ThemeConfig;
}

export const themes: Record<ThemeId, ThemeDefinition> = {
    vercel: {
        id: 'vercel',
        name: '浅色',
        description: '适合白天浏览',
        isDark: false,
        preview: {
            primary: '#171717',
            background: '#ffffff',
            accent: '#4d4d4d'
        },
        cssVariables: {
            '--color-primary': '#171717',
            '--color-primary-light': '#4d4d4d',
            '--color-bg': '#ffffff',
            '--color-bg-container': '#ffffff',
            '--color-bg-elevated': '#fafafa',
            '--color-text': '#171717',
            '--color-text-secondary': '#4d4d4d',
            '--color-text-tertiary': '#666666',
            '--color-border': 'rgba(0, 0, 0, 0.08)',
            '--color-border-secondary': 'rgba(0, 0, 0, 0.04)',
            '--color-bg-container-alpha': 'rgba(255, 255, 255, 0.85)',
            '--color-bg-elevated-alpha': 'rgba(250, 250, 250, 0.7)',
            '--color-bg-elevated-hover': 'rgba(235, 235, 235, 0.9)',
            '--color-primary-alpha-low': 'rgba(23, 23, 23, 0.1)',
            '--color-primary-alpha-medium': 'rgba(23, 23, 23, 0.3)',
            '--color-primary-alpha-hover': 'rgba(23, 23, 23, 0.12)',
            '--color-primary-shadow': 'rgba(23, 23, 23, 0.1)',
            '--color-overlay': 'rgba(0, 0, 0, 0.5)',
            '--color-overlay-border': 'rgba(255, 255, 255, 0.2)'
        },
        config: {
            algorithm: undefined,
            token: {
                colorPrimary: '#171717',
                colorBgContainer: '#ffffff',
                colorBgElevated: '#fafafa',
                colorBgLayout: '#ffffff',
                colorText: '#171717',
                colorTextSecondary: '#4d4d4d',
                colorTextTertiary: '#666666',
                colorBorder: 'rgba(0, 0, 0, 0.08)',
                colorBorderSecondary: 'rgba(0, 0, 0, 0.04)',
                borderRadius: 6,
                fontFamily: '"Inter", "Roboto", "Helvetica Neue", Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
            },
            components: {
                Button: {
                    colorPrimary: '#171717',
                    borderRadius: 6,
                    fontWeight: 500,
                    primaryColor: '#ffffff'
                },
                Card: {
                    borderRadiusLG: 8
                },
                Input: {
                    hoverBorderColor: '#171717',
                    activeBorderColor: '#171717',
                    colorBgContainer: '#ffffff',
                    colorBorder: 'rgba(0, 0, 0, 0.08)',
                    colorText: '#171717',
                    colorTextPlaceholder: '#666666',
                    activeShadow: '0 0 0 1px rgba(23, 23, 23, 0.2)'
                },
                Layout: {
                    bodyBg: '#ffffff',
                    headerBg: '#ffffff',
                    footerBg: '#ffffff',
                    siderBg: '#ffffff'
                },
                Collapse: {
                    headerPadding: 0,
                    contentPadding: 0
                },
                Tag: {
                    colorBgContainer: '#ebf5ff',
                    colorText: '#0068d6'
                },
                Select: {
                    colorBgContainer: '#ffffff',
                    colorBorder: 'rgba(0, 0, 0, 0.08)',
                    colorText: '#171717',
                    colorTextPlaceholder: '#666666',
                    optionSelectedBg: 'rgba(23, 23, 23, 0.1)',
                    optionSelectedColor: '#171717',
                    optionActiveBg: 'rgba(235, 235, 235, 0.8)',
                    selectorBg: '#ffffff'
                },
                Tabs: {
                    itemColor: '#666666',
                    itemSelectedColor: '#171717',
                    itemHoverColor: '#171717',
                    inkBarColor: '#171717',
                    itemActiveColor: '#171717'
                },
                Steps: {
                    colorPrimary: '#171717',
                    colorText: '#171717',
                    colorTextDescription: '#666666',
                    colorIcon: '#666666',
                    colorPrimaryBorder: '#171717'
                },
                Descriptions: {
                    colorText: '#171717',
                    colorTextSecondary: '#4d4d4d',
                    colorTextTertiary: '#666666',
                    labelColor: '#666666',
                    contentColor: '#4d4d4d'
                },
                Typography: {
                    colorText: '#4d4d4d',
                    colorTextSecondary: '#666666'
                },
                Form: {
                    labelColor: '#4d4d4d',
                    labelRequiredMarkColor: '#171717'
                }
            }
        }
    },
    dark: {
        id: 'dark',
        name: '深色',
        description: '低亮度，突出海报和剧照',
        isDark: true,
        preview: { primary: '#ededed', background: '#111111', accent: '#d6d3ce' },
        cssVariables: {
            '--color-primary': '#ededed',
            '--color-primary-light': '#a3a3a3',
            '--color-bg': '#111111',
            '--color-bg-container': '#171717',
            '--color-bg-elevated': '#202020',
            '--color-text': '#ededed',
            '--color-text-secondary': '#b3b3b3',
            '--color-text-tertiary': '#999999',
            '--color-border': 'rgba(255, 255, 255, 0.16)',
            '--color-border-secondary': 'rgba(255, 255, 255, 0.08)',
            '--color-bg-container-alpha': 'rgba(23, 23, 23, 0.85)',
            '--color-bg-elevated-alpha': 'rgba(32, 32, 32, 0.8)',
            '--color-bg-elevated-hover': '#2e2e2e',
            '--color-primary-alpha-low': 'rgba(255, 255, 255, 0.08)',
            '--color-primary-alpha-medium': 'rgba(255, 255, 255, 0.3)',
            '--color-primary-alpha-hover': 'rgba(255, 255, 255, 0.12)',
            '--color-primary-shadow': 'rgba(0, 0, 0, 0.3)',
            '--color-overlay': 'rgba(0, 0, 0, 0.6)',
            '--color-overlay-border': 'rgba(255, 255, 255, 0.2)'
        },
        config: {
            token: {
                colorPrimary: '#ededed',
                colorBgLayout: '#111111',
                colorBgContainer: '#171717',
                colorBgElevated: '#202020',
                colorText: '#ededed',
                colorTextSecondary: '#b3b3b3',
                colorTextTertiary: '#999999',
                borderRadius: 8
            },
            components: { Button: { primaryColor: '#111111' } }
        }
    }
};

// 保留旧 ID 作为读取兼容层，不再提供旧主题的样式。
export function parseThemeId(value: unknown): ThemeId | undefined {
    if (value === 'dark') return 'dark';
    if (value === 'vercel' || value === 'airbnb' || value === 'claude') return 'vercel';
    return undefined;
}

export const getTheme = (themeId: ThemeId): ThemeDefinition => themes[themeId];

export const themeList: ThemeDefinition[] = [themes.dark, themes.vercel];
