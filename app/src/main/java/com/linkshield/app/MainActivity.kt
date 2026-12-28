package com.linkshield.app

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.linkshield.app.database.ScanDatabaseHelper
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.ScanResult
import com.linkshield.app.scanner.UrlAnalyzer
import com.linkshield.app.ui.HistoryScreen
import com.linkshield.app.ui.HomeScreen
import com.linkshield.app.ui.ResultScreen
import com.linkshield.app.ui.TipsScreen
import com.linkshield.app.ui.WelcomeScreen
import com.linkshield.app.ui.theme.LinkShieldColors
import com.linkshield.app.ui.theme.LinkShieldTheme
import com.linkshield.app.utils.UrlExtractor

private enum class Screen { WELCOME, HOME, RESULT, HISTORY, TIPS }

class MainActivity : ComponentActivity() {

    private lateinit var dbHelper: ScanDatabaseHelper
    private var incomingSharedText = mutableStateOf<String?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        dbHelper = ScanDatabaseHelper(this)
        handleShareIntent(intent)

        setContent {
            LinkShieldTheme {
                var currentScreen by remember {
                    mutableStateOf(
                        if (incomingSharedText.value != null) Screen.HOME else Screen.WELCOME
                    )
                }
                var urlInput by remember { mutableStateOf("") }
                var validationError by remember { mutableStateOf<String?>(null) }
                var sharedNotice by remember { mutableStateOf<String?>(null) }
                var activeResult by remember { mutableStateOf<ScanResult?>(null) }
                var history by remember { mutableStateOf<List<ScanHistory>>(dbHelper.getAllScans()) }

                val sharedText by incomingSharedText
                LaunchedEffect(sharedText) {
                    val raw = sharedText ?: return@LaunchedEffect
                    val extracted = UrlExtractor.extractCandidateUrl(raw)
                    if (extracted != null) {
                        urlInput = extracted
                        validationError = null
                        sharedNotice = "URL extracted from shared text. Review and tap Scan Link."
                    } else {
                        validationError = "Shared text did not contain a valid HTTP or HTTPS URL."
                        sharedNotice = null
                    }
                    currentScreen = Screen.HOME
                    incomingSharedText.value = null
                }

                Scaffold(
                    containerColor = LinkShieldColors.Canvas,
                    bottomBar = {
                        if (currentScreen != Screen.WELCOME) {
                            NavigationBar(containerColor = LinkShieldColors.BottomBar) {
                                NavigationBarItem(
                                    selected = currentScreen == Screen.HOME || currentScreen == Screen.RESULT,
                                    onClick = { currentScreen = Screen.HOME },
                                    icon = { Icon(Icons.Default.Home, contentDescription = "Home") },
                                    label = { Text("Home") }
                                )
                                NavigationBarItem(
                                    selected = currentScreen == Screen.HISTORY,
                                    onClick = { currentScreen = Screen.HISTORY },
                                    icon = { Icon(Icons.Default.History, contentDescription = "History") },
                                    label = { Text("History") }
                                )
                                NavigationBarItem(
                                    selected = currentScreen == Screen.TIPS,
                                    onClick = { currentScreen = Screen.TIPS },
                                    icon = { Icon(Icons.Default.MenuBook, contentDescription = "Tips") },
                                    label = { Text("Tips") }
                                )
                            }
                        }
                    }
                ) { innerPadding ->
                    Box(modifier = Modifier.padding(innerPadding)) {
                        when (currentScreen) {
                            Screen.WELCOME -> WelcomeScreen(
                                onGetStarted = { currentScreen = Screen.HOME }
                            )

                            Screen.HOME -> HomeScreen(
                                urlInput = urlInput,
                                onUrlChange = {
                                    urlInput = it
                                    validationError = null
                                },
                                validationError = validationError,
                                sharedNotice = sharedNotice,
                                history = history,
                                onScan = {
                                    when (val outcome = UrlAnalyzer.analyze(urlInput)) {
                                        is UrlAnalyzer.Outcome.Invalid -> validationError = outcome.message
                                        is UrlAnalyzer.Outcome.Success -> {
                                            validationError = null
                                            sharedNotice = null
                                            dbHelper.insertScan(outcome.result)
                                            history = dbHelper.getAllScans()
                                            activeResult = outcome.result
                                            currentScreen = Screen.RESULT
                                        }
                                    }
                                },
                                onOpenRecord = { record ->
                                    activeResult = record.toScanResult()
                                    currentScreen = Screen.RESULT
                                },
                                onViewAllHistory = { currentScreen = Screen.HISTORY }
                            )

                            Screen.RESULT -> activeResult?.let { res ->
                                ResultScreen(
                                    result = res,
                                    onBack = { currentScreen = Screen.HOME }
                                )
                            }

                            Screen.HISTORY -> HistoryScreen(
                                history = history,
                                onOpenRecord = { record ->
                                    activeResult = record.toScanResult()
                                    currentScreen = Screen.RESULT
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

                            Screen.TIPS -> TipsScreen()
                        }
                    }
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
