package com.linkshield.app.ui.i18n

enum class AppLang { EN, AM }

enum class ScamCategory(val key: String, val en: String, val am: String) {
    TELEGRAM_HIJACK("telegram_hijack", "Telegram Hijack", "የቴሌግራም ጠለፋ"),
    BANK_IMPERSONATION("bank_impersonation", "Bank Scam", "የባንክ ማጭበርበር"),
    FAKE_PRIZE("fake_prize", "Fake Prize", "ሐሰተኛ ሽልማት"),
    OTP_SCAM("otp_scam", "OTP / Code Scam", "የOTP/ኮድ ማጭበርበር"),
    JOB_FRAUD("job_fraud", "Job Fraud", "ሐሰተኛ ስራ"),
    MALWARE("malware", "Malware", "ማልዌር"),
    OTHER("other", "Other", "ሌላ");

    fun label(lang: AppLang): String = if (lang == AppLang.AM) am else en

    companion object {
        fun fromKey(key: String): ScamCategory =
            entries.firstOrNull { it.key == key } ?: OTHER
    }
}

data class RecoveryStep(val title: String, val detail: String)

data class LocalizedTip(
    val id: String,
    val category: String,
    val title: String,
    val summary: String,
    val points: List<String>,
    val highlight: Boolean = false
)

data class UiStrings(
    val brandSubtitle: String,
    val offlineBanner: String,
    val totalScanned: String,
    val high: String,
    val medium: String,
    val low: String,
    val riskLowLabel: String,
    val riskMediumLabel: String,
    val riskHighLabel: String,
    val inputPlaceholder: String,
    val scanBtn: String,
    val multiLinkDetected: (Int) -> String,
    val summaryTitle: String,
    val seeAll: String,
    val scannedToday: String,
    val scannedTodaySub: String,
    val communityAlerts: String,
    val communityAlertsSub: String,
    val navHome: String,
    val navQr: String,
    val navCommunity: String,
    val navHistory: String,
    val navTips: String,
    val scanResults: String,
    val threatIntelLayer: String,
    val communityLayer: String,
    val heuristicsLayer: String,
    val telegramAlertTitle: String,
    val telegramAlertBody: String,
    val recommendedAction: String,
    val noIndicatorsText: String,
    val backToDashboard: String,
    val openSafely: String,
    val staySafe: String,
    val reportScam: String,
    val qrTitle: String,
    val qrSubtitle: String,
    val qrSafeNote: String,
    val qrInputPlaceholder: String,
    val qrInspectBtn: String,
    val qrCameraHint: String,
    val qrSamplesTitle: String,
    val qrLastDecoded: String,
    val communityTitle: String,
    val communitySubtitle: String,
    val communityFreeBanner: String,
    val allLabel: String,
    val confirmSighting: String,
    val confirmed: String,
    val noReports: String,
    val noReportsSub: String,
    val reportModalTitle: String,
    val reportModalUrlLabel: String,
    val reportModalNoteLabel: String,
    val reportModalNoteHint: String,
    val reportModalSubmit: String,
    val cancel: String,
    val delete: String,
    val historyTitle: String,
    val historySubtitle: String,
    val clear: String,
    val noHistory: String,
    val noHistorySub: String,
    val deleteRecordTitle: String,
    val deleteRecordBody: String,
    val clearAllTitle: String,
    val clearAllBody: (Int) -> String,
    val tipsTitle: String,
    val tipsSubtitle: String,
    val recoveryTitle: String,
    val recoverySteps: List<RecoveryStep>,
    val tips: List<LocalizedTip>
)

