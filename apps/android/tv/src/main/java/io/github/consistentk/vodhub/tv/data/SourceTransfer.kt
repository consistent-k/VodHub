package io.github.consistentk.vodhub.tv.data

import okhttp3.HttpUrl
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

internal const val MAX_SOURCE_BYTES = 1_000_000L
data class SourceSubscription(val id: String, val url: HttpUrl, val name: String, val updatedAt: Long)
data class SourceImport(val url: HttpUrl, val name: String, val enabled: Boolean)

internal object SourceTransfer {
    fun sameAddress(a: HttpUrl, b: HttpUrl): Boolean = key(a) == key(b)

    private fun key(url: HttpUrl): String = url.toString().trimEnd('/')

    fun parse(raw: String): List<SourceImport> {
        if (raw.toByteArray(Charsets.UTF_8).size > MAX_SOURCE_BYTES) throw VodHubException("来源清单最多 1 MB")
        try {
            val value = raw.trim().removePrefix("\uFEFF").trimStart()
            val data = if (value.startsWith("[")) JSONArray(value) else JSONObject(value).optJSONArray("sources")
            if (data == null || data.length() !in 1..250) throw VodHubException("清单须包含 1 到 250 个视频源")
            return (0 until data.length()).map { i ->
                val item = data.getJSONObject(i)
                val url = TvNetwork.parseAddress(item.optString("url")) ?: throw VodHubException("第 " + (i + 1) + " 个来源地址无效")
                SourceImport(url, item.optString("name").trim().take(96).ifBlank { url.host }, item.optBoolean("enabled", true))
            }.distinctBy { key(it.url) }
        } catch (e: org.json.JSONException) {
            throw VodHubException("不是有效的视频源 JSON 清单")
        }
    }

    /** Local imports never overwrite subscriptions, and subscriptions never shadow a local source. */
    fun merge(current: List<TvSource>, entries: List<SourceImport>, subscriptionId: String?): Pair<List<TvSource>, Int> {
        val next = current.toMutableList()
        var count = 0
        if (subscriptionId != null) next.removeAll { row ->
            row.subscriptionId == subscriptionId && entries.none { sameAddress(it.url, row.url) }
        }
        for (item in entries) {
            val index = next.indexOfFirst { sameAddress(it.url, item.url) }
            val prior = next.getOrNull(index)
            if (prior != null && prior.subscriptionId != subscriptionId) continue
            val source = if (prior == null) TvSource(UUID.randomUUID().toString(), item.name, item.url, item.enabled, subscriptionId)
            else prior.copy(name = item.name, enabled = if (subscriptionId == null) item.enabled else prior.enabled)
            if (index >= 0) next[index] = source else next.add(source)
            count++
        }
        return next.toList() to count
    }

    fun export(sources: List<TvSource>): String = JSONArray(sources.map {
        JSONObject().put("name", it.name).put("url", it.url.toString()).put("description", "").put("enabled", it.enabled)
    }).toString(2)
}
