import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        width: 100%;
        padding-bottom: 12px;
        @media (max-width: 799px) {
            margin-top: -8px;
        }
        min-width: 0;
    `,
    content: css`
        display: flex;
        flex-direction: column;
        gap: 18px;
        min-width: 0;
    `
}));
