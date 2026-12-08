package com.daoyingtv.tv.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import kotlinx.coroutines.android.awaitFrame

@Composable
internal fun SearchHistoryDialog(
    records: List<String>, close: () -> Unit, onDelete: (String) -> Unit,
    onClear: () -> Unit, onSearch: (String) -> Unit
) {
    var confirmClear by remember { mutableStateOf(false) }
    var deleteIndex by remember { mutableIntStateOf(-1) }
    val list = rememberLazyListState()
    val target = remember { FocusRequester() }
    if (confirmClear) {
        ConfirmTvAction("清空搜索记录？", "删除此设备上的全部搜索记录。", "清空", { confirmClear = false }) {
            onClear()
            close()
        }
        return
    }
    val index = deleteIndex.coerceIn(0, (records.size - 1).coerceAtLeast(0))
    TvDialog("搜索记录", close) {
        if (records.isEmpty()) {
            Text("还没有搜索记录", color = web.secondary, fontSize = 14.sp)
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxWidth().heightIn(max = 272.dp), state = list,
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                itemsIndexed(records, key = { _, query -> query }) { row, query ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        WebAction(query, { onSearch(query) }, Modifier.weight(1f)
                            .then(if (row == index && deleteIndex < 0) Modifier.focusRequester(target) else Modifier))
                        WebAction("删除", { deleteIndex = row; onDelete(query) },
                            Modifier.then(if (row == index && deleteIndex >= 0) Modifier.focusRequester(target) else Modifier)
                                .semantics { contentDescription = "删除搜索记录：$query" },
                            look = ButtonLook.Danger)
                    }
                }
            }
        }
        TvDialogActions {
            WebAction("关闭", close, if (records.isEmpty()) Modifier.focusRequester(target) else Modifier)
            if (records.isNotEmpty()) WebAction("清空记录", {
                deleteIndex = -1
                confirmClear = true
            }, look = ButtonLook.Danger)
        }
        LaunchedEffect(records, deleteIndex) {
            if (records.isNotEmpty() && list.layoutInfo.visibleItemsInfo.none { it.index == index }) {
                list.scrollToItem(index)
            }
            awaitFrame()
            runCatching { target.requestFocus() }
        }
    }
}
