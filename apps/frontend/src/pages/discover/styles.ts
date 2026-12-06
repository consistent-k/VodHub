import { createStyles } from 'antd-style';
export const useStyles = createStyles(({ css }) => ({
    backLink: css`
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 36px;
        flex-shrink: 0;
        color: var(--color-text-secondary);
        font-size: 14px;
        white-space: nowrap;
        text-decoration: none;
        &:hover {
            color: var(--color-text);
            text-decoration: underline;
        }
        @media (max-width: 767px) {
            min-height: 44px;
            font-size: 13px;
        }
    `,
    filters: css`
        align-items: flex-start;
        @media (max-width: 767px) {
            gap: 8px;
        }
    `,
    fields: css`
        flex: 1 1 640px;
        min-width: 0;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 112px), 1fr));
        gap: 8px 12px;
        @media (max-width: 767px) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
        }
    `,
    reset: css`
        margin-inline-start: auto;
        @media (max-width: 767px) {
            min-height: 44px;
        }
    `,
    select: css`
        width: 100%;
        min-width: 0;
        @media (max-width: 767px) {
            && {
                --daoyingtv-select-height: 44px;
                min-height: 44px;
            }
        }
    `,
    results: css`
        min-height: 200px;
        &[aria-busy='true'] {
            display: flex;
            flex-direction: column;
            flex: 1 0 auto;
        }
    `
}));
