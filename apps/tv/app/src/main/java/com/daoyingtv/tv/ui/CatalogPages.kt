package com.daoyingtv.tv.ui

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import com.daoyingtv.tv.CatalogState
import com.daoyingtv.tv.Screen
import com.daoyingtv.tv.SearchMode
import com.daoyingtv.tv.TvModel
import com.daoyingtv.tv.data.Card
import com.daoyingtv.tv.data.HistoryEntry
import com.daoyingtv.tv.data.Shelf
import com.daoyingtv.tv.probe
import kotlinx.coroutines.android.awaitFrame
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.util.Locale

internal val PagePadding = PaddingValues(18.dp)
private val Gap = Arrangement.spacedBy(15.dp)
private const val Columns = 5

internal fun tileKey(section: String, card: Card) = section + "|" + card.key

@Composable
internal fun DiscoveryHome(model: TvModel, entry: FocusRequester) {
    val p = web
    val discovery = model.discoverHome
    val nav = NavTarget.current
    if (discovery == null) {
        Box(Modifier.fillMaxSize().padding(18.dp), contentAlignment = Alignment.Center) {
            StatusPanel(model.error ?: "加载 TMDB 数据中") {
                WebAction("重新加载", model::refresh, Modifier.focusRequester(entry), enabled = !model.busy)
            }
        }
        return
    }
    val watch = model.history.filter { it.positionMs > 0 }
    val rows = (if (model.recommendations.isEmpty()) emptyList() else listOf(Shelf("根据你的收藏和观看推荐", model.recommendations))) + discovery.shelves
    val list = rememberLazyListState()
    val scope = rememberCoroutineScope()
    val returnToCarousel = if (discovery.featured.isEmpty()) Modifier else Modifier.onPreviewKeyEvent {
        if (it.type != KeyEventType.KeyDown || it.key != Key.DirectionUp) return@onPreviewKeyEvent false
        // A lazy item may not be composed yet. Reveal the carousel before requesting its focus.
        scope.launch {
            list.scrollToItem(0)
            awaitFrame()
            runCatching { entry.requestFocus() }
        }
        true
    }
    val listTarget = remember(model.focusKey, rows, watch.isEmpty()) {
        val target = model.focusKey.orEmpty()
        when {
            target.startsWith("continue|") -> if (discovery.featured.isEmpty()) 0 else 1
            target.startsWith("home-") -> {
                val row = rows.indexOfFirst { target.startsWith("home-" + it.name + "|") }.takeIf { it >= 0 }
                if (row == null) 0 else row + (if (discovery.featured.isEmpty()) 0 else 1) + (if (watch.isEmpty()) 0 else 1) + 1
            }
            else -> 0
        }
    }
    LazyColumn(state = list, contentPadding = PagePadding, verticalArrangement = Gap, modifier = Modifier.fillMaxSize()) {
        if (discovery.featured.isNotEmpty()) {
            item("hero") {
                DiscoveryHero(discovery.featured, model.autoplay, entry, model.focusKey, model::openCatalogHero) {
                    // Default focus scrolling only reveals the button, not the entire banner.
                    if (list.firstVisibleItemIndex != 0 || list.firstVisibleItemScrollOffset != 0) {
                        list.requestScrollToItem(0)
                    }
                }
            }
        }
        if (watch.isNotEmpty()) {
            item("continue") {
                Box(returnToCarousel) { HistoryShelf("继续观看", "continue", watch, model.focusKey, model) }
            }
        }
        item("discover") {
            Column(
                if (watch.isEmpty()) returnToCarousel else Modifier,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    PageHeading("发现更多作品", modifier = Modifier.weight(1f))
                    WebAction("分类找片", { model.navigate(Screen.Discover) },
                        Modifier.then(if (discovery.featured.isEmpty()) Modifier.focusRequester(entry) else Modifier)
                            .focusProperties { if (nav != null) left = nav }, look = ButtonLook.Plain, icon = Glyph.Right, iconTrailing = true)
                }
                Spacer(Modifier.fillMaxWidth().height(1.dp).background(p.border))
            }
        }
        rows.forEach { shelf ->
            item("home-section-" + shelf.name) { PosterShelf(shelf, "home-" + shelf.name, model.focusKey) { item, key -> model.open(item, originKey = key) } }
        }
        if (rows.isEmpty()) item { StatusPanel("TMDB 没有返回目录内容，请检查服务配置") }
    }
    LaunchedEffect(listTarget, model.focusKey) { if (listTarget > 0) list.scrollToItem(listTarget) }
}

