package com.linkshield.app.network

import com.linkshield.app.BuildConfig
import org.json.JSONObject
import java.io.BufferedOutputStream
import java.net.HttpURLConnection
import java.net.URL

data class ThreatIntelOutcome(
    val status: String,
    val message: String
)

object ThreatIntelClient {
    fun checkUrl(normalizedUrl: String): ThreatIntelOutcome {
        val proxyUrl = BuildConfig.THREAT_INTEL_PROXY_URL.trim()
        if (proxyUrl.isEmpty()) {
            return ThreatIntelOutcome(
                status = "unconfigured",
                message = "Safe Browsing proxy not configured. Local and Telegram rules remain active."
            )
        }
        if (normalizedUrl.startsWith("tg://", ignoreCase = true)) {
            return ThreatIntelOutcome(
                status = "unsupported_scheme",
                message = "Safe Browsing checks HTTP/HTTPS URLs. Telegram deep links are checked locally."
            )
        }
        return try {
            val conn = (URL(proxyUrl).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 5000
                readTimeout = 5000
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
            }
            val body = JSONObject().put("url", normalizedUrl).toString().toByteArray(Charsets.UTF_8)
            BufferedOutputStream(conn.outputStream).use { it.write(body) }
            val text = conn.inputStream.bufferedReader().use { it.readText() }
            val json = JSONObject(text)
            ThreatIntelOutcome(
                status = json.optString("status", "offline"),
                message = json.optString("message", "Threat-intel response received.")
            )
        } catch (_: Exception) {
            ThreatIntelOutcome(
                status = "offline",
                message = "Could not reach threat-intel proxy. Local and Telegram rules remain active."
            )
        }
    }
}
