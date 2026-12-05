import { createStyles, keyframes } from 'antd-style';

const revealCopy = keyframes`
    from {
        opacity: 0.45;
        transform: translateY(6px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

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
            min-height: clamp(240px, 34vw, 430px);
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
        opacity: 0;
        pointer-events: none;
        transition: opacity 450ms ease-in-out;
        @media (prefers-reduced-motion: reduce) {
            transition: none;
        }
    `,
    activeBackdrop: css`
        opacity: 1;
    `,
    scrim: css`
        position: absolute;
        z-index: -1;
        inset: 0;
        background: linear-gradient(90deg, var(--color-image-scrim-strong), var(--color-image-scrim) 35%, transparent 77%), linear-gradient(0deg, var(--color-image-scrim-strong), transparent 56%);
        @media (max-width: 767px) {
            background: linear-gradient(0deg, var(--color-image-scrim-strong) 12%, var(--color-image-scrim) 58%, transparent);
        }
    `,
    content: css`
        width: min(65%, 620px);
        padding: 38px 42px;
        @media (max-width: 767px) {
            width: 100%;
            padding: 14px 16px;
        }
    `,
    slideCopy: css`
        animation: ${revealCopy} 300ms ease-out;
        @media (prefers-reduced-motion: reduce) {
            animation: none;
        }
    `,
    kicker: css`
        margin-bottom: 12px;
        color: var(--color-image-text-secondary);
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.18em;
        @media (max-width: 767px) {
            margin-bottom: 4px;
        }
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
        @media (max-width: 767px) {
            margin-bottom: 4px;
            font-size: 24px;
        }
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
        @media (max-width: 767px) {
            margin-top: 6px;
            font-size: 13px;
            line-height: 1.4;
        }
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
        @media (max-width: 767px) {
            gap: 6px;
            margin-top: 10px;
            padding-inline: 12px;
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
    controlButton: css`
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
        &:focus-visible {
            outline: 2px solid var(--color-image-text);
            outline-offset: 2px;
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
        @media (max-width: 767px) {
            right: 16px;
            bottom: 14px;
            gap: 6px;
            span:first-child {
                margin-right: 0;
            }
        }
        @media (max-width: 359px) {
            right: 12px;
            gap: 4px;
            font-size: 11px;
        }
    `
}));
