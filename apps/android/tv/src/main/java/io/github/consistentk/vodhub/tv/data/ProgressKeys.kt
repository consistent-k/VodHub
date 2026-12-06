package io.github.consistentk.vodhub.tv.data

import java.security.MessageDigest

internal class ProgressKeys(server: String, sourceId: String, cardId: String, sourceUrl: String, line: String, episode: String) {
    val serverScope = serverScope(server)
    val filmScope = filmScope(server, sourceId, cardId)
    val episodeKey = filmScope + digest(line, episode)
    // The P0 application used a global opaque key. Keep its data readable until deleted.
    val legacy = digest(server, sourceUrl, cardId, line, episode)

    companion object {
        fun serverScope(server: String): String = "position-v2:" + digest(server) + ":"
        fun filmScope(server: String, sourceId: String, cardId: String): String =
            serverScope(server) + digest(sourceId, cardId) + ":"
        fun deleted(scope: String): String = "ignore-legacy:" + scope

        private fun digest(vararg fields: String): String {
            val identity = fields.joinToString("|") { it.length.toString() + ":" + it }
            return MessageDigest.getInstance("SHA-256").digest(identity.toByteArray(Charsets.UTF_8))
                .joinToString("") { "%02x".format(it) }
        }
    }
}
