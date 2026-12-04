/** 存储被浏览器禁用或额度耗尽时，保持当前页面可操作。 */
export const safeStorage = {
    getItem: (key: string) => {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    setItem: (key: string, value: string) => {
        try {
            localStorage.setItem(key, value);
        } catch {
            /* 当前会话继续使用内存状态 */
        }
    },
    removeItem: (key: string) => {
        try {
            localStorage.removeItem(key);
        } catch {
            /* 当前会话继续使用内存状态 */
        }
    }
};
