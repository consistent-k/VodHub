import path from 'node:path';

import { defineConfig, loadConfigFromFile } from 'vite';
import electron from 'vite-plugin-electron/simple';

import desktopPackage from './package.json' with { type: 'json' };
import { prepareMacDevElectron } from './scripts/mac-dev.ts';

const desktopRoot = import.meta.dirname;
const webRoot = path.resolve(desktopRoot, '../frontend');
const host = '127.0.0.1';
const port = Number(process.env.DAOYINGTV_DESKTOP_DEV_PORT ?? 3010);

export default defineConfig(async (env) => {
    const frontend = await loadConfigFromFile(env, path.join(webRoot, 'vite.config.ts'), webRoot);
    if (!frontend) throw new Error('DaoYingTV Web Vite configuration was not found');
    let macElectron: ReturnType<typeof prepareMacDevElectron> | undefined;

    return {
        ...frontend.config,
        root: webRoot,
        cacheDir: path.join(desktopRoot, 'node_modules/.vite'),
        server: {
            host,
            port,
            strictPort: true,
            ws: { host, protocol: 'ws', clientPort: port }
        },
        plugins: [
            frontend.config.plugins,
            electron({
                main: {
                    entry: path.join(desktopRoot, 'src/main.ts'),
                    onstart: async ({ startup }) => {
                        macElectron ??= prepareMacDevElectron(desktopRoot, desktopPackage.productName);
                        await startup(
                            [desktopRoot],
                            {
                                cwd: desktopRoot,
                                env: { ...process.env, VITE_DEV_SERVER_URL: `http://${host}:${port}/` }
                            },
                            await macElectron
                        );
                    },
                    vite: {
                        root: desktopRoot,
                        build: {
                            outDir: path.join(desktopRoot, 'dist'),
                            lib: { entry: path.join(desktopRoot, 'src/main.ts'), formats: ['es'], fileName: () => 'main.js' }
                        }
                    }
                }
            })
        ]
    };
});
