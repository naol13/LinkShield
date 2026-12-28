package com.linkshield.app.model

import com.linkshield.app.scanner.DetectedIndicator
import com.linkshield.app.scanner.RiskCalculator
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.scanner.ScanResult

data class ScanHistory(
    val id: Long,
    val url: String,
    val normalizedUrl: String,
    val riskScore: Int,
    val riskLevel: RiskLevel,
    val detectedIndicators: List<DetectedIndicator>,
    val scanDate: String
) {
    fun toScanResult(): ScanResult {
        val classification = RiskCalculator.classify(riskScore)
        val isTelegramThreat = detectedIndicators.any {
            it.id == "telegram_login_qr" ||
                it.id == "telegram_lookalike" ||
                it.id == "telegram_hijack_lure"
        }
        val scheme = when {
            normalizedUrl.startsWith("tg://", ignoreCase = true) -> "tg"
            normalizedUrl.startsWith("http://", ignoreCase = true) -> "http"
            else -> "https"
        }
        val hostname = if (scheme == "tg") {
            "tg://" + normalizedUrl.removePrefix("tg://").substringBefore('?').substringBefore('#')
        } else {
            normalizedUrl
                .substringAfter("://")
                .substringBefore('/')
                .substringBefore('?')
                .substringBefore('#')
                .substringAfterLast('@')
                .substringBefore(':')
        }

        return ScanResult(
            url = url,
            normalizedUrl = normalizedUrl,
            hostname = hostname,
            scheme = scheme,
            riskScore = riskScore,
            riskLevel = riskLevel,
            isTelegramThreat = isTelegramThreat,
            classificationMeaning = classification.meaning,
            recommendation = if (isTelegramThreat) RiskCalculator.TELEGRAM_RECOMMENDATION else classification.recommendation,
            disclaimer = RiskCalculator.DISCLAIMER,
            detectedIndicators = detectedIndicators,
            scanDate = scanDate
        )
    }
}
