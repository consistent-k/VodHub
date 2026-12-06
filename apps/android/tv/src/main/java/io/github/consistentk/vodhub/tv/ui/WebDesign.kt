package io.github.consistentk.vodhub.tv.ui

import android.util.LruCache
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import io.github.consistentk.vodhub.tv.data.TvNetwork
import kotlinx.coroutines.CancellationException
import kotlin.math.cos
import kotlin.math.sin

internal data class WebPalette(
    val workspace: Color, val panel: Color, val elevated: Color, val text: Color, val secondary: Color,
    val border: Color, val action: Color, val actionText: Color, val selection: Color, val activeInk: Color,
    val focus: Color, val heroAction: Color, val heroInk: Color, val error: Color
)

// Role mapping from apps/frontend/src/themes/index.ts and the Web navigation/hero styles.
private val Light = WebPalette(
    Color(0xffeef1f3), Color.White, Color(0xffeef1f3), Color(0xff1d2025), Color(0xff525963),
    Color(0xffdfe4e8), Color(0xff1d2025), Color.White, Color(0xfffde9e7), Color(0xffa52620),
    Color(0xffc62c26), Color(0xffc62c26), Color.White, Color(0xffa52620)
)
private val Dark = WebPalette(
    Color(0xff202020), Color(0xff171717), Color(0xff202020), Color(0xffededed), Color(0xffb3b3b3),
    Color(0xff404040), Color(0xffededed), Color(0xff111111), Color(0xff2e2e2e), Color(0xffededed),
    Color(0xffededed), Color.White, Color(0xff111111), Color(0xffffaaa5)
)
private val LocalWebPalette = staticCompositionLocalOf { Light }
internal val NavTarget = staticCompositionLocalOf<FocusRequester?> { null }
internal val web: WebPalette @Composable get() = LocalWebPalette.current

@Composable
internal fun WebTheme(dark: Boolean, content: @Composable () -> Unit) {
    CompositionLocalProvider(LocalWebPalette provides if (dark) Dark else Light, content = content)
}

internal enum class ButtonLook { Plain, Outline, Selected, Primary, Hero, HeroOutline, OnImage, Danger }
internal enum class Glyph { Logo, Compass, Search, Star, History, Settings, Grid, Left, Right, Play, Pause, Check }

@Composable
internal fun WebAction(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    look: ButtonLook = ButtonLook.Outline,
    icon: Glyph? = null,
    enabled: Boolean = true,
    minHeight: Dp = 38.dp,
    padding: PaddingValues = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
    iconTrailing: Boolean = false
) {
    val p = web
    var focused by remember { mutableStateOf(false) }
    val shape = RoundedCornerShape(if (look == ButtonLook.HeroOutline) 24.dp else 8.dp)
    val background = when (look) {
        ButtonLook.Primary -> p.action
        ButtonLook.Hero -> p.heroAction
        ButtonLook.OnImage -> Color.White
        ButtonLook.HeroOutline -> Color.Black.copy(alpha = .52f)
        ButtonLook.Selected -> p.selection
        ButtonLook.Danger -> p.selection
        ButtonLook.Outline -> p.panel
        ButtonLook.Plain -> if (focused) p.elevated else Color.Transparent
    }
    val ink = when (look) {
        ButtonLook.Primary -> p.actionText
        ButtonLook.Hero -> p.heroInk
        ButtonLook.OnImage -> Color(0xff111111)
        ButtonLook.HeroOutline -> Color.White
        ButtonLook.Selected -> p.activeInk
        ButtonLook.Danger -> p.error
        else -> p.text
    }.let { if (enabled) it else it.copy(alpha = .42f) }
    val border = when {
        focused && look == ButtonLook.Hero -> p.heroInk
        focused && look == ButtonLook.OnImage -> Color(0xff111111)
        focused && look == ButtonLook.Primary -> p.actionText
        focused && look == ButtonLook.HeroOutline -> Color.White
        focused -> p.focus
        look == ButtonLook.Outline -> p.border
        look == ButtonLook.HeroOutline -> Color.White.copy(alpha = .35f)
        else -> Color.Transparent
    }

    Row(
        modifier.heightIn(min = minHeight)
            .onFocusChanged { focused = it.isFocused }
            .clip(shape).background(background)
            .then(if (label.isEmpty()) Modifier.semantics {
                contentDescription = when (icon) {
                    Glyph.Left -> "上一张"
                    Glyph.Right -> "下一张"
                    else -> "按钮"
                }
            } else Modifier)
            .border(if (focused) 2.dp else 1.dp, border, shape)
            .clickable(enabled = enabled, onClick = onClick, role = Role.Button, interactionSource = null, indication = null)
            .padding(padding),
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (!iconTrailing) icon?.let { WebIcon(it, ink, 16.dp) }
        if (label.isNotEmpty()) Text(
            label, color = ink, fontSize = 14.sp, lineHeight = 17.sp, maxLines = 1, overflow = TextOverflow.Ellipsis,
            fontWeight = if (look == ButtonLook.Primary || look == ButtonLook.Hero) FontWeight.SemiBold else FontWeight.Medium
        )
        if (iconTrailing) icon?.let { WebIcon(it, ink, 16.dp) }
    }
}

