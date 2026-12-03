import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        display: flex;
        flex-direction: column;
        gap: 28px;
        padding: 0 0 32px;
        h1 {
            margin: 0;
            font-size: clamp(24px, 4vw, 32px);
            letter-spacing: -0.03em;
        }
        p {
            margin: 8px 0 0;
            color: var(--color-text-secondary);
        }
    `,
    header: css`
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
    `
}));
