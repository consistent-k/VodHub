package com.daoyingtv.tv.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.tv.material3.Text
import com.daoyingtv.tv.Screen
import com.daoyingtv.tv.TvModel
import com.daoyingtv.tv.data.HistoryEntry
import com.daoyingtv.tv.data.WatchStatus
import kotlinx.coroutines.android.awaitFrame
import kotlinx.coroutines.launch

@Composable
internal fun LibraryPage(model: TvModel, entry: FocusRequester) {
    val history = model.screen == Screen.History
    val section = model.screen.name
    val list = rememberLazyListState()
    val nav = NavTarget.current
    var manage by remember(section) { mutableStateOf(false) }
    var selection by remember(section) { mutableStateOf(emptySet<String>()) }
    var filter by remember(section) { mutableStateOf<WatchStatus?>(null) }
    var updated by remember(section) { mutableStateOf(false) }
    var confirm by remember(section) { mutableStateOf<Pair<String, () -> Unit>?>(null) }
    var changeStatus by remember(section) { mutableStateOf(false) }
    val records = remember(model.history) { model.history.associateBy { it.card.key } }
    val favorites = model.favorites.filter { filter == null || it.status == filter }
        .sortedByDescending { if (updated) it.changedAt else it.addedAt }
    val cards = if (history) model.history.map(HistoryEntry::card) else favorites.map {
        it.card.copy(note = it.status.title)
    }
    val selected = selection.intersect(cards.mapTo(hashSetOf()) { it.key })
    val p = web

    val scope = rememberCoroutineScope()
    fun focusTools() {
        scope.launch {
            list.scrollToItem(0)
            awaitFrame()
            runCatching { entry.requestFocus() }
        }
    }
    val firstRowModifier = if (history) Modifier.onPreviewKeyEvent {
        if (it.key != Key.DirectionUp || it.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
        // Use the neutral action rather than moving from a poster directly to Clear History.
        focusTools()
        true
    } else Modifier

    BackHandler(manage && confirm == null && !changeStatus) {
        manage = false
        selection = emptySet()
        focusTools()
    }
    LazyColumn(state = list, modifier = Modifier.fillMaxSize(), contentPadding = PagePadding, verticalArrangement = Arrangement.spacedBy(13.dp)) {
        item("heading") {
            PageHeading(if (history) "观看记录" else "收藏夹", if (history) "管理这台电视的观看记录和续播位置。" else "已收藏 " + model.favorites.size + " 部作品，按观看状态整理片单。")
        }
        item("tools") {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (!history) Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                    (listOf<WatchStatus?>(null) + WatchStatus.entries).forEach { status ->
                        WebAction(status?.title ?: "全部", { filter = status; selection = emptySet() },
                            look = if (status == filter) ButtonLook.Selected else ButtonLook.Outline)
                    }
                    WebAction(if (updated) "最近更新 ▾" else "最近收藏 ▾", { updated = !updated })
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (cards.isNotEmpty()) {
                        WebAction(if (manage) "完成" else "管理", {
                            manage = !manage
                            selection = emptySet()
                        }, Modifier.focusRequester(entry), if (manage) ButtonLook.Selected else ButtonLook.Outline)
                        if (history) WebAction("清空记录", {
                            confirm = "清空全部观看记录？" to { model.clearWatchRecords(); manage = false; selection = emptySet() }
                        }, look = ButtonLook.Danger)
                        if (manage && !history) {
                            WebAction(if (selected.size == cards.size) "取消全选" else "全选当前列表", {
                                selection = if (selected.size == cards.size) emptySet() else cards.mapTo(hashSetOf()) { it.key }
                            })
                            WebAction("设为…", { changeStatus = true }, enabled = selected.isNotEmpty())
                            WebAction("删除所选（" + selected.size + "）", {
                                confirm = ("删除选中的 " + selected.size + " 部收藏？") to {
                                    model.removeFavorites(selected)
                                    selection = emptySet()
                                }
                            }, look = ButtonLook.Danger, enabled = selected.isNotEmpty())
                        }
                    } else WebAction("去发现", model::home, Modifier.focusRequester(entry), ButtonLook.Primary, Glyph.Compass)
                    if (history && manage && cards.isNotEmpty()) Text("选择一张海报即可删除该条记录", color = p.secondary, fontSize = 13.sp)
                }
            }
        }
        if (cards.isEmpty()) {
            item { StatusPanel(if (history) "还没有观看记录" else if (filter != null) "这个分类还没有影片" else "还没有收藏作品") }
        } else posters(cards, section, model.focusKey.takeUnless { manage }, nav,
            progress = { if (history) records[it.key]?.fraction() else null },
            selection = if (manage && !history) selected else null,
            firstRowModifier = firstRowModifier) { card, key ->
                when {
                    manage && history -> confirm = ("删除「" + card.title + "」的观看记录？") to { model.removeWatchRecord(card) }
                    manage -> selection = if (card.key in selected) selected - card.key else selected + card.key
                    else -> model.open(card, records[card.key].takeIf { history }, key)
                }
            }
    }
    RestoreGrid(list, cards, section, model.focusKey.takeUnless { manage }, 2)

    confirm?.let { (question, act) ->
        ConfirmTvAction(
            question, if (history) "同时移除对应的续播位置，不影响收藏。" else "只移除收藏，不影响观看记录。",
            if (question.startsWith("清空")) "清空" else "删除", { confirm = null }
        ) {
            act()
            confirm = null
            focusTools()
        }
    }
    if (changeStatus) {
        TvDialog("批量修改观看状态", { changeStatus = false }) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                WatchStatus.entries.forEach { status ->
                    WebAction(status.title, { model.changeWatchStatus(selected, status); selection = emptySet(); changeStatus = false })
                }
            }
        }
    }
}

@Composable
internal fun ConfirmTvAction(question: String, description: String, label: String, cancel: () -> Unit, confirm: () -> Unit) {
    val initial = remember { FocusRequester() }
    TvDialog(question, cancel) {
        Text(description, color = web.secondary, fontSize = 14.sp)
        TvDialogActions {
            WebAction("取消", cancel, Modifier.focusRequester(initial))
            WebAction(label, confirm, look = ButtonLook.Danger)
        }
        LaunchedEffect(initial) { awaitFrame(); runCatching { initial.requestFocus() } }
    }
}

@Composable
internal fun TvDialogActions(content: @Composable () -> Unit) {
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End)
    ) { content() }
}

@Composable
internal fun TvDialog(title: String, close: () -> Unit, content: @Composable () -> Unit) {
    val p = web
    val shape = RoundedCornerShape(13.dp)
    Dialog(onDismissRequest = close) {
        Column(Modifier.widthIn(min = 360.dp, max = 545.dp).background(p.panel, shape)
            .border(1.dp, p.border, shape).padding(19.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            PageHeading(title)
            content()
        }
    }
}