@Composable
internal fun WebIcon(icon: Glyph, color: Color, size: Dp, modifier: Modifier = Modifier) {
    Canvas(modifier.size(size)) {
        val u = this.size.minDimension / 24f
        fun xy(x: Float, y: Float) = Offset(x * u, y * u)
        fun line(x: Float, y: Float, a: Float, b: Float) = drawLine(color, xy(x,y), xy(a,b), 1.55f * u, StrokeCap.Round)
        fun path(vararg pts: Pair<Float, Float>, closed: Boolean = false): Path = Path().apply {
            moveTo(pts.first().first * u, pts.first().second * u)
            pts.drop(1).forEach { (x,y) -> lineTo(x * u, y * u) }
            if (closed) close()
        }
        val stroke = Stroke(width = 1.55f * u, cap = StrokeCap.Round)
        when (icon) {
            Glyph.Logo -> {
                drawRoundRect(color, xy(3f,7f), Size(12f*u,10f*u), CornerRadius(u), style = stroke)
                drawPath(path(15f to 10f, 20f to 7.5f, 20f to 16.5f, 15f to 14f), color, style = stroke)
            }
            Glyph.Compass -> {
                drawCircle(color, 8.5f * u, xy(12f,12f), style = stroke)
                drawPath(path(15.8f to 7.8f, 13.8f to 14f, 8.2f to 16.2f, 10.3f to 10f, closed = true), color, style = stroke)
            }
            Glyph.Search -> { drawCircle(color, 5.8f*u, xy(10.8f,10.8f), style = stroke); line(15f,15f,20f,20f) }
            Glyph.Star -> {
                val pts = (0..9).map {
                    val theta = Math.PI * it / 5 - Math.PI / 2
                    val r = if (it % 2 == 0) 9f else 4.4f
                    (12f + cos(theta).toFloat() * r) to (12f + sin(theta).toFloat() * r)
                }
                drawPath(path(*pts.toTypedArray(), closed = true), color, style = stroke)
            }
            Glyph.History -> {
                drawArc(color, -25f, 310f, false, xy(4f,4f), Size(16f*u,16f*u), style = stroke)
                line(12f,7.5f,12f,12f); line(12f,12f,15.5f,14f); line(19f,5.5f,19f,9f); line(19f,9f,22f,9f)
            }
            Glyph.Settings -> {
                val pts = (0..31).map {
                    val theta = Math.PI * it / 16
                    val r = if (it % 4 == 1 || it % 4 == 2) 9f else 7f
                    (12f + cos(theta).toFloat() * r) to (12f + sin(theta).toFloat() * r)
                }
                drawPath(path(*pts.toTypedArray(), closed = true), color, style = stroke)
                drawCircle(color, 3f*u, xy(12f,12f), style = stroke)
            }
            Glyph.Grid -> for (r in 0..1) for (c in 0..1) {
                drawRoundRect(color, xy(4f + c*9,4f + r*9), Size(6f*u,6f*u), CornerRadius(u), style = stroke)
            }
            Glyph.Left -> { line(5f,12f,19f,12f); line(5f,12f,11f,6f); line(5f,12f,11f,18f) }
            Glyph.Right -> { line(5f,12f,19f,12f); line(19f,12f,13f,6f); line(19f,12f,13f,18f) }
            Glyph.Play -> drawPath(path(8f to 4f, 20f to 12f, 8f to 20f, closed = true), color)
            Glyph.Pause -> { line(8f,5f,8f,19f); line(16f,5f,16f,19f) }
            Glyph.Check -> { line(5f,12f,10f,17f); line(10f,17f,19f,7f) }
        }
    }
}

