import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        width: 100%;
        min-width: 0;
        max-width: 1120px;
        margin: 0 auto;
        padding-bottom: 12px;
    `,
    header: css`
        margin-bottom: 22px;
        h1 {
            margin: 0 0 6px;
            font-size: 26px;
            line-height: 1.4;
            font-weight: 650;
        }
        p {
            margin: 0;
            color: var(--color-text-secondary);
            line-height: 1.7;
            font-size: 13px;
        }
        @media (max-width: 799px) {
            margin-bottom: 16px;
            h1 {
                font-size: 22px;
            }
        }
    `,
    navigation: css`
        display: grid;
        grid-template-columns: 1.5fr 1fr 1fr 1fr;
        max-width: 480px;
        gap: 4px;
        padding: 4px;
        border: 1px solid var(--color-border);
        border-radius: 10px;
        background: var(--color-bg-elevated);
        margin-bottom: 24px;
    `,
    navButton: css`
        && {
            min-width: 0;
            height: 40px;
            padding-inline: 8px;
            font-size: 13px;
            color: var(--color-text-secondary);
        }
        @media (max-width: 799px) {
            && {
                height: 44px;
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
    `,
    content: css`
        min-width: 0;
    `,
    section: css`
        min-width: 0;
        padding-bottom: 24px;
        & + & {
            padding-top: 24px;
            border-top: 1px solid var(--color-border);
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
