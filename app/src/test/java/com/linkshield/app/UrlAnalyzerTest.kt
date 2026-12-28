package com.linkshield.app

import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.scanner.UrlAnalyzer
import com.linkshield.app.utils.UrlExtractor
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class UrlAnalyzerTest {

    @Test
    fun tc002_emptyInputReturnsValidationError() {
        val outcome = UrlAnalyzer.analyze("   ")
        assertTrue(outcome is UrlAnalyzer.Outcome.Invalid)
    }

    @Test
    fun tc003_malformedUrlRejectedSafely() {
        val outcome = UrlAnalyzer.analyze("not-a-valid-url")
        assertTrue(outcome is UrlAnalyzer.Outcome.Invalid)
    }

    @Test
    fun tc004_cleanHttpsReturnsLowWithDisclaimer() {
        val outcome = UrlAnalyzer.analyze("https://www.aau.edu.et/academics")
        assertTrue(outcome is UrlAnalyzer.Outcome.Success)
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertEquals(0, result.riskScore)
        assertEquals(RiskLevel.LOW, result.riskLevel)
        assertTrue(result.disclaimer.contains("not a guarantee", ignoreCase = true))
    }

    @Test
    fun tc005_ipHostnameDetected() {
        val outcome = UrlAnalyzer.analyze("https://198.51.100.24/info")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertTrue(result.detectedIndicators.any { it.id == "ip_hostname" })
        assertEquals(35, result.riskScore)
    }

    @Test
    fun tc006_and_st004_atAuthorityEvaluatesRealHostname() {
        val outcome = UrlAnalyzer.analyze("https://trusted-bank.et@evil.example/update-password")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertEquals("evil.example", result.hostname)
        assertTrue(result.detectedIndicators.any { it.id == "at_authority" })
        assertTrue(result.detectedIndicators.any { it.id == "suspicious_keyword" })
        assertEquals(45, result.riskScore)
    }

    @Test
    fun tc008_shortenerDetectedWithBoundaryMatching() {
        val outcome = UrlAnalyzer.analyze("https://bit.ly/claim-reward")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertTrue(result.detectedIndicators.any { it.id == "url_shortener" })
        assertTrue(result.detectedIndicators.any { it.id == "suspicious_keyword" })
        assertEquals(30, result.riskScore)
        assertEquals(RiskLevel.MEDIUM, result.riskLevel)
    }

    @Test
    fun tc009_punycodeDetected() {
        val outcome = UrlAnalyzer.analyze("http://xn--pple-43d.com/login")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertTrue(result.detectedIndicators.any { it.id == "punycode_hostname" })
        assertTrue(result.detectedIndicators.any { it.id == "http_scheme" })
        assertEquals(30, result.riskScore)
    }

    @Test
    fun tc015_and_tc016_extractSharedCandidateUrl() {
        val extracted = UrlExtractor.extractCandidateUrl(
            "Check this link https://bit.ly/verify-account-now!"
        )
        assertNotNull(extracted)
        assertEquals("https://bit.ly/verify-account-now", extracted)
        assertNull(UrlExtractor.extractCandidateUrl("Hello, meet at 3 PM today."))
    }

    @Test
    fun st001_excessivelyLongUrlRejected() {
        val longUrl = "https://example.com/" + "a".repeat(2100)
        assertTrue(UrlAnalyzer.analyze(longUrl) is UrlAnalyzer.Outcome.Invalid)
    }

    @Test
    fun st003_malformedIpv6RejectedWithoutCrash() {
        assertTrue(UrlAnalyzer.analyze("http://[2001:db8::1/") is UrlAnalyzer.Outcome.Invalid)
    }

    @Test
    fun st005_multipleAtSymbolsUseLastAuthorityHost() {
        val outcome = UrlAnalyzer.analyze("https://a@b@198.51.100.10/")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertEquals("198.51.100.10", result.hostname)
        assertTrue(result.detectedIndicators.any { it.id == "at_authority" })
        assertTrue(result.detectedIndicators.any { it.id == "ip_hostname" })
        assertEquals(65, result.riskScore)
        assertEquals(RiskLevel.HIGH, result.riskLevel)
    }

    @Test
    fun tc003d_backslashAuthoritySpoofRejected() {
        assertTrue(UrlAnalyzer.analyze("https://trusted.com\\@evil.example/login") is UrlAnalyzer.Outcome.Invalid)
    }
}
