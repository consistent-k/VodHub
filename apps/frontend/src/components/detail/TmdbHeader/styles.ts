import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    card: css`
        display: flex;
        align-items: flex-start;
        gap: 20px;
        min-width: 0;
    `,
    posterFrame: css`
        flex: 0 0 84px;
        width: 84px;
        @media (max-width: 799px) {
            flex-basis: 64px;
            width: 64px;
        }
    `,
    poster: css`
        && {
            width: 84px;
            height: 126px;
            border-radius: 7px;
            object-fit: cover;
        }
        @media (max-width: 799px) {
            && {
                width: 64px;
                height: 96px;
            }
        }
    `,
    info: css`
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
    `,
    title: css`
        margin: 0;
        font-size: 17px;
        font-weight: 600;
        line-height: 1.4;
        color: var(--color-text);
    `,
    originalTitle: css`
        margin-top: 4px;
        font-size: 12px;
        color: var(--color-text-tertiary);
        overflow-wrap: anywhere;
    `,
    tagline: css`
        margin-top: 6px;
        font-size: 13px;
        color: var(--color-text-secondary);
    `,
    metaRow: css`
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px 12px;
        color: var(--color-text-secondary);
        font-size: 12px;
    `,
    rating: css`
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-weight: 600;
        color: var(--color-text);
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
        && {
            margin: 0;
            border-radius: 4px;
            font-size: 12px;
        }
    `,
    overview: css`
        && {
            margin: 0;
            color: var(--color-text-secondary);
            font-size: 13px;
            line-height: 1.8;
        }
    `
}));
