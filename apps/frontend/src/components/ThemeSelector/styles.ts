import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    options: css`
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        max-width: 560px;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: 0;
    `,
    option: css`
        position: relative;
        display: block;
        min-width: 0;
        cursor: pointer;
        input {
            position: absolute;
            opacity: 0;
        }
        input:checked + span {
            border-color: var(--color-primary);
            background: var(--color-bg-elevated);
        }
        html[data-theme='light'] & input:checked + span {
            border-color: var(--color-accent);
        }
        input:focus-visible + span {
            outline: 2px solid var(--focus-blue);
            outline-offset: 3px;
        }
    `,
    body: css`
        height: 100%;
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 12px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-card);
        small {
            color: var(--color-text-secondary);
            font-size: 12px;
        }
    `,
    sample: css`
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 5%;
        min-height: 48px;
        height: clamp(48px, 10vw, 88px);
        padding: 12px;
        border: 1px solid;
        border-radius: 8px;
        align-items: stretch;
        > span {
            border-radius: 4px;
            background: currentColor;
        }
    `,
    label: css`
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
    `,
    check: css`
        margin-left: auto;
        color: var(--color-accent-ink, currentColor);
    `
}));
