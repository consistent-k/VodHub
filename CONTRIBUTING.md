# 🤝 倒映TV 贡献指南

## 💻 开发前准备

使用 Node.js 24 或更新版本，以及根目录 `package.json` 固定的 pnpm 版本。TMDB、AI 和 Redis 的变量见 [README 的后端配置](./README.md#后端配置)；日常代码约定见 [AGENTS.md](./AGENTS.md)。

```bash
git clone https://github.com/consistent-k/DaoYingTV.git
cd DaoYingTV
pnpm install --frozen-lockfile
pnpm dev
```

启动后打开 [http://127.0.0.1:3000](http://127.0.0.1:3000)，后端默认在 `http://127.0.0.1:8888`。如果不改依赖，不需要更新锁文件。

本地可选开启站点验证：在 `apps/backend/.env` 同时设置 `DAOYINGTV_SITE_PASSWORD` 和 `DAOYINGTV_AUTH_SECRET`，重启后端即可。启用验证时开发后端只监听本机，Web 仍可通过 Vite 访问；两项都不填时仍直接进入页面。

- `pnpm dev:backend`：仅启动后端，默认端口 `8888`。
- `pnpm dev:frontend`：仅启动前端，默认端口 `3000`。Vite 会把 `/api/daoyingtv` 代理到 `http://127.0.0.1:8888`；使用其他后端时，在启动前端前设置 `API_BASE_URL`，无需在页面里填写接口地址。

Android TV 不属于 pnpm 构建，环境与安装步骤见 [Android TV 指南](./apps/tv/README.md)。

## 📂 项目结构

```text
apps/
  backend/    Hono：配置状态、CMS 代理、TMDB、跨源匹配、AI 总结
  frontend/   Vite + React 19 + Ant Design 6：路由、界面、播放器、浏览器状态
  desktop/    Electron 桌面壳、内置 API 协议和安装包配置
  tv/         Kotlin / Compose for TV + Media3 原生电视客户端
packages/
  shared/     @daoyingtv/shared：共用 API 路径、响应码和类型
```

<a name="desktop-development"></a>

## 🖥️ 桌面开发与打包

桌面版用 Electron 加载同一份 Web 界面，Hono API 随应用打包。启动不需要 Docker、另装 Node.js 或另外开后端端口。

```bash
pnpm dev:desktop              # 启动 Electron + Vite，React 页面支持热更新
pnpm package:desktop:mac      # 在 macOS 打包 DMG 和 ZIP
pnpm package:desktop:win      # 在 Windows 上打包 x64 安装版和便携单文件
pnpm package:desktop:win:zip  # 也可在 Mac 上构建 Windows x64 解压版
```

产物在 `apps/desktop/release/`。Windows ZIP 解压后运行其中的应用程序。本地打包不会上传 GitHub；macOS 产物是本机临时签名，未进行 Developer ID 签名与公证。

桌面开发默认使用本机 3010 端口提供 Vite 热更新（可用 `DAOYINGTV_DESKTOP_DEV_PORT` 覆盖），内置 API 仍经 `daoyingtv://app` 访问，不需要启动 Web 开发服务。默认桌面数据目录为系统应用数据目录下的 DaoYingTV，可用 `DAOYINGTV_DESKTOP_DATA_DIR` 覆盖。前端改动即时刷新；后端改动后重新运行桌面开发命令。

首次打开后，可在「设置 → 视频源」添加来源，或在「设置 → 数据」恢复同版本倒映TV 的 Web 备份。桌面数据独立保存，不会自动与浏览器同步。要开启 TMDB，可在应用的「倒映TV → 打开配置文件」编辑 `.env`，设置 `TMDB_ENABLED=true` 和 `TMDB_API_TOKEN`，完全退出应用后再打开。这里只配置用户自己的凭据，不会打入安装包。

维护者发布流程见 [发布指南](./.github/RELEASING.md)。

## 🎬 测试视频源与 API

**添加兼容现有 CMS 接口的源，不需要改代码。** 在「设置 → 视频源」添加、导入或订阅你有权访问的源即可。新增单个源通常不需要提交 PR。TMDB 属于独立的元数据服务，需要在后端配置并启用，不提供播放地址。

改 CMS 兼容逻辑时，从 [代理入口](./apps/backend/src/modules/cms/proxy.ts)和 [CMS 处理器](./apps/backend/src/utils/cms/)追踪请求。视频源统一走 `GET /api/daoyingtv/cms/proxy`，操作通过 `x-proxy-action` 请求头传入，不使用 `?action=`。

```bash
# 把占位地址换成你有权访问的 CMS API 地址，不是影片网页地址。
curl -G 'http://127.0.0.1:8888/api/daoyingtv/cms/proxy' \
  -H 'x-proxy-target: https://your-cms.example/api' \
  -H 'x-proxy-action: search' \
  --data-urlencode 'keyword=复仇者联盟' \
  --data-urlencode 'page=1'
```

TMDB 搜索示例（需先启用后端 TMDB）：

```bash
curl -G 'http://127.0.0.1:8888/api/daoyingtv/tmdb/search' \
  --data-urlencode 'query=复仇者联盟' \
  --data-urlencode 'page=1'
```

启用本地站点验证时，在终端运行下方示例，按提示输入开发环境密码（不会回显）。密码编码为 JSON 后通过标准输入交给 `curl`，不会出现在命令行参数中。登录后可用同一个临时 Cookie 文件请求 TMDB 或 CMS，脚本退出时会删除该文件。未启用验证时直接执行原示例即可。

```bash
bash <<'BASH'
set -e -o pipefail
cookie_jar=$(mktemp)
trap 'rm -f "$cookie_jar"' EXIT

IFS= read -r -s -p '本地站点密码: ' site_password </dev/tty
printf '\n' >&2
printf '%s' "$site_password" |
  node -e 'process.stdout.write(JSON.stringify({ client: "web", password: require("node:fs").readFileSync(0, "utf8") }))' |
  curl --fail-with-body -c "$cookie_jar" 'http://127.0.0.1:8888/api/daoyingtv/auth/login' \
    -H 'Content-Type: application/json' \
    -H 'X-DaoYingTV-Browser: 1' \
    --data-binary @-
unset site_password

curl -G -b "$cookie_jar" 'http://127.0.0.1:8888/api/daoyingtv/tmdb/search' \
  --data-urlencode 'query=复仇者联盟' \
  --data-urlencode 'page=1'
BASH
```

CMS 操作支持 `home`、`homeVod`、`category`、`detail`、`play`、`search`。TMDB 模块还提供首页、发现、详情和分季资料；`GET /api/daoyingtv/config` 只返回配置状态，不返回 Token。AI 总结使用 `POST /api/daoyingtv/ai/summarize`，以 SSE 流返回。

远程视频源订阅使用允许浏览器跨域访问（CORS）的 JSON 地址，内容为包含 `name`、`url` 的数组。完整备份可能包含源地址、订阅地址和个人观看记录，分享前请检查。

提交问题或测试样本时，优先给出最小、可公开的复现数据；不要附带私有源地址、订阅链接、真实播放地址或密钥。

## 🧪 提交前检查

```bash
pnpm lint
pnpm typecheck
pnpm format:check
pnpm build          # 构建 Web 和后端，不生成桌面安装包或 APK
```

- **前端**：检查受影响页面的桌面与手机布局、浅色和深色。如果改了搜索或列表，至少验证空状态、成功结果和相关的失败或重试状态。
- **后端**：运行 `pnpm --filter @daoyingtv/backend build`，并用本地请求验证具体接口。`pnpm typecheck` 覆盖前端、后端和桌面端，但不替代生产构建。
- **桌面端**：用 `pnpm dev:desktop` 验证站内导航和内置 API；修改打包、图标或应用标识时，验证目标平台的实际产物。
- **Android TV**：按 [Android TV 指南](./apps/tv/README.md) 运行 Gradle 检查；涉及焦点、返回键和播放时，优先用实体遥控器验证。
- **AI 总结**：默认使用模拟响应验证生成、停止和重试，不需要个人模型密钥或付费调用。
- **文档**：检查链接和图片路径；如果界面变化影响已有截图，请更新相应图片，不要拍入个人收藏、浏览记录或私有配置。

需要自动修正格式时用 `pnpm lint:fix` 和 `pnpm format`。

## 📦 提交与 Pull Request

1. 从 `main` 创建分支，一次 PR 尽量只做一件事。
2. 检查 `git diff` 和 `git diff --cached`，只暂存属于这次变更的文件。按项目约定使用 `pnpm commit`。
3. 提交标题使用中文 Conventional Commits，如 `fix: 修正视频源搜索的空状态`。正文用 `- 路径：说明`。小改动可直接列文件；跨文件改动按相关目录或模块归组并说明原因，无需逐文件罗列。每行不超过 100 字符。
4. 向 `main` 发起 Pull Request，说明改动原因、影响范围和实际验证结果。界面变更附截图；涉及配置、兼容性或数据迁移时说明升级方法。没跑的检查请如实注明。

面向 `main` 的 GitHub Actions 检查 lint、类型、格式和 Web／后端生产构建，PR 还会校验提交消息。桌面安装包和 Android APK 不由这套 CI 验证。不要把本地未运行的检查写成已通过。
