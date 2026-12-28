package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.ui.components.DashboardWaveHalo
import com.linkshield.app.ui.components.RiskArcGauge
import com.linkshield.app.ui.theme.LinkShieldColors
import com.linkshield.app.utils.UrlExtractor

@Composable
fun HomeScreen(
    urlInput: String,
    onUrlChange: (String) -> Unit,
    validationError: String?,
    sharedNotice: String?,
    history: List<ScanHistory>,
    onScan: () -> Unit,
    onOpenRecord: (ScanHistory) -> Unit,
    onViewAllHistory: () -> Unit
) {
    val clipboard = LocalClipboardManager.current
    val highCount = history.count { it.riskLevel == RiskLevel.HIGH }
    val mediumCount = history.count { it.riskLevel == RiskLevel.MEDIUM }
    val lowCount = history.count { it.riskLevel == RiskLevel.LOW }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LinkShieldColors.Canvas)
            .verticalScroll(rememberScrollState())
            .padding(bottom = 24.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(LinkShieldColors.HeaderBrush)
                .padding(horizontal = 20.dp, vertical = 18.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(LinkShieldColors.AccentStrong),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Shield, contentDescription = null, tint = Color.White)
                }
                Column(modifier = Modifier.padding(start = 10.dp)) {
                    Text("LinkShield", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Text("Local URL screening", color = LinkShieldColors.TextSecondary, fontSize = 11.sp)
                }
            }

            Spacer(Modifier.height(10.dp))
            Text(
                "Inspect suspicious links from messages or social apps offline before opening them.",
                color = Color(0xFFCBE5EC),
                fontSize = 13.sp,
                lineHeight = 19.sp
            )

            Box(modifier = Modifier.fillMaxWidth()) {
                DashboardWaveHalo()
                RiskArcGauge(
                    value = if (history.isEmpty()) 75 else ((history.size.toFloat() / maxOf(10, history.size)) * 100).toInt().coerceIn(20, 100),
                    maxValue = 100,
                    displayValue = history.size.toString(),
                    caption = "Total Links Scanned",
                    isHomeMode = true
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                SummaryTile("High", highCount, LinkShieldColors.RiskHigh, Modifier.weight(1f))
                SummaryTile("Medium", mediumCount, LinkShieldColors.RiskMedium, Modifier.weight(1f))
                SummaryTile("Low", lowCount, LinkShieldColors.RiskLow, Modifier.weight(1f))
            }
        }

        Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 14.dp)) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .background(LinkShieldColors.Surface)
                    .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(20.dp))
                    .padding(16.dp)
            ) {
                Text("Enter or paste a link", color = LinkShieldColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)

                if (!sharedNotice.isNullOrBlank()) {
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = sharedNotice,
                        color = Color(0xFFB8F5F0),
                        fontSize = 11.sp,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(LinkShieldColors.Accent.copy(alpha = 0.14f))
                            .padding(10.dp)
                    )
                }

                Spacer(Modifier.height(10.dp))
                OutlinedTextField(
                    value = urlInput,
                    onValueChange = onUrlChange,
                    placeholder = { Text("https://example.com/...", fontFamily = FontFamily.Monospace, fontSize = 12.sp) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp)
                )

                if (!validationError.isNullOrBlank()) {
                    Spacer(Modifier.height(8.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            Icons.Default.Warning,
                            contentDescription = null,
                            tint = LinkShieldColors.RiskHigh,
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            validationError,
                            color = Color(0xFFFCA5A5),
                            fontSize = 11.sp,
                            modifier = Modifier.padding(start = 6.dp)
                        )
                    }
                }

                Spacer(Modifier.height(12.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedButton(
                        onClick = {
                            val clipText = clipboard.getText()?.text.orEmpty()
                            val extracted = UrlExtractor.extractCandidateUrl(clipText) ?: clipText.trim()
                            onUrlChange(extracted)
                        },
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.ContentPaste, contentDescription = null, modifier = Modifier.size(16.dp))
                        Text("Paste", modifier = Modifier.padding(start = 6.dp), fontSize = 12.sp)
                    }

                    Button(
                        onClick = onScan,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = LinkShieldColors.Accent,
                            contentColor = Color(0xFF031319)
                        ),
                        modifier = Modifier
                            .weight(1.5f)
                            .height(46.dp),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Scan Link", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    }
                }
            }

            Spacer(Modifier.height(18.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Recent Scans", color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                if (history.isNotEmpty()) {
                    Text(
                        "See all",
                        color = LinkShieldColors.Accent,
                        fontSize = 12.sp,
                        modifier = Modifier.clickable { onViewAllHistory() }
                    )
                }
            }

            Spacer(Modifier.height(10.dp))
            if (history.isEmpty()) {
                Text(
                    "No scan history yet. Paste a link above to run your first offline check.",
                    color = LinkShieldColors.TextMuted,
                    fontSize = 12.sp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(LinkShieldColors.Surface)
                        .padding(16.dp)
                )
            } else {
                history.take(3).forEach { record ->
                    val riskColor = when (record.riskLevel) {
                        RiskLevel.HIGH -> LinkShieldColors.RiskHigh
                        RiskLevel.MEDIUM -> LinkShieldColors.RiskMedium
                        RiskLevel.LOW -> LinkShieldColors.RiskLow
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 8.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(LinkShieldColors.Surface)
                            .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(16.dp))
                            .clickable { onOpenRecord(record) }
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                record.url,
                                color = Color.White,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                "${record.riskLevel.label} · ${record.riskScore}/100 · ${record.scanDate}",
                                color = LinkShieldColors.TextSecondary,
                                fontSize = 11.sp,
                                maxLines = 1
                            )
                        }
                        Text(
                            record.riskLevel.label,
                            color = riskColor,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(start = 8.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SummaryTile(label: String, count: Int, dotColor: Color, modifier: Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(Color(0xCC081F2D))
            .border(1.dp, Color(0x1AFFFFFF), RoundedCornerShape(16.dp))
            .padding(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(label, color = Color(0xFFB8D2DE), fontSize = 11.sp)
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .clip(RoundedCornerShape(50))
                    .background(dotColor)
            )
        }
        Spacer(Modifier.height(6.dp))
        Text(count.toString(), color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
    }
}
