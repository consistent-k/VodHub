package com.daoyingtv.tv.ui

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.tv.material3.Text
import com.daoyingtv.tv.R
import com.daoyingtv.tv.TvModel
import com.daoyingtv.tv.data.MAX_SOURCE_BYTES
import com.daoyingtv.tv.data.SourceSubscription
import com.daoyingtv.tv.data.TvSource
import com.daoyingtv.tv.data.TvPlaybackRates
import com.daoyingtv.tv.playback.rateLabel
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private enum class SettingsTab(val title: String) {
    Sources("视频源"),
    Playback("播放偏好"),
    Appearance("外观"),
    About("关于")
}

@Composable
internal fun SettingsPage(model: TvModel, entry: FocusRequester) {
    val p = web
    var tab by remember { mutableStateOf(SettingsTab.Sources) }
    var server by remember(model.serverInput) { mutableStateOf(model.serverInput) }
    var servicePassword by remember { mutableStateOf("") }
    val keyboard = LocalSoftwareKeyboardController.current
    var editing by remember { mutableStateOf(false) }
    var editingSource by remember { mutableStateOf<TvSource?>(null) }
    var remove by remember { mutableStateOf<TvSource?>(null) }
    var subscriptionToRemove by remember { mutableStateOf<SourceSubscription?>(null) }
    var showSubscription by remember { mutableStateOf(false) }
    var showImportUrl by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val importFile = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) scope.launch {
            try {
                val json = withContext(Dispatchers.IO) {
                    val input = context.contentResolver.openInputStream(uri) ?: error("open")
                    input.use {
                        val output = java.io.ByteArrayOutputStream()
                        val buffer = ByteArray(8192)
                        while (true) {
                            val n = it.read(buffer)
                            if (n < 0) break
                            if (output.size() + n > MAX_SOURCE_BYTES) throw IllegalArgumentException("size")
                            output.write(buffer, 0, n)
                        }
                        output.toString(Charsets.UTF_8.name())
                    }
                }
                model.importSourceJson(json)
            } catch (e: CancellationException) { throw e }
            catch (_: IllegalArgumentException) { model.showSourceFeedback("来源清单最多 1 MB") }
            catch (_: Exception) { model.showSourceFeedback("无法读取选择的来源文件") }
        }
    }
    val exportFile = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        if (uri != null) scope.launch {
            try {
                val json = model.exportSources()
                withContext(Dispatchers.IO) {
                    val output = context.contentResolver.openOutputStream(uri, "wt") ?: error("open")
                    output.use { it.write(json.toByteArray(Charsets.UTF_8)) }
                }
                model.showSourceFeedback("已导出本地视频源")
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { model.showSourceFeedback("无法保存来源文件") }
        }
    }
    // Keep the viewport away from the lower edge even while remote focus scrolls the list.
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(bottom = 12.dp),
        contentPadding = PagePadding,
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item("settings-heading") { PageHeading("设置", "管理服务、视频源和这台电视上的观看体验。") }
        item("settings-tabs") {
            Column {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    SettingsTab.entries.forEachIndexed { i, item ->
                        UnderlineTab(item.title, tab == item, if (i == 0) Modifier.focusRequester(entry) else Modifier) { tab = item }
                    }
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(p.border))
            }
        }
        if (tab == SettingsTab.Sources) {
            if (model.sources.isEmpty()) item("sources-empty") {
                InfoPanel {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        PageHeading("暂无视频源", "添加、导入或订阅你有权访问的 CMS 视频源。", Modifier.weight(1f))
                        WebAction("添加视频源", { editingSource = null; editing = true })
                    }
                }
            }
            item("server") {
                InfoPanel {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(stringResource(R.string.service_title, stringResource(R.string.app_name)), color = p.text, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                        Text("请填写这台电视可访问的 HTTP 或 HTTPS 地址，公网建议使用 HTTPS。", color = p.secondary, fontSize = 13.sp)
                        val expectsPassword = model.needsServicePassword && server.trim() == model.serverInput
                        val submit = {
                            keyboard?.hide()
                            model.connect(server, servicePassword.takeIf { expectsPassword && it.isNotEmpty() })
                            servicePassword = ""
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            WebField("https://tv.example.com", server, { server = it; servicePassword = "" }, Modifier.weight(1f), KeyboardType.Uri, onSubmit = submit)
                            WebAction(if (model.busy) "正在连接…" else if (expectsPassword) "验证并连接" else "连接服务", submit,
                                enabled = !model.busy && (!expectsPassword || servicePassword.isNotEmpty()))
                        }
                        if (expectsPassword) {
                            if (server.trim().startsWith("http://", ignoreCase = true)) {
                                Text("HTTP 不会加密密码和会话，建议只在可信网络内使用。", color = p.secondary, fontSize = 13.sp)
                            }
                            WebField("站点访问密码", servicePassword, { servicePassword = it }, type = KeyboardType.Password, onSubmit = submit)
                        }
                        model.error?.let { Text(it, color = p.error, fontSize = 13.sp) }
                    }
                }
            }
            item("subscriptions") {
                InfoPanel {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                            PageHeading("远程订阅", "保存订阅链接，需要时手动刷新源清单。", Modifier.weight(1f))
                            WebAction("添加订阅", { showSubscription = true })
                        }
                        model.subscriptions.forEach { sub ->
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text(sub.name, color = p.text, modifier = Modifier.weight(1f))
                                WebAction("刷新", { model.refreshSubscription(sub) }, enabled = !model.busy)
                                WebAction("移除", { subscriptionToRemove = sub }, look = ButtonLook.Danger)
                            }
                        }
                    }
                }
            }
            item("source-transfer") {
                InfoPanel {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        PageHeading("导入与导出", "兼容 Web 的视频源 JSON。导入只合并一次，不会创建订阅或覆盖现有清单。")
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            WebAction("导入文件", {
                                runCatching { importFile.launch(arrayOf("application/json", "text/plain")) }
                                    .onFailure { model.showSourceFeedback("此设备没有文件选择器，可改用从链接一次性导入") }
                            }, look = ButtonLook.Primary)
                            WebAction("从链接一次性导入", { showImportUrl = true })
                            WebAction("导出本地源", {
                                runCatching { exportFile.launch("video-sources-export.json") }
                                    .onFailure { model.showSourceFeedback("此设备没有可用的文件保存器") }
                            }, enabled = model.sources.any { it.subscriptionId == null })
                        }
                        model.sourceFeedback?.let { Text(it, color = p.secondary, fontSize = 13.sp) }
                    }
                }
            }
            if (model.sources.isNotEmpty()) item("sources-toolbar") {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    PageHeading("视频源", "添加你自己的 CMS 视频源。", Modifier.weight(1f))
                    WebAction("检测启用源", { model.checkSources() }, enabled = model.enabledSources.isNotEmpty() && model.connected)
                    WebAction("添加视频源", { editingSource = null; editing = true })
                }
            }
            itemsIndexed(model.sources, key = { _, source -> source.id }) { index, source ->
                InfoPanel {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text((index + 1).toString() + ". " + source.name, color = p.text, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                                Text(listOfNotNull(source.url.host, if (source.subscriptionId != null) "订阅" else null,
                                    model.sourceHealth[source.id]).joinToString(" · "), color = p.secondary, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                            WebAction(if (model.activeSource?.id == source.id) "当前来源" else "设为当前", { model.pickSource(source.id) },
                                look = if (model.activeSource?.id == source.id) ButtonLook.Selected else ButtonLook.Outline, enabled = source.enabled)
                            WebAction(if (source.enabled) "停用" else "启用", { model.toggleSource(source.id) })
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                            WebAction("上移", { model.moveSource(source.id, -1) }, enabled = index > 0)
                            WebAction("下移", { model.moveSource(source.id, 1) }, enabled = index < model.sources.lastIndex)
                            WebAction("检测", { model.checkSources(source) }, enabled = model.connected)
                            if (source.subscriptionId == null) {
                                WebAction("编辑", { editingSource = source; editing = true })
                                WebAction("移除", { remove = source }, look = ButtonLook.Danger)
                            }
                        }
                    }
                }
            }
        }
        if (tab == SettingsTab.Playback) item("playback") {
            InfoPanel {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    PageHeading("播放偏好", "看完退出后保留续播位置；全屏时用遥控器控制播放。")
                    Text("自动播放下一集", color = p.text, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        WebAction("开启", { model.changeAutoNext(true) }, look = if (model.autoNext) ButtonLook.Selected else ButtonLook.Outline)
                        WebAction("关闭", { model.changeAutoNext(false) }, look = if (!model.autoNext) ButtonLook.Selected else ButtonLook.Outline)
                    }
                    Text("默认播放速度", color = p.text, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        TvPlaybackRates.forEach { rate ->
                            WebAction(rateLabel(rate), { model.changeRate(rate) }, look = if (rate == model.rate) ButtonLook.Selected else ButtonLook.Outline)
                        }
                    }
                    Text("首页自动轮播", color = p.text, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        WebAction("开启", { model.changeAutoplay(true) }, look = if (model.autoplay) ButtonLook.Selected else ButtonLook.Outline)
                        WebAction("关闭", { model.changeAutoplay(false) }, look = if (!model.autoplay) ButtonLook.Selected else ButtonLook.Outline)
                    }
                }
            }
        }
        if (tab == SettingsTab.Appearance) item("appearance") {
            InfoPanel {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    PageHeading("外观", "与网页版使用相同的两套主题，选择适合当前房间的亮度。")
                    Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                        WebAction("浅色", { model.changeTheme(false) }, look = if (!model.dark) ButtonLook.Selected else ButtonLook.Outline)
                        WebAction("深色", { model.changeTheme(true) }, look = if (model.dark) ButtonLook.Selected else ButtonLook.Outline)
                    }
                }
            }
        }
        if (tab == SettingsTab.About) item("about") { AboutSettings() }
    }
    if (showSubscription || showImportUrl) {
        val subscribing = showSubscription
        fun close() { showSubscription = false; showImportUrl = false }
        var name by remember(subscribing) { mutableStateOf("") }
        var address by remember(subscribing) { mutableStateOf("") }
        TvDialog(if (subscribing) "添加远程订阅" else "从链接一次性导入", ::close) {
            if (subscribing) WebField("订阅名称（可选）", name, { name = it }, Modifier.fillMaxWidth())
            WebField("HTTPS JSON 清单地址", address, { address = it }, Modifier.fillMaxWidth(), KeyboardType.Uri)
            TvDialogActions {
                WebAction("取消", ::close)
                WebAction(if (subscribing) "添加并同步" else "合并导入", {
                    keyboard?.hide()
                    if (subscribing) model.subscribe(name, address) else model.importSourceUrl(address)
                    close()
                }, enabled = address.isNotBlank())
            }
        }
    }
    subscriptionToRemove?.let { row ->
        ConfirmTvAction("移除「" + row.name + "」？", "将移除该订阅导入的源，其他来源和观看记录不变。",
            "移除", { subscriptionToRemove = null }) {
            model.removeSubscription(row.id)
            subscriptionToRemove = null
        }
    }
    if (editing) {
        val original = editingSource
        var name by remember(original) { mutableStateOf(original?.name.orEmpty()) }
        var address by remember(original) { mutableStateOf(original?.url?.toString().orEmpty()) }
        var invalid by remember(original) { mutableStateOf(false) }
        SettingsDialog(if (original == null) "添加视频源" else "编辑视频源", { editing = false }) {
            WebField("来源名称", name, { name = it }, Modifier.fillMaxWidth())
            WebField("CMS 视频源地址", address, { address = it }, Modifier.fillMaxWidth(), KeyboardType.Uri)
            if (invalid) Text("请填写有效的 CMS 视频源地址", color = p.error)
            TvDialogActions {
                WebAction("取消", { editing = false })
                WebAction("保存", {
                    if (model.saveSource(original?.id, name, address)) { keyboard?.hide(); editing = false }
                    else invalid = true
                })
            }
        }
    }
    remove?.let { source ->
        ConfirmTvAction("移除视频源", "移除「" + source.name + "」后，它不会再出现在搜索中。",
            "移除", { remove = null }) {
            model.removeSource(source.id)
            remove = null
        }
    }
}

@Composable
private fun SettingsDialog(title: String, close: () -> Unit, content: @Composable () -> Unit) {
    val p = web
    Dialog(onDismissRequest = close) {
        Column(Modifier.widthIn(min = 350.dp, max = 500.dp).background(p.panel, RoundedCornerShape(13.dp))
            .border(1.dp, p.border, RoundedCornerShape(13.dp)).padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            PageHeading(title)
            content()
        }
    }
}
