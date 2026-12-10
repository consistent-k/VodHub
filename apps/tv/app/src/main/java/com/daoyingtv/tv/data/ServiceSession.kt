package com.daoyingtv.tv.data

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

internal class ServiceSession(context: Context) {
    private val storage = context.getSharedPreferences("tv-service-session", Context.MODE_PRIVATE)
    private val alias = "daoyingtv.service-session"

    private fun key(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey(alias, null) as? SecretKey)?.let { return it }
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").run {
            init(KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .build())
            generateKey()
        }
    }

    fun read(server: String): String? = runCatching {
        val iv = storage.getString("iv", null) ?: return null
        val ciphertext = storage.getString("token", null) ?: return null
        Cipher.getInstance("AES/GCM/NoPadding").run {
            init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)))
            updateAAD(server.toByteArray(Charsets.UTF_8))
            doFinal(Base64.decode(ciphertext, Base64.NO_WRAP)).toString(Charsets.UTF_8)
        }
    }.getOrNull()

    fun save(server: String, token: String) {
        runCatching {
            val cipher = Cipher.getInstance("AES/GCM/NoPadding").apply {
                init(Cipher.ENCRYPT_MODE, key())
                updateAAD(server.toByteArray(Charsets.UTF_8))
            }
            val ciphertext = cipher.doFinal(token.toByteArray(Charsets.UTF_8))
            storage.edit().putString("iv", Base64.encodeToString(cipher.iv, Base64.NO_WRAP))
                .putString("token", Base64.encodeToString(ciphertext, Base64.NO_WRAP)).apply()
        }.onFailure { clear() } // Devices without a usable Keystore keep the session in memory only.
    }

    fun clear() { storage.edit().clear().apply() }
}
