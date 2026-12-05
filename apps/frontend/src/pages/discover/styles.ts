import { createStyles } from 'antd-style';
export const useStyles = createStyles(({ css }) => ({
    page: css`
        padding-bottom: 24px;
        min-width: 0;
    `,
    filters: css`
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 145px), 1fr));
        gap: 12px;
        margin: 16px 0 24px;
        align-items: start;
        padding: 14px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-panel);
        background: var(--color-bg-elevated);
        @media (max-width: 767px) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
        }
    `,
    select: css`
        width: 100%;
        min-width: 0;
        @media (max-width: 767px) {
            && {
                --vod-next-select-height: 44px;
                min-height: 44px;
            }
        }
    `,
    results: css`
        min-height: 200px;
    `
}));
