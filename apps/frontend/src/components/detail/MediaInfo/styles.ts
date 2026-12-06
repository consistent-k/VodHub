import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    wrapper: css`
        border-top: 1px solid var(--color-border);
        padding: 22px 0 8px;
        color: var(--color-text-secondary);
    `,
    header: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
        h2 {
            margin: 0;
            color: var(--color-text);
            font-size: 16px;
            font-weight: 600;
        }
    `,
    overview: css`
        && {
            margin: 0 0 18px;
            font-size: 14px;
            line-height: 1.8;
            color: var(--color-text-secondary);
        }
    `,
    credits: css`
        margin: 0;
        display: grid;
        gap: 12px;
        font-size: 13px;
        > div {
            display: grid;
            grid-template-columns: 40px minmax(0, 1fr);
            gap: 12px;
        }
        dt {
            color: var(--color-text-tertiary);
        }
        dd {
            margin: 0;
            min-width: 0;
        }
        .daoyingtv-typography {
            margin: 0;
            color: inherit;
            font-size: inherit;
        }
    `
}));
