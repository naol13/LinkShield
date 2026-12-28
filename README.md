# LinkShield v2.0 (Kotlin + Jetpack Compose)

Hybrid phishing & **Telegram account-hijack protection** Android app with **English & Amharic (`አማርኛ`)** resources, opt-in tapped-link interception (`InterceptActivity`), multi-link message extraction, optional Google Safe Browsing proxy support, and local SQLite history (`linkshield.db`).

## What's New in v2.0
- **10 detection rules**: 7 core SRS rules + 3 Telegram hijack rules (`tg://login` session-hijack QR **+50**, Telegram lookalike domain **+35**, `t.me` vote/gift/Stars lure **+25**).
- **Multi-link message extraction**: `UrlExtractor.extractAllCandidateUrls()` finds every `http://`, `https://`, `tg://`, and bare `t.me/` link in forwarded group messages.
- **Tapped-link interceptor (`InterceptActivity`)**: Inspects `http`, `https`, `tg://`, `t.me`, and `telegram.me` links before handing off via a loop-safe browser chooser.
- **English & Amharic**: `res/values/strings.xml` and `res/values-am/strings.xml`.
- **Safe threat-intel proxy (`ThreatIntelClient.kt`)**: Calls your server proxy (`POST /api/threat-check`) when `THREAT_INTEL_PROXY_URL` is set — **no API keys are ever hardcoded inside the APK**.
- **Privacy boundary**: LinkShield never requests `READ_SMS`, Accessibility abuse, or background chat reading.

## Offline Gradle Build Configuration (Preserved)
This project keeps the verified offline Android Studio configuration:
- Kotlin Android & Compose Gradle plugins: **2.2.10** (with explicit `settings.gradle.kts` resolution mapping)
- Forced cached artifacts: `com.google.errorprone:error_prone_annotations:2.28.0` (root + `:app`), `kotlinx-coroutines-android:1.9.0`, `kotlinx-coroutines-core-jvm:1.9.0`

### Missing Cached AAPT2 8.5.2 Workaround
If `:app:processDebugResources` fails offline looking for AAPT2 8.5.2, pass your installed SDK AAPT2 binary on the command line (do **not** commit machine-specific paths into `gradle.properties`):

```bash
./gradlew assembleDebug --offline -Pandroid.aapt2FromMavenOverride=/path/to/android-sdk/build-tools/<version>/aapt2
```

## Optional Live Integrations
1. **Google Safe Browsing v4 proxy**: Set `SAFE_BROWSING_API_KEY` in the backend environment (`.env` / AI Studio Secrets) so `server.ts` serves `POST /api/threat-check`.
2. **Community Scam Feed (Firestore)**: Deploy `firestore.rules` to Firebase project `modular-signal-54flp` via Firebase Console or CLI (`firebase deploy --only firestore:rules`). Review and harden rules before broad public release.
3. **Run unit tests**: `./gradlew testDebugUnitTest`
4. **Run on physical phone**: Enable **Developer options → USB debugging**, connect via USB, and click **Run ▶** in Android Studio.