object AppStrings {
    private val en = UiStrings(
        brandSubtitle = "Hybrid Threat Shield",
        offlineBanner = "Offline + Telegram Hijack Shield Active",
        totalScanned = "Total Links Scanned",
        high = "High",
        medium = "Medium",
        low = "Low",
        riskLowLabel = "Low Risk",
        riskMediumLabel = "Medium Risk",
        riskHighLabel = "High Risk",
        inputPlaceholder = "Paste URL or full Telegram message...",
        scanBtn = "Scan",
        multiLinkDetected = { count -> "$count links detected — tap to inspect:" },
        summaryTitle = "Scan Summary",
        seeAll = "See all",
        scannedToday = "Scanned Today",
        scannedTodaySub = "Private on-device storage",
        communityAlerts = "Community Alerts",
        communityAlertsSub = "Shared scam warnings",
        navHome = "Home",
        navQr = "QR Scan",
        navCommunity = "Feed",
        navHistory = "History",
        navTips = "Tips",
        scanResults = "Scan Results",
        threatIntelLayer = "Google Safe Browsing",
        communityLayer = "Community Reports",
        heuristicsLayer = "Local + Telegram Rules",
        telegramAlertTitle = "Telegram Account Hijack Warning",
        telegramAlertBody = "Never enter your phone number, 5-digit Telegram login code, or 2FA password, and never scan an untrusted login QR.",
        recommendedAction = "Recommended Action",
        noIndicatorsText = "None of the 10 local & Telegram indicators matched. A Low result is never a guarantee of safety.",
        backToDashboard = "Back to Dashboard",
        openSafely = "Open in Browser",
        staySafe = "Cancel & Stay Safe",
        reportScam = "Report Scam Link",
        qrTitle = "QR Code Scanner",
        qrSubtitle = "Paste decoded QR links or test sample QR payloads offline",
        qrSafeNote = "Decoded links (including tg://login QRs) are inspected first—never opened automatically.",
        qrInputPlaceholder = "tg://login?token=... or https://...",
        qrInspectBtn = "Inspect QR",
        qrCameraHint = "For offline builds, CameraX + ML Kit live scanning is optional. Paste a decoded QR payload or test the samples below.",
        qrSamplesTitle = "Test Sample QR Payloads",
        qrLastDecoded = "Last decoded QR payload",
        communityTitle = "Community Scam Feed",
        communitySubtitle = "Warnings saved on device (no private history shared)",
        communityFreeBanner = "Free built-in feed — no subscription or login needed",
        allLabel = "All",
        confirmSighting = "Confirm",
        confirmed = "Confirmed",
        noReports = "No community reports match this filter yet.",
        noReportsSub = "Be the first to flag a suspicious link to keep track of active scams.",
        reportModalTitle = "Report Suspicious Link",
        reportModalUrlLabel = "Suspicious URL",
        reportModalNoteLabel = "Warning note (optional)",
        reportModalNoteHint = "Where did you see it? (e.g. Telegram group, SMS)",
        reportModalSubmit = "Save Warning",
        cancel = "Cancel",
        delete = "Delete",
        historyTitle = "Scan History",
        historySubtitle = "Private on-device history",
        clear = "Clear",
        noHistory = "No scan history available.",
        noHistorySub = "Completed scans stay private on your device and never sync to the community feed.",
        deleteRecordTitle = "Delete scan record?",
        deleteRecordBody = "This removes the entry from local device storage.",
        clearAllTitle = "Clear all history?",
        clearAllBody = { count -> "All $count saved scan records will be removed permanently." },
        tipsTitle = "Security Tips",
        tipsSubtitle = "Phishing awareness & Telegram recovery guide",
        recoveryTitle = "Clicked a Telegram Scam Link?",
        recoverySteps = listOf(
            RecoveryStep(
                "Terminate unknown Telegram devices",
                "Open Telegram -> Settings -> Devices and immediately end every session you do not recognize."
            ),
            RecoveryStep(
                "Turn on Two-Step Verification (2FA)",
                "Go to Settings -> Privacy & Security -> Two-Step Verification and set a strong password plus recovery email."
            ),
            RecoveryStep(
                "Never share the 5-digit login code",
                "Nobody from Telegram, your bank, or a voting contest needs the code sent to your app or SMS."
            ),
            RecoveryStep(
                "Warn your groups & contacts",
                "Hijacked accounts automatically resend the scam link to chats and channels—alert admins quickly."
            )
        ),
        tips = listOf(
            LocalizedTip(
                id = "telegram-hijack-defense",
                category = "Telegram Safety",
                title = "Stopping Telegram Account Takeovers",
                summary = "Fake voting contests, free Telegram Premium/Stars gifts, and tg://login QR codes let attackers hijack your account and spam all your groups.",
                points = listOf(
                    "Never scan a QR code or open a tg://login link sent by a stranger, bot, or hacked friend.",
                    "Official Telegram never asks you to enter your 5-digit login code on a \"vote\", \"gift\", or \"verify\" page.",
                    "Enable Two-Step Verification (Settings -> Privacy & Security) so a stolen SMS code alone cannot unlock your account."
                ),
                highlight = true
            ),
            LocalizedTip(
                id = "phishing-awareness",
                category = "Awareness",
                title = "Recognizing Phishing Messages",
                summary = "Phishing links often imitate banks, universities, mobile money services, or government portals to create urgency.",
                points = listOf(
                    "Be cautious when a message demands immediate action or threatens account suspension.",
                    "Watch for prize giveaways, scholarships, or reward claims sent unexpectedly on Telegram, WhatsApp, or SMS.",
                    "Contact the organization through a known phone number or official website rather than tapping the message link."
                )
            ),
            LocalizedTip(
                id = "suspicious-urls",
                category = "URL Inspection",
                title = "How to Read a Website Address",
                summary = "Always read the domain name located right before the first single slash (/) and after any @ symbol.",
                points = listOf(
                    "Misspelled lookalikes (like te1egram) or Punycode domains (starting with xn--) mimic legitimate brands.",
                    "Excessive subdomains may place a trusted name on the left while the real owner appears on the right.",
                    "Shortened links hide the destination until opened, so check who sent them first."
                )
            ),
            LocalizedTip(
                id = "otp-safety",
                category = "OTP Safety",
                title = "Keep One-Time Passwords Private",
                summary = "A one-time password (OTP) or Telegram login code acts like a temporary key to your account or wallet.",
                points = listOf(
                    "Legitimate support staff will never ask you to read out or forward an SMS verification code.",
                    "Never enter an OTP on a page linked from an unexpected prize or confirmation message.",
                    "If you receive an unrequested code, do not share it and review your recent account activity."
                )
            ),
            LocalizedTip(
                id = "http-vs-https",
                category = "Encryption",
                title = "HTTP vs. HTTPS Explained",
                summary = "HTTPS encrypts data moving between your phone and a website using TLS, while HTTP sends it in plain text.",
                points = listOf(
                    "Avoid entering personal details or credentials on HTTP websites without encryption.",
                    "HTTPS only secures the connection — a deceptive phishing site can still use HTTPS.",
                    "Check both the encryption indicator and the exact domain spelling before trusting a page."
                )
            ),
            LocalizedTip(
                id = "safe-browsing",
                category = "Best Practices",
                title = "Everyday Safe Browsing Habits",
                summary = "A few calm habits reduce everyday risk when browsing links shared across social platforms.",
                points = listOf(
                    "Keep your phone operating system, Telegram app, and browser updated to receive security patches.",
                    "Download apps only from trusted official stores rather than APK files posted in channels.",
                    "When unsure about a link, leave it unopened and verify independently."
                )
            )
        )
    )

