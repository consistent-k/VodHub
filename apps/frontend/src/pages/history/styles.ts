import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        display: flex;
        flex-direction: column;
        gap: 28px;
        padding: 0 0 32px;
    `
}));
