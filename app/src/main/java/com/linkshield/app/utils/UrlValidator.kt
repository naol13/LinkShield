package com.linkshield.app.utils

import java.net.URI
import java.util.Locale

object UrlValidator {

    const val MAX_URL_LENGTH = 2048

    private val ipv4Regex = Regex(
        """^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$"""
    )
    private val schemeRegex = Regex("""^([a-zA-Z][a-zA-Z0-9+.-]*)://""")
    private val labelRegex = Regex("""^[a-z0-9-]+$""", RegexOption.IGNORE_CASE)
    private val bareTelegramRegex = Regex("""^(t\.me|telegram\.me|telegram\.dog)/""", RegexOption.IGNORE_CASE)
    private val tgActionRegex = Regex("""^[a-z0-9._-]+$""", RegexOption.IGNORE_CASE)

    sealed class ValidationResult {
        data class Valid(
            val scheme: String,
            val hostname: String,
            val hasUserInfo: Boolean,
            val port: Int?,
            val pathAndQuery: String,
            val normalizedUrl: String,
            val isIpv4: Boolean,
            val isIpv6: Boolean
        ) : ValidationResult()

        data class Invalid(val message: String) : ValidationResult()
    }

    fun sanitizeUrlForSharing(rawUrl: String): String {
        val result = validate(rawUrl)
        return if (result is ValidationResult.Valid) {
            result.normalizedUrl.replace("[redacted-user]@", "")
        } else {
            rawUrl.trim().take(MAX_URL_LENGTH)
        }
    }

