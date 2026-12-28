package com.linkshield.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.QrCode2
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.database.CommunityReportItem
import com.linkshield.app.database.CommunityReportStore
import com.linkshield.app.database.ScanDatabaseHelper
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.ScanResult
import com.linkshield.app.scanner.UrlAnalyzer
import com.linkshield.app.ui.CommunityFeedScreen
import com.linkshield.app.ui.HistoryScreen
import com.linkshield.app.ui.HomeScreen
import com.linkshield.app.ui.QrScanScreen
import com.linkshield.app.ui.ReportScamDialog
import com.linkshield.app.ui.ResultScreen
import com.linkshield.app.ui.TipsScreen
import com.linkshield.app.ui.i18n.AppLang
import com.linkshield.app.ui.i18n.AppStrings
import com.linkshield.app.ui.theme.LinkShieldColors
import com.linkshield.app.ui.theme.LinkShieldTheme
import com.linkshield.app.utils.UrlExtractor

private enum class AppRoute { HOME, QR, FEED, RESULT, HISTORY, TIPS }

class MainActivity : ComponentActivity() {

    private lateinit var dbHelper: ScanDatabaseHelper
    private lateinit var communityStore: CommunityReportStore
    private var incomingSharedText = mutableStateOf<String?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        dbHelper = ScanDatabaseHelper(this)
        communityStore = CommunityReportStore(this)
        handleShareIntent(intent)

