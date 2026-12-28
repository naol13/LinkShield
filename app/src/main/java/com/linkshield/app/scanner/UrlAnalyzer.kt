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

    private val officialTelegramHosts = setOf(
        "t.me", "telegram.me", "telegram.org", "telegram.dog",
        "web.telegram.org", "core.telegram.org", "desktop.telegram.org"
    )

    private val telegramLookalikePatterns = listOf(
        Regex("te1egram", RegexOption.IGNORE_CASE),
        Regex("telegrarn", RegexOption.IGNORE_CASE),
        Regex("telegrm", RegexOption.IGNORE_CASE),
        Regex("telegran", RegexOption.IGNORE_CASE),
        Regex("telgram", RegexOption.IGNORE_CASE),
        Regex("t-me\\.", RegexOption.IGNORE_CASE),
        Regex("t\\.me-", RegexOption.IGNORE_CASE),
        Regex("telegram[-_.]?(login|verify|auth|secure|web|premium|stars|vote|gift|bot|support|update|app|code|2fa)", RegexOption.IGNORE_CASE),
        Regex("\\btg[-_](login|verify|auth|vote|gift|premium|stars|support|web|app|code)", RegexOption.IGNORE_CASE),
        Regex("telegram", RegexOption.IGNORE_CASE)
    )

    private val telegramHijackLures = listOf(
        "startapp=", "tgwebapp", "vote", "free-premium", "premium-gift",
        "telegram-stars", "stars", "airdrop", "giveaway", "claim",
        "verify", "login", "2fa", "session", "otp", "bonus", "reward",
        "wallet", "contest", "win", "gift"
    )

    private val suspiciousKeywords = listOf(
        "verify-account", "free-prize", "claim-reward", "update-password",
        "account-confirmation", "confirm-account", "reset-password",
        "suspended-account", "urgent-action", "bank-login", "claim-bonus",
        "otp-verify", "wallet-verify", "security-alert", "free-gift", "win-prize"
    )

    private val urlShorteners = listOf(
        "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd",
        "buff.ly", "rebrand.ly", "cutt.ly", "rb.gy", "shorturl.at",
        "tiny.cc", "bl.ink", "lnkd.in", "s.id", "v.gd", "cli.re"
    )

    private val multiPartSuffixes = setOf(
        "com.et", "gov.et", "edu.et", "org.et", "net.et",
        "co.uk", "ac.uk", "gov.uk", "org.uk",
        "com.au", "co.ke", "co.za", "com.ng"
    )

    private fun isOfficialTelegramHost(hostname: String): Boolean =
        hostname in officialTelegramHosts || hostname.endsWith(".telegram.org")

    fun analyze(rawInput: String): Outcome {
        val parsed = when (val validation = UrlValidator.validate(rawInput)) {
            is UrlValidator.ValidationResult.Invalid -> return Outcome.Invalid(validation.message)
            is UrlValidator.ValidationResult.Valid -> validation
        }

        val indicators = mutableListOf<DetectedIndicator>()
        val decodedPath = safeDecode(parsed.pathAndQuery).lowercase(Locale.ROOT)
        var isTelegramThreat = false

        if (parsed.scheme == "tg") {
            val action = parsed.hostname.removePrefix("tg://")
            if (action == "login" || decodedPath.contains("token=")) {
                isTelegramThreat = true
                indicators.add(
                    DetectedIndicator(
                        id = "telegram_login_qr",
                        title = "Telegram Session Login Link / QR",
                        weight = RiskCalculator.WEIGHT_TELEGRAM_LOGIN_QR,
                        matchedDetail = "tg://login (grants device session access)",
                        explanation = "This link tries to sign a new device into a Telegram account. Attackers use it to steal accounts without your password."
                    )
                )
            } else {
                val matchedLures = telegramHijackLures.filter { decodedPath.contains(it) }
                if (matchedLures.isNotEmpty()) {
                    isTelegramThreat = true
                    indicators.add(
                        DetectedIndicator(
                            id = "telegram_hijack_lure",
                            title = "Telegram Bot / Mini-App Hijack Lure",
                            weight = RiskCalculator.WEIGHT_TELEGRAM_HIJACK_LURE,
                            matchedDetail = matchedLures.take(3).joinToString(", "),
                            explanation = "Attackers spread fake voting contests, free Premium/Stars gifts, and verification bots in Telegram groups to hijack accounts."
                        )
                    )
                }
            }
        } else {
            // Telegram lookalike domain (+35 pts)
            if (!parsed.isIpv4 && !parsed.isIpv6 && !isOfficialTelegramHost(parsed.hostname)) {
                if (telegramLookalikePatterns.any { it.containsMatchIn(parsed.hostname) }) {
                    isTelegramThreat = true
                    indicators.add(
                        DetectedIndicator(
                            id = "telegram_lookalike",
                            title = "Telegram Lookalike Domain",
                            weight = RiskCalculator.WEIGHT_TELEGRAM_LOOKALIKE,
                            matchedDetail = parsed.hostname,
                            explanation = "This domain imitates Telegram to trick you into entering your phone number, 5-digit login code, or 2FA password."
                        )
                    )
                }
            }

            // Official Telegram host carrying hijack lure (+25 pts)
            if (!parsed.isIpv4 && !parsed.isIpv6 && isOfficialTelegramHost(parsed.hostname)) {
                val matchedLures = telegramHijackLures.filter { decodedPath.contains(it) }
                if (matchedLures.isNotEmpty()) {
                    isTelegramThreat = true
                    indicators.add(
                        DetectedIndicator(
                            id = "telegram_hijack_lure",
                            title = "Telegram Bot / Mini-App Hijack Lure",
                            weight = RiskCalculator.WEIGHT_TELEGRAM_HIJACK_LURE,
                            matchedDetail = matchedLures.take(3).joinToString(", "),
                            explanation = "This Telegram link matches lures used in group hijack campaigns (fake votes, gifts, Stars, or account verification)."
                        )
                    )
                }
            }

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
                isTelegramThreat = isTelegramThreat,
                classificationMeaning = classification.meaning,
                recommendation = if (isTelegramThreat) RiskCalculator.TELEGRAM_RECOMMENDATION else classification.recommendation,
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
