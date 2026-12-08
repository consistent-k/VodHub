package com.daoyingtv.tv.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

internal val TvPlaybackRates = listOf(0.5f, 1f, 1.25f, 1.5f, 2f)

enum class WatchStatus(val title: String) {
    Planned("想看"), Watching("在看"), Finished("看完");

    companion object {
        fun fromStorage(value: String): WatchStatus = entries.firstOrNull { it.name == value } ?: Planned
    }
}

data class FavoriteRecord(val card: Card, val status: WatchStatus, val addedAt: Long, val changedAt: Long)

data class HistoryEntry(val card: Card, val line: String, val episode: String, val positionMs: Long, val durationMs: Long, val tmdb: Card? = null)

class DeviceLibrary(context: Context) {
    private val settings = context.getSharedPreferences("tv-profile", Context.MODE_PRIVATE)
    private val lists = context.getSharedPreferences("tv-library", Context.MODE_PRIVATE)
    private val progress = context.getSharedPreferences("tv-progress", Context.MODE_PRIVATE)

    val server: String get() = settings.getString("server", "").orEmpty()
    var dark: Boolean
        get() = settings.getString("theme", "dark") != "light"
        set(value) { settings.edit().putString("theme", if (value) "dark" else "light").apply() }
    var autoplay: Boolean
        get() = settings.getBoolean("autoplay", true)
        set(value) { settings.edit().putBoolean("autoplay", value).apply() }

    var autoNext: Boolean
        get() = settings.getBoolean("auto_next", false)
        set(value) { settings.edit().putBoolean("auto_next", value).apply() }

    var rate: Float
        get() = settings.getFloat("playback_rate", 1f).takeIf { it in TvPlaybackRates } ?: 1f
        set(value) { if (value in TvPlaybackRates) settings.edit().putFloat("playback_rate", value).apply() }

    fun sources(): List<TvSource> = objects(settings.getString("sources", null)).mapNotNull {
        val url = TvNetwork.parseAddress(it.optString("url")) ?: return@mapNotNull null
        val id = it.optString("id").ifBlank { return@mapNotNull null }
        TvSource(id, it.optString("name").ifBlank { url.host }, url, it.optBoolean("enabled", true),
            it.optString("subscriptionId").ifBlank { null })
    }.ifEmpty {
        TvNetwork.parseAddress(settings.getString("source", "").orEmpty())?.let {
            listOf(TvSource("legacy", it.host, it))
        }.orEmpty()
    }

    val selected: String get() = settings.getString("selected_source", "").orEmpty()

    fun saveProfile(server: String, sources: List<TvSource>, selected: String?) {
        val data = JSONArray()
        sources.forEach { data.put(JSONObject().put("id", it.id).put("name", it.name).put("url", it.url.toString())
            .put("enabled", it.enabled).put("subscriptionId", it.subscriptionId)) }
        settings.edit().putString("server", server).putString("sources", data.toString())
            .putString("selected_source", selected.orEmpty()).remove("source").apply()
    }

    fun createSource(name: String, url: okhttp3.HttpUrl) = TvSource(UUID.randomUUID().toString(), name.ifBlank { url.host }, url)
    fun subscriptions(): List<SourceSubscription> = objects(settings.getString("subscriptions", null)).mapNotNull {
        val url = TvNetwork.parseAddress(it.optString("url")) ?: return@mapNotNull null
        val id = it.optString("id").ifBlank { return@mapNotNull null }
        SourceSubscription(id, url, it.optString("name").ifBlank { url.host }, it.optLong("updatedAt"))
    }

    fun saveSubscriptions(rows: List<SourceSubscription>) {
        val data = rows.map { JSONObject().put("id", it.id).put("url", it.url.toString()).put("name", it.name).put("updatedAt", it.updatedAt) }
        settings.edit().putString("subscriptions", JSONArray(data).toString()).apply()
    }

    var searchHistory: List<String>
        get() = runCatching {
            val data = JSONArray(lists.getString("search_history", "[]"))
            (0 until data.length()).mapNotNull { data.opt(it) as? String }
                .filter(String::isNotBlank).distinct().take(TvSearchHistoryLimit)
        }.getOrDefault(emptyList())
        set(value) {
            val edit = lists.edit()
            if (value.isEmpty()) edit.remove("search_history")
            else edit.putString("search_history", JSONArray(value).toString())
            edit.apply()
        }

