<div align="center">
    <h1>🎬 倒映TV · DaoYingTV</h1>
    <p>自托管的 CMS 视频源聚合与 TMDB 片库浏览</p>
</div>

倒映TV 把你自行配置的 CMS 视频源和可选的 TMDB 片库放在同一个观影界面里。项目本身不内置视频源；TMDB 提供的是影片资料，不提供播放地址。

> 当前版本按新应用安装和部署：旧客户端数据、旧备份和旧 API 路径不再兼容。旧应用及其本地数据不会被自动删除。

## ✨ 功能

- 🎬 **发现影片**：配置 TMDB 后可浏览精选、热门和分类；进入详情后，可以查找已启用的 CMS 源。未启用 TMDB 也能直接浏览已添加的 CMS 源。
- 🔍 **统一搜索**：顶部和侧栏都进入「搜索中心」。默认「找播放源」，搜索所有启用源、合并同片结果，并支持取消、重试失败源和加载更多。也可以在搜索中心将范围切到「当前视频源」；启用 TMDB 后可切到「查片库（TMDB）」查看评分、简介和演职员。
- ⚙️ **视频源管理**：在「设置 → 视频源」添加、启停、排序、检测和批量导入导出。远程订阅支持手动刷新或在应用打开时自动同步，读取失败保留上次列表。桌面用表格，手机用卡片。
- ▶️ **播放和个人片库**：支持继续观看、收藏状态、观看记录和内置播放器的倍速、手势等偏好。数据保存在浏览器，不会跨设备自动同步；可以在「设置 → 数据」导出或恢复 JSON 备份。仅支持当前版本的倒映TV 完整备份。
- 🎨 **浅色和深色**：在「设置 → 外观」切换。搜索中心、收藏夹、观看记录与设置共用紧凑页头；浏览 CMS 时分类栏固定，仅下面的内容滚动。
- 🤖 **可选 AI 总结**：在带有片源简介的 **CMS 详情页**，点「剧情简介」旁的「AI 总结」后才请求模型。浏览详情不会自动生成，同一详情页重新打开已完成的总结也不会重发请求。停止生成或关闭面板会取消未完成的请求。本功能需要后端配置模型。

## 📸 界面展示

**发现首页 · 深色**

![倒映TV 深色发现首页：精选推荐与热门影片](./apps/frontend/docs/images/home.png)

**搜索中心 · 浅色 · 查片库（TMDB）**

![在 TMDB 片库中搜索《秒速五厘米》，对比 2007 年动画版和 2025 年真人版](./apps/frontend/docs/images/search.png)

**影片详情 · 《秒速五厘米》（2007）**

![《秒速五厘米》（2007）的影片详情、评分和作品资料](./apps/frontend/docs/images/play.png)

候选来源取决于已配置的视频源；同名影片可能有不同版本，选择前请核对年份。

## 💻 本地开发

使用 Node.js 24 或更新版本，以及与 `package.json` 一致的 pnpm（当前为 `11.22.0`）。

```bash
git clone https://github.com/consistent-k/DaoYingTV.git DaoYingTV
cd DaoYingTV
pnpm install --frozen-lockfile
pnpm dev
```

