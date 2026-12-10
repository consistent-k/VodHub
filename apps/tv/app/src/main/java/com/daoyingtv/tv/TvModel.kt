package com.daoyingtv.tv

import android.app.Application
import android.util.Log
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.daoyingtv.tv.data.Card
import com.daoyingtv.tv.data.Category
import com.daoyingtv.tv.data.Detail
import com.daoyingtv.tv.data.DeviceLibrary
import com.daoyingtv.tv.data.DiscoverFilter
import com.daoyingtv.tv.data.DiscoverHome
import com.daoyingtv.tv.data.Episode
import com.daoyingtv.tv.data.FavoriteRecord
import com.daoyingtv.tv.data.HistoryEntry
import com.daoyingtv.tv.data.Line
import com.daoyingtv.tv.data.Profile
import com.daoyingtv.tv.data.SeasonInfo
import com.daoyingtv.tv.data.ServiceAuthRequired
import com.daoyingtv.tv.data.ServiceSession
import com.daoyingtv.tv.data.SitePasswordRejected
import com.daoyingtv.tv.data.SourceImport
import com.daoyingtv.tv.data.SourceSubscription
import com.daoyingtv.tv.data.SourceTransfer
import com.daoyingtv.tv.data.ProgressKeys
import com.daoyingtv.tv.data.TmdbDetail
import com.daoyingtv.tv.data.TvNetwork
import com.daoyingtv.tv.data.TvPlaybackRates
import com.daoyingtv.tv.data.TvSource
import com.daoyingtv.tv.data.DaoYingApi
import com.daoyingtv.tv.data.DaoYingException
import com.daoyingtv.tv.data.WatchStatus
import com.daoyingtv.tv.data.groupTvSearch
import com.daoyingtv.tv.data.recordTvSearch
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import okhttp3.HttpUrl

enum class Screen { Home, Cms, Discover, Search, Favorites, History, Setup, Detail, Playback }
enum class SearchMode { Cms, Tmdb }

data class CatalogState(
    val categories: List<Category> = emptyList(),
    val category: String? = null,
    val cards: List<Card> = emptyList(),
    val page: Int = 1,
    val lastPage: Int? = null,
    val query: String = "",
    val feedback: String = "",
    val groups: Map<String, List<Card>> = emptyMap()
) {
    val hasNext: Boolean get() = lastPage?.let { page < it } ?: false
}

data class Selection(val lineIndex: Int, val episodeIndex: Int)
internal data class PlaybackSession(
    val title: String, val url: HttpUrl, val key: ProgressKeys?, val positionMs: Long, val record: HistoryEntry, val serverKey: String
)

private data class Place(
    val screen: Screen,
    val card: Card? = null,
    val focusKey: String? = null,
    val episode: HistoryEntry? = null,
    val tmdbSeed: Card? = null,
    val requestedEpisode: Int? = null
)

class TvModel(application: Application) : AndroidViewModel(application) {
    private val library = DeviceLibrary(application)
    private val sessions = ServiceSession(application)
    private var serviceToken: String? = null
        private set
    var needsServicePassword by mutableStateOf(false)
        private set
    private val historyTrail = ArrayDeque<Place>()
    private var place by mutableStateOf(Place(Screen.Setup))
    private var server: HttpUrl? = null
    private var task: Job? = null

    val screen: Screen get() = place.screen
    val card: Card? get() = place.card
    val focusKey: String? get() = place.focusKey
    val connected: Boolean get() = server != null

