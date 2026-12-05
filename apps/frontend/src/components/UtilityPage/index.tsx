import type { ReactNode } from 'react';

import { useUtilityPageStyles } from './styles';

interface UtilityPageProps {
    title: string;
    description?: string;
    children: ReactNode;
}

/** 为搜索、片库和设置页提供统一的紧凑页头与内容节奏。 */
export default function UtilityPage({ title, description, children }: UtilityPageProps) {
    const { styles } = useUtilityPageStyles();
    return (
        <section className={styles.page}>
            <header className={styles.heading}>
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </header>
            {children}
        </section>
    );
}
