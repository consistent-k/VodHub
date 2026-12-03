import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    section: css`
        width: 100%;
        h2 {
            font-weight: 600;
            margin: 0;
            font-size: 20px;
            letter-spacing: -0.02em;
        }
    `,
    header: css`
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        a {
            color: var(--color-text-secondary);
        }
    `,
    grid: css`
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
        @media (max-width: 1024px) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        @media (max-width: 640px) {
            grid-template-columns: minmax(0, 1fr);
        }
    `,
    card: css`
        border: 1px solid var(--color-border);
        border-radius: 12px;
        background: var(--color-bg-container);
        padding: 14px;
        min-width: 0;
        transition:
            transform 200ms var(--motion-ease),
            box-shadow 200ms var(--motion-ease);
        &:focus-within {
            transform: translateY(-2px);
            box-shadow: var(--shadow-card);
        }
        @media (hover: hover) {
            &:hover {
                transform: translateY(-2px);
                box-shadow: var(--shadow-card);
            }
        }
        display: flex;
        flex-direction: column;
        gap: 10px;
        a {
            display: flex;
            gap: 14px;
            color: var(--color-text);
            text-decoration: none;
            min-width: 0;
        }
        a:hover strong {
            text-decoration: underline;
        }
        img {
            width: 64px;
            height: 90px;
            object-fit: cover;
            border-radius: 6px;
            background: var(--color-bg-elevated);
        }
        strong {
            display: block;
            margin-bottom: 6px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        p {
            margin: 4px 0;
            font-size: 12px;
            color: var(--color-text-secondary);
        }
    `,
    info: css`
        min-width: 0;
        flex: 1;
    `,
    footer: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        color: var(--color-text-secondary);
        font-size: 12px;
    `,
    empty: css`
        min-height: 200px;
        display: grid;
        place-content: center;
        gap: 16px;
        text-align: center;
        color: var(--color-text-secondary);
    `
}));