private fun TvModel.openCatalogHero(item: Card) = open(item, originKey = tileKey("hero", item))

@Composable
private fun DiscoveryHero(
    cards: List<Card>, autoplay: Boolean, entry: FocusRequester, target: String?,
    open: (Card) -> Unit, onFocusEntered: () -> Unit
) {
    val nav = NavTarget.current
    val restored = cards.indexOfFirst { tileKey("hero", it) == target }.coerceAtLeast(0)
    var index by remember(cards, restored) { mutableIntStateOf(restored) }
    var manual by remember(cards) { mutableStateOf(false) }
    var focusedAction by remember { mutableStateOf<String?>(null) }
    val focused = focusedAction != null
    fun trackFocus(action: String) = Modifier.onFocusChanged {
        if (it.isFocused) focusedAction = action
        else if (focusedAction == action) focusedAction = null
    }
    val safeIndex = index.coerceIn(cards.indices)
    val card = cards[safeIndex]
    LaunchedEffect(autoplay, cards, manual, focused) {
        if (autoplay && cards.size > 1 && !manual && !focused) {
            while (true) {
                delay(6_000)
                index = (index + 1) % cards.size
            }
        }
    }
    LaunchedEffect(target) { if (target?.startsWith("hero|") == true) { awaitFrame(); runCatching { entry.requestFocus() } } }
    LaunchedEffect(focused) { if (focused) onFocusEntered() }
    Box(Modifier.fillMaxWidth().height(265.dp).clip(RoundedCornerShape(18.dp)).background(Color(0xff101318))) {
        Crossfade(targetState = card, animationSpec = tween(400), modifier = Modifier.fillMaxSize(), label = "featuredBackdrop") {
            Artwork(it.backdrop ?: it.poster, Modifier.fillMaxSize(), large = true, alignment = Alignment.CenterEnd)
        }
        HeroScrim()
        Column(Modifier.align(Alignment.BottomStart).fillMaxWidth(.68f).padding(horizontal = 26.dp, vertical = 21.dp),
            verticalArrangement = Arrangement.spacedBy(7.dp)) {
            Text("本周热门", color = Color(0xffdedfdf), fontSize = 13.sp, letterSpacing = 2.sp)
            Text(card.title, color = Color.White, fontSize = 36.sp, lineHeight = 41.sp, maxLines = 2,
                overflow = TextOverflow.Ellipsis, fontWeight = FontWeight.Bold)
            Text(mediaFacts(card), color = Color(0xffdddddd), fontSize = 13.sp)
            if (card.overview.isNotBlank()) Text(card.overview, color = Color(0xffdddddd), fontSize = 14.sp,
                lineHeight = 19.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
            WebAction("查看详情", { open(card) }, trackFocus("detail").focusRequester(entry).focusProperties { if (nav != null) left = nav },
                look = ButtonLook.Hero, icon = Glyph.Right, iconTrailing = true)
        }
        if (cards.size > 1) Row(Modifier.align(Alignment.BottomEnd).padding(20.dp), horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically) {
            Text(String.format(Locale.ROOT, "%02d / %02d", safeIndex + 1, cards.size), color = Color(0xffdddddd), fontSize = 12.sp)
            WebAction("", { manual = true; index = (safeIndex - 1 + cards.size) % cards.size }, trackFocus("previous"), look = ButtonLook.HeroOutline, icon = Glyph.Left)
            WebAction("", { manual = true; index = (safeIndex + 1) % cards.size }, trackFocus("next"), look = ButtonLook.HeroOutline, icon = Glyph.Right)
        }
    }
}

@Composable
internal fun HeroScrim() {
    Box(Modifier.fillMaxSize().background(Brush.horizontalGradient(
        0f to Color.Black.copy(alpha = .9f), .42f to Color.Black.copy(alpha = .43f), 1f to Color.Transparent)))
    Box(Modifier.fillMaxSize().background(Brush.verticalGradient(
        .35f to Color.Transparent, 1f to Color.Black.copy(alpha = .86f))))
}

@Composable
internal fun CatalogPage(model: TvModel, entry: FocusRequester) {
    val screen = model.screen
    val isSearch = screen == Screen.Search
    val isDiscovery = screen == Screen.Discover
    val state = when (screen) { Screen.Search -> model.search; Screen.Discover -> model.discovery; else -> model.cms }
    val section = screen.name
    val list = rememberLazyListState()
    val nav = NavTarget.current
    var chooseSource by remember { mutableStateOf<Pair<Card, String>?>(null) }
    if (!model.connected) {
        Box(Modifier.fillMaxSize().padding(18.dp), contentAlignment = Alignment.Center) {
            StatusPanel("请先在设置中连接服务") { WebAction("打开设置", model::settings, Modifier.focusRequester(entry)) }
        }
        return
    }
    Column(Modifier.fillMaxSize().padding(horizontal = 18.dp)) {
        if (screen == Screen.Cms) CmsToolbar(model, entry)
        LazyColumn(
            state = list, modifier = Modifier.weight(1f).fillMaxWidth(),
            contentPadding = PaddingValues(top = 18.dp, bottom = 18.dp), verticalArrangement = Gap
        ) {
            if (isSearch) item("search-toolbar") { SearchToolbar(model, state, entry) }
            if (isDiscovery) {
                item("discover-toolbar") {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        PageHeading("分类找片", "按影片类型浏览 TMDB 目录")
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            WebAction("电影", { model.selectDiscovery("movie") }, Modifier.focusRequester(entry),
                                look = if (model.discoveryType == "movie") ButtonLook.Selected else ButtonLook.Outline)
                            WebAction("剧集", { model.selectDiscovery("tv") },
                                look = if (model.discoveryType == "tv") ButtonLook.Selected else ButtonLook.Outline)
                        }
                        CategoryStrip(state) { model.selectDiscovery(model.discoveryType, it) }
                        TvDiscoveryFilters(model, state.category)
                    }
                }
            }
            item("catalog-message") {
                when {
                    model.busy && state.cards.isEmpty() -> StatusPanel("正在加载…")
                    model.error != null -> StatusPanel(model.error.orEmpty()) {
                        when (screen) {
                            Screen.Cms -> WebAction("重试", model::refresh)
                            Screen.Discover -> WebAction("重试", { model.selectDiscovery(model.discoveryType, state.category) })
                            Screen.Search -> if (state.query.isNotBlank()) WebAction("重试", { model.search(state.query, state.page) })
                            else -> Unit
                        }
                    }
                    state.feedback.isNotBlank() -> Text(state.feedback, color = web.secondary, fontSize = 13.sp)
                    state.cards.isEmpty() && screen == Screen.Cms && model.activeSource == null -> StatusPanel("还没有配置视频源") {
                        WebAction("管理视频源", model::settings)
                    }
                    state.cards.isEmpty() -> StatusPanel(if (isSearch && state.query.isBlank()) "输入片名开始搜索" else "没有找到作品")
                }
            }
            posters(state.cards, section, model.focusKey, nav) { card, key ->
                if (isSearch && (state.groups[card.key]?.size ?: 0) > 1) chooseSource = card to key
                else model.open(card, originKey = key)
            }
            pagination(state, model)
        }
    }
    RestoreGrid(list, state.cards, section, model.focusKey, if (screen == Screen.Cms) 1 else 2)
    chooseSource?.let { (card, key) ->
        TvDialog("选择播放源 · " + card.title, { chooseSource = null }) {
            LazyColumn(Modifier.fillMaxWidth().heightIn(max = 280.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                itemsIndexed(state.groups[card.key].orEmpty(), key = { _, item -> item.key }) { _, item ->
                    val label = listOf(item.sourceName.ifBlank { "视频源" }, item.note).filter(String::isNotBlank).joinToString(" · ")
                    WebAction(label, { chooseSource = null; model.open(item, originKey = key) }, Modifier.fillMaxWidth())
                }
            }
            TvDialogActions { WebAction("取消", { chooseSource = null }) }
        }
    }
}

