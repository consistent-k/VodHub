import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    workspace: css`
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 24px;
    `,
    landing: css`
        & > div:first-child {
            max-width: 820px;
            margin: clamp(24px, 8vh, 80px) auto 0;
        }
        & h1 {
            font-size: clamp(28px, 4vw, 40px);
        }
        & header {
            text-align: center;
        }
        @media (max-width: 767px) {
            & > div:first-child {
                margin-top: 24px;
            }
        }
    `,
    searchHeader: css`
        h1 {
            overflow-wrap: anywhere;
        }
        p {
            font-size: 14px;
        }
    `,
    searchMark: css`
        display: grid;
        place-items: center;
        width: 56px;
        height: 56px;
        margin: 0 auto 24px;
        border-radius: 16px;
        background: var(--color-primary-alpha-low);
        color: var(--color-primary);
        font-size: 26px;
    `,
    page: css`
        display: flex;
        flex-direction: column;
        gap: 24px;
        padding: 0 0 32px;
        h1 {
            margin: 0;
            font-size: clamp(24px, 4vw, 32px);
            letter-spacing: -0.03em;
        }
        p {
            margin: 8px 0 0;
            color: var(--color-text-secondary);
        }
    `,
    form: css`
        display: flex;
        gap: 12px;
        align-items: center;
        flex-wrap: wrap;
    `,
    queryInput: css`
        flex: 1 !important;
        min-width: 180px;
        width: auto !important;
        @media (max-width: 640px) {
            flex-basis: 100% !important;
        }
    `,
    scopeSelect: css`
        width: 160px !important;
        @media (max-width: 640px) {
            flex: 1;
        }
    `,
    status: css`
        display: flex;
        gap: 10px;
        flex-direction: column;
        color: var(--color-text-secondary);
    `,
    sourceList: css`
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        font-size: 12px;
        > span {
            padding: 5px 10px;
            border: 1px solid var(--color-border);
            border-radius: 6px;
        }
    `,
    grid: css`
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 24px 20px;
        @media (max-width: 1024px) {
            grid-template-columns: repeat(4, minmax(0, 1fr));
        }
        @media (max-width: 640px) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px 12px;
        }
    `,
    card: css`
        min-width: 0;
        color: var(--color-text);
        text-decoration: none;
        transition: transform var(--motion-duration) var(--motion-ease);
        &:focus-visible {
            transform: translateY(-2px);
        }
        @media (hover: hover) {
            &:hover {
                transform: translateY(-2px);
            }
            &:hover img {
                transform: scale(1.025);
            }
        }
        &:focus-visible img {
            transform: scale(1.025);
        }
        strong {
            font-size: 14px;
            font-weight: 600;
            display: block;
            margin-top: 10px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }
        small {
            display: block;
            color: var(--color-text-secondary);
            margin-top: 4px;
        }
    `,
    groupButton: css`
        display: block;
        text-align: left;
        width: 100%;
        padding: 0;
        border: 0;
        background: transparent;
        font: inherit;
        cursor: pointer;
    `,
    sourceCount: css`
        position: absolute;
        top: 8px;
        right: 8px;
        padding: 4px 7px;
        border-radius: 5px;
        background: var(--color-image-scrim);
        color: var(--color-image-text);
        font-size: 11px;
        font-weight: 500;
    `,
    drawerHint: css`
        margin: 0 0 16px;
        color: var(--color-text-secondary);
        font-size: 13px;
        line-height: 1.7;
    `,
    variants: css`
        display: grid;
        gap: 12px;
    `,
    variant: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 16px;
        border: 1px solid var(--color-border);
        border-radius: 10px;
        color: var(--color-text);
        text-decoration: none;
        > div {
            min-width: 0;
        }
        strong {
            display: block;
        }
        small {
            display: block;
            color: var(--color-text-secondary);
            margin-top: 7px;
            line-height: 1.6;
            overflow-wrap: anywhere;
        }
        > span {
            flex-shrink: 0;
            font-size: 13px;
        }
        &:hover {
            background: var(--color-bg-elevated);
        }
    `,
    poster: css`
        aspect-ratio: 2 / 3;
        border-radius: 12px;
        overflow: hidden;
        background: var(--color-bg-elevated);
        border: 1px solid var(--color-border-secondary);
        position: relative;
        display: grid;
        place-items: center;
        color: var(--color-text-tertiary);
        img {
            transition: transform 200ms var(--motion-ease);
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        span {
            position: absolute;
            bottom: 0;
            inset-inline: 0;
            background: var(--color-bg-container-alpha);
            padding: 6px 8px;
            font-size: 12px;
        }
    `,
    empty: css`
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        min-height: 240px;
        gap: 16px;
        text-align: center;
        color: var(--color-text-secondary);
    `
}));
