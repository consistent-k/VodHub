import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
    card: css`
        background: ${token.colorBgContainer};
        border-radius: 12px;
        box-shadow: var(--shadow-border);
        padding: 24px;
        display: flex;
        gap: 24px;
        min-width: 0;
        @media (max-width: 600px) {
            flex-direction: column;
            padding: 16px;
            gap: 16px;
        }
    `,
    posterFrame: css`
        flex: 0 0 140px;
        align-self: flex-start;
        @media (max-width: 600px) {
            flex-basis: auto;
        }
    `,

    poster: css`
        width: 140px;
        height: 210px;
        border-radius: 8px;
        object-fit: cover;
        flex-shrink: 0;
        box-shadow: var(--shadow-border);
    `,
    info: css`
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
    `,
    titleRow: css`
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
    `,
    title: css`
        font-size: 24px;
        font-weight: 700;
        color: ${token.colorText};
        line-height: 1.3;
        margin: 0;
    `,
    originalTitle: css`
        font-size: 14px;
        color: ${token.colorTextTertiary};
        margin-top: -4px;
        overflow-wrap: anywhere;
    `,
    tagline: css`
        font-size: 14px;
        font-style: italic;
        color: ${token.colorTextSecondary};
    `,
    metaRow: css`
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        font-size: 14px;
        color: ${token.colorTextSecondary};
    `,
    rating: css`
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 16px;
        font-weight: 600;
        color: ${token.colorText};
    `,
    ratingStar: css`
        color: var(--color-text);
    `,
    genres: css`
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    `,
    genreTag: css`
        border-radius: 4px;
        font-size: 12px;
    `,
    overview: css`
        font-size: 14px;
        line-height: 1.6;
        color: ${token.colorTextSecondary};
        margin: 0;
    `
}));
