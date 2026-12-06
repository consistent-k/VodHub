package io.github.consistentk.vodhub.tv.playback

import androidx.activity.compose.BackHandler
import androidx.annotation.OptIn
import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.okhttp.OkHttpDataSource
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.ui.PlayerView
import androidx.tv.material3.Text
import io.github.consistentk.vodhub.tv.PlaybackSession
import io.github.consistentk.vodhub.tv.TvModel
import io.github.consistentk.vodhub.tv.data.TvPlaybackRates
import io.github.consistentk.vodhub.tv.data.TvNetwork
import io.github.consistentk.vodhub.tv.probe
import io.github.consistentk.vodhub.tv.ui.ButtonLook
import io.github.consistentk.vodhub.tv.ui.Glyph
import io.github.consistentk.vodhub.tv.ui.TvDialog
import io.github.consistentk.vodhub.tv.ui.WebAction
import io.github.consistentk.vodhub.tv.ui.web
import kotlinx.coroutines.android.awaitFrame
import kotlinx.coroutines.delay
import java.util.Locale

@OptIn(UnstableApi::class)
@Composable
internal fun TvPlayback(
    session: PlaybackSession,
    model: TvModel,
    onReturn: () -> Unit,
    onProgress: (PlaybackSession, Long, Long, Boolean) -> Unit
) {
    val context = LocalContext.current
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    val recordProgress by rememberUpdatedState(onProgress)
    val media = remember(session.url) {
        MediaItem.Builder().setUri(session.url.toString()).apply {
            if (session.url.encodedPath.endsWith(".m3u8", ignoreCase = true)) setMimeType(MimeTypes.APPLICATION_M3U8)
        }.build()
    }
    val player = remember(session) {
        ExoPlayer.Builder(context)
            .setMediaSourceFactory(DefaultMediaSourceFactory(context).setDataSourceFactory(OkHttpDataSource.Factory(TvNetwork.mediaClient)))
            .setAudioAttributes(AudioAttributes.DEFAULT, true)
            .setHandleAudioBecomingNoisy(true)
            .build()
    }

    var playing by remember(player) { mutableStateOf(false) }
    var state by remember(player) { mutableStateOf(Player.STATE_IDLE) }
    var canSeek by remember(player) { mutableStateOf(false) }
    var position by remember(player) { mutableLongStateOf(session.positionMs) }
    var duration by remember(player) { mutableLongStateOf(0L) }
    var error by remember(player) { mutableStateOf<String?>(null) }
    var overlay by remember(player) { mutableStateOf(true) }
    var showRate by remember(player) { mutableStateOf(false) }
    var controlActivity by remember(player) { mutableLongStateOf(0L) }
    var wakeKey by remember(player) { mutableStateOf<Key?>(null) }
    val playFocus = remember { FocusRequester() }
    val hiddenFocus = remember { FocusRequester() }
    val rateFocus = remember { FocusRequester() }
    val selectedRateFocus = remember { FocusRequester() }
    var restoringRateFocus by remember(player) { mutableStateOf(false) }

    fun showControls() {
        controlActivity += 1
        overlay = true
    }

    fun closeRates() {
        restoringRateFocus = true
        showRate = false
    }

    fun save() = recordProgress(
        session,
        player.currentPosition,
        player.duration.takeUnless { it == C.TIME_UNSET } ?: 0L,
        player.playbackState == Player.STATE_ENDED
    )

    fun seek(delta: Long) {
        if (!player.isCurrentMediaItemSeekable) return
        val end = player.duration.takeIf { it > 0 } ?: Long.MAX_VALUE
        val next = (player.currentPosition + delta).coerceIn(0, end)
        player.seekTo(next)
        position = next
        showControls()
    }

    fun toggle() {
        showControls()
        if (error != null) {
            error = null
            player.prepare()
            player.play()
        } else if (player.isPlaying) {
            player.pause()
        } else {
            if (player.playbackState == Player.STATE_ENDED) player.seekTo(0)
            player.play()
        }
    }

    DisposableEffect(player, lifecycle) {
        val listener = object : Player.Listener {
            override fun onIsPlayingChanged(isPlaying: Boolean) {
                playing = isPlaying
                if (!isPlaying) {
                    overlay = true
                    save()
                }
                probe("player playing=" + isPlaying)
            }

            override fun onPlaybackStateChanged(playbackState: Int) {
                state = playbackState
                canSeek = player.isCurrentMediaItemSeekable
                duration = player.duration.takeIf { it > 0 } ?: 0L
                if (playbackState == Player.STATE_ENDED) save()
                probe("player state=" + playbackState + " durationMs=" + duration)
            }

            override fun onRenderedFirstFrame() {
                probe("player first frame " + player.videoSize.width + "x" + player.videoSize.height)
            }

            override fun onPositionDiscontinuity(oldPosition: Player.PositionInfo, newPosition: Player.PositionInfo, reason: Int) {
                if (reason == Player.DISCONTINUITY_REASON_SEEK) {
                    probe("player seek from=" + oldPosition.positionMs + " to=" + newPosition.positionMs)
                }
            }

            override fun onPlayerError(exception: PlaybackException) {
                error = when (exception.errorCode) {
                    PlaybackException.ERROR_CODE_PARSING_CONTAINER_MALFORMED,
                    PlaybackException.ERROR_CODE_PARSING_CONTAINER_UNSUPPORTED,
                    PlaybackException.ERROR_CODE_PARSING_MANIFEST_MALFORMED,
                    PlaybackException.ERROR_CODE_PARSING_MANIFEST_UNSUPPORTED -> "该线路不是受支持的视频格式"
                    else -> "播放失败，请重试或返回切换线路"
                }
                overlay = true
                probe("player error=" + exception.errorCodeName)
            }
        }
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_STOP) {
                save()
                player.pause()
            }
        }
        lifecycle.addObserver(observer)
        player.addListener(listener)
        player.setMediaItem(media, session.positionMs)
        player.prepare()
        player.play()
        probe("player preparing " + (if (media.localConfiguration?.mimeType == MimeTypes.APPLICATION_M3U8) "hls" else "auto"))
        onDispose {
            save()
            lifecycle.removeObserver(observer)
            player.removeListener(listener)
            player.release()
            probe("player released")
        }
    }

    LaunchedEffect(player) {
        var ticksSinceSave = 0
        while (true) {
            position = player.currentPosition
            duration = player.duration.takeIf { it > 0 } ?: 0L
            canSeek = player.isCurrentMediaItemSeekable
            if (player.isPlaying && ++ticksSinceSave >= 10) {
                save()
                ticksSinceSave = 0
            }
            delay(1000)
        }
    }

    LaunchedEffect(player, model.rate) {
        player.setPlaybackSpeed(model.rate)
    }
    LaunchedEffect(player, state) {
        if (state == Player.STATE_ENDED && model.autoNext && model.canStepEpisode(1)) model.stepEpisode(1)
    }
    LaunchedEffect(player, playing, overlay, showRate, controlActivity) {
        if (playing && overlay && !showRate) {
            delay(3600)
            overlay = false
        }
    }

    BackHandler(enabled = overlay && !showRate) { overlay = false }

    Box(
        Modifier.fillMaxSize().background(Color.Black).onPreviewKeyEvent {
            if (it.key == wakeKey) {
                if (it.type == KeyEventType.KeyUp) wakeKey = null
                return@onPreviewKeyEvent true
            }
            if (it.type != KeyEventType.KeyDown) return@onPreviewKeyEvent false
            when (it.key) {
                Key.MediaPlayPause -> { toggle(); true }
                Key.MediaPlay -> { if (!player.isPlaying) toggle(); true }
                Key.MediaPause -> { showControls(); player.pause(); true }
                Key.MediaFastForward -> { seek(10_000); true }
                Key.MediaRewind -> { seek(-10_000); true }
                Key.DirectionCenter, Key.Enter, Key.DirectionUp, Key.DirectionDown, Key.DirectionLeft, Key.DirectionRight -> {
                    val wasHidden = !overlay
                    // Consume the entire wake press so its key-up cannot activate the newly focused button.
                    if (wasHidden) wakeKey = it.key
                    showControls()
                    wasHidden
                }
                else -> false
            }
        }.then(
            if (overlay) Modifier
            else Modifier.focusRequester(hiddenFocus).focusable().pointerInput(player) {
                detectTapGestures(onTap = { showControls() })
            }
        )
    ) {
        AndroidView(
            factory = { PlayerView(it).apply { useController = false; isFocusable = false; this.player = player } },
            update = { it.player = player },
            modifier = Modifier.fillMaxSize()
        )
        // The overlay mirrors the Web player: title, progress and transport controls on video.
        if (overlay) {
            Text(session.title, color = Color.White, fontSize = 20.sp, modifier = Modifier.align(Alignment.TopStart)
                .fillMaxWidth().background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = .79f), Color.Transparent)))
                .padding(horizontal = 22.dp, vertical = 17.dp))
            Column(
                Modifier.fillMaxWidth().align(Alignment.BottomCenter)
                    .background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = .91f))))
                    .padding(horizontal = 22.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(7.dp), verticalAlignment = Alignment.CenterVertically) {
                    WebAction("上一集", { model.stepEpisode(-1) }, look = ButtonLook.HeroOutline, enabled = model.canStepEpisode(-1) && !model.busy)
                    WebAction("下一集", { model.stepEpisode(1) }, look = ButtonLook.HeroOutline, enabled = model.canStepEpisode(1) && !model.busy)
                    WebAction("倍速 " + rateLabel(model.rate), { showRate = true }, Modifier.focusRequester(rateFocus), ButtonLook.HeroOutline)
                    if (model.busy) Text("正在切集…", color = Color.White, fontSize = 13.sp)
                    else model.error?.let { Text(it, color = Color(0xffffa29e), fontSize = 13.sp) }
                }
                val fraction = if (duration > 0L) (position.toDouble() / duration).toFloat().coerceIn(0f, 1f) else 0f
                Box(Modifier.fillMaxWidth().height(4.dp).background(Color.White.copy(alpha = .32f))) {
                    Spacer(Modifier.fillMaxWidth(fraction).height(4.dp).background(web.heroAction))
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(7.dp), verticalAlignment = Alignment.CenterVertically) {
                    WebAction("后退 10 秒", { seek(-10_000) }, look = ButtonLook.HeroOutline, icon = Glyph.Left, enabled = canSeek)
                    WebAction(
                        when { error != null -> "重试"; playing -> "暂停"; else -> "播放" }, ::toggle,
                        Modifier.focusRequester(playFocus), ButtonLook.Hero, if (playing) Glyph.Pause else Glyph.Play
                    )
                    WebAction("前进 10 秒", { seek(10_000) }, look = ButtonLook.HeroOutline, icon = Glyph.Right, enabled = canSeek)
                    Text(
                        error ?: when (state) {
                            Player.STATE_BUFFERING -> "缓冲中…"
                            Player.STATE_ENDED -> "播放结束"
                            Player.STATE_IDLE -> "正在准备…"
                            else -> time(position) + " / " + time(duration)
                        },
                        modifier = Modifier.weight(1f), color = if (error == null) Color.White else Color(0xFFFFA29E), fontSize = 14.sp
                    )
                    WebAction("返回详情", onReturn, look = ButtonLook.HeroOutline)
                }
            }
        }
    }

    if (showRate) TvDialog("播放速度", ::closeRates) {
        Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            TvPlaybackRates.forEach { rate ->
                val selected = rate == model.rate
                WebAction(
                    rateLabel(rate), { model.changeRate(rate); closeRates() },
                    if (selected) Modifier.focusRequester(selectedRateFocus) else Modifier,
                    if (selected) ButtonLook.Selected else ButtonLook.Outline
                )
            }
        }
        LaunchedEffect(selectedRateFocus) {
            awaitFrame()
            runCatching { selectedRateFocus.requestFocus() }
        }
    }
    LaunchedEffect(player, overlay, showRate) {
        if (!showRate) {
            awaitFrame()
            val focus = when {
                !overlay -> hiddenFocus
                restoringRateFocus -> rateFocus
                else -> playFocus
            }
            runCatching { focus.requestFocus() }
            restoringRateFocus = false
        }
    }
}

internal fun rateLabel(rate: Float): String = rate.toString().removeSuffix(".0") + "×"

private fun time(milliseconds: Long): String {
    val seconds = milliseconds.coerceAtLeast(0) / 1000
    return if (seconds >= 3600) String.format(Locale.ROOT, "%d:%02d:%02d", seconds / 3600, seconds / 60 % 60, seconds % 60)
    else String.format(Locale.ROOT, "%02d:%02d", seconds / 60, seconds % 60)
}
