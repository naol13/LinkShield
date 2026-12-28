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
    description: 'Root Gradle settings declaring the LinkShield project and repositories.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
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
    description: 'Top-level Gradle plugins for Android and Kotlin Compose.',
    content: `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.20" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    group: 'Configuration',
    language: 'gradle',
    description: 'App module config targeting Min SDK 23 with Jetpack Compose Material 3.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.linkshield.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.linkshield.app"
        minSdk = 23
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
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

    testImplementation("junit:junit:4.13.2")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    group: 'Configuration',
    language: 'xml',
    description: 'Zero-permission manifest with ACTION_SEND text/plain share-intent support.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- LinkShield MVP operates fully offline and intentionally requests NO permissions. -->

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

            <!-- Standard launcher entry -->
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
    </application>

</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    group: 'Configuration',
    language: 'xml',
    description: 'String resources for the Android application label.',
    content: `<resources>
    <string name="app_name">LinkShield</string>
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
    description: 'JUnit tests covering SRS functional (TC) and security (ST) cases.',
    content: `package com.linkshield.app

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
        assertTrue(UrlAnalyzer.analyze("https://trusted.com\\\\@evil.example/login") is UrlAnalyzer.Outcome.Invalid)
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
    description: 'Android Studio setup, offline architecture notes, USB phone run steps, and signed APK guide.',
    content: `# LinkShield (Kotlin + Jetpack Compose)

Offline-first Android application for suspicious URL detection and phishing awareness, built to match the LinkShield SRS v1.0 using **Kotlin**, **Jetpack Compose (Material 3)**, and **SQLiteOpenHelper** (\`linkshield.db\`).

## Project Highlights
- **Offline-first & private**: Requests **zero** Android permissions (no \`INTERNET\`, SMS, contacts, location, camera, or storage).
- **7 heuristic rules**: IP hostname (+35), \`@\` in authority (+30), Punycode \`xn--\` (+20), suspicious keywords (+15), URL shorteners (+15), excessive subdomains (+10), HTTP scheme (+10). Score capped at \`0..100\`.
- **Android Share-Intent support**: Accepts \`ACTION_SEND\` \`text/plain\` shares from Telegram, WhatsApp, Facebook, or SMS and places the extracted URL into Home for manual review (never auto-scans or auto-opens).
- **Local SQLite history**: Persists scans in \`linkshield.db\` (v1, table \`scan_history\`) using parameterized queries.

## Build & Run in Android Studio
1. Extract this ZIP and open the \`LinkShield-Android\` folder in **Android Studio** (Koala / Ladybug or newer).
2. Let Gradle sync (JDK 17 recommended).
3. Run unit tests: \`./gradlew testDebugUnitTest\`
4. **Run on your physical Android phone**:
   - On your phone: **Settings → About phone → tap Build number 7 times** to unlock Developer options.
   - Open **Settings → Developer options → enable USB debugging**.
   - Connect your phone via USB, accept the debugging prompt, select your device in the Android Studio toolbar, and click **Run ▶**.
5. Build a signed APK: **Build → Generate Signed App Bundle / APK → APK**.
`,
  },
];