        setContent {
            LinkShieldTheme {
                var lang by remember { mutableStateOf(AppLang.EN) }
                var route by remember { mutableStateOf(AppRoute.HOME) }
                var urlInput by remember { mutableStateOf("") }
                var validationError by remember { mutableStateOf<String?>(null) }
                var sharedNotice by remember { mutableStateOf<String?>(null) }
                var extractedLinks by remember { mutableStateOf<List<String>>(emptyList()) }
                var activeResult by remember { mutableStateOf<ScanResult?>(null) }
                var history by remember { mutableStateOf<List<ScanHistory>>(dbHelper.getAllScans()) }
                var reports by remember { mutableStateOf<List<CommunityReportItem>>(communityStore.getAllReports()) }
                var showReportModal by remember { mutableStateOf(false) }
                var reportPrefillUrl by remember { mutableStateOf("") }
                var reportPrefillTelegram by remember { mutableStateOf(false) }

                val t = AppStrings.of(lang)

                fun inspectCandidate(rawCandidate: String) {
                    when (val outcome = UrlAnalyzer.analyze(rawCandidate)) {
                        is UrlAnalyzer.Outcome.Invalid -> validationError = outcome.message
                        is UrlAnalyzer.Outcome.Success -> {
                            validationError = null
                            sharedNotice = null
                            extractedLinks = emptyList()
                            dbHelper.insertScan(outcome.result)
                            history = dbHelper.getAllScans()
                            activeResult = outcome.result
                            route = AppRoute.RESULT
                        }
                    }
                }

                val sharedText by incomingSharedText
                LaunchedEffect(sharedText) {
                    val raw = sharedText ?: return@LaunchedEffect
                    val found = UrlExtractor.extractAllCandidateUrls(raw)
                    when {
                        found.size > 1 -> {
                            urlInput = raw.trim()
                            extractedLinks = found
                            validationError = null
                            sharedNotice = "${found.size} links found in shared message. Tap one to inspect."
                        }
                        found.size == 1 -> {
                            urlInput = found.first()
                            extractedLinks = emptyList()
                            validationError = null
                            sharedNotice = "URL extracted from shared text. Review and tap Scan."
                        }
                        else -> {
                            extractedLinks = emptyList()
                            validationError = "Shared text did not contain a valid HTTP, HTTPS, or Telegram link."
                            sharedNotice = null
                        }
                    }
                    route = AppRoute.HOME
                    incomingSharedText.value = null
                }

                Scaffold(
                    containerColor = LinkShieldColors.Canvas,
                    bottomBar = {
                        BottomNavDock(
                            activeRoute = route,
                            labels = listOf(
                                t.navHome,
                                t.navQr,
                                t.navCommunity,
                                t.navHistory,
                                t.navTips
                            ),
                            onSelect = { route = it }
                        )
                    }
                ) { innerPadding ->
                    Box(modifier = Modifier.padding(innerPadding)) {
                        when (route) {
                            AppRoute.HOME -> HomeScreen(
                                lang = lang,
                                onToggleLang = {
                                    lang = if (lang == AppLang.EN) AppLang.AM else AppLang.EN
                                },
                                urlInput = urlInput,
                                onUrlChange = { text ->
                                    urlInput = text
                                    validationError = null
                                    val found = UrlExtractor.extractAllCandidateUrls(text)
                                    extractedLinks = if (found.size > 1) found else emptyList()
                                },
                                validationError = validationError,
                                sharedNotice = sharedNotice,
                                onClearSharedNotice = { sharedNotice = null },
                                extractedLinks = extractedLinks,
                                onPickExtractedLink = { picked ->
                                    urlInput = picked
                                    inspectCandidate(picked)
                                },
                                history = history,
                                communityCount = reports.size,
                                onScan = {
                                    val found = UrlExtractor.extractAllCandidateUrls(urlInput)
                                    if (found.size > 1) {
                                        extractedLinks = found
                                        validationError = null
                                    } else {
                                        val candidate = found.firstOrNull() ?: urlInput
                                        inspectCandidate(candidate)
                                    }
                                },
                                onViewAllHistory = { route = AppRoute.HISTORY },
                                onOpenCommunity = { route = AppRoute.FEED }
                            )

                            AppRoute.QR -> QrScanScreen(
                                lang = lang,
                                onInspectQrPayload = { payload ->
                                    inspectCandidate(payload)
                                }
                            )

                            AppRoute.FEED -> CommunityFeedScreen(
                                lang = lang,
                                reports = reports,
                                onInspectUrl = { url -> inspectCandidate(url) },
                                onOpenReportModal = {
                                    reportPrefillUrl = ""
                                    reportPrefillTelegram = false
                                    showReportModal = true
                                },
                                onToggleConfirm = { id ->
                                    communityStore.toggleConfirm(id)
                                    reports = communityStore.getAllReports()
                                },
                                onDeleteReport = { id ->
                                    communityStore.deleteReport(id)
                                    reports = communityStore.getAllReports()
                                }
                            )

                            AppRoute.RESULT -> activeResult?.let { res ->
                                val matches = reports.filter {
                                    it.hostname.equals(res.hostname, ignoreCase = true)
                                }
                                ResultScreen(
                                    result = res,
                                    lang = lang,
                                    communityMatches = matches,
                                    onBack = { route = AppRoute.HOME },
                                    onReportScam = { scanned ->
                                        reportPrefillUrl = scanned.normalizedUrl
                                        reportPrefillTelegram = scanned.isTelegramThreat
                                        showReportModal = true
                                    }
                                )
                            } ?: run {
                                route = AppRoute.HOME
                            }

                            AppRoute.HISTORY -> HistoryScreen(
                                lang = lang,
                                history = history,
                                onOpenRecord = { record ->
                                    activeResult = record.toScanResult()
                                    route = AppRoute.RESULT
                                },
                                onDeleteRecord = { id ->
                                    dbHelper.deleteScanById(id)
                                    history = dbHelper.getAllScans()
                                },
                                onClearAll = {
                                    dbHelper.clearAllScans()
                                    history = emptyList()
                                }
                            )

                            AppRoute.TIPS -> TipsScreen(lang = lang)
                        }
                    }
                }

                if (showReportModal) {
                    ReportScamDialog(
                        lang = lang,
                        initialUrl = reportPrefillUrl,
                        initialTelegram = reportPrefillTelegram,
                        onDismiss = { showReportModal = false },
                        onSubmit = { url, category, note ->
                            val outcome = UrlAnalyzer.analyze(url)
                            val hostname = if (outcome is UrlAnalyzer.Outcome.Success) {
                                outcome.result.hostname
                            } else {
                                url.substringAfter("://").substringBefore('/').substringBefore('?')
                            }
                            val score = if (outcome is UrlAnalyzer.Outcome.Success) {
                                outcome.result.riskScore
                            } else {
                                40
                            }
                            val normalized = if (outcome is UrlAnalyzer.Outcome.Success) {
                                outcome.result.normalizedUrl
                            } else {
                                url
                            }
                            communityStore.addReport(
                                url = normalized,
                                hostname = hostname,
                                category = category,
                                riskScore = score,
                                note = note
                            )
                            reports = communityStore.getAllReports()
                            showReportModal = false
                            route = AppRoute.FEED
                        }
                    )
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleShareIntent(intent)
    }

    private fun handleShareIntent(intent: Intent?) {
        if (intent?.action == Intent.ACTION_SEND && intent.type == "text/plain") {
            incomingSharedText.value = intent.getStringExtra(Intent.EXTRA_TEXT)
        }
    }
}

private data class NavDockItem(
    val route: AppRoute,
    val icon: ImageVector,
    val label: String
)

@Composable
private fun BottomNavDock(
    activeRoute: AppRoute,
    labels: List<String>,
    onSelect: (AppRoute) -> Unit
) {
    val items = listOf(
        NavDockItem(AppRoute.HOME, Icons.Default.Home, labels[0]),
        NavDockItem(AppRoute.QR, Icons.Default.QrCode2, labels[1]),
        NavDockItem(AppRoute.FEED, Icons.Default.Groups, labels[2]),
        NavDockItem(AppRoute.HISTORY, Icons.Default.History, labels[3]),
        NavDockItem(AppRoute.TIPS, Icons.Default.MenuBook, labels[4])
    )

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(LinkShieldColors.BottomBar)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(1.dp)
                .background(Color(0x1AFFFFFF))
        )
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 4.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            items.forEach { item ->
                val isSelected = activeRoute == item.route ||
                    (activeRoute == AppRoute.RESULT && item.route == AppRoute.HOME)
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clickable { onSelect(item.route) }
                        .padding(vertical = 4.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Icon(
                        imageVector = item.icon,
                        contentDescription = item.label,
                        tint = if (isSelected) LinkShieldColors.Accent else Color(0xFF6A889B),
                        modifier = Modifier.size(21.dp)
                    )
                    Text(
                        text = item.label,
                        color = if (isSelected) Color.White else Color(0xFF6A889B),
                        fontSize = 10.sp,
                        fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Medium,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.padding(top = 2.dp)
                    )
                }
            }
        }
    }
}
