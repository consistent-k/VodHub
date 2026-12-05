import { createStyles } from 'antd-style';

export const useUtilityPageStyles = createStyles(({ css }) => ({
    page: css`
        flex: 1 0 auto;
        display: flex;
        flex-direction: column;
        min-width: 0;
        gap: 16px;
        padding-bottom: 24px;
        @media (max-width: 767px) {
            gap: 12px;
        }
    `,
    heading: css`
        h1 {
            margin: 0;
            color: var(--color-text);
            font-size: clamp(24px, 3vw, 32px);
            font-weight: 720;
            letter-spacing: -0.03em;
            line-height: 1.2;
            overflow-wrap: anywhere;
        }
        p {
            margin: 6px 0 0;
            color: var(--color-text-secondary);
            font-size: 14px;
            line-height: 1.5;
            overflow-wrap: anywhere;
        }
    `,
    headingWithActions: css`
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px 16px;
        > div {
            min-width: 0;
        }
    `,
    toolbar: css`
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 12px;
        min-width: 0;
    `,
    switcher: css`
        && {
            padding: 4px;
            border: 1px solid var(--color-border);
            border-radius: var(--radius-card);
            background: var(--color-bg-elevated);
        }
    `,
    empty: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        min-height: 140px;
        padding: 20px 12px;
        border-top: 1px solid var(--color-border);
        color: var(--color-text-secondary);
        text-align: center;
        a {
            color: var(--color-text);
            text-decoration: underline;
            text-underline-offset: 3px;
        }
        @media (max-width: 767px) {
            min-height: 120px;
        }
    `
}));
