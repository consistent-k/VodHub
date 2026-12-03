import { Button, Flex, Image, Input, Spin, Tag, theme } from 'antd';
import { debounce, trim } from 'lodash';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import SearchIcon from '../Icons/SearchIcon';

import { useStyles } from './styles';

import SearchDialog from '@/components/SearchDialog';
import { useTmdbSearch } from '@/hooks/useTmdb';
import type { TmdbMediaItem } from '@/types/tmdb';
import { getPosterUrl } from '@/utils/tmdb';

interface SearchTmdbContentProps {
    onCancel: () => void;
    style?: React.CSSProperties;
}

const SearchTmdbContent: React.FC<SearchTmdbContentProps> = ({ onCancel, style }) => {
    const { token } = theme.useToken();
    const { styles } = useStyles();
    const { results, isLoading, totalResults, error, search, reset } = useTmdbSearch();
    const [value, setValue] = useState('');
    const [waiting, setWaiting] = useState(false);

    const debouncedSearch = useMemo(
        () =>
            debounce((val: string) => {
                setWaiting(false);
                search(val);
            }, 300),
        [search]
    );

    useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

    const handleSearch = useCallback(
        (val: string) => {
            debouncedSearch.cancel();
            reset();
            setWaiting(!!trim(val));
            if (!trim(val)) {
                reset();
                return;
            }
            debouncedSearch(val);
        },
        [debouncedSearch, reset]
    );

    const handleItemClick = (item: TmdbMediaItem) => {
        onCancel();
        window.open(`/detail/tmdb/${item.id}?mediaType=${item.mediaType}`, '_blank', 'noopener,noreferrer');
    };

    return (
        <Flex vertical style={style}>
            <Flex align="center" justify="space-between" gap={10} style={{ padding: 10 }}>
                <Input
                    autoFocus
                    aria-label="搜索电影、剧集"
                    onPressEnter={() => {
                        debouncedSearch.cancel();
                        setWaiting(false);
                        search(value);
                    }}
                    value={value}
                    onChange={(e) => {
                        setValue(e.target.value);
                        handleSearch(e.target.value);
                    }}
                    prefix={<SearchIcon style={{ color: token.colorTextPlaceholder }} />}
                    placeholder="搜索电影、剧集..."
                    allowClear
                />
                <Button onClick={onCancel}>取消</Button>
            </Flex>

            <div className={styles.results} aria-busy={isLoading}>
                {error && (
                    <div role="alert">
                        {error} <Button onClick={() => search(value)}>重试</Button>
                    </div>
                )}
                {(isLoading || waiting) && results.length === 0 ? (
                    <div className={styles.loading}>
                        <Spin />
                    </div>
                ) : results.length > 0 ? (
                    <>
                        {totalResults > 0 && <div className={styles.count}>共 {totalResults} 个结果</div>}
                        <div className={styles.grid}>
                            {results.map((item) => (
                                <div
                                    key={`${item.mediaType}-${item.id}`}
                                    className={styles.item}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`查看${item.title}`}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            handleItemClick(item);
                                        }
                                    }}
                                    onClick={() => handleItemClick(item)}
                                >
                                    <div className={styles.itemCover}>
                                        <Tag className={styles.itemType}>{item.mediaType === 'movie' ? '电影' : '剧集'}</Tag>
                                        <div className={styles.itemScore}>{item.voteAverage.toFixed(1)}</div>
                                        <Image
                                            rootClassName={styles.itemPic}
                                            src={getPosterUrl(item.posterPath, 'w342')}
                                            alt={item.title}
                                            preview={false}
                                            style={{ objectFit: 'cover', height: '100%', width: '100%' }}
                                            fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIAAQMAAADOtka5AAAABlBMVEX///8AAABVwtN+AAAAAXRSTlMAQObYZgAAAAlwShavanJqcGAAAAyRJREFUeNrtwQEBAAAAgiD/r25IQAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfBp4DwABPq7bWwAAAABJRU5ErkJggg=="
                                        />
                                    </div>
                                    <div className={styles.itemInfo}>
                                        <div className={styles.itemTitle}>{item.title}</div>
                                        <div className={styles.itemMeta}>{item.releaseDate && <span>{item.releaseDate.slice(0, 4)}</span>}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : value.trim() ? (
                    <div className={styles.empty}>暂无搜索结果</div>
                ) : (
                    <div className={styles.empty}>输入关键字搜索电影和剧集</div>
                )}
            </div>
        </Flex>
    );
};

const SearchTmdb: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
    <SearchDialog style={style}>{(onClose) => <SearchTmdbContent onCancel={onClose} style={{ height: '100%' }} />}</SearchDialog>
);

export default SearchTmdb;
