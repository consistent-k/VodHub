import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    toolbar: css`
        justify-content: space-between;
        @media (max-width: 767px) {
            > button {
                min-height: 44px;
            }
        }
    `,
    recording: css`
        min-height: 38px;
        color: var(--color-text-secondary);
        font-size: 14px;
        label {
            display: flex;
            align-items: center;
            min-height: 38px;
            cursor: pointer;
        }
        @media (max-width: 767px) {
            label {
                min-height: 44px;
            }
        }
    `
}));