private val artworkCache = object : LruCache<String, ImageBitmap>(20 * 1024) {
    override fun sizeOf(key: String, value: ImageBitmap) = (value.width * value.height / 256).coerceAtLeast(1)
}

@Composable
internal fun Artwork(
    address: String?, modifier: Modifier = Modifier, large: Boolean = false, alignment: Alignment = Alignment.Center,
    contentScale: ContentScale = ContentScale.Crop
) {
    val cacheKey = address?.let { (if (large) "large:" else "poster:") + it }
    val bitmap by produceState<ImageBitmap?>(null, cacheKey) {
        value = null
        if (cacheKey == null) return@produceState
        value = artworkCache.get(cacheKey)
        if (value == null) {
            try {
                TvNetwork.loadPoster(address, if (large) 1024 else 384)?.asImageBitmap()?.let {
                    artworkCache.put(cacheKey, it)
                    value = it
                }
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { /* A missing poster does not block playback or navigation. */ }
        }
    }
    val p = web
    Box(modifier.background(if (large) Color(0xff131820) else p.elevated), contentAlignment = Alignment.Center) {
        val image = bitmap
        if (image != null) Image(image, null, Modifier.fillMaxSize(), contentScale = contentScale, alignment = alignment)
        else if (large) Box(Modifier.fillMaxSize().background(Brush.linearGradient(listOf(Color(0xff171e27), Color(0xff111111)))))
        else WebIcon(Glyph.Logo, p.secondary.copy(alpha = .55f), 27.dp)
    }
}

@Composable
internal fun PageHeading(title: String, subtitle: String? = null, modifier: Modifier = Modifier) {
    val p = web
    Column(modifier, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(title, color = p.text, fontSize = 26.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold)
        if (!subtitle.isNullOrBlank()) Text(subtitle, color = p.secondary, fontSize = 14.sp, lineHeight = 19.sp)
    }
}

@Composable
internal fun InfoPanel(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val p = web
    val shape = RoundedCornerShape(9.dp)
    Box(modifier.fillMaxWidth().background(p.panel, shape).border(1.dp, p.border, shape).padding(15.dp)) { content() }
}

@Composable
internal fun StatusPanel(message: String, modifier: Modifier = Modifier, action: (@Composable () -> Unit)? = null) {
    val p = web
    Column(
        modifier.fillMaxWidth().heightIn(min = 122.dp).padding(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(message, color = p.secondary, fontSize = 15.sp, modifier = Modifier.widthIn(max = 520.dp))
        action?.invoke()
    }
}

internal fun Modifier.onFocusChangedCompat(change: (Boolean) -> Unit) = onFocusChanged { change(it.isFocused) }

internal fun Modifier.tvClick(click: () -> Unit) =
    clickable(onClick = click, role = Role.Button, interactionSource = null, indication = null)
