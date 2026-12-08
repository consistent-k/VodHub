package com.daoyingtv.tv.data

import okio.BufferedSource

private const val MAX_EVENT_BYTES = 256L * 1024L

/** Consume bounded SSE frames until the caller recognizes a terminal event. */
internal fun BufferedSource.readSseEvents(
    maxEventBytes: Long = MAX_EVENT_BYTES, onEvent: (String, String) -> Boolean
): Boolean {
    var event = ""
    val data = StringBuilder()
    var hasData = false
    while (!exhausted()) {
        val line = readUtf8LineStrict(maxEventBytes)
        if (line.isEmpty()) {
            if (hasData && onEvent(event.ifEmpty { "message" }, data.toString())) return true
            event = ""
            data.clear()
            hasData = false
            continue
        }
        val value = line.substringAfter(':', "").removePrefix(" ")
        when (line.substringBefore(':')) {
            "event" -> event = value
            "data" -> {
                if (hasData) data.append('\n')
                data.append(value)
                hasData = true
                if (data.length > maxEventBytes) throw DaoYingException("服务流响应过大")
            }
        }
    }
    return false
}
