import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    root: css`
        width: 100%;
        min-width: 0;
    `,
    toolbar: css`
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        .vod-next-btn {
            min-height: 40px;
        }
        @media (max-width: 799px) {
            .vod-next-btn {
                min-height: 44px;
            }
        }
    `,
    hint: css`
        color: var(--color-text-tertiary);
        font-size: 12px;
        line-height: 1.7;
        margin: 0 0 16px;
    `,
    sourceActions: css`
        display: flex;
        align-items: center;
        gap: 4px;
        .vod-next-btn {
            padding-inline: 8px;
            min-width: 36px;
            min-height: 36px;
        }
        @media (max-width: 799px) {
            .vod-next-btn {
                min-width: 44px;
                min-height: 44px;
            }
        }
    `,
    sourceList: css`
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
        gap: 12px;
    `,
    sourceCard: css`
        min-width: 0;
        padding: 14px 14px 4px;
        border: 1px solid var(--color-border);
        border-radius: 10px;
        background: var(--color-bg-container);
    `,
    sourceHeading: css`
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        strong {
            min-width: 0;
            overflow-wrap: anywhere;
            font-size: 14px;
        }
        .vod-next-switch {
            flex-shrink: 0;
        }
    `,
    sourceNumber: css`
        color: var(--color-text-tertiary);
        font-weight: 400;
    `,
    sourceMeta: css`
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
        margin-top: 10px;
        .vod-next-tag {
            margin: 0;
        }
    `,
    sourceUrl: css`
        margin-top: 8px;
        color: var(--color-text-tertiary);
        font-size: 12px;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    `,
    sourceFooter: css`
        display: flex;
        justify-content: flex-end;
        border-top: 1px solid var(--color-border-secondary);
        margin-top: 12px;
        padding-top: 2px;
    `,
    pagination: css`
        display: flex;
        justify-content: flex-end;
        margin-top: 16px;
    `,
    sourceDetails: css`
        .vod-next-descriptions-item-content {
            overflow-wrap: anywhere;
            word-break: break-word;
        }
    `
}));