    var serverInput by mutableStateOf(library.server)
        private set
    var sources by mutableStateOf(library.sources())
        private set
    var sourceId by mutableStateOf(library.selected)
        private set
    val enabledSources get() = sources.filter { it.enabled }
    val activeSource get() = enabledSources.firstOrNull { it.id == sourceId } ?: enabledSources.firstOrNull()
    var sourceHealth by mutableStateOf<Map<String, String>>(emptyMap())
        private set
    var subscriptions by mutableStateOf(library.subscriptions())
        private set
    var sourceFeedback by mutableStateOf<String?>(null)
        private set
    private var scanJob: Job? = null
    var dark by mutableStateOf(library.dark)
        private set
    var autoplay by mutableStateOf(library.autoplay)
        private set
    var autoNext by mutableStateOf(library.autoNext)
        private set
    var rate by mutableStateOf(library.rate)
        private set
    var tmdb by mutableStateOf(false)
        private set
    var recommendations by mutableStateOf(emptyList<Card>())
        private set
    private var recommendationJob: Job? = null
    private var recommendationKey: List<String> = emptyList()
    var discoverHome by mutableStateOf<DiscoverHome?>(null)
        private set
    var cms by mutableStateOf(CatalogState())
        private set
    var discovery by mutableStateOf(CatalogState())
        private set
    var discoveryType by mutableStateOf("movie")
        private set
    var discoveryFilter by mutableStateOf(DiscoverFilter())
        private set
    var searchMode by mutableStateOf(SearchMode.Cms)
        private set
    var searchSourceId by mutableStateOf<String?>(null)
        private set
    var search by mutableStateOf(CatalogState())
        private set
    var searchHistory by mutableStateOf(library.searchHistory)
        private set
    var favorites by mutableStateOf(emptyList<FavoriteRecord>())
        private set
    var history by mutableStateOf(emptyList<HistoryEntry>())
        private set
    var details by mutableStateOf<Detail?>(null)
        private set
    var tmdbDetails by mutableStateOf<TmdbDetail?>(null)
        private set
    var matches by mutableStateOf(emptyList<Card>())
        private set
    var matchBusy by mutableStateOf(false)
        private set
    var matchError by mutableStateOf<String?>(null)
        private set
    private var matchJob: Job? = null
    var season by mutableStateOf<Int?>(null)
        private set
    var seasonInfo by mutableStateOf<SeasonInfo?>(null)
        private set
    var seasonInfoError by mutableStateOf(false)
        private set
    var seasonInfoBusy by mutableStateOf(false)
        private set
    var requestedEpisode by mutableStateOf<Int?>(null)
        private set
    private var seasonJob: Job? = null
    var lineIndex by mutableStateOf(0)
        private set
    var selection by mutableStateOf<Selection?>(null)
        private set
    internal var playback by mutableStateOf<PlaybackSession?>(null)
        private set
    var busy by mutableStateOf(false)
        private set
    var error by mutableStateOf<String?>(null)
        private set

    fun start(debugServer: String?, debugSource: String?) {
        if (connected || task?.isActive == true) return
        if (BuildConfig.DEBUG && debugServer != null && debugSource != null) {
            serverInput = debugServer
            TvNetwork.parseAddress(debugSource)?.let { url ->
                if (sources.none { it.url == url }) sources = sources + library.createSource("测试片源", url)
                sourceId = sources.first { it.url == url }.id
            }
        }
        if (serverInput.isNotBlank()) connect(serverInput)
    }

    fun settings() = navigate(Screen.Setup)

    fun changeTheme(value: Boolean) {
        dark = value
        library.dark = value
    }

    fun changeAutoplay(value: Boolean) {
        autoplay = value
        library.autoplay = value
    }

    fun changeAutoNext(value: Boolean) {
        autoNext = value
        library.autoNext = value
    }

    fun changeRate(value: Float) {
        if (value !in TvPlaybackRates) return
        rate = value
        library.rate = value
    }

    fun connect(address: String, password: String? = null) {
        val target = address.trim()
        if (target != serverInput) needsServicePassword = false
        serverInput = target
        val url = TvNetwork.parseAddress(serverInput)
        if (url == null || url.query != null) {
            error = "请填写有效的服务地址"
            return
        }
        if (url != server) cancelSourceScan()
        load {
            val saved = if (password == null) sessions.read(url.toString()) else null
            val token = try {
                if (password != null) DaoYingApi(Profile(url)).authenticate(password)
                else saved.takeIf { url.isHttps }
            } catch (e: SitePasswordRejected) {
                needsServicePassword = true
                throw e
            }
            val config = try {
                DaoYingApi(Profile(url, serviceToken = token)).verify()
            } catch (e: ServiceAuthRequired) {
                needsServicePassword = true
                if (url == server) { serviceToken = null; server = null }
                if (saved != null) sessions.clear()
                if (!url.isHttps) throw DaoYingException("请使用 Vercel 提供的 HTTPS 地址登录。")
                throw e
            }
            if (url != server) {
                cancelSourceScan()
                sourceHealth = emptyMap()
            }
            if (token != null) sessions.save(url.toString(), token) else sessions.clear()
            serviceToken = token
            needsServicePassword = false
            server = url
            tmdb = config.tmdb
            if (!tmdb) searchMode = SearchMode.Cms
            persistProfile()
            favorites = library.favorites(url.toString())
            history = library.history(url.toString())
            discoverHome = null
            recommendations = emptyList()
            recommendationKey = emptyList()
            recommendationJob?.cancel()
            cms = CatalogState()
            search = CatalogState()
            discovery = CatalogState()
            historyTrail.clear()
            place = Place(if (tmdb) Screen.Home else Screen.Cms)
            loadHome()
        }
    }

