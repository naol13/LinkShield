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
        val scheme = if (normalizedUrl.startsWith("http://")) "http" else "https"
        val hostname = normalizedUrl
            .substringAfter("://")
            .substringBefore('/')
            .substringBefore('?')
            .substringBefore('#')
            .substringAfterLast('@')
            .substringBefore(':')

        return ScanResult(
            url = url,
            normalizedUrl = normalizedUrl,
            hostname = hostname,
            scheme = scheme,
            riskScore = riskScore,
            riskLevel = riskLevel,
            classificationMeaning = classification.meaning,
            recommendation = classification.recommendation,
            disclaimer = RiskCalculator.DISCLAIMER,
            detectedIndicators = detectedIndicators,
            scanDate = scanDate
        )
    }
}
