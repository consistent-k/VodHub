package com.daoyingtv.tv.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.scrollBy
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import com.daoyingtv.tv.TvModel
import com.daoyingtv.tv.data.Card
import com.daoyingtv.tv.data.Detail
import com.daoyingtv.tv.data.Shelf
import com.daoyingtv.tv.data.TmdbDetail
import kotlinx.coroutines.android.awaitFrame
import kotlinx.coroutines.launch

private enum class DetailTab(val label: String) { Overview("作品资料"), Cast("演员阵容"), Episodes("分集资料"), Related("相关推荐") }

@Composable
internal fun DetailPage(model: TvModel, entry: FocusRequester) {
    val item = model.card ?: return
    val loaded = model.details != null || model.tmdbDetails != null
    LaunchedEffect(item.key, loaded) {
        if (loaded && item.kind != "cms" && model.focusKey == null) {
            awaitFrame()
            runCatching { entry.requestFocus() }
        }
    }
    when {
        item.kind != "cms" && model.tmdbDetails != null -> TmdbPage(model, model.tmdbDetails ?: return, entry)
        item.kind == "cms" && model.details != null -> CmsDetailPage(model, item, model.details ?: return, entry)
        else -> Box(Modifier.fillMaxSize().padding(18.dp), contentAlignment = Alignment.Center) {
            StatusPanel(model.error ?: "正在加载作品资料…") {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    WebAction("返回", { model.back() }, Modifier.focusRequester(entry), icon = Glyph.Left)
                    if (model.error != null) WebAction("重试", model::fetchDetail)
                }
            }
        }
    }
}