    fun saveSource(id: String?, name: String, address: String): Boolean {
        val url = TvNetwork.parseAddress(address)
        if (url == null) {
            error = "请填写有效的 CMS 视频源地址"
            return false
        }
        val sameAddress = sources.firstOrNull { it.url == url }
        if (id != null && sameAddress != null && sameAddress.id != id) {
            error = "该视频源已存在"
            return false
        }
        val existing = if (id != null) sources.firstOrNull { it.id == id } else sameAddress
        if (existing?.subscriptionId != null) { error = "订阅来源请通过刷新订阅更新"; return false }
        val source = existing?.takeIf { it.url == url }?.copy(name = name.trim().ifBlank { url.host }) ?: library.createSource(name.trim(), url)
        sources = if (existing == null) sources + source else sources.map { if (it.id == existing.id) source else it }
        if (searchSourceId == existing?.id && existing?.id != source.id) searchSourceId = null
        if (source.enabled && (activeSource == null || sourceId == existing?.id)) pickSource(source.id) else persistProfile()
        error = null
        return true
    }

    fun removeSource(id: String) {
        sources = sources.filterNot { it.id == id }
        if (searchSourceId == id) searchSourceId = null
        if (sourceId == id) pickSource(enabledSources.firstOrNull()?.id.orEmpty()) else persistProfile()
        search = CatalogState()
    }

    fun toggleSource(id: String) {
        val target = sources.firstOrNull { it.id == id } ?: return
        sources = sources.map { if (it.id == id) it.copy(enabled = !it.enabled) else it }
        if (target.enabled && searchSourceId == id) searchSourceId = null
        search = CatalogState()
        if (target.enabled && sourceId == id || sourceId.isBlank()) pickSource(enabledSources.firstOrNull()?.id.orEmpty())
        else persistProfile()
    }

    fun moveSource(id: String, delta: Int) {
        val i = sources.indexOfFirst { it.id == id }
        if (i < 0 || i + delta !in sources.indices) return
        sources = sources.toMutableList().apply { add(i + delta, removeAt(i)) }
        persistProfile()
    }

    private fun cancelSourceScan() {
        scanJob?.cancel()
        scanJob = null
        sourceHealth = sourceHealth.filterValues { it != "检测中" }
    }

    fun checkSources(one: TvSource? = null) {
        val endpoint = server ?: return
        val token = serviceToken
        val targets = one?.let { listOf(it) } ?: enabledSources
        if (targets.isEmpty()) return
        cancelSourceScan()
        sourceHealth = sourceHealth + targets.associate { it.id to "检测中" }
        scanJob = viewModelScope.launch {
            coroutineScope {
                val limit = Semaphore(3)
                targets.map { source ->
                    async {
                        limit.withPermit {
                            val start = android.os.SystemClock.elapsedRealtime()
                            val status = try {
                                DaoYingApi(serviceProfile(endpoint, source, token)).categories()
                                "可达 · " + (android.os.SystemClock.elapsedRealtime() - start) + " ms"
                            } catch (e: CancellationException) { throw e }
                            catch (_: Exception) { "不可达" }
                            sourceHealth = sourceHealth + (source.id to status)
                        }
                    }
                }.awaitAll()
            }
        }
    }

    fun showSourceFeedback(message: String) { sourceFeedback = message }

