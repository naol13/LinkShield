import { ProjectFile } from './projectConfigFiles.ts';

export const CORE_KOTLIN_FILES: ProjectFile[] = [
  {
    path: 'app/src/main/java/com/linkshield/app/scanner/ScanResult.kt',
    group: 'Scanner Engine',
    language: 'kotlin',
    description: 'Data classes representing risk classification, indicators, and scan findings.',
    content: `package com.linkshield.app.scanner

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
    val classificationMeaning: String,
    val recommendation: String,
    val disclaimer: String,
    val detectedIndicators: List<DetectedIndicator>,
    val scanDate: String
)
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/utils/UrlValidator.kt',
    group: 'Scanner Engine',
    language: 'kotlin',
    description: 'Validates and normalizes HTTP/HTTPS URLs safely without crashing on malformed input.',
    content: `package com.linkshield.app.utils

import java.net.URI
import java.util.Locale

object UrlValidator {

    const val MAX_URL_LENGTH = 2048

    private val ipv4Regex = Regex(
        """^(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)(\\.(25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)){3}$"""
    )
    private val schemeRegex = Regex("""^([a-zA-Z][a-zA-Z0-9+.-]*)://""")
    private val labelRegex = Regex("""^[a-z0-9-]+$""", RegexOption.IGNORE_CASE)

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

    fun validate(rawInput: String): ValidationResult {
        val trimmed = rawInput.trim()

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

        val schemeMatch = schemeRegex.find(trimmed)
            ?: return ValidationResult.Invalid(
                if (Regex("""^(javascript|data|vbscript|file|ftp|mailto|tel):""", RegexOption.IGNORE_CASE)
                        .containsMatchIn(trimmed)
                ) {
                    "Only HTTP and HTTPS website links are supported."
                } else {
                    "Include http:// or https:// at the beginning of the URL."
                }
            )

        val scheme = schemeMatch.groupValues[1].lowercase(Locale.ROOT)
        if (scheme != "http" && scheme != "https") {
            return ValidationResult.Invalid(
                "Unsupported scheme \\"$scheme\\". Only HTTP and HTTPS links can be analyzed."
            )
        }

        val afterScheme = trimmed.substring(schemeMatch.value.length)
        val delimiterIdx = afterScheme.indexOfAny(charArrayOf('/', '?', '#'))
        val authority = if (delimiterIdx == -1) afterScheme else afterScheme.substring(0, delimiterIdx)
        val remainder = if (delimiterIdx == -1) "" else afterScheme.substring(delimiterIdx)

        if (authority.isEmpty()) {
            return ValidationResult.Invalid("URL is missing a hostname or domain name.")
        }

        if (authority.contains('\\\\')) {
            return ValidationResult.Invalid("URL contains an invalid backslash (\\\\) in the host section.")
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
                if (!trailing.matches(Regex("""^:\\d{1,5}$"""))) {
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
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/utils/UrlExtractor.kt',
    group: 'Scanner Engine',
    language: 'kotlin',
    description: 'Extracts a candidate HTTP/HTTPS URL from untrusted shared messaging text.',
    content: `package com.linkshield.app.utils

object UrlExtractor {
    private val urlRegex = Regex("""https?://[^\\s<>"'\`]+""", RegexOption.IGNORE_CASE)
    private val trailingPunctuation = charArrayOf(')', ',', '.', ';', ':', '!', '?', ']', '}', '>')

    fun extractCandidateUrl(sharedText: String?): String? {
        if (sharedText.isNullOrBlank()) return null
        val match = urlRegex.find(sharedText)?.value ?: return null
        return match.trimEnd(*trailingPunctuation).takeIf { it.isNotEmpty() }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/scanner/RiskCalculator.kt',
    group: 'Scanner Engine',
    language: 'kotlin',
    description: 'Applies SRS risk weights, caps final score to 0..100, and classifies risk.',
    content: `package com.linkshield.app.scanner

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
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/scanner/UrlAnalyzer.kt',
    group: 'Scanner Engine',
    language: 'kotlin',
    description: 'Core offline URL heuristic engine implementing all seven SRS detection rules.',
    content: `package com.linkshield.app.scanner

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
                    matchedDetail = "Actual host: \${parsed.hostname}",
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
        val haystack = "\${parsed.hostname} $decodedPath"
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
        val suffix = "\${labels[labels.size - 2]}.\${labels.last()}"
        val registrableCount = if (suffix in multiPartSuffixes) 3 else 2
        return (labels.size - registrableCount).coerceAtLeast(0)
    }

    private fun safeDecode(value: String): String = try {
        URLDecoder.decode(value, StandardCharsets.UTF_8.name())
    } catch (_: Exception) {
        value
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/model/ScanHistory.kt',
    group: 'Database',
    language: 'kotlin',
    description: 'Persisted scan record entity matching the SQLite scan_history table.',
    content: `package com.linkshield.app.model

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
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/database/ScanDatabaseHelper.kt',
    group: 'Database',
    language: 'kotlin',
    description: 'SQLiteOpenHelper managing linkshield.db (v1) with parameterized CRUD queries.',
    content: `package com.linkshield.app.database

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.DetectedIndicator
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.scanner.ScanResult
import org.json.JSONArray
import org.json.JSONObject

class ScanDatabaseHelper(context: Context) :
    SQLiteOpenHelper(context, DATABASE_NAME, null, DATABASE_VERSION) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS $TABLE_SCAN_HISTORY (
                $COL_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                $COL_URL TEXT NOT NULL,
                $COL_NORMALIZED_URL TEXT NOT NULL,
                $COL_RISK_SCORE INTEGER NOT NULL,
                $COL_RISK_LEVEL TEXT NOT NULL,
                $COL_DETECTED_INDICATORS TEXT NOT NULL,
                $COL_SCAN_DATE TEXT NOT NULL
            )
            """.trimIndent()
        )
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        // Reserved for future schema migrations.
    }

    fun insertScan(result: ScanResult): Long {
        val values = ContentValues().apply {
            put(COL_URL, result.url)
            put(COL_NORMALIZED_URL, result.normalizedUrl)
            put(COL_RISK_SCORE, result.riskScore)
            put(COL_RISK_LEVEL, result.riskLevel.label)
            put(COL_DETECTED_INDICATORS, serializeIndicators(result.detectedIndicators))
            put(COL_SCAN_DATE, result.scanDate)
        }
        return writableDatabase.insert(TABLE_SCAN_HISTORY, null, values)
    }

    fun getAllScans(): List<ScanHistory> {
        val records = mutableListOf<ScanHistory>()
        val cursor = readableDatabase.query(
            TABLE_SCAN_HISTORY,
            null,
            null,
            null,
            null,
            null,
            "$COL_SCAN_DATE DESC, $COL_ID DESC"
        )
        cursor.use {
            while (it.moveToNext()) {
                records.add(
                    ScanHistory(
                        id = it.getLong(it.getColumnIndexOrThrow(COL_ID)),
                        url = it.getString(it.getColumnIndexOrThrow(COL_URL)),
                        normalizedUrl = it.getString(it.getColumnIndexOrThrow(COL_NORMALIZED_URL)),
                        riskScore = it.getInt(it.getColumnIndexOrThrow(COL_RISK_SCORE)),
                        riskLevel = RiskLevel.fromLabel(
                            it.getString(it.getColumnIndexOrThrow(COL_RISK_LEVEL))
                        ),
                        detectedIndicators = deserializeIndicators(
                            it.getString(it.getColumnIndexOrThrow(COL_DETECTED_INDICATORS))
                        ),
                        scanDate = it.getString(it.getColumnIndexOrThrow(COL_SCAN_DATE))
                    )
                )
            }
        }
        return records
    }

    fun getScanById(id: Long): ScanHistory? {
        val cursor = readableDatabase.query(
            TABLE_SCAN_HISTORY,
            null,
            "$COL_ID = ?",
            arrayOf(id.toString()),
            null,
            null,
            null
        )
        cursor.use {
            if (it.moveToFirst()) {
                return ScanHistory(
                    id = it.getLong(it.getColumnIndexOrThrow(COL_ID)),
                    url = it.getString(it.getColumnIndexOrThrow(COL_URL)),
                    normalizedUrl = it.getString(it.getColumnIndexOrThrow(COL_NORMALIZED_URL)),
                    riskScore = it.getInt(it.getColumnIndexOrThrow(COL_RISK_SCORE)),
                    riskLevel = RiskLevel.fromLabel(
                        it.getString(it.getColumnIndexOrThrow(COL_RISK_LEVEL))
                    ),
                    detectedIndicators = deserializeIndicators(
                        it.getString(it.getColumnIndexOrThrow(COL_DETECTED_INDICATORS))
                    ),
                    scanDate = it.getString(it.getColumnIndexOrThrow(COL_SCAN_DATE))
                )
            }
        }
        return null
    }

    fun deleteScanById(id: Long): Int =
        writableDatabase.delete(TABLE_SCAN_HISTORY, "$COL_ID = ?", arrayOf(id.toString()))

    fun clearAllScans(): Int =
        writableDatabase.delete(TABLE_SCAN_HISTORY, null, null)

    private fun serializeIndicators(list: List<DetectedIndicator>): String {
        val array = JSONArray()
        list.forEach { ind ->
            array.put(
                JSONObject().apply {
                    put("id", ind.id)
                    put("title", ind.title)
                    put("weight", ind.weight)
                    put("matchedDetail", ind.matchedDetail)
                    put("explanation", ind.explanation)
                }
            )
        }
        return array.toString()
    }

    private fun deserializeIndicators(json: String): List<DetectedIndicator> = try {
        val array = JSONArray(json)
        List(array.length()) { index ->
            val obj = array.getJSONObject(index)
            DetectedIndicator(
                id = obj.optString("id"),
                title = obj.optString("title"),
                weight = obj.optInt("weight"),
                matchedDetail = obj.optString("matchedDetail"),
                explanation = obj.optString("explanation")
            )
        }
    } catch (_: Exception) {
        emptyList()
    }

    companion object {
        const val DATABASE_NAME = "linkshield.db"
        const val DATABASE_VERSION = 1

        const val TABLE_SCAN_HISTORY = "scan_history"
        const val COL_ID = "id"
        const val COL_URL = "url"
        const val COL_NORMALIZED_URL = "normalized_url"
        const val COL_RISK_SCORE = "risk_score"
        const val COL_RISK_LEVEL = "risk_level"
        const val COL_DETECTED_INDICATORS = "detected_indicators"
        const val COL_SCAN_DATE = "scan_date"
    }
}
`,
  },
];
