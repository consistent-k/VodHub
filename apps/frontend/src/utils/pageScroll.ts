/** 获取应用内容区，统一分页回顶、返回恢复及播放器可见性监听的滚动容器。 */
export const getPageScrollContainer = (): HTMLElement | null => document.getElementById('app-main');

/** 将当前页面内容滚动至顶部。 */
export const scrollPageToTop = () => getPageScrollContainer()?.scrollTo({ top: 0, behavior: 'instant' });
