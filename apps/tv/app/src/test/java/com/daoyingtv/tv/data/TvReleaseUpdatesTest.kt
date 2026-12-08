package com.daoyingtv.tv.data

import org.junit.Assert.assertEquals
import org.junit.Test

class TvReleaseUpdatesTest {
    @Test
    fun comparesVersionPartsNumericallyAndBuildsOfficialReleaseUrl() {
        assertEquals(
            TvUpdate.Available("1.10.0", "https://github.com/consistent-k/DaoYingTV/releases/tag/v1.10.0"),
            selectTvUpdate("1.9.12", "v1.10.0", setOf("DaoYingTV-1.10.0-TV.apk"))
        )
    }

    @Test
    fun doesNotRecommendTheSameVersionOrADowngrade() {
        val assets = setOf("DaoYingTV-1.0.0-TV.apk")
        assertEquals(TvUpdate.UpToDate, selectTvUpdate("1.0.0", "v1.0.0", assets))
        assertEquals(TvUpdate.UpToDate, selectTvUpdate("2.0.0", "v1.0.0", assets))
    }

    @Test
    fun ignoresReleasesWithoutAStableTagAndMatchingTvApk() {
        assertEquals(TvUpdate.NoRelease, selectTvUpdate("1.0.0", "v2.0.0-beta.1", setOf("DaoYingTV-2.0.0-beta.1-TV.apk")))
        assertEquals(TvUpdate.NoRelease, selectTvUpdate("1.0.0", "v2.0.0", setOf("DaoYingTV-2.0.0-TV-debug.apk")))
        assertEquals(TvUpdate.NoRelease, selectTvUpdate("1.0.0", "v2.0.0", setOf("DaoYingTV-2.0.0-mac-arm64.dmg")))
        assertEquals(TvUpdate.NoRelease, selectTvUpdate("1.0.0", "v2.0.0", setOf("DaoYingTV-1.9.0-TV.apk")))
        assertEquals(TvUpdate.NoRelease, selectTvUpdate("1.0.0", "v02.0.0", setOf("DaoYingTV-02.0.0-TV.apk")))
    }
}
