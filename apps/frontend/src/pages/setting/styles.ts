import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        width: 100%;
        min-width: 0;
        max-width: 1120px;
        margin: 0 auto;
        padding-bottom: 12px;
    `,
    workspace: css`
        display: grid;
        grid-template-columns: minmax(140px, 184px) minmax(0, 1fr);
        gap: clamp(16px, 3vw, 30px);
        align-items: start;
        margin-top: 22px;
        @media (max-width: 767px) {
            grid-template-columns: minmax(0, 1fr);
            margin-top: 16px;
        }
    `,
    navigation: css`
        display: grid;
        gap: 4px;
        padding: 6px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-card);
        background: var(--color-bg-elevated);
        @media (max-width: 767px) {
            grid-template-columns: 1.55fr repeat(3, 1fr);
        }
    `,
    context: css`
        padding-bottom: 16px;
        margin-bottom: 4px;
        h2 {
            margin: 0 0 4px;
            font-size: 20px;
        }
        p {
            margin: 0;
            font-size: 13px;
            color: var(--color-text-secondary);
        }
    `,
    navButton: css`
        && {
            min-width: 0;
            justify-content: flex-start;
            height: 44px;
            padding-inline: 8px;
            font-size: 13px;
            color: var(--color-text-secondary);
        }
        @media (max-width: 767px) {
            && {
                justify-content: center;
                padding-inline: 4px;
                .vod-next-btn-icon {
                    display: none;
                }
            }
        }
    `,
    active: css`
        && {
            background: var(--color-bg-container);
            color: var(--color-text);
            box-shadow: var(--shadow-border);
            font-weight: 600;
        }
        html[data-theme='light'] && {
            color: var(--color-accent-ink);
            background: var(--color-accent-tint);
        }
    `,
    content: css`
        min-width: 0;
    `,
    section: css`
        min-width: 0;
        padding: clamp(14px, 2.5vw, 24px);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-panel);
        background: var(--color-bg-container);
        & + & {
            margin-top: 14px;
        }
    `,
    sectionHeading: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px 16px;
        flex-wrap: wrap;
        margin-bottom: 16px;
        h2 {
            margin: 0;
            font-size: 16px;
            font-weight: 600;
        }
        > span {
            font-size: 12px;
            color: var(--color-text-tertiary);
        }
    `,
    nameForm: css`
        display: flex;
        align-items: flex-start;
        gap: 12px;
        flex-wrap: wrap;
        .vod-next-form-item {
            flex: 1 1 220px;
            max-width: 360px;
            margin-bottom: 0;
        }
        input {
            min-height: 40px;
        }
        @media (max-width: 799px) {
            input {
                min-height: 44px;
            }
        }
    `,
    formActions: css`
        display: flex;
        gap: 8px;
        button {
            min-height: 40px;
        }
        @media (max-width: 799px) {
            button {
                min-height: 44px;
            }
        }
    `,
    subscription: css`
        margin-top: 14px;
        background: var(--color-bg-container);
        border-color: var(--color-border);
        .vod-next-collapse-header {
            align-items: center !important;
            min-height: 56px;
            font-weight: 500;
        }
    `,
    muted: css`
        color: var(--color-text-tertiary);
        font-size: 12px;
        font-weight: 400;
    `
}));