    fun importSourceJson(raw: String) {
        try {
            val incoming = SourceTransfer.parse(raw)
            val count = mergeSources(incoming)
            sourceFeedback = "已合并 " + count + " 个本地源"
        } catch (e: DaoYingException) { sourceFeedback = e.message }
    }

    fun importSourceUrl(address: String) {
        val url = TvNetwork.parseAddress(address) ?: run { sourceFeedback = "请输入有效的 JSON 地址"; return }
        fetchSourceList(url) {
            val count = mergeSources(it)
            sourceFeedback = "已合并 " + count + " 个本地源"
        }
    }

    fun exportSources(): String = SourceTransfer.export(sources.filter { it.subscriptionId == null })

    fun subscribe(name: String, address: String) {
        val url = TvNetwork.parseAddress(address) ?: run { sourceFeedback = "请输入有效的订阅地址"; return }
        val saved = subscriptions.firstOrNull { SourceTransfer.sameAddress(it.url, url) }
        val row = saved ?: SourceSubscription(java.util.UUID.randomUUID().toString(), url, name.trim().ifBlank { url.host }, 0)
        refreshSubscription(row)
    }

    fun refreshSubscription(row: SourceSubscription) {
        fetchSourceList(row.url) { entries ->
            val refreshed = row.copy(updatedAt = System.currentTimeMillis())
            val count = mergeSources(entries, row.id)
            subscriptions = subscriptions.filterNot { it.id == row.id } + refreshed
            library.saveSubscriptions(subscriptions)
            sourceFeedback = "订阅已同步 · " + count + " 个源"
        }
    }

    fun removeSubscription(id: String) {
        cancelTask()
        sources = sources.filterNot { it.subscriptionId == id }
        subscriptions = subscriptions.filterNot { it.id == id }
        library.saveSubscriptions(subscriptions)
        normalizeSources()
        sourceFeedback = "已移除订阅，其他来源不变"
    }

    private fun fetchSourceList(url: HttpUrl, complete: (List<SourceImport>) -> Unit) {
        sourceFeedback = "正在加载清单…"
        load {
            try { complete(SourceTransfer.parse(TvNetwork.loadSourceList(url))) }
            catch (e: CancellationException) { throw e }
            catch (e: Exception) { sourceFeedback = if (e is DaoYingException) e.message else "无法读取来源清单，请检查地址" }
        }
    }

    private fun mergeSources(entries: List<SourceImport>, subscriptionId: String? = null): Int {
        val next = SourceTransfer.merge(sources, entries, subscriptionId)
        sources = next.first
        normalizeSources()
        return next.second
    }

    private fun normalizeSources() {
        if (enabledSources.none { it.id == sourceId }) sourceId = enabledSources.firstOrNull()?.id.orEmpty()
        if (enabledSources.none { it.id == searchSourceId }) searchSourceId = null
        cms = CatalogState()
        search = CatalogState()
        persistProfile()
    }

    fun pickSource(id: String) {
        if (id.isNotEmpty() && enabledSources.none { it.id == id }) return
        sourceId = id
        cms = CatalogState()
        persistProfile()
        if (screen == Screen.Cms) refresh()
    }

    fun home() = navigate(if (tmdb) Screen.Home else Screen.Cms)

    fun navigate(target: Screen) {
        val actual = if (target == Screen.Home && !tmdb) Screen.Cms else target
        if (screen == actual) return
        enter(Place(actual), rememberOrigin = false)
        when (actual) {
            Screen.Home -> if (discoverHome == null) refresh() else refreshRecommendations()
            Screen.Cms -> if (cms.categories.isEmpty() && cms.cards.isEmpty()) refresh()
            Screen.Discover -> if (discovery.cards.isEmpty()) selectDiscovery(discoveryType)
            else -> Unit
        }
    }

    fun refresh() = load { loadHome() }

    private suspend fun loadHome() {
        when (screen) {
            Screen.Home -> {
                discoverHome = api()?.discoverHome()
                refreshRecommendations()
            }
            Screen.Cms -> {
                val source = activeSource ?: return
                val client = api(source) ?: return
                val categories = client.categories()
                val data = client.catalog(null, "", 1)
                cms = CatalogState(categories = categories, cards = data.items)
                probe("home loaded cards=" + data.items.size)
            }
            else -> Unit
        }
    }