    private val am = UiStrings(
        brandSubtitle = "የተቀናጀ የሊንክ መከላከያ",
        offlineBanner = "ከኢንተርኔት ውጪ እና የቴሌግራም መከላከያ ንቁ ነው",
        totalScanned = "ጠቅላላ የተመረመሩ ሊንኮች",
        high = "ከፍተኛ",
        medium = "መካከለኛ",
        low = "ዝቅተኛ",
        riskLowLabel = "ዝቅተኛ ስጋት",
        riskMediumLabel = "መካከለኛ ስጋት",
        riskHighLabel = "ከፍተኛ ስጋት",
        inputPlaceholder = "ሊንክ ወይም የቴሌግራም መልዕክት ይለጥፉ...",
        scanBtn = "መርምር",
        multiLinkDetected = { count -> "$count ሊንኮች ተገኝተዋል — ለመመርመር ይጫኑ:" },
        summaryTitle = "የምርመራ ማጠቃለያ",
        seeAll = "ሁሉንም ይመልከቱ",
        scannedToday = "ዛሬ የተመረመሩ",
        scannedTodaySub = "በስልክዎ ላይ ብቻ የተቀመጠ",
        communityAlerts = "የማህበረሰብ ማስጠንቀቂያዎች",
        communityAlertsSub = "የተጋሩ የማጭበርበር ማስጠንቀቂያዎች",
        navHome = "ዋና ገጽ",
        navQr = "QR ስካን",
        navCommunity = "ሪፖርቶች",
        navHistory = "ታሪክ",
        navTips = "ምክሮች",
        scanResults = "የምርመራ ውጤት",
        threatIntelLayer = "Google Safe Browsing",
        communityLayer = "የማህበረሰብ ሪፖርቶች",
        heuristicsLayer = "የአካባቢ እና የቴሌግራም ህጎች",
        telegramAlertTitle = "የቴሌግራም አካውንት ጠለፋ ማስጠንቀቂያ",
        telegramAlertBody = "ስልክ ቁጥርዎን፣ ባለ 5-አሃዝ የቴሌግራም ኮድ ወይም የ2FA የይለፍ ቃል በፍጹም አያስገቡ። ያልታመነ የመግቢያ QR አይስካኑ።",
        recommendedAction = "የሚመከር እርምጃ",
        noIndicatorsText = "ከ10ሩ የአካባቢና የቴሌግራም ህጎች ምንም አልተገኘም። ዝቅተኛ ውጤት ፍጹም ደህንነትን አያረጋግጥም።",
        backToDashboard = "ወደ ዋና ገጽ ተመለስ",
        openSafely = "በብራውዘር ክፈት",
        staySafe = "ሰርዝ እና ደህንነትህን ጠብቅ",
        reportScam = "ማጭበርበሩን ሪፖርት አድርግ",
        qrTitle = "QR ኮድ ስካነር",
        qrSubtitle = "የተነበቡ QR ሊንኮችን ይለጥፉ ወይም የናሙና QR ኮዶችን ይፈትሹ",
        qrSafeNote = "የተነበቡ ሊንኮች (tg://login QR ጨምሮ) መጀመሪያ ይመረመራሉ እንጂ በራስ-ሰር አይከፈቱም።",
        qrInputPlaceholder = "tg://login?token=... ወይም https://...",
        qrInspectBtn = "QR መርምር",
        qrCameraHint = "ከኢንተርኔት ውጪ በሚገነባ ጊዜ የCameraX ቀጥታ ካሜራ አማራጭ ነው። QR ሊንኩን ይለጥፉ ወይም ናሙናዎቹን ይፈትሹ።",
        qrSamplesTitle = "የናሙና QR ኮዶችን ይፈትሹ",
        qrLastDecoded = "የመጨረሻው የተነበበ QR",
        communityTitle = "የማህበረሰብ የማጭበርበር ሪፖርቶች",
        communitySubtitle = "በስልክዎ ላይ የተመዘገቡ ማስጠንቀቂያዎች (የግል ታሪክ አይጋራም)",
        communityFreeBanner = "ነጻ የማህበረሰብ ሪፖርት — ምዝገባ አያስፈልግም",
        allLabel = "ሁሉም",
        confirmSighting = "አረጋግጥ",
        confirmed = "ተረጋግጧል",
        noReports = "በዚህ ምድብ ምንም ሪፖርቶች የሉም።",
        noReportsSub = "የመጀመሪያውን አጠራጣሪ ሊንክ በማጋራት ሌሎችን ይጠብቁ።",
        reportModalTitle = "አጠራጣሪ ሊንክ ሪፖርት ያድርጉ",
        reportModalUrlLabel = "አጠራጣሪ ሊንክ",
        reportModalNoteLabel = "ማስታወሻ (አማራጭ)",
        reportModalNoteHint = "የት አዩት? (ለምሳሌ፡ የቴሌግራም ቡድን፣ SMS)",
        reportModalSubmit = "ማስጠንቀቂያ አስቀምጥ",
        cancel = "ሰርዝ",
        delete = "አጥፋ",
        historyTitle = "የምርመራ ታሪክ",
        historySubtitle = "በስልክዎ ላይ ብቻ የተቀመጠ ታሪክ",
        clear = "አጽዳ",
        noHistory = "ምንም የምርመራ ታሪክ የለም።",
        noHistorySub = "የተጠናቀቁ ምርመራዎች በስልክዎ ላይ ብቻ ይቀመጣሉ።",
        deleteRecordTitle = "የምርመራ መዝገቡ ይጥፋ?",
        deleteRecordBody = "ይህ መረጃውን ከስልክዎ ማከማቻ ላይ ያጠፋል።",
        clearAllTitle = "ሁሉንም ታሪክ ማጽዳት?",
        clearAllBody = { count -> "ሁሉም $count የተቀመጡ መዝገቦች እስከመጨረሻው ይጠፋሉ።" },
        tipsTitle = "የደህንነት ምክሮች",
        tipsSubtitle = "የማጭበርበር ግንዛቤ እና የቴሌግራም መልሶ ማግኛ",
        recoveryTitle = "የቴሌግራም ማጭበርበር ሊንክ ተጭነዋል?",
        recoverySteps = listOf(
            RecoveryStep(
                "ያልተለመዱ የቴሌግራም መሳሪያዎችን ያቋርጡ",
                "ቴሌግራም -> Settings -> Devices በመግባት የማያውቋቸውን ክፍለ-ጊዜዎች (sessions) ወዲያውኑ ያቋርጡ።"
            ),
            RecoveryStep(
                "ሁለት-ደረጃ ማረጋገጫ (2FA) ያብሩ",
                "Settings -> Privacy & Security -> Two-Step Verification በመግባት ጠንካራ የይለፍ ቃል ያዘጋጁ።"
            ),
            RecoveryStep(
                "ባለ 5-አሃዝ የመግቢያ ኮድ በፍጹም አይስጡ",
                "ማንም የቴሌግራም፣ የባንክ ወይም የድምጽ መስጫ አካል የመግቢያ ኮድዎን አይጠይቅዎትም።"
            ),
            RecoveryStep(
                "ቡድኖችንና ጓደኞችን ያስጠንቅቁ",
                "የተጠለፉ አካውንቶች ሊንኩን በራስ-ሰር ስለሚልኩ ለአድሚኖች በፍጥነት ያሳውቁ።"
            )
        ),
        tips = listOf(
            LocalizedTip(
                id = "telegram-hijack-defense",
                category = "የቴሌግራም ደህንነት",
                title = "የቴሌግራም አካውንት ጠለፋን መከላከል",
                summary = "ሐሰተኛ የድምጽ መስጫ ውድድሮች፣ ነጻ የቴሌግራም ፕሪሚየም ስጦታዎች እና የtg://login QR ኮዶች አካውንትዎን በመጥለፍ ወደ ሁሉም ቡድኖችዎ ማጭበርበር እንዲላክ ያደርጋሉ።",
                points = listOf(
                    "በማያውቁት ሰው፣ ቦት ወይም በተጠለፈ ጓደኛ የተላከ የQR ኮድ ወይም tg://login ሊንክ በፍጹም አይክፈቱ።",
                    "ትክክለኛው ቴሌግራም ባለ 5-አሃዝ የመግቢያ ኮድዎን በድምጽ መስጫ ወይም በስጦታ ገጽ ላይ እንዲያስገቡ በፍጹም አይጠይቅም።",
                    "ሁለት-ደረጃ ማረጋገጫ (2FA) ያብሩ፤ ይህ በSMS የተሰረቀ ኮድ ብቻ አካውንትዎን እንዳይከፍት ይከላከላል።"
                ),
                highlight = true
            ),
            LocalizedTip(
                id = "phishing-awareness",
                category = "ግንዛቤ",
                title = "የማጭበርበር መልዕክቶችን መለየት",
                summary = "የማጭበርበር ሊንኮች ባንኮችን፣ ዩኒቨርሲቲዎችን፣ የሞባይል ገንዘብ አገልግሎቶችን ወይም የመንግስት ገጾችን በመምሰል አስቸኳይ እርምጃ እንዲወስዱ ያስገድዳሉ።",
                points = listOf(
                    "አንድ መልዕክት አስቸኳይ እርምጃ ሲጠይቅ ወይም አካውንትዎ ይዘጋል ብሎ ሲያስፈራራ ጥንቃቄ ያድርጉ።",
                    "በቴሌግራም፣ በዋትስአፕ ወይም በSMS ያልተጠበቁ ሽልማቶች፣ ስኮላርሺፖች ወይም ቦነሶች ሲላኩ ይጠርጥሩ።",
                    "ሊንኩን ከመጫንዎ በፊት ተቋሙን በታወቀ ስልክ ቁጥር ወይም በዋናው ድህረ-ገጽ ያረጋግጡ።"
                )
            ),
            LocalizedTip(
                id = "suspicious-urls",
                category = "የሊንክ ምርመራ",
                title = "የድህረ-ገጽ አድራሻን እንዴት ማንበብ ይቻላል",
                summary = "ሁልጊዜም ከመጀመሪያው ነጠላ ሰያፍ መስመር (/) በፊት እና ከ@ ምልክት በኋላ ያለውን ትክክለኛ የዶሜይን ስም ያንብቡ።",
                points = listOf(
                    "የተሳሳተ ፊደል ያላቸው (እንደ te1egram) ወይም በxn-- የሚጀምሩ ዶሜይኖች ታማኝ ብራንዶችን ያስመስላሉ።",
                    "ብዙ ንዑስ-ዶሜይኖች የታወቀ ስም በግራ አስቀምጠው ትክክለኛውን የአጥቂው ዶሜይን በቀኝ ሊደብቁ ይችላሉ።",
                    "አጭር ሊንኮች (shorteners) የመጨረሻውን አድራሻ ስለሚደብቁ መጀመሪያ የላከውን ሰው ያረጋግጡ።"
                )
            ),
            LocalizedTip(
                id = "otp-safety",
                category = "የOTP ደህንነት",
                title = "የአንድ ጊዜ ኮዶችን (OTP) በሚስጥር ይያዙ",
                summary = "የአንድ ጊዜ የይለፍ ቃል (OTP) ወይም የቴሌግራም መግቢያ ኮድ ለአካውንትዎ ወይም ለቦርሳዎ እንደ ቁልፍ ነው።",
                points = listOf(
                    "ትክክለኛ የድጋፍ ሰራተኞች የSMS ማረጋገጫ ኮድ እንዲያነቡ ወይም እንዲልኩ በፍጹም አይጠይቁም።",
                    "ባልተጠበቀ የሽልማት ወይም የማረጋገጫ መልዕክት በተላከ ገጽ ላይ OTP አያስገቡ።",
                    "ያልጠየቁት ኮድ ከደረሰዎት ለማንም ሳያጋሩ የአካውንትዎን የቅርብ ጊዜ እንቅስቃሴ ይፈትሹ።"
                )
            ),
            LocalizedTip(
                id = "http-vs-https",
                category = "ምስጠራ",
                title = "የHTTP እና HTTPS ልዩነት",
                summary = "HTTPS በስልክዎ እና በድህረ-ገጹ መካከል የሚላከውን መረጃ ይመሰጥራል፤ HTTP ግን በግልጽ ይልካል።",
                points = listOf(
                    "በHTTP ድህረ-ገጾች ላይ የግል መረጃ ወይም የይለፍ ቃል ከማስገባት ይቆጠቡ።",
                    "HTTPS ግንኙነቱን ብቻ ነው የሚጠብቀው፤ የማጭበርበር ገጾችም HTTPS ሊጠቀሙ ይችላሉ።",
                    "አንድን ገጽ ከማመንዎ በፊት የHTTPS ምልክቱንና ትክክለኛውን የዶሜይን ስም በአንድነት ያረጋግጡ።"
                )
            ),
            LocalizedTip(
                id = "safe-browsing",
                category = "ምርጥ ልምዶች",
                title = "የዕለት ተዕለት ደህንነቱ የተጠበቀ የአጠቃቀም ልምድ",
                summary = "ቀላል ጥንቃቄዎች በማህበራዊ ሚዲያ የሚጋሩ አጠራጣሪ ሊንኮች የሚያመጡትን አደጋ በእጅጉ ይቀንሳሉ።",
                points = listOf(
                    "ስልክዎን፣ የቴሌግራም መተግበሪያዎን እና ብራውዘርዎን ሁልጊዜ ወደ አዲሱ ስሪት ያዘምኑ።",
                    "በቻናሎች የሚለጠፉ የAPK ፋይሎችን ከመጫን ይልቅ መተግበሪያዎችን ከታመኑ ኦፊሴላዊ መደብሮች ብቻ ያውርዱ።",
                    "ስለአንድ ሊንክ እርግጠኛ ካልሆኑ ሳይከፍቱት ይተዉት እና በሌላ መንገድ ያረጋግጡ።"
                )
            )
        )
    )

    fun of(lang: AppLang): UiStrings = if (lang == AppLang.AM) am else en
}
