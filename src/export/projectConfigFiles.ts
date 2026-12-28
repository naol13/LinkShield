export interface ProjectFile {
  path: string;
  group: 'Configuration' | 'Theme & UI' | 'Scanner Engine' | 'Database' | 'Unit Tests';
  language: 'kotlin' | 'xml' | 'gradle' | 'markdown';
  description: string;
  content: string;
}

export const CONFIG_AND_TEST_FILES: ProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    group: 'Configuration',
    language: 'gradle',
    description: 'Root Gradle settings with offline plugin module resolution for Kotlin 2.2.10.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
    resolutionStrategy {
        eachPlugin {
            when (requested.id.id) {
                "org.jetbrains.kotlin.android" ->
                    useModule("org.jetbrains.kotlin:kotlin-gradle-plugin:2.2.10")
                "org.jetbrains.kotlin.plugin.compose" ->
                    useModule("org.jetbrains.kotlin:compose-compiler-gradle-plugin:2.2.10")
            }
        }
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "LinkShield"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    group: 'Configuration',
    language: 'gradle',
    description: 'Top-level Gradle plugins using cached Kotlin 2.2.10 and Error Prone force rule.',
    content: `buildscript {
    configurations.configureEach {
        resolutionStrategy.force("com.google.errorprone:error_prone_annotations:2.28.0")
    }
}

plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.2.10" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.2.10" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    group: 'Configuration',
    language: 'gradle',
    description: 'App module config preserving cached offline resolution forces and safe proxy BuildConfig.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

configurations.configureEach {
    resolutionStrategy.force(
        "com.google.errorprone:error_prone_annotations:2.28.0",
        "org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0",
        "org.jetbrains.kotlinx:kotlinx-coroutines-core-jvm:1.9.0"
    )
}

android {
    namespace = "com.linkshield.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.linkshield.app"
        minSdk = 23
        targetSdk = 35
        versionCode = 2
        versionName = "2.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }

        // Optional: point to your deployed LinkShield server proxy (e.g. https://your-host.example/api/threat-check).
        // Never put SAFE_BROWSING_API_KEY directly inside the Android APK.
        buildConfigField("String", "THREAT_INTEL_PROXY_URL", "\\"\\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.09.02")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.activity:activity-compose:1.9.2")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.6")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")

    // Optional online modules (uncomment when building with internet / Maven access):
    // implementation("androidx.camera:camera-camera2:1.3.4")
    // implementation("androidx.camera:camera-lifecycle:1.3.4")
    // implementation("androidx.camera:camera-view:1.3.4")
    // implementation("com.google.mlkit:barcode-scanning:17.3.0")
    // implementation(platform("com.google.firebase:firebase-bom:33.5.1"))
    // implementation("com.google.firebase:firebase-firestore-ktx")
    // implementation("com.google.firebase:firebase-auth-ktx")

    testImplementation("junit:junit:4.13.2")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    group: 'Configuration',
    language: 'xml',
    description: 'Manifest with ACTION_SEND share intent and opt-in InterceptActivity for http/https/tg/t.me links.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Optional: used only when THREAT_INTEL_PROXY_URL is configured for Safe Browsing proxy checks. -->
    <uses-permission android:name="android.permission.INTERNET" />

    <!-- Optional: uncomment when enabling CameraX + ML Kit live QR scanning. -->
    <!-- <uses-permission android:name="android.permission.CAMERA" /> -->

    <application
        android:allowBackup="false"
        android:icon="@android:drawable/ic_lock_lock"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.LinkShield">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- Android text-sharing entry (Telegram, WhatsApp, SMS, Facebook, etc.) -->
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
        </activity>

        <!-- Opt-in tapped-link interceptor: inspects links before handing off to a browser. -->
        <activity
            android:name=".InterceptActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/Theme.LinkShield">
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="http" />
                <data android:scheme="https" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="tg" />
                <data android:scheme="https" android:host="t.me" />
                <data android:scheme="https" android:host="telegram.me" />
            </intent-filter>
        </activity>
    </application>

</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    group: 'Configuration',
    language: 'xml',
    description: 'English localized string resources including Telegram hijack warning copy.',
    content: `<resources>
    <string name="app_name">LinkShield</string>
    <string name="telegram_alert_title">Telegram Account Hijack Warning</string>
    <string name="telegram_alert_body">Never enter your phone number, 5-digit Telegram login code, or 2FA password through any link, and never scan an untrusted login QR.</string>
    <string name="action_open_safely">Open in Browser</string>
    <string name="action_stay_safe">Cancel &amp; Stay Safe</string>
    <string name="recovery_title">Clicked a Telegram Scam Link?</string>
    <string name="recovery_step_1">1. Open Telegram → Settings → Devices and terminate unknown sessions.</string>
    <string name="recovery_step_2">2. Turn on Two-Step Verification (2FA) under Privacy &amp; Security.</string>
    <string name="recovery_step_3">3. Never share your 5-digit login code with anyone.</string>
    <string name="recovery_step_4">4. Warn your group admins and contacts quickly.</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values-am/strings.xml',
    group: 'Configuration',
    language: 'xml',
    description: 'Amharic (አማርኛ) localized string resources for LinkShield v2.0.',
    content: `<resources>
    <string name="app_name">LinkShield</string>
    <string name="telegram_alert_title">የቴሌግራም አካውንት ጠለፋ ማስጠንቀቂያ</string>
    <string name="telegram_alert_body">ስልክ ቁጥርዎን፣ ባለ 5-አሃዝ የቴሌግራም ኮድ ወይም የ2FA የይለፍ ቃል በፍጹም አያስገቡ። ያልታመነ የመግቢያ QR አይስካኑ።</string>
    <string name="action_open_safely">በብራውዘር ክፈት</string>
    <string name="action_stay_safe">ሰርዝ እና ደህንነትህን ጠብቅ</string>
    <string name="recovery_title">የቴሌግራም ማጭበርበር ሊንክ ተጭነዋል?</string>
    <string name="recovery_step_1">1. ቴሌግራም → Settings → Devices በመግባት ያልተለመዱ መሳሪያዎችን ያቋርጡ።</string>
    <string name="recovery_step_2">2. ሁለት-ደረጃ ማረጋገጫ (2FA) ያብሩ።</string>
    <string name="recovery_step_3">3. ባለ 5-አሃዝ የመግቢያ ኮድ በፍጹም አይስጡ።</string>
    <string name="recovery_step_4">4. ቡድኖችንና ጓደኞችን በፍጥነት ያስጠንቅቁ።</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    group: 'Configuration',
    language: 'xml',
    description: 'Dark window theme preventing white launch flash.',
    content: `<resources>
    <style name="Theme.LinkShield" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#040C17</item>
        <item name="android:statusBarColor">#092C33</item>
        <item name="android:navigationBarColor">#061321</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/test/java/com/linkshield/app/UrlAnalyzerTest.kt',
    group: 'Unit Tests',
    language: 'kotlin',
    description: 'JUnit tests covering SRS core, security, Telegram hijack, multi-link extraction, and redaction cases.',
    content: `package com.linkshield.app

import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.scanner.UrlAnalyzer
import com.linkshield.app.utils.UrlExtractor
import com.linkshield.app.utils.UrlValidator
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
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
    fun tc003d_backslashAuthoritySpoofRejected() {
        assertTrue(UrlAnalyzer.analyze("https://trusted.com\\\\@evil.example/login") is UrlAnalyzer.Outcome.Invalid)
    }

    @Test
    fun tc004_cleanHttpsReturnsLowWithDisclaimer() {
        val outcome = UrlAnalyzer.analyze("https://www.aau.edu.et/academics")
        assertTrue(outcome is UrlAnalyzer.Outcome.Success)
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertEquals(0, result.riskScore)
        assertEquals(RiskLevel.LOW, result.riskLevel)
        assertFalse(result.isTelegramThreat)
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
        assertEquals(65, result.riskScore)
        assertEquals(RiskLevel.HIGH, result.riskLevel)
    }

    @Test
    fun tg001_loginQrDeepLinkFlaggedHigh() {
        val outcome = UrlAnalyzer.analyze("tg://login?token=demo_token")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertTrue(result.isTelegramThreat)
        assertTrue(result.detectedIndicators.any { it.id == "telegram_login_qr" })
        assertEquals(50, result.riskScore)
        assertEquals(RiskLevel.HIGH, result.riskLevel)
    }

    @Test
    fun tg002_telegramLookalikeDetected() {
        val outcome = UrlAnalyzer.analyze("https://te1egram-verify.example/login")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertTrue(result.isTelegramThreat)
        assertTrue(result.detectedIndicators.any { it.id == "telegram_lookalike" })
        assertEquals(35, result.riskScore)
    }

    @Test
    fun tg003_officialTmeVoteLureFlagged() {
        val outcome = UrlAnalyzer.analyze("t.me/free_premium_gift_bot?startapp=vote")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertTrue(result.isTelegramThreat)
        assertEquals("t.me", result.hostname)
        assertTrue(result.detectedIndicators.any { it.id == "telegram_hijack_lure" })
    }

    @Test
    fun tg004_officialTelegramOrgClean() {
        val outcome = UrlAnalyzer.analyze("https://telegram.org/faq")
        val result = (outcome as UrlAnalyzer.Outcome.Success).result
        assertFalse(result.isTelegramThreat)
        assertEquals(0, result.riskScore)
        assertEquals(RiskLevel.LOW, result.riskLevel)
    }

    @Test
    fun ml001_extractAllLinksFromGroupMessage() {
        val list = UrlExtractor.extractAllCandidateUrls(
            "Rules: https://telegram.org/faq then vote t.me/contest?startapp=vote or tg://login?token=x"
        )
        assertEquals(3, list.size)
    }

    @Test
    fun sec008_sanitizeUrlStripsCredentials() {
        val cleaned = UrlValidator.sanitizeUrlForSharing("https://user:secretPass@evil.example/login")
        assertFalse(cleaned.contains("secretPass"))
        assertEquals("https://evil.example/login", cleaned)
    }
}
`,
  },
  {
    path: 'gradle.properties',
    group: 'Configuration',
    language: 'gradle',
    description: 'AndroidX and JVM memory configuration required by Android Studio Gradle sync.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'app/proguard-rules.pro',
    group: 'Configuration',
    language: 'gradle',
    description: 'Release minification rules preserving SQLite model serialization.',
    content: `# Keep LinkShield data classes and indicator fields intact for release builds.
-keep class com.linkshield.app.model.** { *; }
-keep class com.linkshield.app.scanner.** { *; }
`,
  },
  {
    path: 'README.md',
    group: 'Configuration',
    language: 'markdown',
    description: 'LinkShield v2.0 setup, offline Gradle/AAPT2 notes, Safe Browsing proxy, Firestore rules, and USB debugging steps.',
    content: `# LinkShield v2.0 (Kotlin + Jetpack Compose)

Hybrid phishing & **Telegram account-hijack protection** Android app with **English & Amharic (\`አማርኛ\`)** resources, opt-in tapped-link interception (\`InterceptActivity\`), multi-link message extraction, optional Google Safe Browsing proxy support, and local SQLite history (\`linkshield.db\`).

## What's New in v2.0
- **10 detection rules**: 7 core SRS rules + 3 Telegram hijack rules (\`tg://login\` session-hijack QR **+50**, Telegram lookalike domain **+35**, \`t.me\` vote/gift/Stars lure **+25**).
- **Multi-link message extraction**: \`UrlExtractor.extractAllCandidateUrls()\` finds every \`http://\`, \`https://\`, \`tg://\`, and bare \`t.me/\` link in forwarded group messages.
- **Tapped-link interceptor (\`InterceptActivity\`)**: Inspects \`http\`, \`https\`, \`tg://\`, \`t.me\`, and \`telegram.me\` links before handing off via a loop-safe browser chooser.
- **English & Amharic**: \`res/values/strings.xml\` and \`res/values-am/strings.xml\`.
- **Safe threat-intel proxy (\`ThreatIntelClient.kt\`)**: Calls your server proxy (\`POST /api/threat-check\`) when \`THREAT_INTEL_PROXY_URL\` is set — **no API keys are ever hardcoded inside the APK**.
- **Privacy boundary**: LinkShield never requests \`READ_SMS\`, Accessibility abuse, or background chat reading.

## Offline Gradle Build Configuration (Preserved)
This project keeps the verified offline Android Studio configuration:
- Kotlin Android & Compose Gradle plugins: **2.2.10** (with explicit \`settings.gradle.kts\` resolution mapping)
- Forced cached artifacts: \`com.google.errorprone:error_prone_annotations:2.28.0\` (root + \`:app\`), \`kotlinx-coroutines-android:1.9.0\`, \`kotlinx-coroutines-core-jvm:1.9.0\`

### Missing Cached AAPT2 8.5.2 Workaround
If \`:app:processDebugResources\` fails offline looking for AAPT2 8.5.2, pass your installed SDK AAPT2 binary on the command line (do **not** commit machine-specific paths into \`gradle.properties\`):

\`\`\`bash
./gradlew assembleDebug --offline -Pandroid.aapt2FromMavenOverride=/path/to/android-sdk/build-tools/<version>/aapt2
\`\`\`

## Optional Live Integrations
1. **Google Safe Browsing v4 proxy**: Set \`SAFE_BROWSING_API_KEY\` in the backend environment (\`.env\` / AI Studio Secrets) so \`server.ts\` serves \`POST /api/threat-check\`.
2. **Community Scam Feed (Firestore)**: Deploy \`firestore.rules\` to Firebase project \`modular-signal-54flp\` via Firebase Console or CLI (\`firebase deploy --only firestore:rules\`). Review and harden rules before broad public release.
3. **Run unit tests**: \`./gradlew testDebugUnitTest\`
4. **Run on physical phone**: Enable **Developer options → USB debugging**, connect via USB, and click **Run ▶** in Android Studio.
`,
  },
];
