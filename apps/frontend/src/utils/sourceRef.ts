const PREFIX = 'custom_';

/** 生成供路由、匹配请求与备份使用的标准来源引用。 */
export const toSourceRef = (id: string): string => PREFIX + id;

/** 只去除一个标准前缀；无前缀的旧链接仍按裸 ID 解析。 */
export const sourceIdFromRef = (ref: string | null | undefined): string => {
    if (typeof ref !== 'string') return '';
    return ref.startsWith(PREFIX) ? ref.slice(PREFIX.length) : ref;
};

export const isSourceRefForId = (ref: string | null | undefined, id: string): boolean => Boolean(id) && sourceIdFromRef(ref) === id;
