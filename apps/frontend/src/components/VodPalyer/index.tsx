import CryptoJS from 'crypto-js';
import { useEffect, useMemo, useRef, useState } from 'react';
import Player, { I18N } from 'xgplayer';
import ZH from 'xgplayer/es/lang/zh-cn';
import HlsPlugin from 'xgplayer-hls';

import 'xgplayer/dist/index.min.css';

import { useStyles } from './styles';

import usePlaybackSettingsStore from '@/store/usePlaybackSettingsStore';
import type { PlaybackProgress } from '@/types/history';
import { getPageScrollContainer } from '@/utils/pageScroll';
import { attachPlayerGestures } from '@/utils/playerGestures';

// eslint-disable-next-line react-hooks/rules-of-hooks
I18N.use(ZH);

function uint8ArrayToWordArray(data: Uint8Array) {
    const words: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
        words.push((data[i] << 24) | (data[i + 1] << 16) | (data[i + 2] << 8) | (data[i + 3] << 0));
    }
    return CryptoJS.lib.WordArray.create(words, data.length);
}

function wordArrayToUint8Array(wordArray: CryptoJS.lib.WordArray) {
    const result = new Uint8Array(wordArray.sigBytes);
    for (let i = 0; i < wordArray.sigBytes; i++) {
        result[i] = (wordArray.words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
    }
    return result;
}

function toUint8Array(buf: ArrayBuffer | ArrayBufferView) {
    if (buf instanceof ArrayBuffer) return new Uint8Array(buf);
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

interface ExternalDecryptor {
    decrypt(data: Uint8Array, key: ArrayBuffer | ArrayBufferView, iv: ArrayBuffer | ArrayBufferView): Promise<Uint8Array>;
}

const createExternalDecryptor = (): ExternalDecryptor => ({
    async decrypt(data: Uint8Array, key: ArrayBuffer | ArrayBufferView, iv: ArrayBuffer | ArrayBufferView) {
        const keyWA = uint8ArrayToWordArray(toUint8Array(key));
        const ivWA = uint8ArrayToWordArray(toUint8Array(iv));
        const dataWA = uint8ArrayToWordArray(data);

        const cipherParams = CryptoJS.lib.CipherParams.create({
            ciphertext: dataWA
        });

        const decrypted = CryptoJS.AES.decrypt(cipherParams, keyWA, {
            iv: ivWA,
            mode: CryptoJS.mode.CBC,
            padding: CryptoJS.pad.Pkcs7
        });

        return wordArrayToUint8Array(decrypted);
    }
});

export interface PlayerProps {
    showType?: 'xgplayer' | 'iframe';
    url: string;
    style?: React.CSSProperties;
    onError?: (error: string) => void;
    initialTime?: number;
    onProgress?: (progress: PlaybackProgress) => void;
    onEnded?: () => void;
}

const VodPalyer: React.FC<PlayerProps> = (props) => {
    const { url, onError, style, showType = 'xgplayer', initialTime = 0, onProgress, onEnded } = props;
    const { styles, cx } = useStyles();
    const { mini, gestures } = usePlaybackSettingsStore();
    const shellRef = useRef<HTMLDivElement>(null);
    const surfaceRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<Player | null>(null);
    const [outside, setOutside] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const [notice, setNotice] = useState('');
    useEffect(() => {
        setDismissed(false);
    }, [url]);
    useEffect(() => {
        if (!mini || showType === 'iframe' || !shellRef.current || typeof IntersectionObserver === 'undefined') {
            setOutside(false);
            return;
        }
        const observer = new IntersectionObserver(([entry]) => setOutside(!entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0)), {
            root: getPageScrollContainer()
        });
        observer.observe(shellRef.current);
        return () => observer.disconnect();
    }, [mini, showType]);
    const floating = mini && outside && !dismissed && showType !== 'iframe';

    const callbacksRef = useRef({ onError, onProgress, onEnded });
    useEffect(() => {
        callbacksRef.current = { onError, onProgress, onEnded };
    }, [onError, onProgress, onEnded]);

    const needsExternalDecryptor = useMemo(() => typeof window !== 'undefined' && (!window.crypto || !window.crypto.subtle), []);

    const hlsConfig = useMemo(
        () => ({
            retryCount: 3,
            retryDelay: 1000,
            loadTimeout: 10000,
            maxBufferLength: 120,
            maxMaxBufferLength: 300,
            startFragPrefetch: true,
            enableWorker: true,
            lowLatencyMode: false,
            backbufferLength: 60,
            fetchOptions: {
                mode: 'cors'
            },
            ...(needsExternalDecryptor ? { decryptor: createExternalDecryptor() } : {})
        }),
        [needsExternalDecryptor]
    );

    useEffect(() => {
        if (!url) {
            return;
        }
        if (showType === 'iframe') {
            return;
        }
        const player = new Player({
            id: 'xgplayer',
            url,
            height: '100%',
            width: '100%',
            autoplay: true,
            playsinline: true,
            disableGesture: true,
            isLive: false,
            preloadTime: 60,
            plugins: url.toLowerCase().includes('.m3u8') ? [HlsPlugin] : [],
            hls: hlsConfig
        });
        playerRef.current = player;
        player.playbackRate = usePlaybackSettingsStore.getState().rate;
        let pendingSeek = initialTime > 0;
        let started = false;
        let completed = false;
        let lastSavedAt = 0;
        const restore = () => {
            if (!pendingSeek || !Number.isFinite(player.duration) || player.duration <= 0) return;
            player.currentTime = initialTime < player.duration - 1 ? initialTime : 0;
            pendingSeek = false;
        };
        const saveProgress = () => {
            if (!started || pendingSeek || !Number.isFinite(player.duration) || player.duration <= 0) return;
            callbacksRef.current.onProgress?.({ position: completed ? 0 : player.currentTime, duration: player.duration, completed });
            lastSavedAt = Date.now();
        };
        player.on('loadedmetadata', restore);
        player.on('canplay', restore);
        player.on('playing', () => {
            restore();
            started = true;
            completed = false;
            saveProgress();
        });
        player.on('timeupdate', () => {
            if (Date.now() - lastSavedAt >= 5000) saveProgress();
        });
        player.on('pause', saveProgress);
        player.on('ended', () => {
            completed = true;
            saveProgress();
            callbacksRef.current.onEnded?.();
        });
        player.on('error', (error: { message?: string }) => {
            callbacksRef.current.onError?.(error.message || '播放失败');
        });
        window.addEventListener('pagehide', saveProgress);

        return () => {
            window.removeEventListener('pagehide', saveProgress);
            saveProgress();
            player.destroy();
            if (playerRef.current === player) playerRef.current = null;
        };
    }, [url, showType, hlsConfig, initialTime]);
    useEffect(() => {
        if (!gestures || !surfaceRef.current || !(playerRef.current?.video instanceof HTMLMediaElement)) return;
        return attachPlayerGestures(surfaceRef.current, playerRef.current.video, setNotice);
    }, [gestures, url, showType, initialTime]);

    return (
        <div ref={shellRef} className={styles.shell} style={{ ...style }}>
            <div ref={surfaceRef} className={cx(styles.player, floating && styles.floating)} style={{ touchAction: gestures && showType !== 'iframe' ? 'pan-y' : undefined }}>
                {floating && (
                    <button className={styles.close} aria-label="关闭迷你播放器" onClick={() => setDismissed(true)}>
                        关闭悬浮
                    </button>
                )}
                {notice && (
                    <div className={styles.notice} role="status">
                        {notice}
                    </div>
                )}
                {showType === 'xgplayer' ? (
                    <div
                        id="xgplayer"
                        style={{
                            height: '100%',
                            width: '100%'
                        }}
                    ></div>
                ) : (
                    <iframe
                        title="外部视频播放器"
                        src={url}
                        frameBorder="0"
                        width="100%"
                        height="100%"
                        allowFullScreen={true}
                        onLoad={() => callbacksRef.current.onProgress?.({ position: 0, duration: 0, completed: false })}
                    />
                )}
            </div>
        </div>
    );
};

export default VodPalyer;
