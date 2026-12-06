import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css, token }) => ({
    posterFallback: css`
        position: absolute;
        inset: 0;
        height: 100%;
        width: 100%;
        display: grid;
        place-items: center;
        color: var(--color-text-tertiary);
        background: var(--color-bg-elevated);
    `,
    list: css`
        width: 100%;
    `,
    listHeader: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 16px;
    `,
    listTitle: css`
        margin: 0;
        font-size: 20px;
        font-weight: 600;
        color: ${token.colorText};
        letter-spacing: -0.5px;
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 10px;
    `,
    listMore: css`
        text-decoration: none;
        font-size: 14px;
        font-weight: 500;
        color: ${token.colorTextTertiary};
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 4px;
        &:hover {
            color: ${token.colorPrimary};
        }
    `,
    card: css`
        color: inherit;
        text-decoration: none;
        display: flex;
        flex-direction: column;
        cursor: pointer;
        &:focus-visible > div:first-child {
            transform: translateY(-2px);
            box-shadow: var(--shadow-card);
        }
        &:focus-visible img {
            transform: scale(1.025);
        }
        &:focus-visible .card-play {
            opacity: 1;
        }
        @media (hover: hover) {
            &:hover > div:first-child {
                transform: translateY(-2px);
                box-shadow: var(--shadow-card);
            }
            &:hover img {
                transform: scale(1.025);
            }
            &:hover .card-play {
                opacity: 1;
            }
        }
    `,
    cardCover: css`
        position: relative;
        aspect-ratio: 2 / 3;
        overflow: hidden;
        border-radius: var(--radius-card);
        background-color: ${token.colorBgContainer};
        border: 1px solid var(--color-border);
        transition:
            transform var(--motion-duration) var(--motion-ease),
            opacity var(--motion-duration) var(--motion-ease),
            background-color var(--motion-fast) var(--motion-ease),
            color var(--motion-fast) var(--motion-ease),
            border-color var(--motion-fast) var(--motion-ease),
            box-shadow var(--motion-fast) var(--motion-ease);
    `,
    cardPic: css`
        position: absolute !important;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        img {
            transition: transform var(--motion-duration) var(--motion-ease);
        }
    `,
    cardBadge: css`
        position: absolute;
        right: 8px;
        bottom: 8px;
        z-index: 1;
        pointer-events: none;
        color: var(--color-image-text);
        font-weight: 600;
        background: var(--color-overlay);
        backdrop-filter: blur(8px);
        border-radius: 6px;
        padding: 3px 8px;
        font-size: 11px;
        border: 1px solid var(--color-overlay-border);
    `,
    cardPlay: css`
        z-index: 2;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 44px;
        height: 44px;
        background: var(--color-image-scrim);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity var(--motion-duration) var(--motion-ease);
        backdrop-filter: blur(8px);
        border: 1px solid var(--color-overlay-border);
        svg {
            margin-left: 2px;
        }
    `,
    cardInfo: css`
        margin-top: 10px;
        width: 100%;
    `,
    cardTitle: css`
        text-align: left;
        font-size: 14px;
        font-weight: 600;
        display: block;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
        color: ${token.colorTextSecondary};
        line-height: 1.4;
        transition: color var(--motion-duration) var(--motion-ease);
        &:hover {
            color: ${token.colorText};
        }
    `,
    cardExtra: css`
        font-size: 12px;
        color: ${token.colorTextTertiary};
        margin-top: 2px;
    `
}));
