import { Pagination } from 'antd';
import type { PaginationProps } from 'antd';

import { useStyles } from './styles';

import useIsMobile from '@/hooks/useIsMobile';

type PagePaginationProps = Pick<Required<PaginationProps>, 'current' | 'pageSize' | 'total' | 'onChange'> & Pick<PaginationProps, 'disabled'> & { label: string };

/** 页码分页统一放在列表右下角；手机用只读页码和前后翻页。 */
export default function PagePagination({ label, current, pageSize, total, disabled, onChange }: PagePaginationProps) {
    const { styles } = useStyles();
    const { isMobile } = useIsMobile();

    if (total <= pageSize) return null;

    return (
        <nav className={styles.footer} aria-label={label}>
            <Pagination
                current={current}
                pageSize={pageSize}
                total={total}
                disabled={disabled}
                onChange={onChange}
                simple={isMobile ? { readOnly: true } : false}
                showQuickJumper={!isMobile && total > 10 * pageSize}
                showSizeChanger={false}
            />
        </nav>
    );
}
