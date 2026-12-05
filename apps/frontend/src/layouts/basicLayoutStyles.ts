import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    layout: css`
        --sidebar-width: 72px;
        height: 100dvh;
        min-height: 0;
        overflow: hidden;
        background: var(--color-bg-elevated);
    `,
    expanded: css`
        --sidebar-width: 208px;
    `,
    workspace: css`
        display: grid;
        grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr);
        align-items: stretch;
        gap: 16px;
        padding: 16px 16px 8px;
        flex: 1;
        min-height: 0;
        overflow: hidden;
        transition: grid-template-columns 200ms var(--motion-ease);
        @media (max-width: 767px) {
            grid-template-columns: minmax(0, 1fr);
            padding: 8px;
            gap: 0;
        }
        @media (prefers-reduced-motion: reduce) {
            transition: none;
        }
    `,
    sidebar: css`
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 16px;
        padding: 12px;
        border: 1px solid var(--color-border);
        background: var(--color-bg-container);
        border-radius: 14px;
        overflow-x: hidden;
        overflow-y: auto;
        > nav {
            flex-shrink: 0;
        }
        @media (max-width: 767px) {
            display: none;
        }
    `,
    sidebarToggle: css`
        && {
            width: 100%;
            height: 44px;
            flex-shrink: 0;
            margin-top: auto;
            justify-content: center;
            gap: 0;
            padding: 0 12px;
            border: 0;
            border-radius: 9px;
            font-size: 14px;
            font-weight: 400;
            color: var(--color-text-tertiary);
        }
        &[aria-expanded='true'] {
            justify-content: flex-start;
            gap: 12px;
        }
    `,
    sidebarToggleIcon: css`
        display: grid;
        place-items: center;
        flex-shrink: 0;
        width: 20px;
        font-size: 19px;
    `,
    main: css`
        min-width: 0;
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
        scrollbar-width: thin;
        scrollbar-color: var(--color-primary-alpha-medium) transparent;
        border: 1px solid var(--color-border);
        border-radius: 16px;
        background: var(--color-bg-container);
        outline: none;
        &:has(> [data-cms-layout]) {
            overflow: hidden;
            scrollbar-gutter: auto;
        }
        @media (max-width: 767px) {
            border-radius: 12px;
        }
    `,
    footer: css`
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        height: 28px;
        flex-shrink: 0;
        color: var(--color-text-tertiary);
        font-size: 12px;
    `,
    footerButton: css`
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        width: 100%;
        height: 100%;
        min-height: 0;
        padding: 0 12px;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
        &:hover {
            color: var(--color-text);
            text-decoration: underline;
            text-underline-offset: 3px;
        }
        &:focus-visible {
            outline-offset: -2px;
        }
    `,
    drawer: css`
        padding: 0;
        margin: 0;
        inset: 0 auto 0 0;
        height: 100dvh;
        max-height: 100dvh;
        max-width: calc(100vw - 32px);
        width: 300px;
        border: 0;
        border-right: 1px solid var(--color-border);
        background: var(--color-bg-container);
        color: var(--color-text);
        &::backdrop {
            background: var(--color-overlay);
        }
    `,
    drawerContent: css`
        padding: 20px 16px;
        min-height: 100%;
    `,
    drawerHeader: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 28px;
    `,
    skip: css`
        position: fixed;
        left: 16px;
        top: -100px;
        z-index: 2000;
        padding: 10px 16px;
        border-radius: 8px;
        background: var(--color-bg-container);
        color: var(--color-text);
        &:focus {
            top: 12px;
        }
    `
}));