    private fun refreshRecommendations() {
        val client = api() ?: return
        val seeds = (favorites.map { it.card } + history.mapNotNull { it.tmdb })
            .filter { it.kind == "tv" || it.kind == "movie" }.distinctBy(Card::key).take(3)
        val key = seeds.map(Card::key)
        if (key == recommendationKey) return
        recommendationKey = key
        recommendationJob?.cancel()
        recommendations = emptyList()
        if (seeds.isEmpty()) return
        recommendationJob = viewModelScope.launch {
            val all = coroutineScope {
                seeds.map { seed -> async {
                    try { client.recommended(seed) }
                    catch (e: CancellationException) { throw e }
                    catch (_: Exception) { emptyList<Card>() }
                } }.awaitAll()
            }
            recommendations = all.flatten().filter { it.key !in key }.distinctBy(Card::key).take(12)
        }
    }

    fun browse(category: String?) {
        val source = activeSource ?: return
        val client = api(source) ?: return
        load {
            val result = client.catalog(category, "", 1)
            cms = cms.copy(category = category, cards = result.items, page = 1, lastPage = result.totalPages)
            place = place.copy(focusKey = null)
        }
    }

    fun selectDiscovery(type: String, genre: String? = null, filter: DiscoverFilter = discoveryFilter) {
        val client = api() ?: return
        val refreshGenres = type != discoveryType || discovery.categories.isEmpty()
        discoveryType = type
        discoveryFilter = filter
        load {
            val genres = if (refreshGenres) client.genres(type) else discovery.categories
            val page = client.tmdbPage(type, genre, "", 1, filter)
            discovery = CatalogState(genres, genre, page.items, 1, page.totalPages)
            place = place.copy(focusKey = null)
        }
    }

    fun changeSearchMode(mode: SearchMode) {
        if (mode == SearchMode.Tmdb && !tmdb || mode == searchMode) return
        cancelTask()
        searchMode = mode
        search = CatalogState()
    }

    fun scopeSearch(id: String?) {
        searchSourceId = id
        if (search.query.isNotBlank()) search(search.query)
    }

    fun submitSearch(query: String) {
        updateSearchHistory(recordTvSearch(searchHistory, query))
        search(query)
    }

    fun deleteSearchRecord(query: String) = updateSearchHistory(searchHistory.filterNot { it == query })

    fun clearSearchHistory() = updateSearchHistory(emptyList())

    private fun updateSearchHistory(records: List<String>) {
        if (records == searchHistory) return
        searchHistory = records
        library.searchHistory = records
    }

    fun search(query: String, page: Int = 1) {
        val value = query.trim()
        if (value.isBlank()) {
            cancelTask()
            search = CatalogState()
            return
        }
        val client = api() ?: return
        val targets = enabledSources.filter { searchSourceId == null || it.id == searchSourceId }
        val mode = searchMode
        search = search.copy(query = value, page = page)
        load {
            search = if (mode == SearchMode.Tmdb) {
                val result = client.tmdbPage("movie", null, value, page)
                CatalogState(cards = result.items, page = page, lastPage = result.totalPages, query = value, feedback = "找到 " + result.items.size + " 部作品")
            } else {
                if (targets.isEmpty()) throw DaoYingException("请先在设置中添加视频源")
                val pages = coroutineScope {
                    val limit = Semaphore(3)
                    targets.map { target ->
                        async {
                            limit.withPermit {
                                try { api(target)?.catalog(null, value, page) }
                                catch (e: CancellationException) { throw e }
                                catch (_: Exception) { null }
                            }
                        }
                    }.awaitAll()
                }
                val valid = pages.filterNotNull()
                if (valid.isEmpty()) throw DaoYingException("视频源搜索失败，请检查连接或更换来源")
                val cards = valid.flatMap { it.items }.distinctBy(Card::key)
                val groups = groupTvSearch(cards)
                val total = valid.mapNotNull { it.totalPages }.maxOrNull() ?: (if (cards.isNotEmpty()) page + 1 else page)
                CatalogState(cards = groups.map { it.card }, page = page, lastPage = total, query = value,
                    feedback = "搜索完成 · " + valid.size + "/" + targets.size + " 个源 · " + groups.size + " 部作品 / " + cards.size + " 条来源结果",
                    groups = groups.filter { it.items.size > 1 }.associate { it.card.key to it.items })
            }
            place = place.copy(focusKey = null)
        }
    }