@Composable
private fun CmsToolbar(model: TvModel, entry: FocusRequester) {
    val p = web
    var showSources by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxWidth().background(p.panel).padding(top = 15.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
            if (model.activeSource == null) WebAction("添加视频源", model::settings, Modifier.focusRequester(entry), icon = Glyph.Grid)
            else {
                WebAction(model.activeSource?.name.orEmpty() + "  ▾", { showSources = !showSources }, Modifier.focusRequester(entry), icon = Glyph.Grid)
            }
        }
        if (showSources) LazyRow(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            itemsIndexed(model.enabledSources, key = { _, source -> source.id }) { _, source ->
                WebAction(source.name, { model.pickSource(source.id); showSources = false },
                    look = if (source.id == model.activeSource?.id) ButtonLook.Selected else ButtonLook.Outline)
            }
        }
        if (model.activeSource != null) CategoryStrip(model.cms, model::browse)
        Spacer(Modifier.fillMaxWidth().height(1.dp).background(p.border))
    }
}

@Composable
private fun CategoryStrip(state: CatalogState, pick: (String?) -> Unit) {
    val nav = NavTarget.current
    LazyRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
        item("all") {
            WebAction("全部", { pick(null) }, Modifier.focusProperties { if (nav != null) left = nav },
                look = if (state.category == null) ButtonLook.Selected else ButtonLook.Plain, minHeight = 34.dp)
        }
        itemsIndexed(state.categories, key = { _, category -> category.id }) { _, category ->
            WebAction(category.name, { pick(category.id) },
                look = if (state.category == category.id) ButtonLook.Selected else ButtonLook.Plain, minHeight = 34.dp)
        }
    }
}

