/** 读取总结 SSE，收到完成标记且存在有效文字时才视为成功。 */
export default async function readSummaryStream(stream: ReadableStream<Uint8Array>, onChunk: (text: string) => void) {
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    const boundary = /\r?\n\r?\n/;
    let buffer = '';
    let hasText = false;

    const consume = (frame: string) => {
        const data = frame
            .split(/\r?\n/)
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).replace(/^ /, ''))
            .join('\n');
        if (!data) return false;
        if (data === '[DONE]') return true;
        let value: unknown;
        try {
            value = JSON.parse(data);
        } catch {
            throw new Error('总结响应格式有误，请重试');
        }
        if (typeof value === 'string') {
            hasText ||= Boolean(value.trim());
            onChunk(value);
        } else if (value && typeof value === 'object' && 'error' in value && typeof value.error === 'string') {
            throw new Error(value.error);
        }
        return false;
    };

    try {
        while (true) {
            const { done, value } = await reader.read();
            buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
            const frames = buffer.split(boundary);
            buffer = frames.pop() || '';
            if (done && buffer) frames.push(buffer);
            for (const frame of frames) {
                if (consume(frame)) {
                    if (!hasText) throw new Error('没有生成有效内容，请重试');
                    return;
                }
            }
            if (done) throw new Error('连接提前结束，请重试');
        }
    } finally {
        void reader.cancel().catch(() => undefined);
        reader.releaseLock();
    }
}