浏览器打开 [http://127.0.0.1:3000](http://127.0.0.1:3000)。在「设置 → 视频源」添加你有权访问的 CMS 源。如果未配置 TMDB、也没有已启用的源，应用会引导你去设置。

- `pnpm dev:backend`：仅启动后端，默认端口 `8888`。
- `pnpm dev:frontend`：仅启动前端，默认端口 `3000`。Vite 会把 `/api/daoyingtv` 代理到 `http://127.0.0.1:8888`；使用其他后端时，在启动前端前设置 `API_BASE_URL`，无需在页面里填写接口地址。

## 🖥️ 桌面版

桌面版用 Electron 加载同一份 Web 界面，Hono API 随应用打包。启动不需要 Docker、另装 Node.js 或另外开后端端口。Web 版和 Docker 版依然可以独立部署。

```bash
pnpm dev:desktop              # 启动 Electron + Vite，React 页面支持热更新
pnpm package:desktop:mac      # 在 macOS 打包 DMG 和 ZIP
pnpm package:desktop:win      # 在 Windows 上打包 x64 安装版和便携单文件
pnpm package:desktop:win:zip  # 也可在 Mac 上构建 Windows x64 解压版
```

产物在 `apps/desktop/release/`。Windows ZIP 解压后运行其中的应用程序。本地打包不会上传 GitHub；macOS 产物是本机临时签名，未进行 Developer ID 签名与公证。

桌面开发默认使用本机 3010 端口提供 Vite 热更新（可用 `DAOYINGTV_DESKTOP_DEV_PORT` 覆盖），内置 API 仍经 `daoyingtv://app` 访问，不需要启动 Web 开发服务。默认桌面数据目录为系统应用数据目录下的 DaoYingTV，可用 `DAOYINGTV_DESKTOP_DATA_DIR` 覆盖。前端改动即时刷新；后端改动后重新运行桌面开发命令。

首次打开后，可在「设置 → 视频源」添加来源，或在「设置 → 数据」恢复同版本倒映TV 的 Web 备份。桌面数据独立保存，不会自动与浏览器同步。要开启 TMDB，可在应用的「倒映TV → 打开配置文件」编辑 `.env`，设置 `TMDB_ENABLED=true` 和 `TMDB_API_TOKEN`，完全退出应用后再打开。这里只配置用户自己的凭据，不会打入安装包。

## 📺 Android TV

电视端是独立客户端，默认深色，支持实体遥控器。安装后填写电视可访问的倒映TV 后端地址，并在电视上配置视频源；若后端启用了 TMDB，电视也能浏览 TMDB 片库。TV 的收藏和观看记录保存在本机，不与 Web 或桌面端自动同步。构建、安装和调试见 [Android TV 指南](./apps/android/README.md)。

## 🤖 用 Agent 安装到 Android TV

把下面这段发给有本机终端权限的 Agent，把设备占位符换成你自己的 ADB 地址或序列号：

```text
请克隆 https://github.com/consistent-k/DaoYingTV 到本地，按 apps/android/README.md 检查环境。
按文档从源码构建 Android TV 调试 APK。
用 adb 连接我已开启调试并授权的 Android TV：<电视 IP:端口或 ADB 序列号>。只操作这个设备。
对已安装的同包名、同签名版本做覆盖安装，不清除数据。如果签名不一致、需要卸载或 TV 上弹出授权，请先告诉我。
安装后确认实际包名、版本号和应用能启动；不要改我的视频源或服务设置。
```

## 🔧 配置

本地运行时，把需要的选项放在 `apps/backend/.env`。示例中的值仅为占位符，实际 Token 和密钥不要提交到 Git。

| 环境变量 | 用途 |
| --- | --- |
| `TMDB_ENABLED` | 设为 `true` 启用 TMDB。还需要提供下面的 Token。 |
| `TMDB_API_TOKEN` | TMDB API 访问令牌。 |
| `TMDB_BASE_URL` | 可选，默认 `https://api.themoviedb.org/3`。可换成同样以 `/3` 结尾的代理地址。 |
| `LLM_API_KEY`、`LLM_MODEL` | 可选，分别为 AI 总结的模型服务密钥和模型名，二者都要配置。 |
| `LLM_BASE_URL` | 可选，OpenAI 兼容接口的基础地址；不填则使用 `https://api.openai.com/v1`。 |
| `REDIS_URL`、`CACHE_TTL` | 可选，Redis 连接地址及缓存有效期（秒，默认 60）。 |
| `BANNED_KEYWORDS` | 可选，覆盖后端默认过滤词，多个词用英文逗号分隔。 |

使用 [Cloudflare Worker 示例](./cloudflare/tmdb-proxy.js)时，把 `TMDB_BASE_URL` 设置成 `https://你的Worker域名/3`。Token 仍由后端传入；该 Worker 只代理 API，海报和背景图仍由浏览器访问 `image.tmdb.org`。

远程视频源订阅使用允许浏览器跨域访问（CORS）的 JSON 地址，内容为包含 `name`、`url` 的数组。完整备份可能包含源地址、订阅地址和个人观看记录，分享前请检查。

### API 示例

CMS 统一走 `GET /api/daoyingtv/cms/proxy`，操作写在 `x-proxy-action` 请求头。把示例地址换成实际支持的 CMS 接口，不是影片页面的地址。

```bash
curl -G 'http://127.0.0.1:8888/api/daoyingtv/cms/proxy' \
  -H 'x-proxy-target: https://your-cms.example/api' \
  -H 'x-proxy-action: search' \
  --data-urlencode 'keyword=复仇者联盟' \
  --data-urlencode 'page=1'

curl -G 'http://127.0.0.1:8888/api/daoyingtv/tmdb/search' \
  --data-urlencode 'query=复仇者联盟' \
  --data-urlencode 'page=1'
```

CMS 支持 `home`、`homeVod`、`category`、`detail`、`play`、`search`。TMDB 模块还提供首页、发现、详情和分季资料；`GET /api/daoyingtv/config` 只返回配置状态，不返回 Token。AI 总结使用 `POST /api/daoyingtv/ai/summarize`，以 SSE 流返回。

## 🐳 Docker 部署

```bash
docker compose up -d
# 或拉取已发布镜像，使用带 Redis 和日志挂载的生产配置
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d --no-build
```

两份 Compose 默认都只绑定本机：前端 `127.0.0.1:3000`，后端 `127.0.0.1:8888`；生产配置还运行 Redis，并将后端日志挂载到 `./logs`。生产配置使用 `consistentlee/daoyingtv-web` 和 `consistentlee/daoyingtv-api`。如果尚未发布新镜像，用基础配置从源码构建，或使用 `docker compose -f docker-compose.prod.yml up -d --build` 构建生产配置。

新部署使用独立的 Redis 缓存命名空间，首次访问会重新填充缓存，无需清空 Redis。浏览器中的旧收藏、观看记录和站点设置不会自动迁移。

在仓库根目录的 Compose `.env` 中可填写两份 Compose 已引用的 `TMDB_ENABLED`、`TMDB_API_TOKEN` 和 `TMDB_BASE_URL`。如果要在容器里启用 AI 总结，需要通过 Compose 覆盖文件或 `backend.environment` 显式传入 `LLM_API_KEY`、`LLM_MODEL`，以及可选的 `LLM_BASE_URL`；仅写进 Compose `.env` 不会自动传给容器。

## 📂 项目结构

```text
apps/
  backend/    Hono：配置状态、CMS 代理、TMDB、跨源匹配、AI 总结
  frontend/   Vite + React 19 + Ant Design 6：路由、界面、播放器、浏览器状态
  desktop/    Electron 桌面壳、内置 API 协议和安装包配置
  android/    Kotlin / Compose for TV + Media3 原生电视客户端
packages/
  shared/     @daoyingtv/shared：共用 API 路径、响应码和类型
```

## 🛠️ 常用命令

```bash
pnpm typecheck      # 前端、后端和桌面端类型检查
pnpm lint           # 工作区 ESLint
pnpm format:check
pnpm build          # 构建 Web 和后端，不生成桌面安装包或 APK
```

参与开发请看 [贡献指南](./CONTRIBUTING.md) 和 [仓库开发约定](./AGENTS.md)。

下载安装包请前往 [GitHub Releases](https://github.com/consistent-k/DaoYingTV/releases)；维护者发布流程见 [发布指南](./.github/RELEASING.md)。

## 🚨 使用说明与免责声明

倒映TV 不内置视频源、不托管影片，也不提供播放授权。请仅配置有权访问的来源。项目代码采用 [MIT 许可证](./LICENSE)，该许可不授予使用第三方影片及其资料的权利。

[完整声明](./packages/shared/assets/legal/disclaimer.zh-CN.json)与 Web、桌面端和 Android TV 内展示的文案相同。
