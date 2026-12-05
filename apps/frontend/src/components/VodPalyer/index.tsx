import { StepForwardFilled } from '@ant-design/icons';
import CryptoJS from 'crypto-js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Player, { I18N } from 'xgplayer';
import ZH from 'xgplayer/es/lang/zh-cn';
import HlsPlugin from 'xgplayer-hls';

import 'xgplayer/dist/index.min.css';

import { useStyles } from './styles';

import { PLAYBACK_RATES } from '@/constant/playback';
import usePlaybackSettingsStore from '@/store/usePlaybackSettingsStore';
import type { PlaybackProgress } from '@/types/history';
import type { PlaybackRecoveryState } from '@/types/player';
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
    onRecoveryChange?: (state: PlaybackRecoveryState) => void;
    initialTime?: number;
    onProgress?: (progress: PlaybackProgress) => void;
    onEnded?: () => void;
    onNextEpisode?: () => void;
}

const VodPalyer: React.FC<PlayerProps> = (props) => {
    const { url, onError, style, showType = 'xgplayer', initialTime = 0, onProgress, onEnded, onRecoveryChange, onNextEpisode } = props;
    const { styles, cx } = useStyles();
    const { mini, gestures } = usePlaybackSettingsStore();
    const shellRef = useRef<HTMLDivElement>(null);
    const surfaceRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<Player | null>(null);
    const [controlsLeft, setControlsLeft] = useState<HTMLElement>();
    const [outside, setOutside] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const [notice, setNotice] = useState('');
    const [reconnect, setReconnect] = useState(0);
    const attemptsRef = useRef(0);
    const resumeTimeRef = useRef(initialTime);
    useEffect(() => {
        attemptsRef.current = 0;
        resumeTimeRef.current = initialTime;
    }, [url, initialTime, showType]);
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

    const callbacksRef = useRef({ onError, onProgress, onEnded, onRecoveryChange });
    useEffect(() => {
        callbacksRef.current = { onError, onProgress, onEnded, onRecoveryChange };
    }, [onError, onProgress, onEnded, onRecoveryChange]);

    const needsExternalDecryptor = useMemo(() => typeof window !== 'undefined' && (!window.crypto || !window.crypto.subtle), []);

    const hlsConfig = useMemo(
        () => ({
            retryCount: 1,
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
        if (!url || showType === 'iframe') return;
        let disposed = false;
        let recovering = false;
        let retryTimer: ReturnType<typeof setTimeout> | undefined;
        let watchdog: ReturnType<typeof setTimeout> | undefined;
        let healthyTimer: ReturnType<typeof setTimeout> | undefined;
        const report = (phase: PlaybackRecoveryState['phase'], message = '') => {
            if (!disposed) callbacksRef.current.onRecoveryChange?.({ phase, attempt: attemptsRef.current, message });
        };
        report(attemptsRef.current ? 'retrying' : 'loading', attemptsRef.current ? '正在重新连接视频…' : '正在加载视频…');
        let player: Player;
        try {
            player = new Player({
                id: 'xgplayer',
                url,
                height: '100%',
                width: '100%',
                autoplay: true,
                playsinline: true,
                defaultPlaybackRate: usePlaybackSettingsStore.getState().rate,
                playbackRate: [...PLAYBACK_RATES].reverse().map((rate) => ({ rate, text: `${rate}×`, iconText: `${rate}×` })),
                miniprogress: true,
                commonStyle: {
                    playedColor: 'var(--color-accent, var(--color-primary))',
                    cachedColor: 'rgba(255, 255, 255, 0.48)',
                    progressColor: 'rgba(255, 255, 255, 0.22)'
                },
                disableGesture: true,
                isLive: false,
                preloadTime: 60,
                plugins: url.toLowerCase().includes('.m3u8') ? [HlsPlugin] : [],
                hls: hlsConfig
            });
        } catch {
            report('failed', '播放器初始化失败，请重试或更换线路');
            return;
        }
        playerRef.current = player;
        setControlsLeft(player.controls?.left);
        const startTime = resumeTimeRef.current;
        let pendingSeek = startTime > 0;
        let started = false;
        let completed = false;
        let lastSavedAt = 0;
        const restore = () => {
            if (!pendingSeek || !Number.isFinite(player.duration) || player.duration <= 0) return;
            player.currentTime = startTime < player.duration - 1 ? startTime : 0;
            pendingSeek = false;
        };
        const saveProgress = () => {
            if (!started || pendingSeek || !Number.isFinite(player.duration) || player.duration <= 0) return;
            callbacksRef.current.onProgress?.({ position: completed ? 0 : player.currentTime, duration: player.duration, completed });
            lastSavedAt = Date.now();
        };
        const clearWaiting = () => {
            clearTimeout(watchdog);
            watchdog = undefined;
        };
        const recover = (reason: string, unsupported = false) => {
            if (disposed || recovering) return;
            recovering = true;
            clearWaiting();
            clearTimeout(healthyTimer);
            if (!pendingSeek && Number.isFinite(player.currentTime) && player.currentTime > 0) resumeTimeRef.current = player.currentTime;
            saveProgress();
            player.pause();
            if (unsupported || attemptsRef.current >= 2) {
                report('failed', unsupported ? reason : `${reason}，自动重连后仍未恢复`);
                callbacksRef.current.onError?.(reason);
                return;
            }
            attemptsRef.current += 1;
            report('retrying', `${reason}，正在尝试重新连接`);
            retryTimer = setTimeout(() => {
                if (!disposed) setReconnect((value) => value + 1);
            }, 1200 * attemptsRef.current);
        };
        const waitForData = () => {
            clearWaiting();
            clearTimeout(healthyTimer);
            watchdog = setTimeout(() => {
                if (document.hidden) waitForData();
                else recover('视频加载超时');
            }, 18000);
        };
        const ready = () => {
            if (disposed || recovering) return;
            restore();
            clearWaiting();
            report('ready');
        };
        player.on('loadedmetadata', restore);
        player.on('canplay', ready);
        player.on('playing', () => {
            if (recovering) return;
            ready();
            started = true;
            completed = false;
            saveProgress();
            clearTimeout(healthyTimer);
            const healthyStart = player.currentTime;
            // 连续播放稳定后再清空预算，避免短暂连上立即重置而无限重试。
            healthyTimer = setTimeout(() => {
                if (!disposed && !recovering && !player.paused && player.currentTime - healthyStart >= 3) attemptsRef.current = 0;
            }, 8000);
        });
        player.on('waiting', () => {
            if (!recovering && (!player.paused || !started)) waitForData();
        });
        player.on('stalled', () => {
            if (!recovering && !player.paused) waitForData();
        });
        player.on('timeupdate', () => {
            if (Date.now() - lastSavedAt >= 5000) saveProgress();
        });
        player.on('pause', () => {
            clearTimeout(healthyTimer);
            if (started) clearWaiting();
            saveProgress();
        });
        player.on('ended', () => {
            if (recovering) return;
            clearWaiting();
            clearTimeout(healthyTimer);
            completed = true;
            saveProgress();
            callbacksRef.current.onEnded?.();
        });
        player.on('error', (error?: { errorCode?: number; mediaError?: { code?: number } }) => {
            const nativeCode = player.video instanceof HTMLMediaElement ? player.video.error?.code : undefined;
            const code = nativeCode || error?.mediaError?.code || (error?.errorCode === 5104 ? 4 : error?.errorCode === 5103 ? 3 : undefined);
            recover(code === 4 ? '当前视频格式或编码不受浏览器支持' : code === 3 ? '视频解码失败' : '视频连接中断', code === 4);
        });
        window.addEventListener('pagehide', saveProgress);
        waitForData();
        return () => {
            disposed = true;
            clearWaiting();
            clearTimeout(retryTimer);
            clearTimeout(healthyTimer);
            window.removeEventListener('pagehide', saveProgress);
            saveProgress();
            player.destroy();
            if (playerRef.current === player) playerRef.current = null;
        };
    }, [url, showType, hlsConfig, initialTime, reconnect]);

    useEffect(() => {
        if (!gestures || !surfaceRef.current || !(playerRef.current?.video instanceof HTMLMediaElement)) return;
        return attachPlayerGestures(surfaceRef.current, playerRef.current.video, setNotice);
    }, [gestures, url, showType, initialTime, reconnect]);

    return (
        <div ref={shellRef} className={styles.shell} style={{ ...style }}>
            <div ref={surfaceRef} className={cx(styles.player, floating && styles.floating)} style={{ touchAction: gestures && showType !== 'iframe' ? 'pan-y' : undefined }}>
                {showType === 'xgplayer' &&
                    controlsLeft &&
                    onNextEpisode &&
                    createPortal(
                        <button
                            type="button"
                            className={styles.nextEpisode}
                            aria-label="下一集"
                            title="下一集"
                            onClick={(event) => {
                                event.stopPropagation();
                                onNextEpisode();
                            }}
                        >
                            <StepForwardFilled aria-hidden="true" />
                        </button>,
                        controlsLeft
                    )}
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
