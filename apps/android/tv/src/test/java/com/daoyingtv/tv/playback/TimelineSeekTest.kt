package com.daoyingtv.tv.playback

import org.junit.Assert.assertEquals
import org.junit.Test

class TimelineSeekTest {
    @Test
    fun holdAccelerationDoublesAtEachThresholdAndCapsAtFour() {
        assertEquals(1, seekHoldMultiplier(0L))
        assertEquals(1, seekHoldMultiplier(1_199L))
        assertEquals(2, seekHoldMultiplier(1_200L))
        assertEquals(2, seekHoldMultiplier(2_499L))
        assertEquals(4, seekHoldMultiplier(2_500L))
        assertEquals(4, seekHoldMultiplier(60_000L))
    }
}