    fun page(delta: Int) {
        val current = when (screen) { Screen.Search -> search; Screen.Discover -> discovery; else -> cms }
        val target = current.page + delta
        if (target < 1 || delta > 0 && !current.hasNext) return
        if (screen == Screen.Search) { search(current.query, target); return }
        val forDiscover = screen == Screen.Discover
        val client = (if (forDiscover) api() else api(activeSource ?: return)) ?: return
        load {
            val result = if (forDiscover) client.tmdbPage(discoveryType, current.category, "", target, discoveryFilter) else client.catalog(current.category, "", target)
            val state = current.copy(cards = result.items, page = target, lastPage = result.totalPages)
            if (forDiscover) discovery = state else cms = state
            place = place.copy(focusKey = null)
        }
    }

    fun open(item: Card, resume: HistoryEntry? = null, originKey: String = item.key) {
        val previousTmdb = card?.takeIf { screen == Screen.Detail && it.kind != "cms" }
        val episodeToFind = if (previousTmdb?.kind == "tv" && item.kind == "cms") requestedEpisode else null
        place = place.copy(focusKey = originKey)
        enter(Place(Screen.Detail, item, episode = resume, tmdbSeed = resume?.tmdb ?: previousTmdb, requestedEpisode = episodeToFind), rememberOrigin = true)
        fetchDetail()
    }

    fun fetchDetail() {
        val item = card ?: return
        details = null
        tmdbDetails = null
        matchJob?.cancel()
        matchBusy = false
        matches = emptyList()
        matchError = null
        season = null
        seasonInfo = null
        seasonInfoError = false
        seasonInfoBusy = false
        requestedEpisode = place.requestedEpisode
        selection = null
        lineIndex = 0
        if (item.kind != "cms") {
            val client = api() ?: return
            load {
                val result = client.tmdbDetail(item)
                tmdbDetails = result
                season = if (result.card.kind == "tv") result.seasons.firstOrNull { it.number > 0 }?.number ?: 1 else null
                startMatching(result.card)
            }
        } else {
            val source = enabledSources.firstOrNull { it.id == item.sourceId }
            if (source == null) { error = "该视频源已移除或停用，可前往设置检查"; return }
            val client = api(source) ?: return
            load {
                details = client.detail(item.id)
                applyResume()
                applyRequestedEpisode()
                probe("CMS detail loaded")
            }
        }
    }

    private fun applyResume() {
        val previous = place.episode ?: return
        val lines = details?.lines ?: return
        val line = lines.withIndex().filter { it.value.name == previous.line }.singleOrNull() ?: return
        val episode = line.value.episodes.withIndex().filter { it.value.name == previous.episode }.singleOrNull() ?: return
        lineIndex = line.index
        selection = Selection(line.index, episode.index)
    }

    private fun applyRequestedEpisode() {
        val number = requestedEpisode ?: return
        val lines = details?.lines ?: return
        val pattern = Regex("(?i)^(?:第\\s*0*" + number + "\\s*[集话話]|(?:ep(?:isode)?\\s*)?0*" + number + ")$")
        for ((index, line) in lines.withIndex()) {
            val found = line.episodes.withIndex().filter { pattern.matches(it.value.name.trim()) }.singleOrNull() ?: continue
            lineIndex = index
            selection = Selection(index, found.index)
            return
        }
    }

    fun findEpisode(number: Int) {
        requestedEpisode = number
        place = place.copy(requestedEpisode = number)
    }

