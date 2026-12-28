package com.linkshield.app.scanner

import com.linkshield.app.utils.UrlValidator
import java.net.URLDecoder
import java.nio.charset.StandardCharsets
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object UrlAnalyzer {

    sealed class Outcome {
        data class Success(val result: ScanResult) : Outcome()
        data class Invalid(val message: String) : Outcome()
    }

    private val suspiciousKeywords = listOf(
        "verify-account",
        "free-prize",
        "claim-reward",
        "update-password",
        "account-confirmation",
        "confirm-account",
        "reset-password",
        "suspended-account",
        "urgent-action",
        "bank-login",
        "claim-bonus",
        "otp-verify",
        "wallet-verify",
        "security-alert",
        "free-gift",
        "win-prize"
    )

    private val urlShorteners = listOf(
        "bit.ly",
        "tinyurl.com",
        "t.co",
        "goo.gl",
        "ow.ly",
        "is.gd",
        "buff.ly",
        "rebrand.ly",
        "cutt.ly",
        "rb.gy",
        "shorturl.at",
        "tiny.cc",
        "bl.ink",
        "lnkd.in",
        "s.id",
        "v.gd",
        "cli.re"
    )

    private val multiPartSuffixes = setOf(
        "com.et", "gov.et", "edu.et", "org.et", "net.et",
        "co.uk", "ac.uk", "gov.uk", "org.uk",
        "com.au", "co.ke", "co.za", "com.ng"
    )

    fun analyze(rawInput: String): Outcome {
        val parsed = when (val validation = UrlValidator.validate(rawInput)) {
            is UrlValidator.ValidationResult.Invalid -> return Outcome.Invalid(validation.message)
            is UrlValidator.ValidationResult.Valid -> validation
        }

        val indicators = mutableListOf<DetectedIndicator>()

        // 1. IP Address Hostname (35 pts)
        if (parsed.isIpv4 || parsed.isIpv6) {
            indicators.add(
                DetectedIndicator(
                    id = "ip_hostname",
                    title = "IP Address Hostname",
                    weight = RiskCalculator.WEIGHT_IP_HOSTNAME,
                    matchedDetail = parsed.hostname,
                    explanation = "The URL uses an IP address instead of a conventional domain name."
                )
            )
        }

        // 2. @ Character in Authority (30 pts)
        if (parsed.hasUserInfo) {
            indicators.add(
                DetectedIndicator(
                    id = "at_authority",
                    title = "@ Character in Authority",
                    weight = RiskCalculator.WEIGHT_AT_AUTHORITY,
                    matchedDetail = "Actual host: ${parsed.hostname}",
                    explanation = "The URL contains an @ character that may make the destination difficult to recognize."
                )
            )
        }

        // 3. Punycode Hostname (20 pts)
        if (!parsed.isIpv4 && !parsed.isIpv6) {
            val punyLabels = parsed.hostname.split('.').filter { it.startsWith("xn--") }
            if (punyLabels.isNotEmpty()) {
                indicators.add(
                    DetectedIndicator(
                        id = "punycode_hostname",
                        title = "Punycode Hostname",
                        weight = RiskCalculator.WEIGHT_PUNYCODE,
                        matchedDetail = punyLabels.joinToString(", "),
                        explanation = "The hostname uses an internationalized domain representation that should be inspected carefully."
                    )
                )
            }
        }

        // 4. Suspicious Keywords (15 pts, counted once)
        val decodedPath = safeDecode(parsed.pathAndQuery).lowercase(Locale.ROOT)
        val haystack = "${parsed.hostname} $decodedPath"
        val matchedKeywords = suspiciousKeywords.filter { haystack.contains(it) }
        if (matchedKeywords.isNotEmpty()) {
            indicators.add(
                DetectedIndicator(
                    id = "suspicious_keyword",
                    title = "Suspicious Keyword Match",
                    weight = RiskCalculator.WEIGHT_KEYWORD,
                    matchedDetail = matchedKeywords.take(3).joinToString(", "),
                    explanation = "The URL contains words sometimes associated with deceptive login or reward messages."
                )
            )
        }

        // 5. Known URL Shortener (15 pts)
        if (!parsed.isIpv4 && !parsed.isIpv6) {
            val shortener = urlShorteners.firstOrNull { domain ->
                parsed.hostname == domain || parsed.hostname.endsWith(".$domain")
            }
            if (shortener != null) {
                indicators.add(
                    DetectedIndicator(
                        id = "url_shortener",
                        title = "Known URL Shortener",
                        weight = RiskCalculator.WEIGHT_SHORTENER,
                        matchedDetail = shortener,
                        explanation = "The shortened address may hide its final destination."
                    )
                )
            }
        }

        // 6. Excessive Subdomains (10 pts)
        if (!parsed.isIpv4 && !parsed.isIpv6) {
            val subCount = countSubdomains(parsed.hostname)
            if (subCount >= 3) {
                indicators.add(
                    DetectedIndicator(
                        id = "excessive_subdomains",
                        title = "Excessive Subdomains",
                        weight = RiskCalculator.WEIGHT_SUBDOMAINS,
                        matchedDetail = "$subCount subdomains before domain",
                        explanation = "The URL contains multiple subdomains that may make the destination difficult to recognize."
                    )
                )
            }
        }

        // 7. HTTP Scheme (10 pts)
        if (parsed.scheme == "http") {
            indicators.add(
                DetectedIndicator(
                    id = "http_scheme",
                    title = "Unencrypted HTTP Scheme",
                    weight = RiskCalculator.WEIGHT_HTTP,
                    matchedDetail = "http:// (no TLS)",
                    explanation = "The connection does not use TLS encryption. HTTP alone does not prove phishing."
                )
            )
        }

        val score = RiskCalculator.calculateScore(indicators)
        val classification = RiskCalculator.classify(score)
        val timestamp = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(Date())

        return Outcome.Success(
            ScanResult(
                url = rawInput.trim(),
                normalizedUrl = parsed.normalizedUrl,
                hostname = parsed.hostname,
                scheme = parsed.scheme,
                riskScore = score,
                riskLevel = classification.level,
                classificationMeaning = classification.meaning,
                recommendation = classification.recommendation,
                disclaimer = RiskCalculator.DISCLAIMER,
                detectedIndicators = indicators,
                scanDate = timestamp
            )
        )
    }

    private fun countSubdomains(hostname: String): Int {
        val labels = hostname.split('.').filter { it.isNotEmpty() }
        if (labels.size <= 2) return 0
        val suffix = "${labels[labels.size - 2]}.${labels.last()}"
        val registrableCount = if (suffix in multiPartSuffixes) 3 else 2
        return (labels.size - registrableCount).coerceAtLeast(0)
    }

    private fun safeDecode(value: String): String = try {
        URLDecoder.decode(value, StandardCharsets.UTF_8.name())
    } catch (_: Exception) {
        value
    }
}
