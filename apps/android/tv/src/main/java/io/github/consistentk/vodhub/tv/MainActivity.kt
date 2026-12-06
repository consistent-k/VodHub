package io.github.consistentk.vodhub.tv

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.lifecycle.ViewModelProvider
import io.github.consistentk.vodhub.tv.ui.VodHubTv

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val model = ViewModelProvider(this)[TvModel::class.java]
        model.start(
            if (BuildConfig.DEBUG) intent.getStringExtra("vodhub.debug.server") else null,
            if (BuildConfig.DEBUG) intent.getStringExtra("vodhub.debug.source") else null
        )
        setContent { VodHubTv(model) { finish() } }
    }
}
