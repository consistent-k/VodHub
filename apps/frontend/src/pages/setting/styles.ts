import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    navigation: css`
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) repeat(3, minmax(0, 1fr));
        max-width: 480px;
        gap: 4px;
    `,
    navButton: css`
        && {
            min-width: 0;
            justify-content: center;
            height: 38px;
            padding-inline: 8px;
            font-size: 13px;
            color: var(--color-text-secondary);
        }
        @media (max-width: 767px) {
            && {
                height: 44px;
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
            background: var(--color-bg-elevated-hover);
        }
    `,
    content: css`
        min-width: 0;
    `,
    section: css`
        min-width: 0;
        & + & {
            margin-top: 18px;
            padding-top: 18px;
            border-top: 1px solid var(--color-border);
        }
    `,
    sectionHeading: css`
        display: flex;
        align-items: center;
        gap: 6px 12px;
        flex-wrap: wrap;
        margin-bottom: 12px;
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
        margin-bottom: 16px;
        background: var(--color-bg-container);
        border-color: var(--color-border);
    `,
    muted: css`
        color: var(--color-text-tertiary);
        font-size: 12px;
        font-weight: 400;
    `
}));
