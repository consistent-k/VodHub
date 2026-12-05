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
    `,
    brand: css`
        min-width: 0;
        flex-shrink: 1;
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
    `,
    actions: css`
        flex-shrink: 0;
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
