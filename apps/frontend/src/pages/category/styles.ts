import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
    category: css`
        min-width: 0;
        width: 100%;
    `,
    pagination: css`
        display: flex;
        justify-content: center;
        margin-top: 28px;
        padding-bottom: 8px;
    `,
    filters: css`
        background: ${token.colorBgContainer};
        border-radius: var(--radius-panel);
        border: 1px solid var(--color-border);
        margin: 18px 0 24px;
        overflow: hidden;
    `,
    filter: css`
        padding: 16px 20px;
        display: flex;
        gap: 12px;
        align-items: flex-start;
        border-bottom: 1px solid ${token.colorBorder};
        &:last-child {
            border-bottom: none;
        }
    `,
    label: css`
        flex-shrink: 0;
        color: ${token.colorTextTertiary};
        font-size: 12px;
        font-weight: 500;
        min-width: 48px;
        padding-top: 4px;
    `,
    options: css`
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    `,
    option: css`
        padding: 4px 12px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 400;
        cursor: pointer;
        transition:
            transform var(--motion-duration) var(--motion-ease),
            opacity var(--motion-duration) var(--motion-ease),
            background-color var(--motion-fast) var(--motion-ease),
            color var(--motion-fast) var(--motion-ease),
            border-color var(--motion-fast) var(--motion-ease),
            box-shadow var(--motion-fast) var(--motion-ease);
        color: ${token.colorTextSecondary};
        background: transparent;
        box-shadow: var(--shadow-border);
        &:hover {
            color: ${token.colorText};
            background: var(--color-bg-elevated-hover);
        }
    `,
    active: css`
        color: ${token.colorPrimary};
        background: var(--color-primary-alpha-low);
        box-shadow: inset 0 0 0 1px var(--color-border);
    `
}));
