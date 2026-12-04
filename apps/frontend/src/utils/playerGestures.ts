/** 可取消的触摸手势，不接管控件或纵向页面滚动。 */
export function attachPlayerGestures(element: HTMLElement, media: HTMLMediaElement, notice: (message: string) => void): () => void {
    let session: { id: number; x: number; y: number; time: number; rate: number; seek: number | null; fast: boolean } | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clear = () => {
        clearTimeout(timer);
        if (session?.fast) media.playbackRate = session.rate;
        session = null;
        notice('');
    };
    const down = (event: PointerEvent) => {
        if (
            event.pointerType !== 'touch' ||
            !event.isPrimary ||
            !(event.target instanceof Element) ||
            event.target.closest('button,input,select,a,[role="slider"],.xgplayer-controls,.xgplayer-progress')
        )
            return;
        clear();
        session = { id: event.pointerId, x: event.clientX, y: event.clientY, time: media.currentTime, rate: media.playbackRate, seek: null, fast: false };
        timer = setTimeout(() => {
            if (session && !media.paused) {
                session.fast = true;
                media.playbackRate = 2;
                notice('临时 2 倍速');
            }
        }, 500);
    };
    const move = (event: PointerEvent) => {
        if (!session || event.pointerId !== session.id) return;
        const dx = event.clientX - session.x,
            dy = event.clientY - session.y;
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) clearTimeout(timer);
        if (session.fast) return;
        if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx)) {
            clear();
            return;
        }
        if (Math.abs(dx) < 16 || Math.abs(dx) < Math.abs(dy) * 1.4 || !Number.isFinite(media.duration) || media.duration <= 0) return;
        if (event.cancelable) event.preventDefault();
        session.seek = Math.max(0, Math.min(media.duration, session.time + (dx / Math.max(element.clientWidth, 1)) * 120));
        notice(`定位到 ${Math.floor(session.seek / 60)}:${String(Math.floor(session.seek % 60)).padStart(2, '0')}`);
    };
    const up = (event: PointerEvent) => {
        if (!session || event.pointerId !== session.id) return;
        if (session.seek !== null) media.currentTime = session.seek;
        clear();
    };
    const cancel = () => clear();
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move, { passive: false });
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    return () => {
        clear();
        element.removeEventListener('pointerdown', down);
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerup', up);
        element.removeEventListener('pointercancel', cancel);
        window.removeEventListener('blur', cancel);
    };
}
