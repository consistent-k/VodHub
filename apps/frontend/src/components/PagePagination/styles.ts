import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    footer: css`
        display: flex;
        justify-content: flex-end;
        margin-block-start: 24px;
        @media (max-width: 799px) {
            margin-block-start: 16px;
            .vod-next-pagination-simple {
                display: flex;
                align-items: center;
                .vod-next-pagination-prev,
                .vod-next-pagination-next,
                .vod-next-pagination-item-link {
                    min-width: 44px;
                    min-height: 44px;
                }
            }
        }
    `
}));
