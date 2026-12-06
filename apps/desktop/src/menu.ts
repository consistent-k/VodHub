import path from 'node:path';

import { app, BrowserWindow, Menu, shell } from 'electron';

export function installMenu(appName: string) {
    const isMac = process.platform === 'darwin';
    const openConfig = (file?: string) => {
        const dataDir = app.getPath('userData');
        void shell.openPath(file ? path.join(dataDir, file) : dataDir);
    };

    app.setAboutPanelOptions({ applicationName: appName, applicationVersion: app.getVersion() });
    Menu.setApplicationMenu(
        Menu.buildFromTemplate([
            {
                label: appName,
                submenu: [
                    { role: 'about', label: `关于 ${appName}` },
                    { type: 'separator' },
                    { label: '打开配置目录', click: () => openConfig() },
                    { label: '打开配置文件', click: () => openConfig('.env') },
                    { type: 'separator' },
                    ...(isMac
                        ? ([
                              { role: 'hide', label: `隐藏 ${appName}` },
                              { role: 'hideOthers', label: '隐藏其他应用' },
                              { role: 'unhide', label: '显示全部应用' },
                              { type: 'separator' }
                          ] satisfies Electron.MenuItemConstructorOptions[])
                        : []),
                    { role: 'quit', label: `退出 ${appName}` }
                ]
            },
            {
                label: '编辑',
                submenu: [
                    { role: 'undo', label: '撤销' },
                    { role: 'redo', label: '重做' },
                    { type: 'separator' },
                    { role: 'cut', label: '剪切' },
                    { role: 'copy', label: '复制' },
                    { role: 'paste', label: '粘贴' },
                    { role: 'selectAll', label: '全选' }
                ]
            },
            {
                label: '视图',
                submenu: [
                    {
                        label: '返回上一页',
                        accelerator: isMac ? 'Command+[' : 'Alt+Left',
                        click: (_item, window) => {
                            if (window instanceof BrowserWindow) window.webContents.navigationHistory.goBack();
                        }
                    },
                    {
                        label: '前进到下一页',
                        accelerator: isMac ? 'Command+]' : 'Alt+Right',
                        click: (_item, window) => {
                            if (window instanceof BrowserWindow) window.webContents.navigationHistory.goForward();
                        }
                    },
                    { type: 'separator' },
                    { role: 'reload', label: '重新载入页面' },
                    { type: 'separator' },
                    { role: 'resetZoom', label: '恢复实际大小' },
                    { role: 'zoomIn', label: '放大' },
                    { role: 'zoomOut', label: '缩小' },
                    { type: 'separator' },
                    { role: 'togglefullscreen', label: '切换全屏' }
                ]
            },
            {
                label: '窗口',
                submenu: [
                    { role: 'minimize', label: '最小化' },
                    { role: 'zoom', label: '最大化或还原' },
                    { role: 'close', label: '关闭窗口' }
                ]
            }
        ])
    );
}
