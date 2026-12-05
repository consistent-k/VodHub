/** 内置播放器的恢复状态；自动重连最多两次。 */
export interface PlaybackRecoveryState {
    phase: 'loading' | 'retrying' | 'ready' | 'failed';
    attempt: number;
    message: string;
}
