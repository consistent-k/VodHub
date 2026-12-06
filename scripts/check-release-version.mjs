import { readFileSync } from 'node:fs';

const repoFile = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const releaseVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const tag = process.argv[2] ?? '';
const version = JSON.parse(repoFile('package.json')).version;
const desktopVersion = JSON.parse(repoFile('apps/desktop/package.json')).version;
const gradle = repoFile('apps/android/tv/build.gradle.kts');
const tvVersion = gradle.match(/^\s*versionName\s*=\s*"([^"]+)"/m)?.[1];
const tvCode = Number(gradle.match(/^\s*versionCode\s*=\s*(\d+)/m)?.[1]);

if (!releaseVersion.test(version)) throw new Error('根 package.json 必须使用 X.Y.Z 稳定版本号');
if (tag && tag !== 'v' + version) throw new Error(`Tag ${tag} 与仓库版本 ${version} 不一致`);
if (desktopVersion !== version || tvVersion !== version) {
    throw new Error(`版本不一致：根=${version}，桌面=${desktopVersion}，TV=${tvVersion}`);
}
if (!Number.isInteger(tvCode) || tvCode < 1 || tvCode > 2100000000) throw new Error('Android versionCode 超出有效范围');

console.log(version);
