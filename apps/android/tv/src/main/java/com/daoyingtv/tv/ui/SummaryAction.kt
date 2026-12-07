package com.daoyingtv.tv.ui

import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import com.daoyingtv.tv.TvModel
import com.daoyingtv.tv.data.Detail
import com.daoyingtv.tv.data.DaoYingException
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
    var text by remember { mutableStateOf("") }
    var complete by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    TvDialog("AI 总结", close) {
        Text(detail.title + " · 根据片源简介生成，仅供参考。", color = p.secondary, fontSize = 14.sp)
        if (busy) Text("正在生成…", color = p.secondary, fontSize = 14.sp)
        error?.let { Text(it, color = p.error, fontSize = 14.sp) }
        if (text.isNotEmpty()) SummaryContent(text)
        TvDialogActions {
            WebAction(if (busy) "停止并关闭" else "关闭", close)
            if (!complete) WebAction(if (error == null) "生成总结" else "重试", {
                if (!busy) {
                    busy = true
                    error = null
                    text = ""
                    scope.launch {
                        try {
                            model.summarize(detail) { text = it }
                            complete = true
                        }
                        catch (e: CancellationException) { throw e }
                        catch (e: DaoYingException) { error = e.message }
                        catch (_: Exception) { error = "未能生成总结，请检查服务配置后重试" }
                        finally { busy = false }
                    }
                }
            }, enabled = !busy)
        }
    }
}


@Composable
private fun SummaryContent(text: String) {
    val p = web
    val scroll = rememberScrollState()
    val scope = rememberCoroutineScope()
    val canScroll = scroll.maxValue in 1 until Int.MAX_VALUE
    var focused by remember { mutableStateOf(false) }
    Box(
        Modifier.fillMaxWidth().heightIn(max = 230.dp)
            .onFocusChangedCompat { focused = it }
            .onKeyEvent {
                if (it.type != KeyEventType.KeyDown || !canScroll) return@onKeyEvent false
                val step = (scroll.viewportSize / 2).coerceAtLeast(1)
                val target = when (it.key) {
                    Key.DirectionUp -> (scroll.value - step).coerceAtLeast(0)
                    Key.DirectionDown -> (scroll.value + step).coerceAtMost(scroll.maxValue)
                    else -> return@onKeyEvent false
                }
                if (target == scroll.value) return@onKeyEvent false
                scope.launch { scroll.scrollTo(target) }
                true
            }
            .focusable(enabled = canScroll)
            .drawWithContent {
                drawContent()
                if (canScroll) {
                    val width = 3.dp.toPx()
                    val x = size.width - width
                    val thumbHeight = (size.height * size.height / (size.height + scroll.maxValue))
                        .coerceIn(minOf(24.dp.toPx(), size.height), size.height)
                    val y = (size.height - thumbHeight) * (scroll.value.toFloat() / scroll.maxValue)
                    val radius = CornerRadius(width / 2)
                    drawRoundRect(p.border, Offset(x, 0f), Size(width, size.height), radius)
                    drawRoundRect(if (focused) p.focus else p.secondary, Offset(x, y), Size(width, thumbHeight), radius)
                }
            }
    ) {
        Text(text, Modifier.fillMaxWidth().padding(end = 12.dp).verticalScroll(scroll),
            color = p.text, fontSize = 15.sp, lineHeight = 23.sp)
    }
}
