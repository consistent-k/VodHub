# VodHub Android TV

独立的 Kotlin / Compose for TV + Media3 客户端，使用已有 VodHub Hono 服务。界面参考 Web 的顶栏、侧边导航、深浅主题、发现轮播、竖版海报、搜索中心、影片详情和设置分区；焦点、返回和播放控制适配遥控器。

配置多个 CMS 源后可按来源浏览和搜索。如果服务已启用 TMDB，可浏览分类片库、查看作品资料并匹配播放源。TV 默认深色，手动选择的主题会保留。收藏、观看记录和续播保存在电视本机，不与 Web 自动同步。无内置视频源、不在电视运行后端；Android 手机和 iOS 不属于这个 Gradle 工程。

0.3.0 增加记录单条删除/清空、收藏状态与批量管理、倍速/连播、分类条件、Web 来源 JSON 导入导出和订阅手动刷新。AI 总结只由用户手动生成。

## 本地构建

需要 JDK 17、Android SDK Platform 36、Build Tools 和 ADB。最低安装目标为 API 23，不等于所有 API 23 设备都已验证。安装 SDK 后设置 ANDROID_HOME（或在本机 local.properties 指定 sdk.dir）。

    cd apps/android
    ./gradlew :tv:assembleDebug
    adb install -r tv/build/outputs/apk/debug/tv-debug.apk

打开 VodHub 影视，填写设备可访问的 VodHub 服务地址和你自己的 CMS 源。不要填 Mac 的 127.0.0.1。首版面向独立部署的 HTTPS VodHub 服务。

开发时确需 HTTP 时，通过 Gradle 属性 vodhub.debugHttpOrigin 指定单一、带显式端口的测试 origin，例如 -Pvodhub.debugHttpOrigin=http://192.168.1.8:41410。这个 origin 必须是受控的调试服务；不要在那里放真实密钥。只有 debug APK 使用该配置，发布包仍不允许明文。视频及图片的连接和重定向也遵守相同约束。

诊断时可用 adb logcat -s VodHubTV 观察首帧、播放状态、seek 和释放；日志不会记录片源 URL。实体遥控器、HLS/MP4、宿主可达性和厂商启动器应分别验证。
