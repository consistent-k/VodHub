import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    footer: css`
        display: flex;
        justify-content: flex-end;
        margin-block-start: 24px;
        @media (max-width: 799px) {
            margin-block-start: 16px;
            .daoyingtv-pagination-simple {
                display: flex;
                align-items: center;
                .daoyingtv-pagination-prev,
                .daoyingtv-pagination-next,
                .daoyingtv-pagination-item-link {
                    min-width: 44px;
                    min-height: 44px;
                }
            }
        }
    `
}));
