import { Col, Image, Row } from 'antd';
import React from 'react';

import { useStyles } from './styles';

export interface MediaListItem {
    id: string | number;
    title: string;
    posterUrl: string;
    badge?: string;
    extra?: string;
}

export interface MediaListProps {
    items: MediaListItem[];
    title?: string;
    onItemClick?: (item: MediaListItem) => void;
    onMore?: () => void;
    columns?: { xs?: number; sm?: number; md?: number; lg?: number; xl?: number };
}

const defaultColumns = { xs: 12, sm: 8, md: 6, lg: 4, xl: 4 };

const MediaList: React.FC<MediaListProps> = ({ items, title, onItemClick, onMore, columns = defaultColumns }) => {
    const { styles } = useStyles();

    if (items.length === 0) return null;

    return (
        <div className={styles.list}>
            {title && (
                <div className={styles.listHeader}>
                    <h2 className={styles.listTitle}>{title}</h2>
                    {onMore && (
                        <button type="button" className={styles.listMore} onClick={onMore}>
                            更多
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    )}
                </div>
            )}
            <Row gutter={[20, 20]}>
                {items.map((item) => (
                    <Col key={item.id} xs={columns.xs} sm={columns.sm} md={columns.md} lg={columns.lg} xl={columns.xl}>
                        <div
                            className={styles.card}
                            role={onItemClick ? 'button' : undefined}
                            tabIndex={onItemClick ? 0 : undefined}
                            aria-label={`查看${item.title}`}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    onItemClick?.(item);
                                }
                            }}
                            onClick={() => onItemClick?.(item)}
                        >
                            <div className={styles.cardCover}>
                                {item.badge && <div className={styles.cardBadge}>{item.badge}</div>}
                                <div className={`card-play ${styles.cardPlay}`}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                        <path d="M8 5V19L19 12L8 5Z" fill="white" />
                                    </svg>
                                </div>
                                {item.posterUrl ? (
                                    <Image
                                        rootClassName={styles.cardPic}
                                        src={item.posterUrl}
                                        alt={item.title}
                                        preview={false}
                                        style={{ objectFit: 'cover', height: '100%', width: '100%' }}
                                        fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIAAQMAAADOtka5AAAABlBMVEX///8AAABVwtN+AAAAAXRSTlMAQObYZgAAAAlwShavanJqcGAAAAyRJREFUeNrtwQEBAAAAgiD/r25IQAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfBp4DwABPq7bWwAAAABJRU5ErkJggg=="
                                    />
                                ) : (
                                    <div className={styles.posterFallback}>暂无海报</div>
                                )}
                            </div>
                            <div className={styles.cardInfo}>
                                <div className={styles.cardTitle}>{item.title}</div>
                                {item.extra && <div className={styles.cardExtra}>{item.extra}</div>}
                            </div>
                        </div>
                    </Col>
                ))}
            </Row>
        </div>
    );
};

export default MediaList;
