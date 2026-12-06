import { SUCCESS_CODE } from '@daoyingtv/shared';
import { Button, Empty } from 'antd';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

import { useStyles } from './styles';

import CmsSourceSwitcher from '@/components/detail/CmsSourceSwitcher';
import MediaInfo from '@/components/detail/MediaInfo';
import PlayerWithEpisodes from '@/components/detail/PlayerWithEpisodes';
import FavoriteButton from '@/components/FavoriteButton';
import Loading from '@/components/Loading';
import { detailApi } from '@/services';
import type { DetailData } from '@/types';
import { getHistoryId } from '@/utils/history';

const CmsDetailPage: React.FC = () => {
    const { vodId } = useParams<{ vodId: string }>();
    const [searchParams] = useSearchParams();
    const site = searchParams.get('site');
    const navigate = useNavigate();
    const { styles } = useStyles();

    const [detail, setDetail] = useState<DetailData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [switchOpen, setSwitchOpen] = useState(false);
    const [episodeName, setEpisodeName] = useState('');
    const requestRef = useRef(0);

    const fetchDetail = useCallback(async () => {
        const requestId = ++requestRef.current;
        if (!vodId || !site) {
            setLoading(false);
            setError(true);
            return;
        }
        setLoading(true);
        setError(false);
        try {
            const res = await detailApi(site, { id: vodId });
            if (requestId !== requestRef.current) return;
            const { code, data } = res;
            if (code === SUCCESS_CODE && data.length > 0) {
                setDetail(data[0]);
            } else {
                setError(true);
            }
        } catch {
            if (requestId === requestRef.current) setError(true);
        } finally {
            if (requestId === requestRef.current) setLoading(false);
        }
    }, [vodId, site]);

    useEffect(() => {
        void fetchDetail();
        return () => {
            requestRef.current += 1;
        };
    }, [fetchDetail]);

    if (loading) {
        return <Loading placement="page" />;
    }

    if (error || !detail || !site) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
                <Empty description="加载失败">
                    <Button type="primary" onClick={() => navigate('/home')}>
                        返回首页
                    </Button>
                </Empty>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.content}>
                <PlayerWithEpisodes
                    key={`${site}-${detail.vod_id}`}
                    detail={detail}
                    site={site}
                    preferredEpisodeName={searchParams.get('episode') || undefined}
                    onEpisodeChange={setEpisodeName}
                    onRequestSource={() => setSwitchOpen(true)}
                    meta={
                        <>
                            {detail.vod_year && <span>{detail.vod_year}</span>}
                            {detail.vod_area && <span>{detail.vod_area}</span>}
                        </>
                    }
                    actions={
                        <FavoriteButton compact target={{ id: getHistoryId(site, String(detail.vod_id)), title: detail.vod_name, posterUrl: detail.vod_pic, site, vodId: String(detail.vod_id) }} />
                    }
                />

                <CmsSourceSwitcher open={switchOpen} detail={detail} site={site} episodeName={episodeName} onClose={() => setSwitchOpen(false)} />
                <div>
                    <MediaInfo detail={detail} />
                </div>
            </div>
        </div>
    );
};

export default CmsDetailPage;
