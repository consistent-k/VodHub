import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    heading: css`
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
        h2 {
            margin: 0;
            font-size: 16px;
            font-weight: 600;
        }
        > span {
            color: var(--color-text-tertiary);
            font-size: 12px;
        }
    `,
    rows: css`
        max-width: 840px;
    `,
    row: css`
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 20px 0;
        & + & {
            border-top: 1px solid var(--color-border);
        }
        > div:first-child {
            min-width: 0;
            flex: 1;
        }
        label {
            font-weight: 500;
        }
        p {
            margin: 6px 0 0;
            font-size: 12px;
            color: var(--color-text-tertiary);
            line-height: 1.7;
        }
        > .daoyingtv-switch,
        > .daoyingtv-btn,
        > .daoyingtv-select {
            flex-shrink: 0;
        }
        @media (max-width: 599px) {
            flex-wrap: wrap;
            > div:first-child {
                flex-basis: calc(100% - 80px);
            }
            > .daoyingtv-btn {
                min-height: 44px;
            }
        }
    `,
    label: css`
        font-weight: 500;
    `,
    rate: css`
        width: 110px;
        @media (max-width: 799px) {
            && {
                --daoyingtv-select-height: 44px;
                min-height: 44px;
            }
        }
    `,
    links: css`
        display: flex;
        flex-wrap: wrap;
        gap: 8px 16px;
        a {
            display: inline-flex;
            align-items: center;
            min-height: 40px;
        }
    `,
    note: css`
        margin: 16px 0 0;
        color: var(--color-text-tertiary);
        font-size: 12px;
        line-height: 1.8;
    `
}));
