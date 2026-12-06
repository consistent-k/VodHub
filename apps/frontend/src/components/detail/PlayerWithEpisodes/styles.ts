import { createStyles, keyframes } from 'antd-style';

const rotate = keyframes`to { transform: rotate(360deg); }`;

export const useStyles = createStyles(({ css }) => ({
    root: css`
        width: 100%;
        min-width: 0;
    `,
    layout: css`
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: 20px;
    `,
    withEpisodes: css`
        grid-template-columns: minmax(0, 1fr) clamp(280px, 25vw, 340px);
    `,
    watch: css`
        min-width: 0;
    `,
    player: css`
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: var(--radius-panel);
        background: var(--color-image-backdrop);
        color: var(--color-image-text);
        > div {
            border-radius: inherit;
        }
        iframe {
            display: block;
            border: 0;
        }
        @media (max-width: 799px) {
            width: calc(100% + 16px);
            margin-inline: -8px;
            border-radius: 8px;
        }
    `,
    nowPlaying: css`
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 16px;
        padding: 18px 0 14px;
        @media (max-width: 799px) {
            gap: 10px;
            padding: 14px 0 12px;
        }
    `,
    titleBlock: css`
        min-width: 0;
        flex: 1;
    `,
    title: css`
        margin: 0;
        font-size: clamp(21px, 2.6vw, 36px);
        font-weight: 650;
        line-height: 1.4;
        letter-spacing: -0.5px;
        overflow-wrap: anywhere;
        @media (max-width: 799px) {
            font-size: 20px;
        }
    `,
    meta: css`
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 12px;
        margin-top: 7px;
        color: var(--color-text-tertiary);
        font-size: 13px;
    `,
    currentEpisode: css`
        color: var(--color-text);
        font-weight: 600;
    `,
    actions: css`
        flex-shrink: 0;
        max-width: 50%;
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
        @media (max-width: 799px) {
            button {
                min-height: 40px;
            }
        }
    `,
    notice: css`
        margin: 0 0 12px;
        color: var(--color-text-secondary);
        font-size: 12px;
        line-height: 1.6;
    `,
    playlist: css`
        min-width: 0;
        padding: 4px 16px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-panel);
        background: var(--color-bg-container);
    `,
    playlistHeading: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 15px 0 12px;
        border-bottom: 1px solid var(--color-border);
        > div {
            min-width: 0;
        }
        h2 {
            margin: 0;
            font-size: 17px;
        }
        p {
            margin: 4px 0 0;
            color: var(--color-text-secondary);
            font-size: 12px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        > span {
            flex-shrink: 0;
            font-size: 12px;
            color: var(--color-text-secondary);
            padding: 3px 7px;
            border-radius: 6px;
            background: var(--color-bg-elevated);
        }
    `,
    panels: css`
        .daoyingtv-collapse-header {
            padding: 14px 0 !important;
            font-weight: 600;
            align-items: center !important;
        }
        .daoyingtv-collapse-content-box {
            padding: 0 0 16px !important;
        }
        .daoyingtv-collapse-item + .daoyingtv-collapse-item {
            border-top: 1px solid var(--color-border);
        }
    `,
    panelHeading: css`
        display: flex;
        justify-content: space-between;
        gap: 12px;
    `,
    count: css`
        color: var(--color-text-tertiary);
        font-size: 12px;
        font-weight: 400;
    `,
    controlFields: css`
        display: grid;
        gap: 16px;
    `,
    controlField: css`
        display: grid;
        gap: 8px;
        min-width: 0;
        label {
            color: var(--color-text-secondary);
            font-size: 12px;
        }
    `,
    episodeToolbar: css`
        display: grid;
        gap: 12px;
        margin-bottom: 14px;
    `,
    stepButtons: css`
        display: flex;
        gap: 8px;
        > button {
            flex: 1;
        }
    `,
    orderControls: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    `,
    episodes: css`
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(68px, 1fr));
        gap: 8px;
        max-height: 400px;
        overflow-y: auto;
        padding: 2px;
        scrollbar-width: thin;
    `,
    episode: css`
        min-width: 0;
        min-height: 42px;
        padding: 8px;
        border: 1px solid transparent;
        border-radius: 7px;
        background: var(--color-bg-elevated);
        color: var(--color-text-secondary);
        font: inherit;
        font-size: 13px;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        transition:
            background var(--motion-fast) var(--motion-ease),
            color var(--motion-fast) var(--motion-ease);
        &:hover {
            background: var(--color-primary-alpha-hover);
            color: var(--color-text);
        }
        &:focus-visible {
            outline: 2px solid var(--focus-blue);
            outline-offset: 1px;
        }
        @media (max-width: 799px) {
            min-height: 44px;
        }
    `,
    episodeActive: css`
        background: var(--color-primary);
        color: var(--color-bg-container);
        font-weight: 600;
        &:hover {
            background: var(--color-primary);
            color: var(--color-bg-container);
        }
        html[data-theme='light'] & {
            background: var(--color-bg-elevated-hover);
            border-color: var(--color-accent);
            color: var(--color-text);
            &:hover {
                background: var(--color-bg-elevated-hover);
                color: var(--color-text);
            }
        }
    `,
    quickActions: css`
        display: flex;
        gap: 8px;
        padding-bottom: 6px;
        > button {
            min-height: 44px;
        }
    `,
    episodeTrigger: css`
        flex: 1;
        > span:nth-of-type(2) {
            color: var(--color-text-secondary);
            font-size: 12px;
        }
        > span:last-child {
            margin-left: auto;
        }
    `,
    movieControls: css`
        padding: 0 16px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-card);
        margin-top: 4px;
        background: var(--color-bg-container);
    `,
    drawer: css`
        .daoyingtv-drawer-content {
            border-radius: 18px 18px 0 0;
        }
        .daoyingtv-drawer-body {
            padding: 0 20px max(24px, env(safe-area-inset-bottom));
        }
        .daoyingtv-drawer-header-title {
            min-width: 0;
        }
        .daoyingtv-drawer-title {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .daoyingtv-drawer-close {
            min-width: 44px;
            min-height: 44px;
        }
        .daoyingtv-select {
            min-height: 40px;
        }
        .daoyingtv-collapse-header {
            min-height: 48px;
        }
        .daoyingtv-collapse-content .daoyingtv-btn {
            min-height: 40px;
        }
    `,
    playerPlaceholder: css`
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        width: 100%;
        height: 100%;
        aspect-ratio: 16 / 9;
        color: var(--color-image-text-secondary);
        background: var(--color-image-backdrop);
        font-size: 13px;
    `,
    loader: css`
        width: 24px;
        height: 24px;
        flex-shrink: 0;
        border: 2px solid var(--color-image-text-secondary);
        border-top-color: transparent;
        border-radius: 50%;
        animation: ${rotate} 800ms linear infinite;
        @media (prefers-reduced-motion: reduce) {
            animation: none;
        }
    `,
    recovery: css`
        position: absolute;
        inset: 0;
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 16px;
        border-radius: inherit;
        background: var(--color-image-scrim-strong);
        color: var(--color-image-text);
        text-align: center;
        > span {
            font-size: 13px;
            line-height: 1.6;
        }
        @media (max-width: 599px) {
            gap: 8px;
            padding: 10px;
            > strong {
                font-size: 14px;
            }
            > span {
                font-size: 12px;
            }
        }
    `,
    failureActions: css`
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin-top: 4px;
        @media (max-width: 599px) {
            gap: 6px;
            button {
                font-size: 12px;
                padding-inline: 8px;
                min-height: 36px;
            }
        }
    `,
    switching: css`
        position: absolute;
        inset: 0;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        border-radius: inherit;
        background: var(--color-image-scrim);
        font-size: 13px;
    `
}));
