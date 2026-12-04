import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    content: css`
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 0;
    `,
    main: css`
        flex: 1;
        width: 100%;
        max-width: 1600px;
        margin: 0 auto;
        padding: 28px;
        @media (max-width: 767px) {
            padding: 20px 16px;
        }
    `
}));