@Composable
private fun TmdbPage(model: TvModel, detail: TmdbDetail, entry: FocusRequester) {
    var tab by remember(detail.card.key) { mutableStateOf(DetailTab.Overview) }
    val p = web
    val item = detail.card
    val list = rememberLazyListState()
    val nav = NavTarget.current
    LazyColumn(state = list, modifier = Modifier.fillMaxSize(), contentPadding = PagePadding, verticalArrangement = Arrangement.spacedBy(13.dp)) {
        item("title") {
            Box(Modifier.fillMaxWidth().height(246.dp).clip(RoundedCornerShape(16.dp)).background(Color(0xff101318))) {
                Artwork(item.backdrop ?: item.poster, Modifier.fillMaxSize(), large = true, alignment = Alignment.CenterEnd)
                HeroScrim()
                Column(Modifier.align(Alignment.BottomStart).fillMaxWidth(.73f).padding(22.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(mediaFacts(item), color = Color(0xffdedede), fontSize = 13.sp)
                    Text(item.title, color = Color.White, fontSize = 35.sp, lineHeight = 39.sp,
                        fontWeight = FontWeight.Bold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text("选择播放源，开始观看", color = Color(0xffdedede), fontSize = 14.sp)
                }
                Box(Modifier.align(Alignment.BottomEnd).padding(20.dp)) {
                    FavoriteAction(model, Modifier.focusRequester(entry).focusProperties { if (nav != null) left = nav }, true)
                }
            }
        }
        item("sources") {
            InfoPanel {
                Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                    Text("播放源", color = p.text, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                    val seasons = detail.seasons
                    model.requestedEpisode?.let { Text("正在找第 " + it + " 集的播放源", color = p.secondary, fontSize = 13.sp) }
                    if (seasons.size > 1) LazyRow(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        itemsIndexed(seasons, key = { _, season -> season.number }) { _, item ->
                            WebAction(item.title.ifBlank { "第 " + item.number + " 季" }, { model.changeSeason(item.number) },
                                look = if (model.season == item.number) ButtonLook.Selected else ButtonLook.Outline)
                        }
                    }
                    when {
                        model.matches.isNotEmpty() -> {
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                                itemsIndexed(model.matches, key = { _, card -> card.key }) { _, card ->
                                    SourceCard(card, tileKey("source", card) == model.focusKey) {
                                        model.open(card, originKey = tileKey("source", card))
                                    }
                                }
                            }
                            val status = if (model.matchBusy) "仍在匹配其他源…" else model.matchError
                            status?.let { Text(it, color = p.secondary, fontSize = 13.sp) }
                        }
                        model.matchBusy -> Text("正在匹配播放源…", color = p.secondary, fontSize = 14.sp)
                        model.enabledSources.isEmpty() -> {
                            Text("还没配置视频源。添加后可在这里选择播放线路。", color = p.secondary, fontSize = 14.sp)
                            WebAction("管理视频源", model::settings)
                        }
                        else -> {
                            Text(model.matchError ?: "没有匹配到可用的播放源", color = p.secondary, fontSize = 14.sp)
                            WebAction("去搜索中心", { model.navigate(com.daoyingtv.tv.Screen.Search) }, icon = Glyph.Search)
                        }
                    }
                }
            }
        }
        item("tabs") {
            Column {
                Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    DetailTab.entries.filter { it != DetailTab.Episodes || item.kind == "tv" }
                        .forEach { candidate -> UnderlineTab(candidate.label, candidate == tab) {
                            tab = candidate
                            if (candidate == DetailTab.Episodes && model.seasonInfo == null && !model.seasonInfoBusy) model.fetchSeason()
                        } }
                }
                Spacer(Modifier.fillMaxWidth().height(1.dp).background(p.border))
            }
        }
        item("facts") {
            when (tab) {
                DetailTab.Overview -> WorkInfo(item, detail.tagline, detail.genres, detail.runtime)
                DetailTab.Cast -> {
                    if (detail.cast.isEmpty()) StatusPanel("暂无演员资料")
                    else LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        itemsIndexed(detail.cast) { _, actor ->
                            var focused by remember(actor.name) { mutableStateOf(false) }
                            val shape = RoundedCornerShape(7.dp)
                            Column(Modifier.width(96.dp).onFocusChangedCompat { focused = it }
                                .border(if (focused) 2.dp else 0.dp, if (focused) p.focus else Color.Transparent, shape)
                                .focusable().padding(3.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Artwork(actor.image, Modifier.fillMaxWidth().aspectRatio(3f / 4f).clip(RoundedCornerShape(7.dp)))
                                Text(actor.name, color = p.text, fontSize = 14.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                Text(actor.role, color = p.secondary, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
                DetailTab.Episodes -> {
                    val data = model.seasonInfo
                    when {
                        model.seasonInfoBusy -> StatusPanel("加载分集资料中…")
                        model.seasonInfoError -> StatusPanel("本季分集资料暂不可用") { WebAction("重试", model::fetchSeason) }
                        data == null || data.episodes.isEmpty() -> StatusPanel("暂无分集资料")
                        else -> SeasonList(model)
                    }
                }
                DetailTab.Related -> {
                    if (detail.related.isEmpty()) StatusPanel("暂无相关推荐")
                    else PosterShelf(Shelf("相关推荐", detail.related), "related", model.focusKey) { card, key -> model.open(card, originKey = key) }
                }
            }
        }
    }
    LaunchedEffect(model.requestedEpisode) { if (model.requestedEpisode != null) list.animateScrollToItem(1) }
    LaunchedEffect(model.focusKey) {
        when {
            model.focusKey?.startsWith("source|") == true -> list.scrollToItem(1)
            model.focusKey?.startsWith("related|") == true -> {
                tab = DetailTab.Related
                list.scrollToItem(3)
            }
        }
    }
}

@Composable
private fun SeasonList(model: TvModel) {
    val data = model.seasonInfo ?: return
    val p = web
    var page by remember(data) { mutableStateOf(0) }
    val lastPage = (data.episodes.size - 1).coerceAtLeast(0) / 8
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (data.synopsis.isNotBlank()) Text(data.synopsis, color = p.secondary, fontSize = 14.sp, maxLines = 5, overflow = TextOverflow.Ellipsis)
        data.episodes.drop(page * 8).take(8).forEach { episode ->
            InfoPanel {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (episode.still != null) Artwork(episode.still, Modifier.width(85.dp).height(48.dp).clip(RoundedCornerShape(5.dp)))
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("第 " + episode.number + " 集 · " + episode.name, color = p.text, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                        Text(listOf(episode.airDate, episode.synopsis.ifBlank { "暂无本集简介" }).filter(String::isNotBlank).joinToString(" · "),
                            color = p.secondary, fontSize = 13.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    }
                    WebAction("找源播放", { model.findEpisode(episode.number) })
                }
            }
        }
        if (lastPage > 0) Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            WebAction("上一页", { page-- }, enabled = page > 0)
            WebAction("下一页", { page++ }, enabled = page < lastPage)
        }
    }
}

@Composable
private fun SourceCard(card: Card, restore: Boolean, onClick: () -> Unit) {
    val p = web
    val target = remember { FocusRequester() }
    var focused by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(8.dp)
    Row(Modifier.width(181.dp).then(if (restore) Modifier.focusRequester(target) else Modifier)
        .onFocusChangedCompat { focused = it }
        .background(if (focused) p.selection else p.elevated, shape).border(if (focused) 2.dp else 1.dp, if (focused) p.focus else p.border, shape)
        .tvClick(onClick).padding(9.dp), horizontalArrangement = Arrangement.spacedBy(9.dp), verticalAlignment = Alignment.CenterVertically) {
        Artwork(card.poster, Modifier.width(37.dp).height(51.dp).clip(RoundedCornerShape(4.dp)))
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(card.sourceName.ifBlank { "视频源" }, color = p.text, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(card.title, color = p.secondary, fontSize = 12.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
        }
    }
    LaunchedEffect(restore) { if (restore) { awaitFrame(); runCatching { target.requestFocus() } } }
}

@Composable
private fun CmsDetailPage(model: TvModel, item: Card, detail: Detail, entry: FocusRequester) {
    val p = web
    val line = detail.lines.getOrNull(model.lineIndex)
    val list = rememberLazyListState()
    val scrollScope = rememberCoroutineScope()
    val canPlay = line?.episodes?.isNotEmpty() == true
    val nav = NavTarget.current
    val pageSize = 20
    val total = line?.episodes?.size ?: 0
    val lastPage = ((total - 1).coerceAtLeast(0)) / pageSize
    var episodePage by remember(item.key, model.lineIndex) {
        mutableIntStateOf((model.selection?.episodeIndex ?: 0).div(pageSize).coerceIn(0, lastPage))
    }
    LazyColumn(
        state = list, modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 18.dp, top = 18.dp, end = 18.dp, bottom = 26.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item("breadcrumbs") {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                WebAction("返回", { model.back() },
                    if (canPlay) Modifier else Modifier.focusRequester(entry), icon = Glyph.Left, look = ButtonLook.Plain)
                Text(item.sourceName, color = p.secondary, fontSize = 13.sp, modifier = Modifier.weight(1f))
                FavoriteAction(model)
            }
        }
        item("player-art") {
            Box(Modifier.fillMaxWidth().height(218.dp).clip(RoundedCornerShape(13.dp)).background(Color.Black)) {
                if (detail.poster != null || item.poster != null) Artwork(detail.poster ?: item.poster,
                    Modifier.align(Alignment.CenterEnd).fillMaxWidth(.54f).height(218.dp), large = true, alignment = Alignment.Center)
                Box(Modifier.fillMaxSize().background(Brush.horizontalGradient(
                    0f to Color.Black, .45f to Color.Black, .67f to Color.Black.copy(alpha = .23f), 1f to Color.Black.copy(alpha = .12f)
                )))
                Column(Modifier.align(Alignment.BottomStart).padding(21.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                    Text(detail.title, fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Color.White, maxLines = 2)
                    Text(listOf(detail.year, detail.genre).filter { it.isNotBlank() }.joinToString(" · "), fontSize = 13.sp, color = Color(0xffdadada))
                    val episode = model.selection?.episodeIndex ?: 0
                    val saved = line?.episodes?.getOrNull(episode)?.let { model.resumePosition(line, it) } ?: 0L
                    WebAction(
                        if (saved > 0) "继续观看" else "开始播放", { model.play(episode) },
                        (if (canPlay) Modifier.focusRequester(entry) else Modifier).focusProperties { if (nav != null) left = nav },
                        ButtonLook.Hero, Glyph.Play, enabled = canPlay && !model.busy
                    )
                }
            }
        }
        item("episodes") {
            InfoPanel {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text("选集", color = p.text, fontSize = 18.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                        model.error?.let { Text(it, color = p.error, fontSize = 13.sp) }
                        if (model.busy) Text("正在加载播放地址…", color = p.secondary, fontSize = 13.sp)
                    }
                    if (detail.lines.size > 1) LazyRow(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                        itemsIndexed(detail.lines) { i, line ->
                            WebAction(line.name, { model.chooseLine(i) }, look = if (i == model.lineIndex) ButtonLook.Selected else ButtonLook.Outline)
                        }
                    }
                    model.requestedEpisode?.let {
                        Text(if (model.selection == null) "未能确认第 " + it + " 集，请手动核对。"
                            else "已定位第 " + it + " 集，请确认后播放。", color = p.secondary, fontSize = 13.sp)
                    }
                    if (line == null) Text("这个来源没有可播放的线路", color = p.secondary, fontSize = 14.sp)
                    else {
                        val offset = episodePage * pageSize
                        line.episodes.drop(offset).take(pageSize).chunked(5).forEachIndexed { row, episodes ->
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                                episodes.forEachIndexed { col, episode ->
                                    val index = offset + row * 5 + col
                                    val selected = model.selection?.let { it.lineIndex == model.lineIndex && it.episodeIndex == index } == true
                                    val resume = model.resumePosition(line, episode)
                                    WebAction(episode.name + if (resume > 0) " · 续播" else "", { model.play(index) },
                                        Modifier.weight(1f),
                                        look = if (selected) ButtonLook.Selected else ButtonLook.Outline, enabled = !model.busy)
                                }
                                repeat(5 - episodes.size) { Spacer(Modifier.weight(1f)) }
                            }
                        }
                        if (lastPage > 0) Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.End),
                            verticalAlignment = Alignment.CenterVertically) {
                            WebAction("上一页", { episodePage -= 1 }, enabled = episodePage > 0)
                            Text((episodePage + 1).toString() + " / " + (lastPage + 1), color = p.secondary, fontSize = 13.sp)
                            WebAction("下一页", { episodePage += 1 }, enabled = episodePage < lastPage)
                        }
                    }
                }
            }
        }
        item("info") {
            Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("作品资料", color = p.text, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                    if (detail.synopsis.isNotBlank()) SummaryAction(model, detail)
                }
                WorkInfo(item.copy(title = detail.title, poster = detail.poster ?: item.poster, year = detail.year, overview = detail.synopsis),
                    listOf(
                        detail.director.takeIf(String::isNotBlank)?.let { "导演：" + it },
                        detail.actors.takeIf(String::isNotBlank)?.let { "主演：" + it }
                    ).filterNotNull().joinToString("  "),
                    listOf(detail.genre).filter(String::isNotBlank), 0,
                    modifier = Modifier.onKeyEvent {
                        if (it.type != KeyEventType.KeyDown || it.key != Key.DirectionDown || !list.canScrollForward) {
                            return@onKeyEvent false
                        }
                        // The synopsis can be longer than the viewport and has no next focus target.
                        scrollScope.launch { list.scrollBy(list.layoutInfo.viewportSize.height * .45f) }
                        true
                    }.focusable() // Enables D-pad reading without drawing a selection outline.
                )
            }
        }
    }
    // Keep the remembered episode selected without moving the page away from the player.
    LaunchedEffect(item.key) {
        awaitFrame()
        runCatching { entry.requestFocus() }
    }
}

