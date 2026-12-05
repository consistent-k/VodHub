import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    nav: css`
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 100%;
    `,
    expanded: css`
        & a {
            justify-content: flex-start;
            gap: 12px;
        }
        & a > span:last-child {
            opacity: 1;
            width: auto;
        }
    `,
    link: css`
        position: relative;
        z-index: 1;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0;
        padding: 0 12px;
        color: var(--color-text-tertiary);
        border-radius: 9px;
        text-decoration: none;
        white-space: nowrap;
        overflow: hidden;
        transition:
            color 160ms var(--motion-ease),
            background-color 160ms var(--motion-ease);
        &[aria-current='page'] {
            color: var(--color-text);
            font-weight: 600;
        }
        html[data-theme='light'] &[aria-current='page'] > span:first-child {
            color: var(--color-accent-ink);
        }
        &:hover {
            color: var(--color-text);
            background: var(--color-primary-alpha-hover);
        }
    `,
    indicator: css`
        position: absolute;
        inset: 0 0 auto;
        height: 44px;
        border-radius: 9px;
        background: var(--color-accent-tint, var(--color-primary-alpha-low));
        transition: transform 200ms var(--motion-ease);
        pointer-events: none;
        @media (prefers-reduced-motion: reduce) {
            transition: none;
        }
    `,
    icon: css`
        display: grid;
        place-items: center;
        flex-shrink: 0;
        width: 20px;
        font-size: 19px;
    `,
    label: css`
        opacity: 0;
        width: 0;
        overflow: hidden;
        font-size: 14px;
        transition: opacity 160ms var(--motion-ease);
        @media (prefers-reduced-motion: reduce) {
            transition: none;
        }
    `
}));
