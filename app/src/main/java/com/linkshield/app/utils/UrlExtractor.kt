package com.linkshield.app.utils

object UrlExtractor {
    private val urlRegex = Regex("""https?://[^\s<>"'`]+""", RegexOption.IGNORE_CASE)
    private val trailingPunctuation = charArrayOf(')', ',', '.', ';', ':', '!', '?', ']', '}', '>')

    fun extractCandidateUrl(sharedText: String?): String? {
        if (sharedText.isNullOrBlank()) return null
        val match = urlRegex.find(sharedText)?.value ?: return null
        return match.trimEnd(*trailingPunctuation).takeIf { it.isNotEmpty() }
    }
}
