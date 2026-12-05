import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    shell: css`
        width: 100%;
        aspect-ratio: 16/9;
    `,
    floating: css`
        position: fixed !important;
        right: 16px;
        bottom: 16px;
        width: min(360px, calc(100vw - 32px)) !important;
        height: auto !important;
        z-index: 500;
        box-shadow: var(--shadow-card);
    `,
    close: css`
        position: absolute;
        right: 8px;
        top: 8px;
        z-index: 30;
        background: var(--color-bg-container);
        color: var(--color-text);
        border: 1px solid var(--color-border);
        border-radius: 6px;
        padding: 6px 10px;
        cursor: pointer;
    `,
    notice: css`
        position: absolute;
        top: 20%;
        left: 20%;
        right: 20%;
        z-index: 30;
        padding: 10px;
        text-align: center;
        pointer-events: none;
        background: var(--color-bg-container-alpha);
        color: var(--color-text);
        border-radius: 8px;
    `,
    nextEpisode: css`
        display: grid;
        flex: 0 0 36px;
        height: 100%;
        min-height: 36px;
        padding: 0;
        place-items: center;
        color: #fff;
        background: transparent;
        border: 0;
        border-radius: 6px;
        cursor: pointer;
        font-size: 16px;

        &:hover {
            background: rgba(255, 255, 255, 0.14);
        }

        &:focus-visible {
            outline: 2px solid #fff;
            outline-offset: -3px;
        }
    `,
    player: css`
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        margin-bottom: 0;
        border-radius: 12px;
        border: none;
        #xgplayer.xgplayer-mobile {
            .xg-left-grid,
            .xg-right-grid {
                flex: 0 0 auto;
                flex-wrap: nowrap;
            }
            .xgplayer-progress {
                height: 28px;
                margin-block: -4px;
            }
        }
        #xgplayer,
        iframe {
            border-radius: inherit;
            overflow: hidden;
        }
    `
}));
