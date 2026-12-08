package com.daoyingtv.tv.data

import android.content.res.Resources
import com.daoyingtv.tv.R
import okhttp3.OkHttpClient
import java.security.KeyStore
import java.security.cert.CertPathValidatorException
import java.security.cert.CertificateException
import java.security.cert.CertificateFactory
import java.security.cert.X509Certificate
import javax.net.ssl.SSLContext
import javax.net.ssl.TrustManagerFactory
import javax.net.ssl.X509TrustManager

// Android 7.1.1 includes ISRG Root X1; API 25 also includes 7.1.0.
internal fun usesLegacyTls(sdk: Int): Boolean = sdk <= 25

internal fun isMissingTrustAnchor(error: Throwable): Boolean =
    generateSequence(error) { it.cause }.any {
        // Android 6 Conscrypt reports this without a portable PKIX reason.
        it is CertPathValidatorException && it.message == "Trust anchor for certification path not found."
    }

internal fun trustManager(anchors: KeyStore?): X509TrustManager =
    TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm()).apply {
        init(anchors)
    }.trustManagers.filterIsInstance<X509TrustManager>().single()

internal fun bundledRootTrustManager(resources: Resources): X509TrustManager {
    // Official public root: https://letsencrypt.org/certs/isrgrootx1.pem
    val root = resources.openRawResource(R.raw.isrg_root_x1).use {
        CertificateFactory.getInstance("X.509").generateCertificate(it)
    }
    val anchors = KeyStore.getInstance(KeyStore.getDefaultType()).apply {
        load(null, null)
        setCertificateEntry("ISRG Root X1", root)
    }
    return trustManager(anchors)
}

internal fun OkHttpClient.Builder.withTlsTrust(trust: X509TrustManager): OkHttpClient {
    val tls = SSLContext.getInstance("TLS").apply { init(null, arrayOf(trust), null) }
    // OkHttp still performs its ordinary hostname verification.
    return sslSocketFactory(tls.socketFactory, trust).build()
}

/** Validate each media host with the platform first, including artwork, HLS segments and keys. */
internal class SupplementalServerTrust(
    private val system: X509TrustManager,
    private val supplemental: X509TrustManager
) : X509TrustManager {
    override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {
        try {
            system.checkServerTrusted(chain, authType)
        } catch (error: CertificateException) {
            if (!isMissingTrustAnchor(error)) throw error
            supplemental.checkServerTrusted(chain, authType)
        }
    }

    override fun checkClientTrusted(chain: Array<X509Certificate>, authType: String) =
        system.checkClientTrusted(chain, authType)

    override fun getAcceptedIssuers(): Array<X509Certificate> = system.acceptedIssuers + supplemental.acceptedIssuers
}
