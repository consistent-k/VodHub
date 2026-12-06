plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

val debugOrigin = providers.gradleProperty("vodhub.debugHttpOrigin").orElse("").get()
require(debugOrigin.isEmpty() || Regex("""http://[0-9A-Za-z.-]+:[0-9]{1,5}""").matches(debugOrigin)) {
    "vodhub.debugHttpOrigin must be a single HTTP origin with an explicit port"
}

android {
    namespace = "io.github.consistentk.vodhub.tv"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.consistentk.vodhub.tv"
        minSdk = 23
        targetSdk = 35
        versionCode = 3
        versionName = "0.3.0"
        buildConfigField("String", "DEBUG_HTTP_ORIGIN", "\"\"")
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            buildConfigField("String", "DEBUG_HTTP_ORIGIN", "\"" + debugOrigin + "\"")
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }
}

kotlin {
    jvmToolchain(17)
}

dependencies {
    testImplementation("junit:junit:4.13.2")
    implementation(libs.activity.compose)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.foundation)
    implementation(libs.tv.material)
    implementation(libs.lifecycle.viewmodel)
    implementation(libs.media3.exoplayer)
    implementation(libs.media3.hls)
    implementation(libs.media3.ui)
    implementation(libs.media3.okhttp)
    implementation(libs.okhttp)
}
