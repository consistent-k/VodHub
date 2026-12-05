import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    home: css`
        flex: 1 0 auto;
        width: 100%;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 30px;
        @media (max-width: 767px) {
            gap: 22px;
        }
    `,
    discover: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        border-bottom: 1px solid var(--color-border);
        padding-bottom: 10px;
        margin-bottom: -8px;
        h2 {
            margin: 0;
            color: var(--color-text);
            font-size: clamp(20px, 2.6vw, 30px);
            line-height: 1.2;
        }
        a {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            min-height: 44px;
            color: var(--color-text-secondary);
            font-size: 14px;
            text-decoration: none;
            white-space: nowrap;
            &:hover {
                color: var(--color-text);
                text-decoration: underline;
            }
        }
    `,
    shelfTitle: css`
        margin: 0 0 10px;
        font-size: 18px;
        font-weight: 650;
        color: var(--color-text);
    `,
    shelf: css`
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 20px;
        margin: 0;
        padding: 0;
        list-style: none;
        li {
            min-width: 0;
        }
        @media (min-width: 576px) {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
        @media (min-width: 768px) {
            grid-template-columns: repeat(4, minmax(0, 1fr));
        }
        @media (min-width: 992px) {
            grid-template-columns: repeat(6, minmax(0, 1fr));
        }
    `,
    card: css`
        display: block;
        border-radius: 10px;
        color: var(--color-text);
        text-decoration: none;
        strong,
        > span {
            display: block;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        strong {
            margin-top: 8px;
            font-size: 14px;
            font-weight: 600;
        }
        > span {
            margin-top: 2px;
            color: var(--color-text-secondary);
            font-size: 12px;
        }
        &:focus-visible strong,
        &:hover strong {
            text-decoration: underline;
        }
        @media (hover: hover) {
            &:hover img {
                transform: scale(1.035);
            }
        }
    `,
    poster: css`
        aspect-ratio: 2 / 3;
        position: relative;
        display: grid;
        place-items: center;
        overflow: hidden;
        border-radius: inherit;
        border: 1px solid var(--color-border);
        background: var(--color-bg-elevated);
        color: var(--color-text-secondary);
        font-size: 24px;
        img {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform var(--motion-duration) var(--motion-ease);
        }
    `,
    empty: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 320px;
        gap: 16px;
        color: var(--color-text-secondary);
    `
}));
