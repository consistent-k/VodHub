import { SearchOutlined } from '@ant-design/icons';
import { Button, Modal } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import useIsMobile from '@/hooks/useIsMobile';

interface SearchDialogProps {
    children: (onClose: () => void) => React.ReactNode;
    style?: React.CSSProperties;
}

export default function SearchDialog({ children, style }: SearchDialogProps) {
    const [open, setOpen] = useState(false);
    const { isMobile } = useIsMobile();
    const contentRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false);
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setOpen((previous) => !previous);
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, []);

    return (
        <>
            <Button aria-label="搜索电影、剧集" icon={<SearchOutlined />} onClick={() => setOpen(true)} style={style}>
                {!isMobile && '搜索电影、剧集'}
            </Button>
            <Modal
                title="搜索电影、剧集"
                open={open}
                onCancel={() => setOpen(false)}
                footer={
                    <Button
                        onClick={() => {
                            const query = contentRef.current?.querySelector('input')?.value.trim() || '';
                            setOpen(false);
                            navigate(`/search${query ? `?q=${encodeURIComponent(query)}` : ''}`);
                        }}
                    >
                        在搜索中心查找全部视频源
                    </Button>
                }
                width={800}
                destroyOnHidden
                className="search-dialog"
                transitionName={isMobile ? '' : undefined}
                afterOpenChange={(visible) => {
                    if (visible) contentRef.current?.querySelector('input')?.focus();
                }}
            >
                <div ref={contentRef} style={{ height: isMobile ? 'calc(100dvh - 180px)' : 'min(65dvh, 560px)', minHeight: 240 }}>
                    {children(() => setOpen(false))}
                </div>
            </Modal>
        </>
    );
}
