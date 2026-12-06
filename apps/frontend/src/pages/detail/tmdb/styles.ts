import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        width: 100%;
        padding-bottom: 12px;
        @media (max-width: 799px) {
            margin-top: -8px;
        }
        min-width: 0;
    `,
    content: css`
        display: flex;
        flex-direction: column;
        gap: 20px;
        min-width: 0;
    `,
    controlField: css`
        display: grid;
        gap: 8px;
        min-width: 0;
        label {
            font-size: 12px;
            color: var(--color-text-secondary);
        }
        .daoyingtv-select {
            width: 100%;
            min-width: 0;
        }
    `,
    hint: css`
        margin: 0;
        font-size: 12px;
        color: var(--color-text-tertiary);
        line-height: 1.6;
    `,
    details: css`
        border-top: 1px solid var(--color-border);
        .daoyingtv-tabs-nav {
            margin-bottom: 18px;
        }
    `,
    pending: css`
        display: grid;
        gap: 16px;
        min-width: 0;
    `,
    pendingSurface: css`
        isolation: isolate;
        position: relative;
        display: grid;
        align-items: end;
        min-height: clamp(240px, 34vw, 430px);
        overflow: hidden;
        border-radius: var(--radius-panel);
        background: var(--color-image-backdrop);
        color: var(--color-image-text);
        &::after {
            position: absolute;
            z-index: -1;
            inset: 0;
            content: '';
            background: linear-gradient(0deg, var(--color-image-scrim-strong), var(--color-image-scrim-soft) 68%, transparent);
        }
    `,
    pendingBackdrop: css`
        position: absolute;
        z-index: -2;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 65% center;
    `,
    pendingTitle: css`
        padding: clamp(16px, 4vw, 38px);
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 12px;
        > div {
            min-width: 0;
        }
        h1 {
            margin: 4px 0 8px;
            font-size: clamp(25px, 5vw, 54px);
            line-height: 1.15;
            letter-spacing: -0.04em;
            overflow-wrap: anywhere;
        }
        p,
        span[role='status'] {
            margin: 0;
            color: var(--color-image-text-secondary);
            font-size: 13px;
        }
        > button {
            flex-shrink: 0;
            color: var(--color-image-text);
        }
    `
}));
