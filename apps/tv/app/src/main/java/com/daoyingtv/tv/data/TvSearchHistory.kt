package com.daoyingtv.tv.data

internal const val TvSearchHistoryLimit = 20

internal fun recordTvSearch(history: List<String>, query: String): List<String> {
    val value = query.trim()
    if (value.isEmpty()) return history
    return (listOf(value) + history.filterNot { it == value }).take(TvSearchHistoryLimit)
}
