# 倒映TV · Android TV

独立的 Kotlin / Compose for TV + Media3 客户端，使用倒映TV 的 Hono 服务。界面参考 Web 的顶栏、侧边导航、深浅主题、发现轮播、竖版海报、搜索中心、影片详情和设置分区；焦点、返回和播放控制适配遥控器。

配置多个 CMS 源后可按来源浏览和搜索。如果服务已启用 TMDB，可浏览分类片库、查看作品资料并匹配播放源。TV 默认深色，手动选择的主题会保留。收藏、观看记录和续播保存在电视本机，不与 Web 自动同步。无内置视频源、不在电视运行后端；Android 手机和 iOS 不属于这个 Gradle 工程。

支持记录单条删除/清空、收藏状态与批量管理、倍速/连播、分类条件、Web 来源 JSON 导入导出和订阅手动刷新。AI 总结只由用户手动生成。在「设置 → 关于」可查看应用版本及「使用说明与免责声明」；选中 GitHub 图标即可打开仓库地址弹窗。选择「检查更新」可查看 GitHub Releases 上可下载的更新，不会自动安装。

## 本地构建

需要 JDK 17、Android SDK Platform 36、Build Tools 和 ADB。最低支持 API 23，不代表所有同版本设备都已验证。设置 `ANDROID_HOME`，或在 `apps/tv/local.properties` 配置 `sdk.dir`。

```bash
cd apps/tv
./gradlew :app:testDebugUnitTest :app:lintDebug :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

发布包 ID 是 `com.daoyingtv.tv`，调试包是 `com.daoyingtv.tv.debug`。两者包名不同，可以同时安装。

打开「倒映TV」，填写设备可访问的服务地址和你自己的 CMS 源。不要填 Mac 的 127.0.0.1。服务地址支持 HTTP 和 HTTPS，无需预先配置域名；公网部署建议使用 HTTPS。TMDB 在后端启用，电视端不需要填写 TMDB Token；服务配置见 [README 的后端配置](../../README.md#后端配置)。

连接开启了站点鉴权的服务时，按提示输入站点密码，不区分部署方式。HTTP 也可以连接，但密码和令牌在传输时不会加密，建议仅在可信网络使用 HTTP，公网请用 HTTPS。电视只保存加密的登录令牌，不保存密码；令牌过期时回到「连接服务」重新验证。

直接访问视频、图片和订阅等第三方地址仍要求 HTTPS。开发时若要测试这些资源的 HTTP 地址，可用 Gradle 属性 `daoyingtv.debugHttpOrigin` 指定单一、带显式端口的调试 origin，例如 `-Pdaoyingtv.debugHttpOrigin=http://192.168.1.8:41410`。该额外例外只对调试包生效，不需要用它配置倒映TV 服务地址。

诊断时可用 adb logcat -s DaoYingTV 观察首帧、播放状态、seek 和释放；日志不会记录片源 URL。实体遥控器、HLS/MP4、宿主可达性和厂商启动器应分别验证。
