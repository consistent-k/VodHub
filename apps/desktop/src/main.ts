import { mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { app, BrowserWindow, dialog, protocol, session } from 'electron';

import { installMenu } from './menu.js';
import { createAppHandler, isAppUrl } from './protocol.js';
import type { BackendApp } from './protocol.js';

const startUrl = 'vodhub://app/';
const appName = app.getName();
const iconPath = path.join(app.getAppPath(), 'assets', 'icon.png');
const startupErrorTitle = `${appName}启动失败`;
const windowOptions: Electron.BrowserWindowConstructorOptions = {
    title: appName,
    icon: iconPath,
    width: 1280,
    height: 840,
    minWidth: 380,
    minHeight: 520,
    titleBarStyle: 'hidden',
    ...(process.platform === 'darwin' ? { trafficLightPosition: { x: 16, y: 25 } } : { autoHideMenuBar: true, titleBarOverlay: { color: '#00000000', symbolColor: '#8b8b8b', height: 64 } }),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
};

// The visible name can change without creating a new profile or losing existing settings.
const dataDir = path.resolve(process.env.VODHUB_DESKTOP_DATA_DIR || path.join(app.getPath('appData'), 'VodHub'));
mkdirSync(dataDir, { recursive: true });
app.setPath('userData', dataDir);

protocol.registerSchemesAsPrivileged([{ scheme: 'vodhub', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true } }]);

let mainWindow: BrowserWindow | null = null;

async function loadBackend(): Promise<BackendApp> {
    const dataDir = app.getPath('userData');
    const logDir = path.join(dataDir, 'logs');
    mkdirSync(logDir, { recursive: true });
    const configFile = path.join(dataDir, '.env');
    try {
        await writeFile(configFile, 'TMDB_ENABLED=false\nTMDB_API_TOKEN=\n', { flag: 'wx', mode: 0o600 });
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
    process.env.DOTENV_CONFIG_PATH = configFile;
    process.env.VODHUB_LOG_DIR = logDir;
    process.env.NODE_ENV = 'production';
    const backendPath = app.isPackaged ? path.join(process.resourcesPath, 'backend', 'desktop.cjs') : path.join(app.getAppPath(), '../backend/dist/desktop/desktop.cjs');
    const { createRequire } = await import('node:module');
    return (createRequire(import.meta.url)(backendPath) as { default: BackendApp }).default;
}

function configureWindow(window: BrowserWindow) {
    window.on('page-title-updated', (event) => event.preventDefault());
    window.webContents.on('will-navigate', (event, url) => {
        if (!isAppUrl(url)) event.preventDefault();
    });
    window.webContents.on('will-attach-webview', (event) => event.preventDefault());
    window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

function openMainWindow() {
    if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
        return;
    }

    const window = new BrowserWindow(windowOptions);
    mainWindow = window;
    configureWindow(window);
    window.on('closed', () => {
        mainWindow = null;
    });
    void window.loadURL(startUrl).catch(() => dialog.showErrorBox(startupErrorTitle, '无法加载桌面页面，请重新安装或查看应用日志。'));
}

if (!app.requestSingleInstanceLock()) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) openMainWindow();
    });
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) openMainWindow();
    });
    app.on('window-all-closed', () => {
        if (process.platform !== 'darwin') app.quit();
    });
    void app
        .whenReady()
        .then(async () => {
            const backend = await loadBackend();
            const webRoot = app.isPackaged ? path.join(process.resourcesPath, 'frontend') : path.join(app.getAppPath(), '../frontend/dist');
            session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
            session.defaultSession.setPermissionCheckHandler(() => false);
            const devServer = !app.isPackaged && process.env.VITE_DEV_SERVER_URL ? new URL(process.env.VITE_DEV_SERVER_URL) : undefined;
            protocol.handle('vodhub', createAppHandler(webRoot, backend, devServer));
            if (!app.isPackaged) app.dock?.setIcon(iconPath);
            installMenu(appName);
            openMainWindow();
        })
        .catch((error: unknown) => {
            console.error('Could not start the desktop app', error);
            dialog.showErrorBox(startupErrorTitle, '无法初始化桌面服务。请检查配置文件或在终端查看启动日志。');
            app.quit();
        });
}
