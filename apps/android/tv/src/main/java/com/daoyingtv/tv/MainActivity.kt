package com.daoyingtv.tv

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.lifecycle.ViewModelProvider
import com.daoyingtv.tv.ui.DaoYingTv

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val model = ViewModelProvider(this)[TvModel::class.java]
        model.start(
            if (BuildConfig.DEBUG) intent.getStringExtra("daoyingtv.debug.server") else null,
            if (BuildConfig.DEBUG) intent.getStringExtra("daoyingtv.debug.source") else null
        )
        setContent { DaoYingTv(model) { finish() } }
    }
}
