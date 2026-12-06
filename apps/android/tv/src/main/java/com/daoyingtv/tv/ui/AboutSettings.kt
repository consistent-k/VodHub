package com.daoyingtv.tv.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Text
import com.daoyingtv.tv.BuildConfig
import com.daoyingtv.tv.R
import kotlinx.coroutines.android.awaitFrame
import org.json.JSONObject

@Composable
internal fun AboutSettings() {
    val assets = LocalContext.current.assets
    val disclaimer = remember(assets) {
        assets.open("disclaimer.zh-CN.json").bufferedReader(Charsets.UTF_8).use { JSONObject(it.readText()) }
    }
    val paragraphs = disclaimer.getJSONArray("paragraphs")
    val repositoryButton = remember { FocusRequester() }
    var showRepository by remember { mutableStateOf(false) }
    var restoreRepositoryFocus by remember { mutableStateOf(false) }
    LaunchedEffect(showRepository, restoreRepositoryFocus) {
        if (!showRepository && restoreRepositoryFocus) {
            awaitFrame()
            repositoryButton.requestFocus()
            restoreRepositoryFocus = false
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        InfoPanel {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                PageHeading(stringResource(R.string.app_name), "版本 " + BuildConfig.VERSION_NAME, Modifier.weight(1f))
                WebAction("", { showRepository = true }, Modifier.focusRequester(repositoryButton), icon = Glyph.GitHub)
            }
        }
        InfoPanel {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(disclaimer.getString("title"), color = web.text, fontSize = 19.sp, fontWeight = FontWeight.SemiBold)
                for (index in 0 until paragraphs.length()) {
                    DisclaimerParagraph("${index + 1}. ${paragraphs.getString(index)}")
                }
            }
        }
    }
    if (showRepository) {
        val closeButton = remember { FocusRequester() }
        val close = { restoreRepositoryFocus = true; showRepository = false }
        TvDialog("GitHub 开源仓库", close) {
            Text("https://github.com/consistent-k/DaoYingTV", color = web.text, fontSize = 16.sp, lineHeight = 23.sp)
            WebAction("关闭", close, Modifier.focusRequester(closeButton))
            LaunchedEffect(closeButton) { awaitFrame(); closeButton.requestFocus() }
        }
    }
}

@Composable
private fun DisclaimerParagraph(text: String) {
    val p = web
    val shape = RoundedCornerShape(6.dp)
    var focused by remember { mutableStateOf(false) }
    Text(
        text,
        modifier = Modifier.fillMaxWidth()
            .background(if (focused) p.elevated else Color.Transparent, shape)
            .border(1.dp, if (focused) p.secondary else Color.Transparent, shape)
            .onFocusChangedCompat { focused = it }
            .focusable()
            .padding(horizontal = 10.dp, vertical = 8.dp),
        color = p.text,
        fontSize = 16.sp,
        lineHeight = 24.sp
    )
}
