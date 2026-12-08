package com.daoyingtv.tv.data

import okhttp3.HttpUrl.Companion.toHttpUrl
import org.junit.Assert.*
import org.junit.Test

class TvPoliciesTest {
    @Test
    fun plaintextIsAllowedForTheChosenServiceOriginOnly() {
        val service = "http://personal.example:8080/prefix/".toHttpUrl()
        val debug = "http://192.0.2.10:9999/".toHttpUrl()
        val api = "http://personal.example:8080/prefix/api/daoyingtv/config".toHttpUrl()
        assertTrue(isTvRequestAllowed(api, service, null))
        assertFalse(isTvRequestAllowed(api, null, null))
        assertFalse(isTvRequestAllowed("http://personal.example:8081/".toHttpUrl(), service, null))
        assertFalse(isTvRequestAllowed("http://other.example:8080/".toHttpUrl(), service, null))
        assertFalse(isTvRequestAllowed("http://user:pass@personal.example:8080/".toHttpUrl(), service, null))
        assertFalse(isTvRequestAllowed(api, "https://personal.example:8080/".toHttpUrl(), null))
        assertTrue(isTvRequestAllowed("https://other.example/".toHttpUrl(), service, null))
        assertTrue(isTvRequestAllowed(debug, service, debug))
    }

    @Test
    fun progressNamespacesSeparateServersSourcesTitlesAndEpisodes() {
        val baseline = ProgressKeys("https://a.example/", "source", "10", "https://cms.example/", "HD", "第1集")
        val second = ProgressKeys("https://a.example/", "source", "10", "https://cms.example/", "HD", "第2集")
        val otherSource = ProgressKeys("https://a.example/", "other", "10", "https://ols.example/", "HD", "第1集")
        val otherTitle = ProgressKeys("https://a.example/", "source", "100", "https://cms.example/", "HD", "第1集")
        val otherServer = ProgressKeys("https://b.example/", "source", "10", "https://cms.example/", "HD", "第1集")
        assertEquals(baseline.filmScope, second.filmScope)
        assertNotEquals(baseline.episodeKey, second.episodeKey)
        assertTrue(baseline.episodeKey.startsWith(baseline.filmScope))
        assertFalse(otherSource.episodeKey.startsWith(baseline.filmScope))
        assertFalse(otherTitle.episodeKey.startsWith(baseline.filmScope))
        assertFalse(otherServer.episodeKey.startsWith(baseline.serverScope))
        assertEquals(64, baseline.legacy.length)
        assertNotEquals(ProgressKeys.deleted(baseline.filmScope), ProgressKeys.deleted(baseline.serverScope))
    }

    @Test
    fun searchGroupsOnlyMergeKnownIdentitiesAndKeepPreferredSource() {
        val a = Card("1", "极速  电影", sourceId = "one", year = "2024", group = "动作片")
        val b = Card("2", "极速 电影", poster = "https://asset.example/poster.jpg", sourceId = "two", year = "2024", group = "电影")
        val c = Card("3", "极速 电影", sourceId = "three", group = "电影")
        val d = Card("4", "极速 电影 解说", sourceId = "four", year = "2024", group = "电影")
        val e = Card("5", "极速 电影", sourceId = "five", year = "2024", group = "电视剧")
        val g = groupTvSearch(listOf(a, b, a, c, d, e))
        assertEquals(4, g.size)
        assertEquals(listOf(a, b), g[0].items)
        assertEquals("one", g[0].card.sourceId)
        assertEquals(b.poster, g[0].card.poster)
        assertEquals("2 个来源", g[0].card.note)
        assertEquals(listOf(c, d, e), g.drop(1).map { it.items.single() })
    }

    @Test
    fun subscriptionsDoNotShadowLocalEntriesAndKeepExistingEnableChoice() {
        val personal = TvSource("p", "个人", "https://a.example/".toHttpUrl(), enabled = false)
        val kept = TvSource("s", "旧名称", "https://b.example/".toHttpUrl(), enabled = false, subscriptionId = "sub")
        val obsolete = TvSource("o", "旧源", "https://c.example/".toHttpUrl(), subscriptionId = "sub")
        val unrelated = TvSource("u", "其他订阅", "https://d.example/".toHttpUrl(), subscriptionId = "other")
        val incoming = listOf(SourceImport(personal.url, "不应覆盖", true), SourceImport(kept.url, "新名称", true))
        val (result, count) = SourceTransfer.merge(listOf(personal, kept, obsolete, unrelated), incoming, "sub")
        assertEquals(listOf(personal, kept.copy(name = "新名称"), unrelated), result)
        assertEquals(1, count)
    }
}
