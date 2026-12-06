import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    section: css`
        margin-top: 28px;
        padding-top: 24px;
        border-top: 1px solid var(--color-border);
        h2 {
            margin: 0 0 12px;
            font-size: 16px;
            font-weight: 600;
        }
        p,
        > small {
            display: block;
            font-size: 12px;
            line-height: 1.8;
            color: var(--color-text-secondary);
        }
        > small {
            margin-top: 12px;
            color: var(--color-text-tertiary);
        }
    `,
    actions: css`
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 16px;
        button {
            min-height: 40px;
        }
    `,
    file: css`
        overflow-wrap: anywhere;
        font-weight: 500;
        small {
            display: block;
            color: var(--color-text-secondary);
            font-weight: 400;
            margin-top: 6px;
        }
    `,
    summary: css`
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        padding: 16px;
        margin: 16px 0;
        background: var(--color-bg-elevated);
        border-radius: 8px;
        > div {
            display: flex;
            justify-content: space-between;
            gap: 8px;
        }
        dt {
            color: var(--color-text-secondary);
        }
        dd {
            margin: 0;
        }
    `,
    modes: css`
        display: grid;
        gap: 14px;
        .daoyingtv-radio-wrapper {
            align-items: flex-start;
            margin-inline-end: 0;
        }
        small {
            display: block;
            font-size: 12px;
            color: var(--color-text-secondary);
            line-height: 1.8;
            margin-top: 5px;
        }
    `,
    note: css`
        color: var(--color-text-tertiary);
        font-size: 12px;
        line-height: 1.7;
        margin-top: 16px;
    `,
    error: css`
        color: var(--ship-red) !important;
        font-size: 13px;
        line-height: 1.7;
    `,
    footer: css`
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        flex-wrap: wrap;
        button {
            min-height: 40px;
        }
    `
}));
