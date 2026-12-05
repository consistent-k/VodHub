import { StarFilled, StarOutlined } from '@ant-design/icons';
import { Button, Flex, Select } from 'antd';

import useFavoritesStore from '@/store/useFavoritesStore';
import type { FavoriteTarget, WatchStatus } from '@/types/favorites';
import { WATCH_STATUS_LABELS } from '@/types/favorites';

interface FavoriteButtonProps {
    target: FavoriteTarget;
    compact?: boolean;
}

export default function FavoriteButton({ target, compact = false }: FavoriteButtonProps) {
    const { items, add, remove, setStatus, storageError } = useFavoritesStore();
    const item = items.find((entry) => entry.id === target.id);
    return (
        <Flex gap={8} align="center" wrap>
            <Button
                icon={item ? <StarFilled /> : <StarOutlined />}
                aria-label={item ? '取消收藏影片' : '收藏影片'}
                aria-pressed={Boolean(item)}
                onClick={() => (item ? remove([target.id]) : add(target))}
            >
                {compact ? (item ? '已收藏' : '收藏') : item ? '取消收藏' : '收藏影片'}
            </Button>
            {item && (
                <Select
                    aria-label="观看状态"
                    value={item.status}
                    options={Object.entries(WATCH_STATUS_LABELS).map(([value, label]) => ({ value, label }))}
                    onChange={(value: WatchStatus) => setStatus([item.id], value)}
                    style={{ width: 100 }}
                />
            )}
            {storageError && <span role="status">收藏暂时无法保存到浏览器</span>}
        </Flex>
    );
}
