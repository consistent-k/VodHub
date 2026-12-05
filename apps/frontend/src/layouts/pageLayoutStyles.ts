import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    content: css`
        min-height: 100%;
        display: flex;
        flex-direction: column;
        padding: 0;
    `,
    main: css`
        display: flex;
        flex-direction: column;
        flex: 1 0 auto;
        width: 100%;
        max-width: 1600px;
        margin: 0 auto;
        padding: 28px;
        @media (max-width: 767px) {
            padding: 20px 16px;
        }
    `
}));
