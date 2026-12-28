package com.linkshield.app.utils

import java.util.Locale

object UrlExtractor {
    private val multiUrlRegex = Regex(
        """(?:https?://|tg://|(?<![a-z0-9@])(?:t\.me|telegram\.me|telegram\.dog)/)[^\s<>"'`]+""",
        RegexOption.IGNORE_CASE
    )
    private val bareTelegramRegex = Regex("""^(t\.me|telegram\.me|telegram\.dog)/""", RegexOption.IGNORE_CASE)
    private val trailingPunctuation = charArrayOf(')', ',', '.', ';', ':', '!', '?', ']', '}', '>')

    fun extractAllCandidateUrls(sharedText: String?): List<String> {
        if (sharedText.isNullOrBlank()) return emptyList()
        val seen = LinkedHashSet<String>()
        val results = mutableListOf<String>()

        for (match in multiUrlRegex.findAll(sharedText)) {
            val cleaned = match.value.trimEnd(*trailingPunctuation)
            if (cleaned.isEmpty()) continue
            val normalized = if (bareTelegramRegex.containsMatchIn(cleaned)) "https://$cleaned" else cleaned
            val key = normalized.lowercase(Locale.ROOT)
            if (seen.add(key)) {
                results.add(normalized)
            }
        }
        return results
    }

    fun extractCandidateUrl(sharedText: String?): String? =
        extractAllCandidateUrls(sharedText).firstOrNull()
}
