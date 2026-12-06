import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    workspace: css`
        width: min(100%, 880px);
        display: flex;
        flex-direction: column;
        gap: 12px;
    `,
    mode: css`
        align-self: flex-start;
        && {
            --daoyingtv-segmented-item-selected-bg: var(--color-bg-container);
        }
        html[data-theme='light'] && {
            --daoyingtv-segmented-item-selected-bg: var(--color-bg-elevated-hover);
        }
        .daoyingtv-segmented-item-selected {
            box-shadow: var(--shadow-border);
            font-weight: 600;
        }
        label {
            min-height: 38px;
            display: flex;
            align-items: center;
        }
        @media (max-width: 767px) {
            label {
                min-height: 44px;
            }
        }
    `,
    tmdbResults: css`
        &[aria-busy='true'] {
            flex: 1 0 auto;
        }
        display: flex;
        flex-direction: column;
        gap: 16px;
        color: var(--color-text-secondary);
    `,
    form: css`
        > button {
            flex-shrink: 0;
        }
    `,
    queryInput: css`
        flex: 1 !important;
        min-width: 180px;
        width: auto !important;
        @media (max-width: 767px) {
            && {
                min-height: 44px;
            }
        }
        @media (max-width: 640px) {
            flex-basis: 100% !important;
        }
    `,
    scopeSelect: css`
        width: 160px !important;
        @media (max-width: 767px) {
            && {
                --daoyingtv-select-height: 44px;
                min-height: 44px;
            }
        }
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
    sourceDetails: css`
        > summary {
            width: fit-content;
            min-height: 32px;
            cursor: pointer;
            font-size: 13px;
        }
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
        border-radius: var(--radius-card);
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
    `
}));
