import { createStyles } from 'antd-style';
export const useStyles = createStyles(({ css }) => ({
    section: css`
        margin: 0;
        h2 {
            font-size: 18px;
            margin-top: 0;
        }
        p {
            color: var(--color-text-secondary);
            line-height: 1.7;
        }
    `,
    hint: css`
        font-size: 12px;
        margin: 12px 0 0;
    `,
    entry: css`
        padding: 16px 0;
        border-bottom: 1px solid var(--color-border);
    `,
    form: css`
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        @media (max-width: 799px) {
            > input,
            > .daoyingtv-select,
            > button {
                min-height: 44px;
            }
        }
        > input:first-child {
            flex: 1 1 150px;
            min-width: 0;
        }
        > input:nth-child(2) {
            flex: 2 1 240px;
            min-width: 0;
        }
    `
}));
