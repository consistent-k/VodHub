import { ThemeConfig } from 'antd';

export type ThemeId = 'light' | 'dark';

export const DEFAULT_THEME: ThemeId = 'light';

export interface ThemeCssVariables {
    '--color-accent'?: string;
    '--color-accent-hover'?: string;
    '--color-accent-ink'?: string;
    '--color-accent-tint'?: string;
    '--color-primary': string;
    '--color-primary-light': string;
    '--color-bg': string;
    '--color-bg-container': string;
    '--color-bg-elevated': string;
    '--color-text': string;
    '--color-text-secondary': string;
    '--color-text-tertiary': string;
    '--color-error': string;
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

// Scarlet Dock 的红色只用于动作、当前项和进度；压深后用于白底小字及白字按钮。
const scarlet = {
    fill: '#c62c26',
    hover: '#ab241f',
    ink: '#a52620',
    tint: '#fde9e7'
};

export const themes: Record<ThemeId, ThemeDefinition> = {
    light: {
        id: 'light',
        name: '浅色',
        description: '适合白天浏览',
        isDark: false,
        preview: {
            primary: '#1d2025',
            background: '#ffffff',
            accent: scarlet.fill
        },
        cssVariables: {
            '--color-accent': scarlet.fill,
            '--color-accent-hover': scarlet.hover,
            '--color-accent-ink': scarlet.ink,
            '--color-accent-tint': scarlet.tint,
            '--color-primary': '#1d2025',
            '--color-primary-light': '#525963',
            '--color-bg': '#ffffff',
            '--color-bg-container': '#ffffff',
            '--color-bg-elevated': '#eef1f3',
            '--color-text': '#1d2025',
            '--color-text-secondary': '#525963',
            '--color-text-tertiary': '#616873',
            '--color-error': '#b42318',
            '--color-border': '#dfe4e8',
            '--color-border-secondary': '#e8ebee',
            '--color-bg-container-alpha': 'rgba(255, 255, 255, 0.96)',
            '--color-bg-elevated-alpha': 'rgba(238, 241, 243, 0.9)',
            '--color-bg-elevated-hover': '#e2e7ec',
            '--color-primary-alpha-low': 'rgba(29, 32, 37, 0.08)',
            '--color-primary-alpha-medium': 'rgba(29, 32, 37, 0.28)',
            '--color-primary-alpha-hover': 'rgba(29, 32, 37, 0.07)',
            '--color-primary-shadow': 'rgba(29, 32, 37, 0.08)',
            '--color-overlay': 'rgba(0, 0, 0, 0.5)',
            '--color-overlay-border': 'rgba(255, 255, 255, 0.2)'
        },
        config: {
            algorithm: undefined,
            token: {
                colorPrimary: '#1d2025',
                colorBgContainer: '#ffffff',
                colorBgElevated: '#eef1f3',
                colorBgLayout: '#ffffff',
                colorText: '#1d2025',
                colorTextSecondary: '#525963',
                colorTextTertiary: '#616873',
                colorBorder: '#dfe4e8',
                colorBorderSecondary: '#e8ebee',
                borderRadius: 6,
                fontFamily: '"Inter", "Roboto", "Helvetica Neue", Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
            },
            components: {
                Button: {
                    colorPrimary: '#1d2025',
                    borderRadius: 6,
                    fontWeight: 500,
                    primaryColor: '#ffffff'
                },
                Card: {
                    borderRadiusLG: 8
                },
                Input: {
                    colorBorder: '#878f9a',
                    hoverBorderColor: '#525963',
                    activeBorderColor: '#1d2025',
                    colorTextPlaceholder: '#616873',
                    colorBgContainerDisabled: '#eef1f3',
                    colorBorderDisabled: '#dfe4e8',
                    colorTextDisabled: '#737a84',
                    activeShadow: '0 0 0 2px rgba(29, 32, 37, 0.18)'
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
                    colorBorder: '#dfe4e8',
                    colorText: '#1d2025',
                    colorTextPlaceholder: '#616873',
                    optionSelectedBg: '#e2e7ec',
                    optionSelectedColor: '#1d2025',
                    optionActiveBg: '#eef1f3',
                    controlItemBgActiveHover: '#e2e7ec',
                    selectorBg: '#ffffff'
                },
                Tabs: {
                    itemColor: '#616873',
                    itemSelectedColor: '#1d2025',
                    itemHoverColor: '#1d2025',
                    inkBarColor: scarlet.fill,
                    itemActiveColor: '#1d2025'
                },
                Steps: {
                    colorPrimary: '#1d2025',
                    colorText: '#1d2025',
                    colorTextDescription: '#616873',
                    colorIcon: '#616873',
                    colorPrimaryBorder: '#1d2025'
                },
                Descriptions: {
                    colorText: '#1d2025',
                    colorTextSecondary: '#525963',
                    colorTextTertiary: '#616873',
                    labelColor: '#616873',
                    contentColor: '#525963'
                },
                Typography: {
                    colorText: '#525963',
                    colorTextSecondary: '#616873'
                },
                Form: {
                    labelColor: '#525963',
                    labelRequiredMarkColor: '#1d2025'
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
            '--color-error': '#ffaaa3',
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
            components: {
                Button: { primaryColor: '#111111' },
                Input: {
                    colorBorder: '#6b6b6b',
                    hoverBorderColor: '#a3a3a3',
                    activeBorderColor: '#ededed',
                    colorTextPlaceholder: '#a3a3a3',
                    colorBgContainerDisabled: '#262626',
                    colorBorderDisabled: '#3a3a3a',
                    colorTextDisabled: '#858585',
                    activeShadow: '0 0 0 2px rgba(237, 237, 237, 0.22)'
                }
            }
        }
    }
};

export const resolveThemeId = (value: unknown): ThemeId => (value === 'dark' ? 'dark' : DEFAULT_THEME);

export const getTheme = (themeId: ThemeId): ThemeDefinition => themes[themeId];

export const themeList: ThemeDefinition[] = [themes.light, themes.dark];
