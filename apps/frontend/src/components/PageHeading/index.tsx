import { createStyles } from 'antd-style';
import type { ReactNode } from 'react';

interface PageHeadingProps {
    eyebrow: string;
    title: string;
    description: string;
    actions?: ReactNode;
}

const useStyles = createStyles(({ css }) => ({
    header: css`
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 14px 24px;
        padding: clamp(16px, 3vw, 28px) 0 18px;
        border-bottom: 1px solid var(--color-border);
        h1 {
            color: var(--color-text);
            margin: 3px 0 6px;
            font-size: clamp(27px, 4vw, 42px);
            font-weight: 720;
            letter-spacing: -0.04em;
            line-height: 1.17;
            overflow-wrap: anywhere;
        }
        p {
            color: var(--color-text-secondary);
            margin: 0;
            font-size: 14px;
            line-height: 1.6;
        }
        @media (max-width: 767px) {
            padding: 8px 0 14px;
        }
    `,
    text: css`
        flex: 1 1 230px;
        min-width: 0;
    `,
    eyebrow: css`
        color: var(--color-text-secondary);
        font-size: 11px;
        font-weight: 650;
        letter-spacing: 0.16em;
    `
}));

export default function PageHeading({ eyebrow, title, description, actions }: PageHeadingProps) {
    const { styles } = useStyles();
    return (
        <header className={styles.header}>
            <div className={styles.text}>
                <span className={styles.eyebrow}>{eyebrow}</span>
                <h1>{title}</h1>
                <p>{description}</p>
            </div>
            {actions}
        </header>
    );
}
