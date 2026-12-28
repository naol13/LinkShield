package com.linkshield.app.scanner

import kotlin.math.min

object RiskCalculator {

    const val WEIGHT_TELEGRAM_LOGIN_QR = 50
    const val WEIGHT_TELEGRAM_LOOKALIKE = 35
    const val WEIGHT_TELEGRAM_HIJACK_LURE = 25
    const val WEIGHT_IP_HOSTNAME = 35
    const val WEIGHT_AT_AUTHORITY = 30
    const val WEIGHT_PUNYCODE = 20
    const val WEIGHT_KEYWORD = 15
    const val WEIGHT_SHORTENER = 15
    const val WEIGHT_SUBDOMAINS = 10
    const val WEIGHT_HTTP = 10

    const val DISCLAIMER =
        "Heuristic assessment only — not a guarantee of safety or proof that a website is malicious."

    const val TELEGRAM_RECOMMENDATION =
        "Never enter your Telegram phone number, 5-digit login code, or 2FA password through any link. If already clicked, open Telegram Settings -> Devices and terminate unknown sessions immediately."

    data class Classification(
        val level: RiskLevel,
        val meaning: String,
        val recommendation: String
    )

    fun calculateScore(indicators: List<DetectedIndicator>): Int {
        val uniqueWeightSum = indicators
            .distinctBy { it.id }
            .sumOf { it.weight }
        return min(100, uniqueWeightSum)
    }

    fun classify(score: Int): Classification = when {
        score >= 50 -> Classification(
            level = RiskLevel.HIGH,
            meaning = "Multiple or higher-weight threat indicators were detected.",
            recommendation = "Do not enter passwords, Telegram login codes, OTP codes, or banking details through this link. Verify directly in an official app."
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
