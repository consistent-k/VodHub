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
    resumeShelf: css`
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: calc((100% - 48px) / 4);
        gap: 16px;
        margin: -4px -4px 0;
        padding: 4px 4px 8px;
        list-style: none;
        overflow-x: auto;
        overscroll-behavior-inline: contain;
        scroll-snap-type: x proximity;
        scroll-padding-inline: 4px;
        li {
            min-width: 0;
            scroll-snap-align: start;
        }
        @media (max-width: 1024px) {
            grid-auto-columns: calc((100% - 32px) / 3);
        }
        @media (max-width: 767px) {
            grid-auto-columns: clamp(155px, 43vw, 240px);
            gap: 10px;
        }
    `,
    resumeCard: css`
        display: block;
        border-radius: 12px;
        color: var(--color-text);
        text-decoration: none;
        strong {
            display: block;
            margin-top: 8px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 14px;
        }
        &:hover strong,
        &:focus-visible strong {
            text-decoration: underline;
        }
    `,
    resumeCover: css`
        position: relative;
        overflow: hidden;
        aspect-ratio: 16 / 9;
        border-radius: inherit;
        background: var(--color-image-backdrop);
        color: var(--color-image-text);
        img {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center 35%;
        }
    `,
    resumeShade: css`
        position: absolute;
        inset: 0;
        background: linear-gradient(0deg, var(--color-image-scrim-strong), transparent 65%);
    `,
    resumePlay: css`
        position: absolute;
        left: 12px;
        bottom: 12px;
        font-size: 24px;
    `,
    resumeProgress: css`
        position: absolute;
        inset: auto 0 0;
        height: 3px;
        background: var(--color-overlay-border);
        div {
            height: 100%;
            background: var(--color-accent, var(--color-image-text));
        }
    `,
    resumeMeta: css`
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--color-text-secondary);
        font-size: 12px;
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
