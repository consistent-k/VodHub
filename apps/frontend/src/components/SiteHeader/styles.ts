import { createStyles } from 'antd-style';
export const useStyles = createStyles(({ css }) => ({
    header: css`
        position: sticky;
        top: 0;
        z-index: 100;
        height: 64px;
        min-height: 64px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 0 24px !important;
        border-bottom: 1px solid var(--color-border);
        background: var(--color-bg-container-alpha);
        backdrop-filter: blur(16px);
        line-height: normal;
        @media (max-width: 767px) {
            padding: 0 12px !important;
        }
        &[data-desktop-titlebar] {
            -webkit-app-region: drag;
            user-select: none;
            a,
            button,
            [role='combobox'] {
                -webkit-app-region: no-drag;
            }
        }
        &[data-desktop-titlebar='mac'] {
            padding-inline-start: 92px !important;
        }
        &[data-desktop-titlebar='overlay'] {
            padding-inline-start: max(12px, calc(env(titlebar-area-x, 0px) + 12px)) !important;
            padding-inline-end: max(152px, min(200px, calc(100% - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100%) + 12px))) !important;
        }
        @media (max-width: 540px) {
            &[data-desktop-titlebar] {
                --daoyingtv-source-picker-width: 74px;
                gap: 6px;
            }
        }
    `,
    brand: css`
        min-width: 0;
        flex-shrink: 1;
        @media (max-width: 540px) {
            [data-desktop-titlebar] & {
                gap: 4px !important;
            }
        }
    `,
    logo: css`
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--color-text);
        text-decoration: none;
        white-space: nowrap;
        min-width: 0;
    `,
    logoIcon: css`
        width: 32px;
        height: 32px;
        display: grid;
        place-items: center;
        border-radius: 9px;
        background: var(--color-primary);
        color: var(--color-bg-container);
        flex-shrink: 0;
    `,
    title: css`
        font-size: 16px;
        font-weight: 650;
        letter-spacing: -0.02em;
        overflow: hidden;
        text-overflow: ellipsis;
        @media (max-width: 480px) {
            max-width: 110px;
        }
        @media (max-width: 360px) {
            display: none;
        }
        @media (max-width: 540px) {
            [data-desktop-titlebar] & {
                display: none;
            }
        }
    `,
    actions: css`
        flex-shrink: 0;
        [data-desktop-titlebar] & {
            -webkit-app-region: no-drag;
        }
        @media (max-width: 767px) {
            gap: 4px !important;
        }
    `,
    search: css`
        @media (max-width: 799px) {
            && {
                display: none;
            }
        }
    `,
    mobileSearch: css`
        && {
            display: none;
        }
        @media (max-width: 799px) {
            && {
                display: inline-flex;
                width: 44px;
                height: 44px;
                padding: 0;
            }
        }
    `,
    context: css`
        color: var(--color-text-tertiary);
        font-size: 13px;
    `,
    menuMobile: css`
        display: none !important;
        @media (max-width: 767px) {
            display: inline-flex !important;
        }
    `
}));
