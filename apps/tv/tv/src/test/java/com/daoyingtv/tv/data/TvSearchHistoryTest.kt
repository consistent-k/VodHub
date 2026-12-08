package com.daoyingtv.tv.data

import org.junit.Assert.assertEquals
import org.junit.Test

class TvSearchHistoryTest {
    @Test
    fun trimsAndMovesRepeatedKeywordToFront() {
        assertEquals(listOf("倒映", "电影"), recordTvSearch(listOf("电影", "倒映"), " 倒映 "))
    }

    @Test
    fun ignoresBlankQueriesAndBoundsTheList() {
        val records = (1..TvSearchHistoryLimit).map(Int::toString)
        assertEquals(records, recordTvSearch(records, "  "))
        assertEquals(listOf("新片") + records.dropLast(1), recordTvSearch(records, "新片"))
    }
}
