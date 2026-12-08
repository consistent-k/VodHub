package com.daoyingtv.tv.data

import java.security.cert.CertPathValidatorException
import java.security.cert.CertificateException
import java.security.cert.X509Certificate
import javax.net.ssl.X509TrustManager
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Assert.assertSame
import org.junit.Assert.assertThrows
import org.junit.Test

class SupplementalServerTrustTest {
    private class TrustProbe(private val failure: CertificateException? = null) : X509TrustManager {
        var serverChecks = 0
        var clientChecks = 0
        override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {
            serverChecks++
            failure?.let { throw it }
        }

        override fun checkClientTrusted(chain: Array<X509Certificate>, authType: String) {
            clientChecks++
            failure?.let { throw it }
        }

        override fun getAcceptedIssuers(): Array<X509Certificate> = emptyArray()
    }

    private fun missingRoot() = CertificateException(
        CertPathValidatorException("Trust anchor for certification path not found.")
    )

    @Test
    fun onlyLegacyAndroidReceivesSupplementalTrust() {
        assertTrue(usesLegacyTls(23))
        assertTrue(usesLegacyTls(25))
        assertFalse(usesLegacyTls(26))
    }

    @Test
    fun usesSystemTrustWithoutFallbackWhenSystemAccepts() {
        val system = TrustProbe()
        val supplemental = TrustProbe(missingRoot())
        val trust = SupplementalServerTrust(system, supplemental)
        trust.checkServerTrusted(emptyArray(), "RSA")
        trust.checkClientTrusted(emptyArray(), "RSA")
        assertEquals(1, system.serverChecks)
        assertEquals(1, system.clientChecks)
        assertEquals(0, supplemental.serverChecks + supplemental.clientChecks)
    }

    @Test
    fun missingSystemRootStillRequiresAcceptanceBySupplementalTrust() {
        val system = TrustProbe(missingRoot())
        val supplemental = TrustProbe()
        SupplementalServerTrust(system, supplemental).checkServerTrusted(emptyArray(), "RSA")
        assertEquals(1, system.serverChecks)
        assertEquals(1, supplemental.serverChecks)
        val rejected = CertificateException("also untrusted")
        assertSame(rejected, assertThrows(CertificateException::class.java) {
            SupplementalServerTrust(system, TrustProbe(rejected)).checkServerTrusted(emptyArray(), "RSA")
        })
    }

    @Test
    fun otherCertificateFailuresDoNotUseSupplementalTrust() {
        val expired = CertificateException("certificate expired")
        val supplemental = TrustProbe()
        val trust = SupplementalServerTrust(TrustProbe(expired), supplemental)
        assertSame(expired, assertThrows(CertificateException::class.java) {
            trust.checkServerTrusted(emptyArray(), "RSA")
        })
        assertEquals(0, supplemental.serverChecks)
    }
}
