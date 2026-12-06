import { createStyles } from 'antd-style';

export const useStyles = createStyles(({ css }) => ({
    sites: css`
        width: var(--vodhub-source-picker-width, 110px);
    `
}));
