package com.daoyingtv.tv.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import com.daoyingtv.tv.BuildConfig
import com.daoyingtv.tv.R
import com.daoyingtv.tv.data.PROJECT_REPOSITORY
import com.daoyingtv.tv.data.TvReleaseUpdates
import com.daoyingtv.tv.data.TvUpdate
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.android.awaitFrame
import org.json.JSONObject

private enum class AboutDialog { Repository, Update }

@Composable
internal fun AboutSettings() {
    val assets = LocalContext.current.assets
    val disclaimer = remember(assets) {
        assets.open("disclaimer.zh-CN.json").bufferedReader(Charsets.UTF_8).use { JSONObject(it.readText()) }
    }
    val paragraphs = disclaimer.getJSONArray("paragraphs")
    val repositoryButton = remember { FocusRequester() }
    val updateButton = remember { FocusRequester() }
    var dialog by remember { mutableStateOf<AboutDialog?>(null) }
    var returnFocus by remember { mutableStateOf<FocusRequester?>(null) }
    LaunchedEffect(dialog, returnFocus) {
        val target = returnFocus
        if (dialog == null && target != null) {
            awaitFrame()
            runCatching { target.requestFocus() }
            returnFocus = null
        }
    }
    fun closeDialog(button: FocusRequester) {
        returnFocus = button
        dialog = null
    }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        InfoPanel {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                PageHeading(stringResource(R.string.app_name), "版本 " + BuildConfig.VERSION_NAME, Modifier.weight(1f))
                WebAction("检查更新", { dialog = AboutDialog.Update }, Modifier.focusRequester(updateButton))
                WebAction("", { dialog = AboutDialog.Repository }, Modifier.focusRequester(repositoryButton), icon = Glyph.GitHub)
            }
        }
        InfoPanel {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(disclaimer.getString("title"), color = web.text, fontSize = 19.sp, fontWeight = FontWeight.SemiBold)
                for (index in 0 until paragraphs.length()) {
                    DisclaimerParagraph("${index + 1}. ${paragraphs.getString(index)}")
                }
            }
        }
    }
    when (dialog) {
        AboutDialog.Repository -> AboutInfoDialog("GitHub 开源仓库", { closeDialog(repositoryButton) }) {
            Text(PROJECT_REPOSITORY, color = web.text, fontSize = 16.sp, lineHeight = 23.sp)
        }
        AboutDialog.Update -> CheckUpdateDialog { closeDialog(updateButton) }
        null -> Unit
    }
}

@Composable
private fun AboutInfoDialog(title: String, close: () -> Unit, content: @Composable () -> Unit) {
    val closeButton = remember { FocusRequester() }
    TvDialog(title, close) {
        content()
        TvDialogActions { WebAction("关闭", close, Modifier.focusRequester(closeButton)) }
        LaunchedEffect(closeButton) { awaitFrame(); runCatching { closeButton.requestFocus() } }
    }
}

@Composable
private fun CheckUpdateDialog(close: () -> Unit) {
    var result by remember { mutableStateOf<TvUpdate?>(null) }
    var failed by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        try {
            result = TvReleaseUpdates.check(BuildConfig.VERSION_NAME)
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            failed = true
        }
    }
    AboutInfoDialog("检查更新", close) {
        val update = result
        val message = when {
            failed -> "无法检查更新。请确认电视能访问 GitHub 后重试。"
            update == null -> "正在检查正式版本…"
            update == TvUpdate.NoRelease -> "暂无可用的 Android TV 正式版。"
            update == TvUpdate.UpToDate -> "当前已是最新版本（${BuildConfig.VERSION_NAME}）。"
            update is TvUpdate.Available -> "发现新版本 ${update.version}（当前 ${BuildConfig.VERSION_NAME}）。请前往发布页下载 TV APK，手动安装。"
            else -> error("Unknown TV update state")
        }
        Text(message, color = web.text, fontSize = 16.sp, lineHeight = 23.sp)
        if (update is TvUpdate.Available) {
            Text(update.releaseUrl, color = web.secondary, fontSize = 15.sp, lineHeight = 22.sp)
        }
    }
}

@Composable
private fun DisclaimerParagraph(text: String) {
    val p = web
    val shape = RoundedCornerShape(6.dp)
    var focused by remember { mutableStateOf(false) }
    Text(
        text,
        modifier = Modifier.fillMaxWidth()
            .background(if (focused) p.elevated else Color.Transparent, shape)
            .border(1.dp, if (focused) p.secondary else Color.Transparent, shape)
            .onFocusChangedCompat { focused = it }
            .focusable()
            .padding(horizontal = 10.dp, vertical = 8.dp),
        color = p.text,
        fontSize = 16.sp,
        lineHeight = 24.sp
    )
}
