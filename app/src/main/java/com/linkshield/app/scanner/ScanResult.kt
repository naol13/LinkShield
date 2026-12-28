package com.linkshield.app.scanner

enum class RiskLevel(val label: String) {
    LOW("Low"),
    MEDIUM("Medium"),
    HIGH("High");

    companion object {
        fun fromLabel(value: String): RiskLevel =
            entries.firstOrNull { it.label.equals(value, ignoreCase = true) } ?: LOW
    }
}

data class DetectedIndicator(
    val id: String,
    val title: String,
    val weight: Int,
    val matchedDetail: String,
    val explanation: String
)

data class ScanResult(
    val url: String,
    val normalizedUrl: String,
    val hostname: String,
    val scheme: String,
    val riskScore: Int,
    val riskLevel: RiskLevel,
    val isTelegramThreat: Boolean = false,
    val classificationMeaning: String,
    val recommendation: String,
    val disclaimer: String,
    val detectedIndicators: List<DetectedIndicator>,
    val scanDate: String
)