@Composable
private fun SearchToolbar(model: TvModel, state: CatalogState, entry: FocusRequester) {
    var value by remember(state.query) { mutableStateOf(state.query) }
    val keyboard = LocalSoftwareKeyboardController.current
    var showScope by remember { mutableStateOf(false) }
    var showHistory by remember { mutableStateOf(false) }
    val historyButton = remember { FocusRequester() }
    var restoreHistoryFocus by remember { mutableStateOf(false) }
    val closeHistory = { showHistory = false; restoreHistoryFocus = true }
    val submit = { keyboard?.hide(); model.submitSearch(value) }
    val p = web
    val field = remember { FocusRequester() }
    val nav = NavTarget.current
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        PageHeading("搜索中心", "搜索多个视频源，或在影片库查找作品资料。")
        Row(Modifier.background(p.elevated, RoundedCornerShape(8.dp)).border(1.dp, p.border, RoundedCornerShape(8.dp)).padding(3.dp),
            horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            WebAction("找播放源", { model.changeSearchMode(SearchMode.Cms) },
                look = if (model.searchMode == SearchMode.Cms) ButtonLook.Selected else ButtonLook.Plain, minHeight = 34.dp)
            if (model.tmdb) WebAction("查片库（TMDB）", { model.changeSearchMode(SearchMode.Tmdb) },
                look = if (model.searchMode == SearchMode.Tmdb) ButtonLook.Selected else ButtonLook.Plain, minHeight = 34.dp)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
            WebField("搜索电影、剧集", value, { value = it }, Modifier.weight(1f).focusRequester(entry).focusProperties {
                if (nav != null) left = nav
            }, icon = Glyph.Search, onSubmit = submit)
            if (model.searchMode == SearchMode.Cms) {
                val name = model.enabledSources.firstOrNull { it.id == model.searchSourceId }?.name ?: "全部启用源"
                WebAction(name + "  ▾", { showScope = !showScope })
            }
            WebAction("搜索", submit, Modifier.focusRequester(field).focusProperties { left = entry }, ButtonLook.Primary, enabled = !model.busy)
            WebAction("搜索记录", { keyboard?.hide(); showHistory = true }, Modifier.focusRequester(historyButton), icon = Glyph.History)
        }
        if (showScope && model.searchMode == SearchMode.Cms) LazyRow(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            item { WebAction("全部启用源", { model.scopeSearch(null); showScope = false }) }
            itemsIndexed(model.enabledSources, key = { _, source -> source.id }) { _, source ->
                WebAction(source.name, { model.scopeSearch(source.id); showScope = false })
            }
        }
    }
    if (showHistory) {
        SearchHistoryDialog(
            model.searchHistory, closeHistory, model::deleteSearchRecord, model::clearSearchHistory,
            onSearch = { query -> value = query; closeHistory(); model.submitSearch(query) }
        )
    }
    LaunchedEffect(restoreHistoryFocus) {
        if (restoreHistoryFocus) {
            awaitFrame()
            runCatching { historyButton.requestFocus() }
            restoreHistoryFocus = false
        }
    }
}

