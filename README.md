<div align="center">
    <h1>🎬 倒映TV · DaoYingTV</h1>
    <p>自托管的 CMS 视频源聚合与 TMDB 片库浏览</p>
</div>

倒映TV 把你自行配置的 CMS 视频源和可选的 TMDB 片库放在同一个观影界面里。项目本身不内置视频源；TMDB 提供的是影片资料，不提供播放地址。

## ✨ 功能

- 🎬 **发现影片**：浏览自选 CMS 源；启用 TMDB 后，可按热门和分类找片，再匹配播放源。
- 🔍 **统一搜索**：跨源搜索并合并同片结果，也可只搜当前来源或查 TMDB 片库。
- ⚙️ **视频源管理**：添加、检测、排序、批量导入导出，支持远程订阅。
- ▶️ **播放和个人片库**：倍速、续播、收藏、观看记录和本地备份，不自动跨设备同步。
- 🎨 **浅色和深色**：可在设置切换，Android TV 默认深色。
- 🤖 **可选 AI 总结**：在有简介的 CMS 详情页手动触发，不会自动调用模型。

## 🚀 安装与使用

- 🖥️ **桌面版**：从 [GitHub Releases](https://github.com/consistent-k/DaoYingTV/releases) 下载对应平台的安装包。桌面版内置 API，不需要另开服务。
- 📺 **Android TV**：按 [TV 指南](./apps/tv/README.md) 安装，包括 [用 Agent 安装](#用-agent-安装到-android-tv)。打开后填写电视可访问的倒映TV 服务地址。

在「设置 → 视频源」添加你有权访问的 CMS 源。想开启 TMDB 或 AI 总结，见 [可选后端配置](#后端配置)。

### Vercel

<a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fconsistent-k%2FDaoYingTV&amp;project-name=daoyingtv&amp;repository-name=DaoYingTV"><img src="https://vercel.com/button" alt="部署到 Vercel"></a>

登录 Vercel 并按提示创建项目。默认用仓库根目录，选 Vite、Node.js 24；根目录的 [`vercel.json`](./vercel.json) 会构建 Web 和 Hono API，同一个 Vercel 项目、同一个域名，不需要另配后端地址。部署时不必填写环境变量。按需配置站点密码、TMDB 或 AI，并重新部署使配置生效。

> 不配置站点密码时，用户无需登录，CMS 搜索、播放源匹配和已配置的 TMDB、AI 总结照常使用。公开部署时访客也能使用你配置的 API 额度；如果只想自己用，建议开启站点密码。HTTPS 由 Vercel 提供。

### Docker Compose

<a href="./docker-compose.prod.yml"><img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&amp;logo=docker&amp;logoColor=white" alt="Docker Compose 部署"></a>

在服务器的一个新目录执行。不用克隆项目，也不用构建镜像：

```bash
curl -fsSLo docker-compose.prod.yml https://raw.githubusercontent.com/consistent-k/DaoYingTV/main/docker-compose.prod.yml
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d --no-build
```

默认从 Docker Hub 拉取 [Web](https://hub.docker.com/r/consistentlab/daoyingtv-web/tags) 和 [API](https://hub.docker.com/r/consistentlab/daoyingtv-api/tags) 镜像，并启动 Redis。Web 默认只监听服务器本机的 [http://127.0.0.1:3000](http://127.0.0.1:3000)，远程访问需配置反向代理。升级时在同一目录重跑后两条命令。

### 后端配置

<details>
<summary>站点验证、TMDB、AI 总结、Redis 与部署检查</summary>

本地开发将变量写入 `apps/backend/.env`；Vercel 将变量填到项目的 Environment Variables。Docker 在 Compose 同目录的 `.env` 中读取站点鉴权和 TMDB 变量；AI 变量需通过 Compose 覆盖文件或 `backend.environment` 显式传入容器。不要提交密钥。

| 环境变量 | 用途 |
| --- | --- |
| `DAOYINGTV_SITE_PASSWORD` | 由部署者设置的站点密码，长度为 12–256 个 UTF-16 代码单元（有些字符，如部分表情，会占两个代码单元）。Web 和 TV 使用同一密码。 |
| `DAOYINGTV_AUTH_SECRET` | 独立的令牌签名密钥，至少 32 个字符；可用 `openssl rand -hex 32` 生成，不要与站点密码相同。 |
| `TMDB_ENABLED` | 设为 `true` 启用 TMDB。还需要提供下面的 Token。 |
| `TMDB_API_TOKEN` | TMDB API 访问令牌。 |
| `TMDB_BASE_URL` | 可选，默认 `https://api.themoviedb.org/3`。可换成同样以 `/3` 结尾的代理地址。 |
| `LLM_API_KEY`、`LLM_MODEL` | 可选，分别为 AI 总结的模型服务密钥和模型名，二者都要配置。 |
| `LLM_BASE_URL` | 可选，OpenAI 兼容接口的基础地址；不填则使用 `https://api.openai.com/v1`。 |
| `REDIS_URL`、`CACHE_TTL` | 可选，Redis 连接地址及缓存有效期（秒，默认 60）。 |
| `BANNED_KEYWORDS` | 可选，覆盖后端默认过滤词，多个词用英文逗号分隔。 |

使用 [Cloudflare Worker 示例](./cloudflare/tmdb-proxy.js)时，把 `TMDB_BASE_URL` 设置成 `https://你的Worker域名/3`。Token 仍由后端传入；该 Worker 只代理 API，海报和背景图仍由浏览器访问 `image.tmdb.org`。

- **站点验证**：Vercel、Docker 和本机开发使用同一套规则：同时配置站点密码与签名密钥即要求登录，两项都不填则免登录；只填一项或配置不合规时，受保护接口不会放行。HTTP 也能使用站点鉴权，但密码和会话不会加密，公网请使用 HTTPS。登录尝试有单实例限制；公开生产服务建议再设置平台侧分布式限流。密码变更后如需让所有会话立即失效，同时更换签名密钥。
- **Docker**：两种 Compose 部署都将后端日志保存到 Compose 文件同级的 `./logs`，控制台日志仍可用 `docker logs` 查看。API 默认仅监听 `127.0.0.1:8888`。绑定到公网前，请在外部反向代理配置访问保护。如果要从本地源码构建，在仓库根目录运行 `docker compose up -d --build`（基础配置不启动 Redis）。
- **Vercel**：如需跨实例共享缓存，配置外部 Redis；未配置时使用实例内存。日志输出到控制台；若关闭 Vercel 系统环境变量，显式设置 `DAOYINGTV_LOG_TO_FILE=false`。
- **验证**：刷新一个详情页，确认 `/api/daoyingtv/config` 返回 JSON，再实测搜索和匹配。启用 AI 时再测流式输出。封面和播放流仍由客户端直连。

</details>

### 用 Agent 安装到 Android TV

把下面这段发给有本机终端权限的 Agent，把设备占位符换成你自己的 ADB 地址或序列号：

```text
请克隆 https://github.com/consistent-k/DaoYingTV 到本地，按 apps/tv/README.md 检查环境。
按文档从源码构建 Android TV 调试 APK。
用 adb 连接我已开启调试并授权的 Android TV：<电视 IP:端口或 ADB 序列号>。只操作这个设备。
对已安装的同包名、同签名版本做覆盖安装，不清除数据。如果签名不一致、需要卸载或 TV 上弹出授权，请先告诉我。
安装后确认实际包名、版本号和应用能启动；不要改我的视频源或服务设置。
```

## 📸 界面展示

**发现首页 · 深色**

![倒映TV 深色发现首页：精选推荐与热门影片](./apps/frontend/docs/images/home.png)

**搜索中心 · 浅色 · 查片库（TMDB）**

![在 TMDB 片库中搜索《秒速五厘米》，对比 2007 年动画版和 2025 年真人版](./apps/frontend/docs/images/search.png)

**影片详情 · 《秒速五厘米》（2007）**

![《秒速五厘米》（2007）的影片详情、评分和作品资料](./apps/frontend/docs/images/play.png)

候选来源取决于已配置的视频源；同名影片可能有不同版本，选择前请核对年份。

## 💻 参与开发

本地启动、项目结构、API 示例和桌面打包见 [贡献指南](./CONTRIBUTING.md)，代码约定见 [AGENTS.md](./AGENTS.md)。

## 🚨 使用说明与免责声明

倒映TV 不内置视频源、不托管影片，也不提供播放授权。请仅配置有权访问的来源。项目代码采用 [MIT 许可证](./LICENSE)，该许可不授予使用第三方影片及其资料的权利。

[完整声明](./packages/shared/assets/legal/disclaimer.zh-CN.json)与 Web、桌面端和 Android TV 内展示的文案相同。
