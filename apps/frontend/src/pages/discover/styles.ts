import { createStyles } from 'antd-style';
export const useStyles = createStyles(({ css }) => ({
    page: css`
        padding: 24px 0;
        min-width: 0;
    `,
    filters: css`
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
        gap: 12px;
        margin: 16px 0 24px;
        align-items: start;
    `,
    select: css`
        width: 100%;
        min-width: 0;
    `,
    results: css`
        min-height: 200px;
    `
}));
