package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.ReportProblem
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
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
import com.linkshield.app.database.CommunityReportItem
import com.linkshield.app.ui.i18n.AppLang
import com.linkshield.app.ui.i18n.AppStrings
import com.linkshield.app.ui.i18n.ScamCategory
import com.linkshield.app.ui.theme.LinkShieldColors

@Composable
fun CommunityFeedScreen(
    lang: AppLang,
    reports: List<CommunityReportItem>,
    onInspectUrl: (String) -> Unit,
    onOpenReportModal: () -> Unit,
    onToggleConfirm: (Long) -> Unit,
    onDeleteReport: (Long) -> Unit
) {
    val t = AppStrings.of(lang)
    var selectedCategory by remember { mutableStateOf<ScamCategory?>(null) }

    val visibleReports = if (selectedCategory == null) {
        reports
    } else {
        reports.filter { it.category == selectedCategory }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LinkShieldColors.Canvas)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(LinkShieldColors.HeaderBrush)
                .padding(horizontal = 18.dp, vertical = 16.dp)
        ) {
            Text(
                text = t.communityTitle,
                color = Color.White,
                fontSize = 19.sp,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = t.communitySubtitle,
                color = Color(0xFFC5E4EC),
                fontSize = 11.5.sp,
                modifier = Modifier.padding(top = 2.dp)
            )
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 18.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Action card
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(LinkShieldColors.Surface)
                    .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(16.dp))
                    .padding(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = t.communityFreeBanner,
                        color = Color(0xFF9AB5C6),
                        fontSize = 11.sp,
                        modifier = Modifier.weight(1f)
                    )
                    Text(
                        text = reports.size.toString(),
                        color = LinkShieldColors.AccentSoft,
                        fontFamily = FontFamily.Monospace,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(start = 8.dp)
                    )
                }
                Spacer(Modifier.height(10.dp))
                Button(
                    onClick = onOpenReportModal,
                    contentPadding = PaddingValues(0.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(40.dp)
                        .background(LinkShieldColors.ScanButtonBrush, RoundedCornerShape(12.dp))
                ) {
                    Icon(
                        imageVector = Icons.Default.Flag,
                        contentDescription = null,
                        tint = Color(0xFF021216),
                        modifier = Modifier.size(15.dp)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = t.reportScam,
                        color = Color(0xFF021216),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            // Category filter strip
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                FilterPill(
                    label = t.allLabel,
                    active = selectedCategory == null,
                    onClick = { selectedCategory = null }
                )
                ScamCategory.entries.forEach { cat ->
                    FilterPill(
                        label = cat.label(lang),
                        active = selectedCategory == cat,
                        onClick = { selectedCategory = cat }
                    )
                }
            }

            if (visibleReports.isEmpty()) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 18.dp)
                        .clip(RoundedCornerShape(18.dp))
                        .background(LinkShieldColors.Surface)
                        .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(18.dp))
                        .padding(horizontal = 20.dp, vertical = 28.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Icon(
                        imageVector = Icons.Default.ReportProblem,
                        contentDescription = null,
                        tint = Color(0xFF4D7388),
                        modifier = Modifier.size(30.dp)
                    )
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = t.noReports,
                        color = Color.White,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.SemiBold,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = t.noReportsSub,
                        color = LinkShieldColors.TextMuted,
                        fontSize = 11.sp,
                        textAlign = TextAlign.Center
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    verticalArrangement = Arrangement.spacedBy(9.dp)
                ) {
                    items(visibleReports, key = { it.id }) { report ->
                        val riskColor = when {
                            report.riskScore >= 50 -> LinkShieldColors.RiskHigh
                            report.riskScore >= 25 -> LinkShieldColors.RiskMedium
                            else -> LinkShieldColors.RiskLow
                        }
                        val isTelegram = report.category == ScamCategory.TELEGRAM_HIJACK

                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(LinkShieldColors.GlassRowBrush)
                                .border(1.dp, Color(0x14FFFFFF), RoundedCornerShape(16.dp))
                                .padding(13.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.Top
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = report.category.label(lang),
                                        color = if (isTelegram) Color(0xFFFCA5A5) else LinkShieldColors.TealSoft,
                                        fontSize = 10.5.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                    Text(
                                        text = report.hostname,
                                        color = Color.White,
                                        fontFamily = FontFamily.Monospace,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Medium,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier
                                            .clickable { onInspectUrl(report.url) }
                                            .padding(top = 2.dp)
                                    )
                                }
                                Text(
                                    text = "${report.riskScore}/100",
                                    color = riskColor,
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(start = 8.dp)
                                )
                            }

                            if (report.note.isNotBlank()) {
                                Text(
                                    text = report.note,
                                    color = Color(0xFFB2CAD6),
                                    fontSize = 11.sp,
                                    lineHeight = 16.sp,
                                    modifier = Modifier.padding(top = 6.dp)
                                )
                            }

                            Spacer(Modifier.height(8.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(1.dp)
                                    .background(Color(0x12FFFFFF))
                            )
                            Spacer(Modifier.height(6.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "${report.reporterName} · ${formatRelativeAge(report.createdAtMs)}",
                                    color = LinkShieldColors.TextMuted,
                                    fontSize = 10.5.sp
                                )
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Row(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(9.dp))
                                            .background(
                                                if (report.confirmedByMe) LinkShieldColors.RiskLow.copy(alpha = 0.16f)
                                                else Color(0xFF0D2539)
                                            )
                                            .border(
                                                1.dp,
                                                if (report.confirmedByMe) LinkShieldColors.RiskLow.copy(alpha = 0.45f)
                                                else Color(0x1FFFFFFF),
                                                RoundedCornerShape(9.dp)
                                            )
                                            .clickable { onToggleConfirm(report.id) }
                                            .padding(horizontal = 9.dp, vertical = 5.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.CheckCircle,
                                            contentDescription = null,
                                            tint = if (report.confirmedByMe) Color(0xFF86EFAC) else Color(0xFFCBE4EC),
                                            modifier = Modifier.size(13.dp)
                                        )
                                        Spacer(Modifier.width(4.dp))
                                        Text(
                                            text = "${if (report.confirmedByMe) t.confirmed else t.confirmSighting} (${report.confirmationsCount})",
                                            color = if (report.confirmedByMe) Color(0xFF86EFAC) else Color(0xFFCBE4EC),
                                            fontSize = 10.5.sp,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                    IconButton(
                                        onClick = { onDeleteReport(report.id) },
                                        modifier = Modifier.size(32.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Delete,
                                            contentDescription = "Delete report",
                                            tint = LinkShieldColors.TextMuted,
                                            modifier = Modifier.size(15.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun FilterPill(label: String, active: Boolean, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(9.dp))
            .background(if (active) LinkShieldColors.Accent.copy(alpha = 0.22f) else LinkShieldColors.Surface)
            .border(
                1.dp,
                if (active) LinkShieldColors.Accent.copy(alpha = 0.55f) else Color(0x1AFFFFFF),
                RoundedCornerShape(9.dp)
            )
            .clickable { onClick() }
            .padding(horizontal = 11.dp, vertical = 6.dp)
    ) {
        Text(
            text = label,
            color = if (active) Color.White else Color(0xFF8AA7B8),
            fontSize = 10.5.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1
        )
    }
}

@Composable
fun ReportScamDialog(
    lang: AppLang,
    initialUrl: String,
    initialTelegram: Boolean,
    onDismiss: () -> Unit,
    onSubmit: (url: String, category: ScamCategory, note: String) -> Unit
) {
    val t = AppStrings.of(lang)
    var url by remember { mutableStateOf(initialUrl) }
    var category by remember {
        mutableStateOf(if (initialTelegram) ScamCategory.TELEGRAM_HIJACK else ScamCategory.BANK_IMPERSONATION)
    }
    var note by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = Color(0xFF091A2B),
        title = { Text(t.reportModalTitle, color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = url,
                    onValueChange = { url = it },
                    label = { Text(t.reportModalUrlLabel, fontSize = 11.sp) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    ScamCategory.entries.forEach { cat ->
                        FilterPill(
                            label = cat.label(lang),
                            active = category == cat,
                            onClick = { category = cat }
                        )
                    }
                }
                OutlinedTextField(
                    value = note,
                    onValueChange = { note = it },
                    label = { Text(t.reportModalNoteLabel, fontSize = 11.sp) },
                    placeholder = { Text(t.reportModalNoteHint, fontSize = 11.sp) },
                    maxLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    if (url.isNotBlank()) onSubmit(url.trim(), category, note.trim())
                }
            ) {
                Text(t.reportModalSubmit, color = LinkShieldColors.Accent, fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(t.cancel, color = LinkShieldColors.TextSecondary)
            }
        }
    )
}

private fun formatRelativeAge(createdAtMs: Long): String {
    val diffMin = maxOf(1L, (System.currentTimeMillis() - createdAtMs) / 60_000L)
    if (diffMin < 60L) return "${diffMin}m ago"
    val diffHr = diffMin / 60L
    if (diffHr < 24L) return "${diffHr}h ago"
    return "${diffHr / 24L}d ago"
}
