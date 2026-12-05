import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        width: 100%;
        padding-bottom: 12px;
        @media (max-width: 799px) {
            margin-top: -8px;
        }
        min-width: 0;
    `,
    content: css`
        display: flex;
        flex-direction: column;
        gap: 20px;
        min-width: 0;
    `,
    controlField: css`
        display: grid;
        gap: 8px;
        min-width: 0;
        label {
            font-size: 12px;
            color: var(--color-text-secondary);
        }
        .vod-next-select {
            width: 100%;
            min-width: 0;
        }
    `,
    hint: css`
        margin: 0;
        font-size: 12px;
        color: var(--color-text-tertiary);
        line-height: 1.6;
    `,
    details: css`
        border-top: 1px solid var(--color-border);
        .vod-next-tabs-nav {
            margin-bottom: 18px;
        }
    `,
    pending: css`
        display: grid;
        gap: 16px;
        min-width: 0;
    `,
    pendingSurface: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 16px;
        aspect-ratio: 16 / 9;
        width: 100%;
        border-radius: 12px;
        background: var(--color-image-backdrop);
        color: var(--color-image-text-secondary);
        font-size: 13px;
    `,
    pendingIcon: css`
        font-size: 38px;
        line-height: 1;
        color: var(--color-image-text);
    `,
    pendingTitle: css`
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
        h1 {
            margin: 0;
            font-size: 24px;
            line-height: 1.4;
        }
        @media (max-width: 799px) {
            h1 {
                font-size: 20px;
            }
        }
    `
}));
