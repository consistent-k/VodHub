# 倒映TV 发布流程

工作流合入 `main` 后，在 GitHub Actions 选择 **Package Release**。本流程不会自动发布 Release，也不会自动更新已安装的客户端。

## 试打包

不勾选 `create_draft`。留空 `tag` 时构建所选分支；也可选择已有版本 tag。Windows x64 产出安装版和便携版，macOS 产出 Apple Silicon / Intel 的 DMG 与 ZIP，Android TV 产出独立的 debug APK（`com.daoyingtv.tv.debug`）。产物只放在当次 Actions 的 Artifacts。macOS 试包未公证，不能当作正式分发包。

## 创建正式 Release 草稿

1. 让版本变更进入 `main`，统一根、桌面和 TV 版本号，并递增 TV 的 `versionCode`。给包含本发布流程的目标提交打一个尚未发过的稳定 tag，例如 `v1.0.0`。
2. 在仓库设置中配置 `release` Environment，建议限制为 `main` 并按需增加审批。不要把签名文件或密码放进代码库。
3. 在 `main` 启动 **Package Release**，输入已有 tag 并勾选 `create_draft`。各平台构建都通过才会创建草稿，并附带 `SHA256SUMS.txt`。已存在同名 Release 时不会覆盖。
4. 从草稿下载安装、实机验证，检查发行说明后在 GitHub 手动点 **Publish release**。现有 Docker Image 工作流从已发布的稳定版构建 Web/API 镜像；安装包工作流不会直接推 Docker Hub。

### `release` Environment 配置

| 类型 | 名称 | 用途 |
| --- | --- | --- |
| Secret | `ANDROID_KEYSTORE_BASE64` | 长期使用的正式 keystore，base64 编码 |
| Secret | `ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD` | Android 签名凭据 |
| Variable | `ANDROID_SIGNING_CERT_SHA256` | 正式 APK 签名证书的 SHA-256 指纹，可带冒号 |
| Secret | `MAC_CSC_LINK`、`MAC_CSC_KEY_PASSWORD` | Developer ID Application 证书的 base64 P12 与密码 |
| Secret | `APPLE_ID`、`APPLE_APP_SPECIFIC_PASSWORD`、`APPLE_TEAM_ID` | Apple 公证凭据 |

缺少签名或公证配置时仍可试打包，不会产出正式草稿。Windows 目前没有 Authenticode 签名，分发时可能出现 SmartScreen 提示。此阶段不生成自动更新清单。

Android 正式发布后，后续 APK 要使用同一签名证书和包名 `com.daoyingtv.tv`，并递增 `versionCode`。如果电视上已装了用另一张证书签名的同包名测试版，先备份能导出的数据，再由用户决定是否卸载旧包。不能覆盖时不要自动卸载或清空应用数据。
