import { createStyles } from 'antd-style';
export const useStyles = createStyles(({ css }) => ({
    entry: css`
        padding: 20px 0;
        border-bottom: 1px solid var(--color-border);
        h3 {
            margin: 0 0 8px;
            font-size: 16px;
        }
        p {
            line-height: 1.8;
            margin-bottom: 0;
        }
    `,
    meta: css`
        font-size: 12px;
        color: var(--color-text-secondary);
    `
}));