    fun favorites(server: String) = objects(lists.getString("favorites:" + server, null)).mapIndexedNotNull { index, it ->
        val card = decodeCard(it.optJSONObject("card") ?: it) ?: return@mapIndexedNotNull null
        FavoriteRecord(card, WatchStatus.fromStorage(it.optString("status")), it.optLong("addedAt", -index.toLong()),
            it.optLong("changedAt", -index.toLong()))
    }

    fun saveFavorites(server: String, records: List<FavoriteRecord>) = save("favorites:" + server, records.take(150).map {
        JSONObject().put("card", encodeCard(it.card)).put("status", it.status.name)
            .put("addedAt", it.addedAt).put("changedAt", it.changedAt)
    })
    fun history(server: String) = objects(lists.getString("history:" + server, null)).mapNotNull {
        val card = it.optJSONObject("card")?.let(::decodeCard) ?: return@mapNotNull null
        HistoryEntry(card, it.optString("line"), it.optString("episode"), it.optLong("position"), it.optLong("duration"),
            it.optJSONObject("tmdb")?.let(::decodeCard))
    }

    fun saveHistory(server: String, history: List<HistoryEntry>) = save("history:" + server, history.take(80).map {
        JSONObject().put("card", encodeCard(it.card)).put("line", it.line).put("episode", it.episode)
            .put("position", it.positionMs).put("duration", it.durationMs).put("tmdb", it.tmdb?.let(::encodeCard))
    })

    internal fun position(keys: ProgressKeys): Long {
        if (progress.contains(keys.episodeKey)) return progress.getLong(keys.episodeKey, 0L)
        if (progress.getBoolean(ProgressKeys.deleted(keys.serverScope), false) ||
            progress.getBoolean(ProgressKeys.deleted(keys.filmScope), false)) return 0L
        return progress.getLong(keys.legacy, 0L)
    }

    internal fun savePosition(keys: ProgressKeys, position: Long) {
        progress.edit().putLong(keys.episodeKey, position).remove(keys.legacy).apply()
    }

    fun forgetHistory(server: String, card: Card? = null) {
        val scope = if (card == null) ProgressKeys.serverScope(server) else ProgressKeys.filmScope(server, card.sourceId, card.id)
        val edit = progress.edit().putBoolean(ProgressKeys.deleted(scope), true)
        progress.all.keys.forEach { key ->
            if (key.startsWith(scope) || key != ProgressKeys.deleted(scope) && key.startsWith(ProgressKeys.deleted(scope))) {
                edit.remove(key)
            }
        }
        edit.apply()
    }

    private fun save(key: String, values: List<JSONObject>) {
        lists.edit().putString(key, JSONArray(values).toString()).apply()
    }

    private fun objects(json: String?): List<JSONObject> = if (json == null) emptyList() else runCatching {
        val values = JSONArray(json)
        (0 until values.length()).mapNotNull { values.optJSONObject(it) }
    }.getOrDefault(emptyList())

    private fun encodeCard(it: Card) = JSONObject().put("id", it.id).put("title", it.title).put("poster", it.poster)
        .put("note", it.note).put("backdrop", it.backdrop).put("overview", it.overview).put("kind", it.kind)
        .put("sourceId", it.sourceId).put("sourceName", it.sourceName).put("year", it.year).put("group", it.group)
        .put("score", it.score).put("original", it.original)

    private fun decodeCard(it: JSONObject): Card? {
        val id = it.optString("id")
        val title = it.optString("title")
        if (id.isBlank() || title.isBlank()) return null
        return Card(id, title, it.optString("poster").ifBlank { null }, it.optString("note"),
            it.optString("backdrop").ifBlank { null }, it.optString("overview"), it.optString("kind", "cms"),
            it.optString("sourceId"), it.optString("sourceName"), it.optString("year"), it.optString("group"),
            it.optDouble("score", 0.0), it.optString("original"))
    }
}