@Composable
private fun FavoriteAction(model: TvModel, modifier: Modifier = Modifier, onHero: Boolean = false) {
    val checked = model.favorite()
    WebAction(if (checked) "已收藏" else "收藏", model::toggleFavorite, modifier,
        look = if (onHero) ButtonLook.OnImage else if (checked) ButtonLook.Selected else ButtonLook.Outline,
        icon = if (checked) Glyph.Check else Glyph.Star)
}

@Composable
internal fun UnderlineTab(label: String, active: Boolean, modifier: Modifier = Modifier, action: () -> Unit) {
    Column {
        WebAction(label, action, modifier, look = ButtonLook.Plain,
            padding = PaddingValues(horizontal = 8.dp, vertical = 5.dp), minHeight = 34.dp)
        Spacer(Modifier.height(2.dp).width(32.dp).align(Alignment.CenterHorizontally).background(if (active) web.focus else Color.Transparent))
    }
}

@Composable
private fun WorkInfo(
    item: Card, tagline: String, genres: List<String>, runtime: Int,
    modifier: Modifier = Modifier
) {
    val p = web
    InfoPanel(modifier) {
        Row(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalAlignment = Alignment.Top) {
            Artwork(item.poster, Modifier.width(77.dp).height(112.dp).clip(RoundedCornerShape(7.dp)))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                Text(item.title, color = p.text, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                if (item.original.isNotBlank() && item.original != item.title) Text(item.original, color = p.secondary, fontSize = 13.sp)
                if (tagline.isNotBlank()) Text(tagline, color = p.secondary, fontSize = 14.sp)
                val facts = listOf(mediaFacts(item), if (runtime > 0) runtime.toString() + " 分钟" else "").filter(String::isNotBlank).joinToString(" · ")
                if (facts.isNotBlank()) Text(facts, color = p.secondary, fontSize = 13.sp)
                if (genres.isNotEmpty()) Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                    genres.take(6).forEach { chip ->
                        Text(chip, fontSize = 12.sp, color = p.activeInk, modifier = Modifier.background(p.selection, RoundedCornerShape(5.dp)).padding(horizontal = 6.dp, vertical = 4.dp))
                    }
                }
                Text(item.overview.ifBlank { "暂无作品简介" }, color = p.secondary, fontSize = 14.sp, lineHeight = 21.sp)
            }
        }
    }
}
