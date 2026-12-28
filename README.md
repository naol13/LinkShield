# LinkShield (Kotlin + Jetpack Compose)

Offline-first Android application for suspicious URL detection and phishing awareness, built to match the LinkShield SRS v1.0 using **Kotlin**, **Jetpack Compose (Material 3)**, and **SQLiteOpenHelper** (`linkshield.db`).

## Project Highlights
- **Offline-first & private**: Requests **zero** Android permissions (no `INTERNET`, SMS, contacts, location, camera, or storage).
- **7 heuristic rules**: IP hostname (+35), `@` in authority (+30), Punycode `xn--` (+20), suspicious keywords (+15), URL shorteners (+15), excessive subdomains (+10), HTTP scheme (+10). Score capped at `0..100`.
- **Android Share-Intent support**: Accepts `ACTION_SEND` `text/plain` shares from Telegram, WhatsApp, Facebook, or SMS and places the extracted URL into Home for manual review (never auto-scans or auto-opens).
- **Local SQLite history**: Persists scans in `linkshield.db` (v1, table `scan_history`) using parameterized queries.

## Build & Run in Android Studio
1. Extract this ZIP and open the `LinkShield-Android` folder in **Android Studio** (Koala / Ladybug or newer).
2. Let Gradle sync (JDK 17 recommended).
3. Run unit tests: `./gradlew testDebugUnitTest`
4. **Run on your physical Android phone**:
   - On your phone: **Settings → About phone → tap Build number 7 times** to unlock Developer options.
   - Open **Settings → Developer options → enable USB debugging**.
   - Connect your phone via USB, accept the debugging prompt, select your device in the Android Studio toolbar, and click **Run ▶**.
5. Build a signed APK: **Build → Generate Signed App Bundle / APK → APK**.