    fun validate(rawInput: String): ValidationResult {
        var trimmed = rawInput.trim()

        if (trimmed.isEmpty()) {
            return ValidationResult.Invalid("Please enter or paste a website link to scan.")
        }
        if (trimmed.length > MAX_URL_LENGTH) {
            return ValidationResult.Invalid(
                "URL exceeds the maximum supported length of $MAX_URL_LENGTH characters."
            )
        }
        if (trimmed.any { it.code in 0..31 || it.code == 127 }) {
            return ValidationResult.Invalid("URL contains unsupported control characters.")
        }
        if (trimmed.any { it.isWhitespace() }) {
            return ValidationResult.Invalid(
                "URL contains spaces. Remove extra text or paste only the web address."
            )
        }

        // Normalize bare t.me/... or telegram.me/... pasted from Telegram chats.
        if (bareTelegramRegex.containsMatchIn(trimmed)) {
            trimmed = "https://$trimmed"
        }

        // Handle Telegram deep links (tg://login?token=..., tg://resolve?domain=...).
        if (trimmed.startsWith("tg://", ignoreCase = true)) {
            val afterTg = trimmed.substring(5)
            val qIdx = afterTg.indexOfAny(charArrayOf('?', '#'))
            val action = (if (qIdx == -1) afterTg else afterTg.substring(0, qIdx))
                .lowercase(Locale.ROOT)
                .trimEnd('/')
            val rest = if (qIdx == -1) "" else afterTg.substring(qIdx)
            if (action.isEmpty() || !tgActionRegex.matches(action)) {
                return ValidationResult.Invalid("Malformed Telegram deep link (tg://).")
            }
            return ValidationResult.Valid(
                scheme = "tg",
                hostname = "tg://$action",
                hasUserInfo = false,
                port = null,
                pathAndQuery = rest,
                normalizedUrl = "tg://$action$rest",
                isIpv4 = false,
                isIpv6 = false
            )
        }

        val schemeMatch = schemeRegex.find(trimmed)
            ?: return ValidationResult.Invalid(
                if (Regex("""^(javascript|data|vbscript|file|ftp|mailto|tel):""", RegexOption.IGNORE_CASE)
                        .containsMatchIn(trimmed)
                ) {
                    "Only HTTP, HTTPS, and Telegram (tg://) links are supported."
                } else {
                    "Include http://, https://, or tg:// at the beginning of the URL."
                }
            )

        val scheme = schemeMatch.groupValues[1].lowercase(Locale.ROOT)
        if (scheme != "http" && scheme != "https") {
            return ValidationResult.Invalid(
                "Unsupported scheme \"$scheme\". Only HTTP, HTTPS, and tg:// links can be analyzed."
            )
        }

        val afterScheme = trimmed.substring(schemeMatch.value.length)
        val delimiterIdx = afterScheme.indexOfAny(charArrayOf('/', '?', '#'))
        val authority = if (delimiterIdx == -1) afterScheme else afterScheme.substring(0, delimiterIdx)
        val remainder = if (delimiterIdx == -1) "" else afterScheme.substring(delimiterIdx)

        if (authority.isEmpty()) {
            return ValidationResult.Invalid("URL is missing a hostname or domain name.")
        }

        if (authority.contains('\\')) {
            return ValidationResult.Invalid("URL contains an invalid backslash (\\) in the host section.")
        }

        // Split authority using the LAST '@' to protect against spoofed user-info (ST-005).
        val lastAt = authority.lastIndexOf('@')
        val hasUserInfo = lastAt != -1
        val hostPort = if (hasUserInfo) authority.substring(lastAt + 1) else authority
        if (hostPort.isEmpty()) {
            return ValidationResult.Invalid(
                "URL contains an @ symbol with no destination hostname after it."
            )
        }

        var hostname: String
        var port: Int? = null
        var isIpv4 = false
        var isIpv6 = false

        if (hostPort.startsWith("[")) {
            val closeIdx = hostPort.indexOf(']')
            if (closeIdx == -1) {
                return ValidationResult.Invalid("Malformed IPv6 address: missing closing bracket.")
            }
            val ipv6Literal = hostPort.substring(0, closeIdx + 1)
            val trailing = hostPort.substring(closeIdx + 1)
            val inner = ipv6Literal.substring(1, ipv6Literal.length - 1)
            if (inner.isEmpty() || inner.length > 45 || !inner.all { it.isDigit() || it in 'a'..'f' || it in 'A'..'F' || it == ':' || it == '.' }) {
                return ValidationResult.Invalid("Malformed IPv6 address format.")
            }
            if (trailing.isNotEmpty()) {
                if (!trailing.matches(Regex("""^:\d{1,5}$"""))) {
                    return ValidationResult.Invalid("Invalid port syntax after IPv6 address.")
                }
                val parsedPort = trailing.substring(1).toIntOrNull()
                if (parsedPort == null || parsedPort !in 1..65535) {
                    return ValidationResult.Invalid("Port number must be between 1 and 65535.")
                }
                port = parsedPort
            }
            hostname = ipv6Literal.lowercase(Locale.ROOT)
            isIpv6 = true
        } else {
            if (hostPort.contains('[') || hostPort.contains(']')) {
                return ValidationResult.Invalid("Malformed bracket syntax in hostname.")
            }
            val colons = hostPort.count { it == ':' }
            if (colons > 1) {
                return ValidationResult.Invalid("Malformed hostname or unbracketed IPv6 address.")
            }
            if (colons == 1) {
                val parts = hostPort.split(':')
                hostname = parts[0].lowercase(Locale.ROOT)
                val parsedPort = parts[1].toIntOrNull()
                if (parsedPort == null || parsedPort !in 1..65535) {
                    return ValidationResult.Invalid("Invalid port number in URL.")
                }
                port = parsedPort
            } else {
                hostname = hostPort.lowercase(Locale.ROOT)
            }

            if (hostname.endsWith('.')) {
                hostname = hostname.dropLast(1)
            }
            if (hostname.isEmpty()) {
                return ValidationResult.Invalid("Hostname cannot be empty.")
            }

            isIpv4 = ipv4Regex.matches(hostname)
            if (!isIpv4) {
                if (hostname.startsWith('.') || hostname.contains("..") || hostname.length > 253) {
                    return ValidationResult.Invalid("Invalid domain name format.")
                }
                val labels = hostname.split('.')
                if (labels.size < 2 && hostname != "localhost") {
                    return ValidationResult.Invalid(
                        "Enter a complete domain name (for example, https://example.com)."
                    )
                }
                val allLabelsValid = labels.all { label ->
                    label.length in 1..63 &&
                        !label.startsWith('-') &&
                        !label.endsWith('-') &&
                        labelRegex.matches(label)
                }
                if (!allLabelsValid) {
                    return ValidationResult.Invalid(
                        "Hostname contains invalid characters or label formatting."
                    )
                }
            }
        }

        val normalizedPort = when {
            port == null -> ""
            scheme == "http" && port == 80 -> ""
            scheme == "https" && port == 443 -> ""
            else -> ":$port"
        }

        val safeRemainder = if (remainder.isEmpty()) "/" else remainder
        val uri = try {
            URI("$scheme://$hostname$normalizedPort$safeRemainder")
        } catch (_: Exception) {
            return ValidationResult.Invalid(
                "The link could not be parsed safely. Check the address and try again."
            )
        }

        val normalizedPath = buildString {
            append(uri.rawPath?.takeIf { it.isNotEmpty() } ?: "/")
            if (!uri.rawQuery.isNullOrEmpty()) append("?").append(uri.rawQuery)
            if (!uri.rawFragment.isNullOrEmpty()) append("#").append(uri.rawFragment)
        }

        val normalizedUrl = buildString {
            append(scheme).append("://")
            if (hasUserInfo) append("[redacted-user]@")
            append(hostname)
            append(normalizedPort)
            append(normalizedPath)
        }

        return ValidationResult.Valid(
            scheme = scheme,
            hostname = hostname,
            hasUserInfo = hasUserInfo,
            port = if (normalizedPort.isEmpty()) null else port,
            pathAndQuery = normalizedPath,
            normalizedUrl = normalizedUrl,
            isIpv4 = isIpv4,
            isIpv6 = isIpv6
        )
    }
}
