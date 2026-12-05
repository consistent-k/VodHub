import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    layout: css`
        display: grid;
        grid-template-rows: auto minmax(0, 1fr);
        grid-template-columns: minmax(0, 1fr);
        height: 100%;
    `,
    content: css`
        min-width: 0;
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
        scrollbar-width: thin;
    `,
    main: css`
        width: 100%;
        max-width: 1600px;
        margin: 0 auto;
        padding: 28px;
        @media (max-width: 767px) {
            padding: 20px 16px;
        }
    `
}));