    fun fetchSeason() {
        val item = tmdbDetails?.card?.takeIf { it.kind == "tv" } ?: return
        val number = season ?: return
        val client = api() ?: return
        seasonJob?.cancel()
        seasonInfo = null
        seasonInfoError = false
        seasonInfoBusy = true
        seasonJob = viewModelScope.launch {
            try {
                seasonInfo = client.tmdbSeason(item, number)
                seasonInfoBusy = false
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { seasonInfoBusy = false; seasonInfoError = true }
        }
    }

    fun changeSeason(number: Int) {
        season = number
        requestedEpisode = null
        place = place.copy(requestedEpisode = null)
        val item = tmdbDetails?.card ?: return
        startMatching(item)
        fetchSeason()
    }

    private fun startMatching(item: Card) {
        matchJob?.cancel()
        matches = emptyList()
        matchError = null
        matchBusy = false
        val client = api() ?: return
        val targets = enabledSources
        if (targets.isEmpty()) return
        val requestedSeason = season
        matchBusy = true
        matchJob = viewModelScope.launch {
            try {
                client.matchStream(item, targets, requestedSeason).collect { matches = it }
            } catch (e: CancellationException) {
                throw e
            } catch (_: Exception) {
                matchError = if (matches.isEmpty()) "播放源匹配失败，可到搜索中心找播放源"
                    else "部分源未完成匹配，已找到的源可以使用"
            } finally {
                if (isActive) matchBusy = false
            }
        }
    }

    fun chooseLine(index: Int) {
        cancelTask()
        lineIndex = index
        selection = null
    }

    fun resumePosition(line: Line, episode: Episode): Long = historyKey(line, episode)?.let(library::position) ?: 0L

    private val summaryCache = linkedMapOf<Triple<String, String, String>, String>()

    suspend fun summarize(detail: Detail, onText: (String) -> Unit) {
        val endpoint = server ?: throw DaoYingException("请先连接服务")
        val key = Triple(endpoint.toString(), card?.key.orEmpty(), detail.synopsis)
        summaryCache[key]?.let { onText(it); return }
        var result = ""
        DaoYingApi(serviceProfile(endpoint)).summarize(detail).collect {
            result = it
            onText(it)
        }
        if (summaryCache.size >= 12) summaryCache.remove(summaryCache.keys.first())
        summaryCache[key] = result
    }

    fun canStepEpisode(delta: Int): Boolean {
        val selected = selection ?: return false
        return details?.lines?.getOrNull(selected.lineIndex)?.episodes?.getOrNull(selected.episodeIndex + delta) != null
    }

    fun stepEpisode(delta: Int) {
        val selected = selection ?: return
        if (busy || !canStepEpisode(delta)) return
        play(selected.episodeIndex + delta)
    }

    fun play(index: Int) {
        val item = card ?: return
        val detail = details ?: return
        val line = detail.lines.getOrNull(lineIndex) ?: return
        val episode = line.episodes.getOrNull(index) ?: return
        val key = historyKey(line, episode)
        val source = enabledSources.firstOrNull { it.id == item.sourceId } ?: return
        val client = api(source) ?: return
        val serverKey = server?.toString() ?: return
        load {
            val address = client.playback(line, episode)
            selection = Selection(lineIndex, index)
            playback = PlaybackSession(detail.title + " · " + episode.name, address, key,
                key?.let(library::position) ?: 0L, HistoryEntry(item.copy(poster = detail.poster ?: item.poster), line.name, episode.name, 0, 0, place.tmdbSeed), serverKey)
            place = place.copy(screen = Screen.Playback)
        }
    }

    internal fun storeProgress(session: PlaybackSession, positionMs: Long, durationMs: Long, finished: Boolean) {
        val key = session.key ?: return
        if (!finished && positionMs < 2_000L) return
        val position = if (finished || durationMs > 0 && durationMs - positionMs < 1_500L) 0L else positionMs
        library.savePosition(key, position)
        val entry = session.record.copy(positionMs = position, durationMs = durationMs)
        val prior = if (session.serverKey == server?.toString()) history else library.history(session.serverKey)
        val next = listOf(entry) + prior.filterNot { it.card.key == entry.card.key }
        library.saveHistory(session.serverKey, next)
        if (session.serverKey == server?.toString()) history = next.take(80)
    }

    fun favorite(): Boolean = card?.let { item -> favorites.any { it.card.key == item.key } } ?: false

    fun toggleFavorite() {
        val item = card ?: return
        val key = server?.toString() ?: return
        val formatted = if (item.kind == "cms") item.copy(poster = details?.poster ?: item.poster) else tmdbDetails?.card ?: item
        val now = System.currentTimeMillis()
        favorites = if (favorite()) favorites.filterNot { it.card.key == item.key }
        else (listOf(FavoriteRecord(formatted, WatchStatus.Planned, now, now)) + favorites).take(150)
        library.saveFavorites(key, favorites)
    }

    fun removeFavorites(keys: Set<String>) {
        val endpoint = server?.toString() ?: return
        favorites = favorites.filterNot { it.card.key in keys }
        library.saveFavorites(endpoint, favorites)
    }

    fun changeWatchStatus(keys: Set<String>, status: WatchStatus) {
        val endpoint = server?.toString() ?: return
        val now = System.currentTimeMillis()
        favorites = favorites.map {
            if (it.card.key in keys) it.copy(status = status, changedAt = now) else it
        }
        library.saveFavorites(endpoint, favorites)
    }

    fun removeWatchRecord(card: Card) {
        val endpoint = server?.toString() ?: return
        library.forgetHistory(endpoint, card)
        history = history.filterNot { it.card.key == card.key }
        library.saveHistory(endpoint, history)
    }

    fun clearWatchRecords() {
        val endpoint = server?.toString() ?: return
        library.forgetHistory(endpoint)
        history = emptyList()
        library.saveHistory(endpoint, history)
    }

    fun back(): Boolean {
        if (screen == Screen.Playback) {
            playback = null
            place = place.copy(screen = Screen.Detail)
            return true
        }
        if (screen == Screen.Detail) {
            cancelTask()
            val previous = historyTrail.removeLastOrNull() ?: Place(if (tmdb) Screen.Home else Screen.Cms)
            place = previous
            if (screen == Screen.Detail) fetchDetail()
            else probe("catalog restored")
            return true
        }
        if (screen in listOf(Screen.Search, Screen.Favorites, Screen.History, Screen.Discover, Screen.Setup) && connected ||
            screen == Screen.Cms && tmdb) {
            home()
            return true
        }
        return false
    }

    private fun enter(next: Place, rememberOrigin: Boolean) {
        cancelTask()
        if (rememberOrigin) historyTrail.addLast(place) else historyTrail.clear()
        place = next
    }

    private fun cancelTask() {
        task?.cancel()
        seasonJob?.cancel()
        matchJob?.cancel()
        seasonInfoBusy = false
        busy = false
        matchBusy = false
        error = null
    }

    private fun serviceProfile(endpoint: HttpUrl, source: TvSource? = null, attemptedToken: String? = serviceToken): Profile {
        return Profile(endpoint, source, attemptedToken) {
            viewModelScope.launch {
                if (server == endpoint && serviceToken == attemptedToken) {
                    server = null
                    serviceToken = null
                    sessions.clear()
                    serverInput = endpoint.toString()
                    needsServicePassword = true
                    navigate(Screen.Setup)
                    error = "会话已过期，请重新验证。"
                }
            }
        }
    }

    private fun api(source: TvSource? = null) = server?.let { DaoYingApi(serviceProfile(it, source)) }

    private fun persistProfile() = library.saveProfile(server?.toString() ?: serverInput, sources, sourceId)

    private fun historyKey(line: Line, episode: Episode): ProgressKeys? {
        val item = card ?: return null
        val endpoint = server ?: return null
        val source = sources.firstOrNull { it.id == item.sourceId } ?: return null
        if (details?.lines?.count { it.name == line.name } != 1 || line.episodes.count { it.name == episode.name } != 1) return null
        return ProgressKeys(endpoint.toString(), source.id, item.id, source.url.toString(), line.name, episode.name)
    }

    private fun load(block: suspend () -> Unit) {
        task?.cancel()
        error = null
        busy = true
        task = viewModelScope.launch {
            try {
                block()
                busy = false
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                error = when (e) {
                    is DaoYingException -> e.message
                    is java.net.SocketTimeoutException -> "连接超时，请检查服务地址和网络"
                    is javax.net.ssl.SSLException -> "无法建立安全连接，请检查服务证书和地址"
                    else -> "暂时无法连接服务，请重试"
                }
                busy = false
            }
        }
    }
}

internal fun probe(message: String) {
    if (BuildConfig.DEBUG) Log.i("DaoYingTV", message)
}
