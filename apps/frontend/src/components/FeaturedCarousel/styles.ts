import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    hero: css`
        isolation: isolate;
        position: relative;
        display: flex;
        align-items: flex-end;
        min-height: clamp(340px, 36vw, 500px);
        border-radius: 24px;
        overflow: hidden;
        background: var(--color-image-backdrop);
        color: var(--color-image-text);
        @media (max-width: 767px) {
            min-height: clamp(360px, 112vw, 460px);
            border-radius: 18px;
        }
    `,
    backdrop: css`
        position: absolute;
        z-index: -2;
        inset: 0;
        height: 100%;
        width: 100%;
        object-fit: cover;
        object-position: 65% center;
    `,
    scrim: css`
        position: absolute;
        z-index: -1;
        inset: 0;
        background: linear-gradient(90deg, var(--color-image-scrim-strong), var(--color-image-scrim) 35%, transparent 77%), linear-gradient(0deg, var(--color-image-scrim-strong), transparent 56%);
        @media (max-width: 767px) {
            background: linear-gradient(0deg, var(--color-image-scrim-strong) 10%, var(--color-image-scrim) 45%, transparent 100%);
        }
    `,
    content: css`
        width: min(65%, 620px);
        padding: 38px 42px;
        @media (max-width: 767px) {
            width: 100%;
            padding: 24px 20px 76px;
        }
    `,
    kicker: css`
        margin-bottom: 12px;
        color: var(--color-image-text-secondary);
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.18em;
    `,
    title: css`
        margin: 0 0 12px;
        font-size: clamp(28px, 4.6vw, 64px);
        font-weight: 750;
        letter-spacing: -0.035em;
        line-height: 1.08;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        overflow-wrap: anywhere;
    `,
    meta: css`
        margin: 0;
        font-size: 13px;
        font-weight: 550;
        color: var(--color-image-text-secondary);
    `,
    overview: css`
        max-width: 44ch;
        margin: 10px 0 0;
        color: var(--color-image-text-secondary);
        font-size: 14px;
        line-height: 1.65;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
    `,
    action: css`
        display: inline-flex;
        align-items: center;
        gap: 10px;
        min-height: 44px;
        margin-top: 20px;
        padding: 0 16px;
        border-radius: 8px;
        background: var(--color-image-text);
        color: var(--color-image-backdrop);
        font-size: 14px;
        font-weight: 650;
        text-decoration: none;
        &:hover {
            background: var(--color-image-text-secondary);
            color: var(--color-image-backdrop);
        }
        html[data-theme='light'] & {
            background: var(--color-accent);
            color: var(--color-image-text);
            &:hover {
                background: var(--color-accent-hover);
                color: var(--color-image-text);
            }
        }
    `,
    controls: css`
        position: absolute;
        right: 28px;
        bottom: 28px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        span:first-child {
            color: var(--color-image-text-secondary);
            margin-right: 4px;
        }
        button {
            display: grid;
            place-items: center;
            width: 44px;
            height: 44px;
            border: 1px solid var(--color-overlay-border);
            border-radius: 50%;
            background: var(--color-image-scrim);
            color: var(--color-image-text);
            cursor: pointer;
            &:hover {
                background: var(--color-image-scrim-strong);
            }
        }
        @media (max-width: 767px) {
            right: 20px;
            bottom: 16px;
        }
    `
}));
