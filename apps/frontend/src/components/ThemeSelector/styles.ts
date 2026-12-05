import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    grid: css`
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        @media (max-width: 1100px) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    `,
    card: css`
        transition:
            transform var(--motion-duration) var(--motion-ease),
            opacity var(--motion-duration) var(--motion-ease),
            background-color var(--motion-fast) var(--motion-ease),
            color var(--motion-fast) var(--motion-ease),
            border-color var(--motion-fast) var(--motion-ease),
            box-shadow var(--motion-fast) var(--motion-ease);
        min-width: 0;
        border: 2px solid var(--color-border);
        &:focus-visible {
            outline: 2px solid var(--focus-blue);
            outline-offset: 3px;
        }
        &:hover {
            border-color: var(--color-primary);
        }
    `,
    cardSelected: css`
        border-color: var(--color-primary);
        box-shadow: none;
    `,
    check: css`
        position: absolute;
        top: 8px;
        right: 8px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background-color: var(--color-primary);
        color: var(--color-bg-container);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        z-index: 1;
    `,
    preview: css`
        border: 1px solid var(--color-border-secondary);
    `
}));
