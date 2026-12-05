import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
    home: css`
        flex: 1 0 auto;
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 36px;
        @media (max-width: 767px) {
            gap: 28px;
        }
    `,
    section: css`
        display: flex;
        flex-direction: column;
        gap: 20px;
    `,
    empty: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 400px;
        gap: 16px;
        color: ${token.colorTextTertiary};
        svg {
            opacity: 0.3;
        }
    `
}));
