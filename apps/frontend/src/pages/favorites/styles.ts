import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    page: css`
        padding: 0 0 32px;
        display: flex;
        flex-direction: column;
        gap: 24px;
        h1 {
            margin: 0;
            font-size: clamp(24px, 4vw, 32px);
            letter-spacing: -0.03em;
        }
        p {
            color: var(--color-text-secondary);
            margin: 8px 0 0;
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
        border-radius: 12px;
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
    `,
    empty: css`
        min-height: 240px;
        display: grid;
        place-content: center;
        text-align: center;
        gap: 16px;
        color: var(--color-text-secondary);
    `
}));
