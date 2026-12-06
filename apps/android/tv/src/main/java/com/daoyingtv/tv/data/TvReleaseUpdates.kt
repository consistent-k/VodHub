package com.daoyingtv.tv.data

import okhttp3.Request
import org.json.JSONObject

private const val PROJECT_PATH = "consistent-k/DaoYingTV"
internal const val PROJECT_REPOSITORY = "https://github.com/$PROJECT_PATH"
private const val LATEST_RELEASE_API = "https://api.github.com/repos/$PROJECT_PATH/releases/latest"
private val stableVersion = Regex("""(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)""")

internal sealed interface TvUpdate {
    data object NoRelease : TvUpdate
    data object UpToDate : TvUpdate
    data class Available(val version: String, val releaseUrl: String) : TvUpdate
}

internal object TvReleaseUpdates {
    suspend fun check(currentVersion: String): TvUpdate {
        val request = Request.Builder().url(LATEST_RELEASE_API)
            .header("Accept", "application/vnd.github+json")
            .header("X-GitHub-Api-Version", "2022-11-28")
            .header("User-Agent", "DaoYingTV/$currentVersion")
            .build()
        return runRequest(TvNetwork.apiClient, request, acceptNotFound = true) { response ->
            if (response.code == 404) return@runRequest TvUpdate.NoRelease

            val release = JSONObject(boundedBytes(response, 512_000).toString(Charsets.UTF_8))
            if (release.optBoolean("draft") || release.optBoolean("prerelease")) return@runRequest TvUpdate.NoRelease
            val assets = release.optJSONArray("assets")
            val apkNames = buildSet {
                if (assets != null) for (i in 0 until assets.length()) {
                    val asset = assets.optJSONObject(i) ?: continue
                    if (asset.optString("state") == "uploaded" && asset.optLong("size") > 0) {
                        add(asset.optString("name"))
                    }
                }
            }
            selectTvUpdate(currentVersion, release.getString("tag_name"), apkNames)
        }
    }
}

internal fun selectTvUpdate(currentVersion: String, releaseTag: String, uploadedAssets: Set<String>): TvUpdate {
    if (!releaseTag.startsWith("v")) return TvUpdate.NoRelease
    val version = releaseTag.removePrefix("v")
    val latest = versionNumbers(version) ?: return TvUpdate.NoRelease
    if ("DaoYingTV-$version-TV.apk" !in uploadedAssets) return TvUpdate.NoRelease
    val current = versionNumbers(currentVersion) ?: throw IllegalArgumentException("TV app version is not X.Y.Z")
    for (i in current.indices) {
        if (latest[i] > current[i]) return TvUpdate.Available(version, "$PROJECT_REPOSITORY/releases/tag/$releaseTag")
        if (latest[i] < current[i]) return TvUpdate.UpToDate
    }
    return TvUpdate.UpToDate
}

private fun versionNumbers(value: String): List<Int>? {
    val match = stableVersion.matchEntire(value) ?: return null
    return match.groupValues.drop(1).map { it.toIntOrNull() ?: return null }
}
