import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
    content: css`
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
        h2 {
            margin: 0;
            font-size: 18px;
            line-height: 1.4;
            color: var(--color-text);
            overflow-wrap: anywhere;
        }
    `,
    note: css`
        margin: 0;
        color: var(--color-text-secondary);
        font-size: 13px;
    `,
    state: css`
        color: var(--color-text-secondary);
        font-size: 14px;
    `,
    summary: css`
        margin: 0;
        color: var(--color-text);
        line-height: 1.8;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    `,
    error: css`
        margin: 0;
        color: ${token.colorError};
        font-size: 14px;
    `,
    action: css`
        @media (max-width: 799px) {
            && {
                min-height: 44px;
            }
        }
    `
}));
