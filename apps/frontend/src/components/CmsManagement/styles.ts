import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    toolbar: css`
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    `,
    hint: css`
        color: var(--color-text-secondary);
        font-size: 12px;
        line-height: 1.7;
        margin: 0 0 16px;
    `
}));
