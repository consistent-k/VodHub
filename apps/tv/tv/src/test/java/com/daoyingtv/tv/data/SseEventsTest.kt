package com.daoyingtv.tv.data

import okio.Buffer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SseEventsTest {
    @Test
    fun deliversEachEventBeforeCompletionAndAcceptsCrLf() {
        val stream = Buffer().writeUtf8(": keep-alive\r\nevent: match\r\ndata: one\r\ndata: two\r\n\r\n" +
            "event: complete\ndata: {}\n\n")
        val received = mutableListOf<Pair<String, String>>()
        assertTrue(stream.readSseEvents { event, data ->
            received.add(event to data)
            event == "complete"
        })
        assertEquals(listOf("match" to "one\ntwo", "complete" to "{}"), received)
    }

    @Test
    fun doesNotTreatAnInterruptedStreamAsComplete() {
        val stream = Buffer().writeUtf8("event: match\ndata: {}\n\nevent: complete\ndata: {}\n")
        val events = mutableListOf<String>()
        assertFalse(stream.readSseEvents { event, _ ->
            events.add(event)
            event == "complete"
        })
        assertEquals(listOf("match"), events)
    }
}
