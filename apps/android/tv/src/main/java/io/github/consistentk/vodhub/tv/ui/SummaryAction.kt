package io.github.consistentk.vodhub.tv.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import io.github.consistentk.vodhub.tv.TvModel
import io.github.consistentk.vodhub.tv.data.Detail
import io.github.consistentk.vodhub.tv.data.VodHubException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

@Composable
internal fun SummaryAction(model: TvModel, detail: Detail) {
    var open by remember(detail) { mutableStateOf(false) }
    WebAction("AI 总结", { open = true })
    if (open) SummaryDialog(model, detail) { open = false }
}

@Composable
private fun SummaryDialog(model: TvModel, detail: Detail, close: () -> Unit) {
    val scope = rememberCoroutineScope()
    val p = web
    var busy by remember { mutableStateOf(false) }
    var result by remember { mutableStateOf<String?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    TvDialog("AI 总结", close) {
        Text(detail.title + " · 根据片源简介生成，仅供参考。", color = p.secondary, fontSize = 14.sp)
        if (busy) Text("正在生成…", color = p.secondary, fontSize = 14.sp)
        error?.let { Text(it, color = p.error, fontSize = 14.sp) }
        result?.let { Text(it, Modifier.fillMaxWidth().heightIn(max = 230.dp).verticalScroll(rememberScrollState()),
            color = p.text, fontSize = 15.sp, lineHeight = 23.sp) }
        Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
            if (result == null) WebAction(if (error == null) "生成总结" else "重试", {
                if (!busy) {
                    busy = true
                    error = null
                    scope.launch {
                        try { result = model.summarize(detail) }
                        catch (e: CancellationException) { throw e }
                        catch (e: VodHubException) { error = e.message }
                        catch (_: Exception) { error = "未能生成总结，请检查服务配置后重试" }
                        finally { busy = false }
                    }
                }
            }, look = ButtonLook.Primary, enabled = !busy)
            WebAction(if (busy) "停止并关闭" else "关闭", close)
        }
    }
}
