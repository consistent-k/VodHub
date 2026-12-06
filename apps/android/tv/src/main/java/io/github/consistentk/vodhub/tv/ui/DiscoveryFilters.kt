package io.github.consistentk.vodhub.tv.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import io.github.consistentk.vodhub.tv.TvModel
import io.github.consistentk.vodhub.tv.data.DiscoverFilter
import java.util.Calendar

private enum class Field(val title: String) { Year("年份"), Country("制作地区"), Rating("最低评分"), Sort("排序") }

private val regions = listOf(null to "地区不限", "CN" to "中国大陆", "HK" to "中国香港", "TW" to "中国台湾",
    "US" to "美国", "GB" to "英国", "JP" to "日本", "KR" to "韩国", "FR" to "法国", "IN" to "印度", "TH" to "泰国")
private val order = listOf("popular" to "按热度", "rating" to "按评分（至少 100 人评价）", "newest" to "按首播 / 上映日期")

@Composable
internal fun TvDiscoveryFilters(model: TvModel, genre: String?) {
    val filter = model.discoveryFilter
    var opened by remember { mutableStateOf<Field?>(null) }
    val year = filter.year
    val country = regions.firstOrNull { it.first == filter.country }?.second ?: "地区不限"
    val score = filter.rating
    val sortLabel = when (filter.sort) { "rating" -> "按评分"; "newest" -> "按日期"; else -> "按热度" }
    Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
        WebAction(if (year == null) "年份不限" else year + " 年", { opened = Field.Year }, minHeight = 34.dp)
        WebAction(country, { opened = Field.Country }, minHeight = 34.dp)
        WebAction(if (score == null) "评分不限" else score + " 分以上", { opened = Field.Rating }, minHeight = 34.dp)
        WebAction(sortLabel, { opened = Field.Sort }, minHeight = 34.dp)
        WebAction("重置", { model.selectDiscovery(model.discoveryType, filter = DiscoverFilter()) },
            minHeight = 34.dp, enabled = genre != null || filter != DiscoverFilter())
    }
    val field = opened ?: return
    val options: List<Pair<String?, String>> = when (field) {
        Field.Year -> listOf(null to "年份不限") +
            ((Calendar.getInstance().get(Calendar.YEAR) + 1) downTo 1870).map { it.toString() to it.toString() + " 年" }
        Field.Country -> regions
        Field.Rating -> listOf(null to "评分不限") + (6..9).map { it.toString() to it.toString() + " 分以上" }
        Field.Sort -> order
    }
    val current = when (field) { Field.Year -> year; Field.Country -> filter.country; Field.Rating -> score; Field.Sort -> filter.sort }
    TvDialog(field.title, { opened = null }) {
        val list = rememberLazyListState(initialFirstVisibleItemIndex = options.indexOfFirst { it.first == current }.coerceAtLeast(0))
        LazyColumn(Modifier.fillMaxWidth().heightIn(max = 290.dp), state = list, verticalArrangement = Arrangement.spacedBy(4.dp)) {
            items(options) { (value, label) ->
                WebAction(label, {
                    val next = when (field) {
                        Field.Year -> filter.copy(year = value)
                        Field.Country -> filter.copy(country = value)
                        Field.Rating -> filter.copy(rating = value)
                        Field.Sort -> filter.copy(sort = value ?: "popular")
                    }
                    opened = null
                    model.selectDiscovery(model.discoveryType, genre, next)
                }, Modifier.fillMaxWidth(), if (value == current) ButtonLook.Selected else ButtonLook.Plain)
            }
        }
        WebAction("取消", { opened = null })
    }
}
