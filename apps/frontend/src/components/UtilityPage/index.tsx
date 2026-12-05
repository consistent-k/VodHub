import type { ReactNode } from 'react';

import { useUtilityPageStyles } from './styles';

interface UtilityPageProps {
    title: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}

/** 为搜索、片库和设置页提供统一的紧凑页头与内容节奏。 */
export default function UtilityPage({ title, description, actions, children }: UtilityPageProps) {
    const { cx, styles } = useUtilityPageStyles();
    return (
        <section className={styles.page}>
            <header className={cx(styles.heading, Boolean(actions) && styles.headingWithActions)}>
                <div>
                    <h1>{title}</h1>
                    {description && <p>{description}</p>}
                </div>
                {actions}
            </header>
            {children}
        </section>
    );
}
