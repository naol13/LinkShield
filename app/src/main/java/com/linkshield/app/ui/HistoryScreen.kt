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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.ui.i18n.AppLang
import com.linkshield.app.ui.i18n.AppStrings
import com.linkshield.app.ui.theme.LinkShieldColors

@Composable
fun HistoryScreen(
    lang: AppLang = AppLang.EN,
    history: List<ScanHistory>,
    onOpenRecord: (ScanHistory) -> Unit,
    onDeleteRecord: (Long) -> Unit,
    onClearAll: () -> Unit
) {
    val t = AppStrings.of(lang)
    var pendingDelete by remember { mutableStateOf<ScanHistory?>(null) }
    var showClearDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LinkShieldColors.Canvas)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(LinkShieldColors.HeaderBrush)
                .padding(horizontal = 18.dp, vertical = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(t.historyTitle, color = Color.White, fontSize = 19.sp, fontWeight = FontWeight.Bold)
                Text(
                    text = "${t.historySubtitle} · ${history.size}",
                    color = Color(0xFFC5E4EC),
                    fontSize = 11.5.sp,
                    modifier = Modifier.padding(top = 2.dp)
                )
            }
            if (history.isNotEmpty()) {
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(LinkShieldColors.RiskHigh.copy(alpha = 0.16f))
                        .border(1.dp, LinkShieldColors.RiskHigh.copy(alpha = 0.35f), RoundedCornerShape(10.dp))
                        .clickable { showClearDialog = true }
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Delete, contentDescription = null, tint = Color(0xFFFCA5A5), modifier = Modifier.size(13.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(t.clear, color = Color(0xFFFCA5A5), fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        if (history.isEmpty()) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 28.dp)
                    .clip(RoundedCornerShape(18.dp))
                    .background(LinkShieldColors.Surface)
                    .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(18.dp))
                    .padding(horizontal = 20.dp, vertical = 32.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(Icons.Default.History, contentDescription = null, tint = Color(0xFF4D7388), modifier = Modifier.size(34.dp))
                Spacer(Modifier.height(10.dp))
                Text(t.noHistory, color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
                Text(
                    text = t.noHistorySub,
                    color = LinkShieldColors.TextMuted,
                    fontSize = 11.5.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(top = 6.dp)
                )
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 18.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(9.dp)
            ) {
                items(history, key = { it.id }) { record ->
                    val riskColor = when (record.riskLevel) {
                        RiskLevel.HIGH -> LinkShieldColors.RiskHigh
                        RiskLevel.MEDIUM -> LinkShieldColors.RiskMedium
                        RiskLevel.LOW -> LinkShieldColors.RiskLow
                    }
                    val isTelegramThreat = record.detectedIndicators.any {
                        it.id.startsWith("telegram_")
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(LinkShieldColors.GlassRowBrush)
                            .border(1.dp, Color(0x14FFFFFF), RoundedCornerShape(16.dp))
                            .clickable { onOpenRecord(record) }
                            .padding(start = 12.dp, top = 11.dp, bottom = 11.dp, end = 4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(riskColor.copy(alpha = 0.16f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = if (record.riskLevel == RiskLevel.MEDIUM) Icons.Default.WarningAmber else Icons.Default.Shield,
                                contentDescription = null,
                                tint = riskColor,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .padding(start = 11.dp)
                        ) {
                            Text(
                                text = record.url,
                                color = Color.White,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.5.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = buildString {
                                    append("${record.riskLevel.label} · ${record.riskScore}/100")
                                    if (isTelegramThreat) append(" · Telegram")
                                },
                                color = riskColor,
                                fontSize = 10.5.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(top = 2.dp)
                            )
                            Text(
                                text = record.scanDate,
                                color = Color(0xFF668497),
                                fontSize = 10.sp,
                                modifier = Modifier.padding(top = 1.dp)
                            )
                        }
                        IconButton(onClick = { pendingDelete = record }) {
                            Icon(Icons.Default.Delete, contentDescription = "Delete record", tint = LinkShieldColors.TextMuted, modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }
        }
    }

    pendingDelete?.let { record ->
        AlertDialog(
            onDismissRequest = { pendingDelete = null },
            containerColor = Color(0xFF091A2B),
            title = { Text(t.deleteRecordTitle, color = Color.White) },
            text = { Text(t.deleteRecordBody, color = LinkShieldColors.TextSecondary) },
            confirmButton = {
                TextButton(onClick = {
                    onDeleteRecord(record.id)
                    pendingDelete = null
                }) { Text(t.delete, color = LinkShieldColors.RiskHigh, fontWeight = FontWeight.Bold) }
            },
            dismissButton = {
                TextButton(onClick = { pendingDelete = null }) { Text(t.cancel, color = LinkShieldColors.TextSecondary) }
            }
        )
    }

    if (showClearDialog) {
        AlertDialog(
            onDismissRequest = { showClearDialog = false },
            containerColor = Color(0xFF091A2B),
            title = { Text(t.clearAllTitle, color = Color.White) },
            text = { Text(t.clearAllBody(history.size), color = LinkShieldColors.TextSecondary) },
            confirmButton = {
                TextButton(onClick = {
                    onClearAll()
                    showClearDialog = false
                }) { Text(t.clear, color = LinkShieldColors.RiskHigh, fontWeight = FontWeight.Bold) }
            },
            dismissButton = {
                TextButton(onClick = { showClearDialog = false }) { Text(t.cancel, color = LinkShieldColors.TextSecondary) }
            }
        )
    }
}
