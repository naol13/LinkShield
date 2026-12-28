package com.linkshield.app

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.linkshield.app.database.ScanDatabaseHelper
import com.linkshield.app.scanner.UrlAnalyzer
import com.linkshield.app.ui.ResultScreen
import com.linkshield.app.ui.theme.LinkShieldColors
import com.linkshield.app.ui.theme.LinkShieldTheme

class InterceptActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val rawUrl = intent?.dataString.orEmpty()
        val outcome = UrlAnalyzer.analyze(rawUrl)
        val dbHelper = ScanDatabaseHelper(this)

        if (outcome is UrlAnalyzer.Outcome.Success) {
            dbHelper.insertScan(outcome.result)
        }

        setContent {
            LinkShieldTheme {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(LinkShieldColors.Canvas)
                ) {
                    when (outcome) {
                        is UrlAnalyzer.Outcome.Success -> {
                            Column(modifier = Modifier.weight(1f)) {
                                ResultScreen(
                                    result = outcome.result,
                                    onBack = { finish() }
                                )
                            }
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(LinkShieldColors.BottomBar)
                                    .padding(horizontal = 20.dp, vertical = 14.dp),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Button(
                                    onClick = { finish() },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = LinkShieldColors.RiskLow,
                                        contentColor = Color(0xFF03170B)
                                    ),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(48.dp)
                                ) {
                                    Text("Stay Safe", fontWeight = FontWeight.Bold)
                                }
                                OutlinedButton(
                                    onClick = { openInExternalBrowser(outcome.result.normalizedUrl) },
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(48.dp)
                                ) {
                                    Text("Open Anyway", color = Color.White)
                                }
                            }
                        }

                        is UrlAnalyzer.Outcome.Invalid -> {
                            Column(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .padding(24.dp),
                                verticalArrangement = Arrangement.Center
                            ) {
                                Text(
                                    "Link Blocked",
                                    color = LinkShieldColors.RiskHigh,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    outcome.message,
                                    color = LinkShieldColors.TextSecondary,
                                    modifier = Modifier.padding(top = 8.dp)
                                )
                                Button(
                                    onClick = { finish() },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(top = 20.dp)
                                ) {
                                    Text("Close")
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    private fun openInExternalBrowser(url: String) {
        val uri = Uri.parse(url)
        val viewIntent = Intent(Intent.ACTION_VIEW, uri).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
        }
        val candidates = packageManager.queryIntentActivities(viewIntent, 0)
            .filter { it.activityInfo.packageName != packageName }
            .map { resolveInfo ->
                Intent(Intent.ACTION_VIEW, uri).apply {
                    addCategory(Intent.CATEGORY_BROWSABLE)
                    setPackage(resolveInfo.activityInfo.packageName)
                }
            }
        if (candidates.isNotEmpty()) {
            val chooser = Intent.createChooser(candidates.first(), "Open link with").apply {
                putExtra(Intent.EXTRA_INITIAL_INTENTS, candidates.drop(1).toTypedArray())
            }
            startActivity(chooser)
        }
        finish()
    }
}