@Composable
internal fun WebField(
    hint: String, value: String, change: (String) -> Unit, modifier: Modifier = Modifier,
    type: KeyboardType = KeyboardType.Text, icon: Glyph? = null, onSubmit: (() -> Unit)? = null
) {
    val p = web
    val shape = RoundedCornerShape(8.dp)
    var focused by remember { mutableStateOf(false) }
    var editing by remember { mutableStateOf(false) }
    val keyboard = LocalSoftwareKeyboardController.current
    val focusManager = LocalFocusManager.current
    val editor = remember { FocusRequester() }
    val frame: @Composable (@Composable () -> Unit) -> Unit = { content ->
        Row(Modifier.fillMaxWidth().heightIn(min = 38.dp).background(p.panel, shape)
            .border(if (focused) 2.dp else 1.dp, if (focused) p.focus else p.border, shape).padding(horizontal = 11.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(7.dp), verticalAlignment = Alignment.CenterVertically) {
            icon?.let { WebIcon(it, p.secondary, 16.dp) }
            Box(Modifier.weight(1f)) { content() }
        }
    }
    if (!editing) {
        // DPAD focus is for browsing; only OK or a tap hands input over to the TV keyboard.
        Box(modifier.onFocusChanged { focused = it.isFocused }
            .clickable(role = Role.Button, interactionSource = null, indication = null) { editing = true }) {
            frame {
                Text(if (value.isEmpty()) hint else if (type == KeyboardType.Password) "••••••••" else value, color = if (value.isEmpty()) p.secondary else p.text,
                    fontSize = 15.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
        return
    }

    var editorHadFocus by remember { mutableStateOf(false) }
    val submit = onSubmit
    BasicTextField(
        value, change, modifier.focusRequester(editor).onFocusChanged {
            if (editorHadFocus && !it.isFocused) editing = false
            editorHadFocus = it.isFocused
            focused = it.isFocused
        }.onPreviewKeyEvent {
            if (it.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
            when (it.key) {
                Key.DirectionUp -> focusManager.moveFocus(FocusDirection.Up)
                Key.DirectionDown -> focusManager.moveFocus(FocusDirection.Down)
                else -> false
            }
        },
        singleLine = true, cursorBrush = SolidColor(p.focus),
        visualTransformation = if (type == KeyboardType.Password) androidx.compose.ui.text.input.PasswordVisualTransformation() else androidx.compose.ui.text.input.VisualTransformation.None,
        textStyle = TextStyle(color = p.text, fontSize = 16.sp),
        keyboardOptions = KeyboardOptions(keyboardType = type,
            imeAction = if (submit == null) ImeAction.Next else if (type == KeyboardType.Uri) ImeAction.Done else ImeAction.Search),
        keyboardActions = KeyboardActions(onSearch = { submit?.invoke() }, onDone = { submit?.invoke() }),
        decorationBox = { inner ->
            frame {
                if (value.isEmpty()) Text(hint, color = p.secondary, fontSize = 15.sp)
                inner()
            }
        }
    )
    LaunchedEffect(editor) {
        awaitFrame()
        if (runCatching { editor.requestFocus() }.getOrDefault(false)) keyboard?.show()
    }
}

@Composable
internal fun HistoryShelf(name: String, scope: String, values: List<HistoryEntry>, target: String?, model: TvModel) {
    val rows = values.associateBy { it.card.key }
    PosterShelf(Shelf(name, values.map { it.card }), scope, target, progress = { rows[it.key]?.fraction() }) { card, key ->
        model.open(card, rows[card.key], key)
    }
}

internal fun HistoryEntry.fraction(): Float? =
    if (positionMs <= 0 || durationMs <= 0) null else (positionMs.toDouble() / durationMs).toFloat().coerceIn(0f, 1f)

@Composable
internal fun PosterShelf(
    shelf: Shelf, scope: String, target: String?, progress: (Card) -> Float? = { null }, open: (Card, String) -> Unit
) {
    val list = rememberLazyListState()
    val targetFocus = remember { FocusRequester() }
    val nav = NavTarget.current
    val targetIndex = shelf.cards.indexOfFirst { tileKey(scope, it) == target }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(shelf.name, color = web.text, fontWeight = FontWeight.SemiBold, fontSize = 18.sp)
        LazyRow(state = list, horizontalArrangement = Arrangement.spacedBy(12.dp), contentPadding = PaddingValues(vertical = 2.dp)) {
            itemsIndexed(shelf.cards, key = { _, card -> card.key }) { index, card ->
                val key = tileKey(scope, card)
                val modifier = Modifier.width(125.dp)
                    .then(if (targetIndex == index) Modifier.focusRequester(targetFocus) else Modifier)
                    .focusProperties { if (index == 0 && nav != null) left = nav }
                PosterTile(card, modifier, progress(card)) { open(card, key) }
            }
        }
    }
    LaunchedEffect(targetIndex) {
        if (targetIndex >= 0) {
            list.scrollToItem(targetIndex)
            awaitFrame()
            runCatching { targetFocus.requestFocus() }
        }
    }
}

internal fun LazyListScope.posters(
    cards: List<Card>, scope: String, target: String?, nav: FocusRequester?,
    progress: (Card) -> Float? = { null }, selection: Set<String>? = null,
    firstRowModifier: Modifier = Modifier, open: (Card, String) -> Unit
) {
    itemsIndexed(cards.chunked(Columns), key = { _, row -> scope + row.first().key }) { row, items ->
        Row(
            (if (row == 0) firstRowModifier else Modifier).fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items.forEachIndexed { col, card ->
                val key = tileKey(scope, card)
                val restore = key == target
                val targetFocus = remember(key) { FocusRequester() }
                val modifier = Modifier.weight(1f)
                    .then(if (restore) Modifier.focusRequester(targetFocus).onFocusChanged {
                        if (it.isFocused) probe("catalog focus restored")
                    } else Modifier)
                    // Let Up search the visible layout; a toolbar or category can be disposed by a Lazy layout.
                    .focusProperties { if (col == 0 && nav != null) left = nav }
                PosterTile(card, modifier, progress(card), selection?.contains(card.key)) { open(card, key) }
                LaunchedEffect(restore) { if (restore) { awaitFrame(); runCatching { targetFocus.requestFocus() } } }
            }
            repeat(Columns - items.size) { Spacer(Modifier.weight(1f)) }
        }
    }
}

@Composable
internal fun RestoreGrid(list: LazyListState, cards: List<Card>, scope: String, target: String?, prefixItems: Int) {
    val index = cards.indexOfFirst { tileKey(scope, it) == target }
    LaunchedEffect(index) { if (index >= 0) list.scrollToItem(prefixItems + index / Columns) }
}

@Composable
internal fun PosterTile(card: Card, modifier: Modifier = Modifier, progress: Float? = null, selected: Boolean? = null, click: () -> Unit) {
    val p = web
    val shape = RoundedCornerShape(9.dp)
    var focused by remember { mutableStateOf(false) }
    val border = if (focused || selected == true) p.focus else p.border
    Column(modifier.onFocusChanged { focused = it.isFocused }.clip(shape)
        .background(if (focused || selected == true) p.selection else Color.Transparent)
        .clickable(onClick = click, role = if (selected == null) Role.Button else Role.Checkbox, interactionSource = null, indication = null),
        verticalArrangement = Arrangement.spacedBy(5.dp)) {
        Box(Modifier.fillMaxWidth().aspectRatio(2f / 3f).clip(shape).border(if (focused) 3.dp else 1.dp, border, shape)) {
            Artwork(card.poster, Modifier.fillMaxSize())
            if (selected != null) Text(if (selected) "✓ 已选" else "选择",
                color = if (selected) p.actionText else Color.White, fontSize = 11.sp,
                modifier = Modifier.align(Alignment.TopEnd).background(if (selected) p.action else Color.Black.copy(alpha = .78f))
                    .padding(horizontal = 7.dp, vertical = 4.dp))
            if (card.note.isNotBlank()) Text(card.note, color = Color.White, fontSize = 10.sp, maxLines = 1,
                overflow = TextOverflow.Ellipsis, modifier = Modifier.align(Alignment.BottomStart).fillMaxWidth()
                    .background(Color.Black.copy(alpha = .72f)).padding(horizontal = 6.dp, vertical = 4.dp))
            if (progress != null) Box(Modifier.align(Alignment.BottomStart).fillMaxWidth().height(3.dp).background(Color(0xff464646))) {
                Spacer(Modifier.fillMaxWidth(progress).height(3.dp).background(Color(0xffc62c26)))
            }
        }
        Text(card.title, color = p.text, fontSize = 14.sp, lineHeight = 16.sp, fontWeight = FontWeight.SemiBold, maxLines = 2,
            overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(horizontal = 3.dp))
        val meta = listOf(card.year, card.sourceName).filter { it.isNotBlank() }.joinToString(" · ")
        if (meta.isNotBlank()) Text(meta, color = p.secondary, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(start = 3.dp, end = 3.dp, bottom = 2.dp))
    }
}

private fun LazyListScope.pagination(state: CatalogState, model: TvModel) {
    if (state.page <= 1 && !state.hasNext) return
    item("pagination") {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.End),
            verticalAlignment = Alignment.CenterVertically) {
            WebAction("上一页", { model.page(-1) }, enabled = state.page > 1 && !model.busy)
            Text("第 " + state.page + " 页", color = web.secondary, fontSize = 13.sp)
            WebAction("下一页", { model.page(1) }, enabled = state.hasNext && !model.busy)
        }
    }
}

internal fun mediaFacts(card: Card): String = listOf(
    when (card.kind) { "movie" -> "电影"; "tv" -> "剧集"; else -> card.group },
    card.year, if (card.score.isFinite() && card.score > 0) String.format(Locale.ROOT, "TMDB %.1f", card.score) else ""
).filter(String::isNotBlank).joinToString(" · ")
