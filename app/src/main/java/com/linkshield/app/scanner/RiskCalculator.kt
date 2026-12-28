package com.linkshield.app.scanner

import kotlin.math.min

object RiskCalculator {

    const val WEIGHT_IP_HOSTNAME = 35
    const val WEIGHT_AT_AUTHORITY = 30
    const val WEIGHT_PUNYCODE = 20
    const val WEIGHT_KEYWORD = 15
    const val WEIGHT_SHORTENER = 15
    const val WEIGHT_SUBDOMAINS = 10
    const val WEIGHT_HTTP = 10

    const val DISCLAIMER =
        "Heuristic assessment only — not a guarantee of safety or proof that a website is malicious."

    data class Classification(
        val level: RiskLevel,
        val meaning: String,
        val recommendation: String
    )

    fun calculateScore(indicators: List<DetectedIndicator>): Int {
        // Count each indicator rule ID at most once.
        val uniqueWeightSum = indicators
            .distinctBy { it.id }
            .sumOf { it.weight }
        return min(100, uniqueWeightSum)
    }

    fun classify(score: Int): Classification = when {
        score >= 50 -> Classification(
            level = RiskLevel.HIGH,
            meaning = "Multiple or higher-weight indicators were detected.",
            recommendation = "Do not enter passwords, OTP codes, or banking details through this link. Verify the sender through an official app or website typed manually."
        )
        score >= 25 -> Classification(
            level = RiskLevel.MEDIUM,
            meaning = "Some suspicious indicators were detected.",
            recommendation = "Proceed with caution. Double-check the actual domain name and confirm the message directly with the sender before opening the link."
        )
        else -> Classification(
            level = RiskLevel.LOW,
            meaning = "Few or no configured suspicious indicators were detected.",
            recommendation = "Stay alert even when few warning signs appear. Confirm you trust the sender and avoid sharing passwords or one-time codes unexpectedly."
        )
    }
}
