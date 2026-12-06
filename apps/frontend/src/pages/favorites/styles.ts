import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    toolbar: css`
        @media (max-width: 767px) {
            .daoyingtv-select {
                --daoyingtv-select-height: 44px;
                min-height: 44px;
            }
        }
    `,
    filters: css`
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 4px;
        width: min(100%, 370px);
    `,
    filterButton: css`
        && {
            gap: 4px;
            min-width: 0;
            padding-inline: 4px;
            height: 38px;
            font-size: 13px;
            color: var(--color-text-secondary);
        }
        &&[aria-pressed='true'] {
            background: var(--color-bg-container);
            box-shadow: var(--shadow-border);
            color: var(--color-text);
            font-weight: 600;
        }
        html[data-theme='light'] &&[aria-pressed='true'] {
            background: var(--color-bg-elevated-hover);
        }
        small {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            color: var(--color-text-tertiary);
            font-size: 11px;
        }
        @media (max-width: 767px) {
            && {
                height: 44px;
            }
        }
    `,
    bulk: css`
        margin-inline-start: auto;
        @media (max-width: 767px) {
            width: 100%;
            margin-inline-start: 0;
            > button {
                min-height: 44px;
            }
        }
    `,
    grid: css`
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 20px;
        @media (max-width: 1024px) {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        @media (max-width: 640px) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px 12px;
        }
    `,
    card: css`
        transition: transform var(--motion-duration) var(--motion-ease);
        &:focus-within {
            transform: translateY(-2px);
        }
        &:focus-within img {
            transform: scale(1.025);
        }
        @media (hover: hover) {
            &:hover {
                transform: translateY(-2px);
            }
            &:hover img {
                transform: scale(1.025);
            }
        }
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
        a {
            color: var(--color-text);
            text-decoration: none;
        }
        strong {
            font-size: 14px;
            font-weight: 600;
            display: block;
            margin-top: 8px;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }
        a:hover strong {
            text-decoration: underline;
        }
        small {
            color: var(--color-text-secondary);
        }
        label {
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
        }
    `,
    poster: css`
        aspect-ratio: 2 / 3;
        background: var(--color-bg-elevated);
        border: 1px solid var(--color-border-secondary);
        border-radius: var(--radius-card);
        overflow: hidden;
        display: grid;
        place-items: center;
        position: relative;
        color: var(--color-text-tertiary);
        img {
            transition: transform var(--motion-duration) var(--motion-ease);
            position: absolute;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    `
}));
