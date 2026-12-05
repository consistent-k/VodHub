import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    hint: css`
        font-size: 13px;
        color: var(--color-text-secondary);
        line-height: 1.8;
        margin: 0 0 16px;
    `,
    list: css`
        display: grid;
        gap: 12px;
        margin-bottom: 20px;
    `,
    source: css`
        && {
            display: flex;
            align-items: flex-start;
            flex-direction: column;
            height: auto;
            padding: 14px 16px;
            text-align: left;
            gap: 6px;
            white-space: normal;
        }
        strong,
        small {
            overflow-wrap: anywhere;
        }
        small {
            font-size: 12px;
            color: var(--color-text-secondary);
        }
        > span:last-child {
            font-size: 12px;
            margin-top: 4px;
        }
    `
}));
