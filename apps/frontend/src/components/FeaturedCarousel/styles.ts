import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    carousel: css`
        width: 100%;
        border-radius: 16px;
    `,
    slide: css`
        position: relative;
        cursor: pointer;
        height: clamp(300px, calc(var(--featured-available-height, 100dvh) * 0.5), 380px);
        border-radius: 16px;
        overflow: hidden;
        @media (max-width: 768px) {
            height: clamp(260px, 65vw, 380px);
        }
    `,
    backdrop: css`
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: right top;
        background-repeat: no-repeat;
        background-color: var(--color-image-backdrop);
        @media (max-width: 768px) {
            background-position: 65% center;
        }
    `,
    overlay: css`
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, var(--color-image-scrim-strong) 0%, var(--color-image-scrim) 40%, var(--color-image-scrim-soft) 65%, transparent 100%);
        display: flex;
        align-items: center;
        @media (max-width: 768px) {
            align-items: flex-end;
            background: linear-gradient(to top, var(--color-image-scrim-strong) 0%, var(--color-image-scrim) 45%, transparent 100%);
        }
    `,
    content: css`
        padding: 28px 48px;
        max-width: 640px;
        width: 62%;
        @media (min-width: 769px) and (max-width: 1023px) {
            width: 76%;
            padding: 24px 32px;
        }
        @media (max-width: 768px) {
            width: 100%;
            padding: 24px;
        }
    `,
    meta: css`
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
    `,
    year: css`
        color: var(--color-image-text-secondary);
        font-size: 14px;
        font-weight: 500;
    `,
    title: css`
        font-size: 28px;
        font-weight: 700;
        color: var(--color-image-text);
        letter-spacing: -0.5px;
        line-height: 1.3;
        margin: 0 0 8px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        overflow-wrap: anywhere;
        @media (max-width: 768px) {
            font-size: 20px;
        }
    `,
    rating: css`
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
    `,
    score: css`
        color: var(--color-image-text);
        font-size: 14px;
        font-weight: 600;
    `,
    overview: css`
        color: var(--color-image-text-secondary);
        font-size: 14px;
        line-height: 1.6;
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        @media (max-width: 768px) {
            -webkit-line-clamp: 2;
            font-size: 13px;
        }
    `
}));
