package io.github.consistentk.vodhub.tv.data

import java.text.Normalizer
import java.util.Locale

internal data class TvSearchGroup(val card: Card, val items: List<Card>)

private val space = Regex("\\s+")
private val yearPattern = Regex("^(19|20)\\d{2}$")
private val extraVersion = Regex("解说|预告|花絮|片段")

/** Follow Web searchGroups.ts: require a complete title, a known year and a known category. */
private fun identity(card: Card): String? {
    val title = Normalizer.normalize(card.title, Normalizer.Form.NFKC).trim().replace(space, " ").lowercase(Locale.ROOT)
    val year = card.year.trim()
    val type = card.group
    if (title.isBlank() || !yearPattern.matches(year) || extraVersion.containsMatchIn(title + " " + type)) return null
    val genre = when {
        "短剧" in type -> "short"
        "综艺" in type -> "variety"
        "纪录" in type -> "documentary"
        "动漫" in type -> "anime"
        "剧" in type || "电视" in type -> "tv"
        "片" in type || "电影" in type -> "movie"
        else -> return null
    }
    return title.length.toString() + ":" + title + ":" + year + ":" + genre
}

internal fun groupTvSearch(cards: List<Card>): List<TvSearchGroup> = cards.distinctBy(Card::key)
    .groupBy { identity(it)?.let { id -> "same:" + id } ?: "only:" + it.key }
    .values.map { items ->
        val first = items.first()
        val count = items.map(Card::sourceId).distinct().size
        val label = when {
            count > 1 -> count.toString() + " 个来源"
            items.size > 1 -> items.size.toString() + " 条结果"
            else -> first.note
        }
        val poster = items.firstOrNull { !it.poster.isNullOrBlank() }?.poster
        TvSearchGroup(first.copy(poster = poster, note = label), items)
    }
