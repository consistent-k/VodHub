# 🤝 倒映TV 贡献指南

## 💻 开发前准备

使用 Node.js 24 或更新版本，以及根目录 `package.json` 固定的 pnpm 版本。初次启动、TMDB 和 AI 的配置见 [README](./README.md)；日常代码约定见 [AGENTS.md](./AGENTS.md)。仓库已更名为 [consistent-k/DaoYingTV](https://github.com/consistent-k/DaoYingTV)。已有克隆仍指向旧仓库名时，把本地 `origin` 更新到实际使用的新仓库或 Fork 地址。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

前端默认在 `http://127.0.0.1:3000`，后端默认在 `http://127.0.0.1:8888`。如果不改依赖，不需要更新锁文件。

只改桌面端时，用 `pnpm dev:desktop` 启动带内置 API 的 Electron，不需要另外运行 Web 服务。Android TV 不属于 pnpm 构建，环境与安装步骤见 [Android TV 指南](./apps/android/README.md)。

## 🎬 测试视频源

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

提交问题或测试样本时，优先给出最小、可公开的复现数据；不要附带私有源地址、订阅链接、真实播放地址或密钥。

## 🧪 提交前检查

```bash
pnpm lint
pnpm typecheck
pnpm format:check
pnpm build
```

- **前端**：检查受影响页面的桌面与手机布局、浅色和深色。如果改了搜索或列表，至少验证空状态、成功结果和相关的失败或重试状态。
- **后端**：运行 `pnpm --filter @daoyingtv/backend build`，并用本地请求验证具体接口。`pnpm typecheck` 覆盖前端、后端和桌面端，但不替代生产构建。
- **桌面端**：用 `pnpm dev:desktop` 验证站内导航和内置 API；修改打包、图标或应用标识时，验证目标平台的实际产物。
- **Android TV**：按 [Android TV 指南](./apps/android/README.md) 运行 Gradle 检查；涉及焦点、返回键和播放时，优先用实体遥控器验证。
- **AI 总结**：默认使用模拟响应验证生成、停止和重试，不需要个人模型密钥或付费调用。
- **文档**：检查链接和图片路径；如果界面变化影响已有截图，请更新相应图片，不要拍入个人收藏、浏览记录或私有配置。

需要自动修正格式时用 `pnpm lint:fix` 和 `pnpm format`。

## 📦 提交与 Pull Request

1. 从 `main` 创建分支，一次 PR 尽量只做一件事。
2. 检查 `git diff` 和 `git diff --cached`，只暂存属于这次变更的文件。按项目约定使用 `pnpm commit`。
3. 提交标题使用中文 Conventional Commits，如 `fix: 修正视频源搜索的空状态`。正文用 `- 路径：说明`。小改动可直接列文件；跨文件改动按相关目录或模块归组并说明原因，无需逐文件罗列。每行不超过 100 字符。
4. 向 `main` 发起 Pull Request，说明改动原因、影响范围和实际验证结果。界面变更附截图；涉及配置、兼容性或数据迁移时说明升级方法。没跑的检查请如实注明。

面向 `main` 的 GitHub Actions 检查 lint、类型、格式和 Web／后端生产构建，PR 还会校验提交消息。桌面安装包和 Android APK 不由这套 CI 验证。不要把本地未运行的检查写成已通过。
