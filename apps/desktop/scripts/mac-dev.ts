import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

export async function prepareMacDevElectron(root: string, productName: string) {
    if (process.platform !== 'darwin') return undefined;

    const electron = createRequire(path.join(root, 'package.json'))('electron') as string;
    const sourceApp = path.resolve(path.dirname(electron), '../..');
    const icon = path.join(root, 'assets', 'icon.png');
    const key = createHash('sha256')
        .update('mac-dev-v1')
        .update(electron)
        .update(productName)
        .update(await readFile(icon))
        .digest('hex')
        .slice(0, 16);
    const cache = path.join(root, 'node_modules', '.cache', 'daoyingtv-electron');
    const destination = path.join(cache, key);
    const entry = path.join(destination, 'electron.cjs');
    try {
        await access(entry);
        return entry;
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }

    await mkdir(cache, { recursive: true });
    const temp = await mkdtemp(path.join(cache, 'build-'));
    const bundleName = `${productName}.app`;
    const bundle = path.join(temp, bundleName);
    try {
        await run('/bin/cp', ['-cR', sourceApp, bundle]);
        const plist = path.join(bundle, 'Contents', 'Info.plist');
        for (const [key, value] of [
            ['CFBundleName', productName],
            ['CFBundleDisplayName', productName],
            ['CFBundleIdentifier', 'com.daoyingtv.desktop.dev']
        ]) {
            await run('/usr/bin/plutil', ['-replace', key, '-string', value, plist]);
        }

        const iconset = path.join(temp, 'DaoYingTV.iconset');
        await mkdir(iconset);
        for (const size of [16, 32, 128, 256, 512]) {
            await run('/usr/bin/sips', ['-z', String(size), String(size), icon, '--out', path.join(iconset, `icon_${size}x${size}.png`)]);
            if (size === 512) {
                await copyFile(icon, path.join(iconset, 'icon_512x512@2x.png'));
            } else {
                await run('/usr/bin/sips', ['-z', String(size * 2), String(size * 2), icon, '--out', path.join(iconset, `icon_${size}x${size}@2x.png`)]);
            }
        }
        await run('/usr/bin/iconutil', ['-c', 'icns', iconset, '-o', path.join(bundle, 'Contents', 'Resources', 'electron.icns')]);
        await rm(iconset, { recursive: true });
        await run('/usr/bin/codesign', ['--force', '--sign', '-', bundle]);

        // vite-plugin-electron resolves the optional runtime package to an executable path.
        const launcher = path.join(destination, bundleName, 'Contents', 'MacOS', path.basename(electron));
        await writeFile(path.join(temp, 'electron.cjs'), `module.exports = ${JSON.stringify(launcher)};\n`);
        try {
            await rename(temp, destination);
        } catch (error) {
            if (!['EEXIST', 'ENOTEMPTY'].includes((error as NodeJS.ErrnoException).code ?? '')) throw error;
            await access(entry);
        }
        return entry;
    } finally {
        await rm(temp, { force: true, recursive: true });
    }
}
