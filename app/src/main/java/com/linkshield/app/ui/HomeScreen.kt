package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.ui.components.DashboardWaveHalo
import com.linkshield.app.ui.components.LinkShieldLogoMark
import com.linkshield.app.ui.components.RiskArcGauge
import com.linkshield.app.ui.i18n.AppLang
import com.linkshield.app.ui.i18n.AppStrings
import com.linkshield.app.ui.theme.LinkShieldColors
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun HomeScreen(
    lang: AppLang,
    onToggleLang: () -> Unit,
    urlInput: String,
    onUrlChange: (String) -> Unit,
    validationError: String?,
    sharedNotice: String?,
    onClearSharedNotice: () -> Unit,
    extractedLinks: List<String>,
    onPickExtractedLink: (String) -> Unit,
    history: List<ScanHistory>,
    communityCount: Int,
    onScan: () -> Unit,
    onViewAllHistory: () -> Unit,
    onOpenCommunity: () -> Unit
) {
    val t = AppStrings.of(lang)
    val clipboard = LocalClipboardManager.current

    val totalScans = history.size
    val highCount = history.count { it.riskLevel == RiskLevel.HIGH }
    val mediumCount = history.count { it.riskLevel == RiskLevel.MEDIUM }
    val lowCount = history.count { it.riskLevel == RiskLevel.LOW }

    val todayPrefix = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
    val todayScans = history.count { it.scanDate.startsWith(todayPrefix) }

    fun pct(count: Int): String =
        if (totalScans == 0) "0%" else "${((count.toFloat() / totalScans) * 100f).roundToInt()}%"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LinkShieldColors.Canvas)
            .verticalScroll(rememberScrollState())
            .padding(bottom = 20.dp)
    ) {
        // Top glowing hero section matching v2.0 preview
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(LinkShieldColors.HeaderBrush)
        ) {
            DashboardWaveHalo(
                modifier = Modifier
                    .align(Alignment.Center)
                    .padding(top = 56.dp)
            )

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 14.dp)
            ) {
                // Brand row + EN | አማ switcher
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(Color(0xB3031F24))
                                .border(1.dp, Color(0x40FFFFFF), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            LinkShieldLogoMark(size = 24.dp)
                        }
                        Column(modifier = Modifier.padding(start = 10.dp)) {
                            Text(
                                text = t.brandSubtitle,
                                color = Color(0xE6CCFBF1),
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Medium
                            )
                            Text(
                                text = "LinkShield",
                                color = Color.White,
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    Row(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0xB3031F24))
                            .border(1.dp, Color(0x33FFFFFF), RoundedCornerShape(12.dp))
                            .clickable { onToggleLang() }
                            .padding(horizontal = 10.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Default.Language,
                            contentDescription = "Toggle language",
                            tint = LinkShieldColors.AccentSoft,
                            modifier = Modifier.size(14.dp)
                        )
                        Spacer(Modifier.width(5.dp))
                        Text(
                            text = if (lang == AppLang.EN) "EN | አማ" else "አማ | EN",
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }

                Spacer(Modifier.height(14.dp))

                // Protection Banner Pill
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0x1AFFFFFF))
                        .border(1.dp, Color(0x28FFFFFF), RoundedCornerShape(16.dp))
                        .padding(horizontal = 14.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Lock,
                        contentDescription = null,
                        tint = Color(0xFF99F6E4),
                        modifier = Modifier.size(15.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = t.offlineBanner,
                        color = Color(0xFFECFDF5),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                Spacer(Modifier.height(10.dp))

                // Glowing Arc Gauge
                val gaugeValue = if (totalScans == 0) {
                    75
                } else {
                    ((totalScans.toFloat() / maxOf(10, totalScans)) * 100f).toInt().coerceIn(20, 100)
                }
                RiskArcGauge(
                    value = gaugeValue,
                    maxValue = 100,
                    displayValue = totalScans.toString(),
                    caption = t.totalScanned,
                    isHomeMode = true
                )

                Spacer(Modifier.height(12.dp))

                // Three Frosted Glass Risk Cards with Count + Percentage
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(9.dp)
                ) {
                    GlassRiskTile(
                        label = t.high,
                        count = highCount,
                        percentage = pct(highCount),
                        dotColor = LinkShieldColors.RiskHigh,
                        onClick = onViewAllHistory,
                        modifier = Modifier.weight(1f)
                    )
                    GlassRiskTile(
                        label = t.medium,
                        count = mediumCount,
                        percentage = pct(mediumCount),
                        dotColor = LinkShieldColors.RiskMedium,
                        onClick = onViewAllHistory,
                        modifier = Modifier.weight(1f)
                    )
                    GlassRiskTile(
                        label = t.low,
                        count = lowCount,
                        percentage = pct(lowCount),
                        dotColor = LinkShieldColors.RiskLow,
                        onClick = onViewAllHistory,
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }

        // Inline Quick URL or Full Telegram Message Input Card
        Column(modifier = Modifier.padding(horizontal = 18.dp, vertical = 12.dp)) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(LinkShieldColors.Surface.copy(alpha = 0.96f))
                    .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(18.dp))
                    .padding(12.dp)
            ) {
                if (!sharedNotice.isNullOrBlank()) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 8.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(LinkShieldColors.Accent.copy(alpha = 0.12f))
                            .border(1.dp, LinkShieldColors.Accent.copy(alpha = 0.30f), RoundedCornerShape(12.dp))
                            .padding(horizontal = 10.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = sharedNotice,
                            color = Color(0xFFB8F5F0),
                            fontSize = 11.sp,
                            modifier = Modifier.weight(1f)
                        )
                        Icon(
                            imageVector = Icons.Default.Close,
                            contentDescription = "Dismiss",
                            tint = Color(0xFF99F6E4),
                            modifier = Modifier
                                .padding(start = 6.dp)
                                .size(15.dp)
                                .clickable { onClearSharedNotice() }
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Search-styled URL Input
                    Row(
                        modifier = Modifier
                            .weight(1f)
                            .height(42.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(LinkShieldColors.SurfaceDark)
                            .border(1.dp, Color(0x1FFFFFFF), RoundedCornerShape(12.dp))
                            .padding(horizontal = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Default.Search,
                            contentDescription = null,
                            tint = Color(0xFF6F95A8),
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(Modifier.width(7.dp))
                        Box(modifier = Modifier.weight(1f)) {
                            if (urlInput.isEmpty()) {
                                Text(
                                    text = t.inputPlaceholder,
                                    color = Color(0xFF5C7C90),
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.5.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            BasicTextField(
                                value = urlInput,
                                onValueChange = onUrlChange,
                                singleLine = true,
                                textStyle = TextStyle(
                                    color = Color.White,
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.5.sp
                                ),
                                cursorBrush = SolidColor(LinkShieldColors.Accent),
                                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                                keyboardActions = KeyboardActions(onSearch = { onScan() }),
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }

                    // Paste Icon Button
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(LinkShieldColors.SurfaceElevated)
                            .border(1.dp, Color(0x22FFFFFF), RoundedCornerShape(12.dp))
                            .clickable {
                                val clipText = clipboard.getText()?.text.orEmpty()
                                val trimmed = clipText.trim()
                                if (trimmed.isNotEmpty()) {
                                    onUrlChange(trimmed)
                                }
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.ContentPaste,
                            contentDescription = "Paste URL",
                            tint = Color(0xFFCFEAF0),
                            modifier = Modifier.size(17.dp)
                        )
                    }

                    // Teal Gradient Scan Button
                    Button(
                        onClick = onScan,
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 0.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color.Transparent,
                            contentColor = Color(0xFF021216)
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .height(42.dp)
                            .background(LinkShieldColors.ScanButtonBrush, RoundedCornerShape(12.dp))
                    ) {
                        Text(
                            text = t.scanBtn,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF021216)
                        )
                    }
                }

                // Multi-link picker when forwarded Telegram message has 2+ links
                if (extractedLinks.size > 1) {
                    Spacer(Modifier.height(10.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(1.dp)
                            .background(Color(0x14FFFFFF))
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = t.multiLinkDetected(extractedLinks.size),
                        color = LinkShieldColors.AccentSoft,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Spacer(Modifier.height(6.dp))
                    extractedLinks.forEach { link ->
                        Text(
                            text = link,
                            color = Color(0xFFE6F8FA),
                            fontFamily = FontFamily.Monospace,
                            fontSize = 10.5.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(bottom = 5.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(Color(0xFF041220))
                                .border(1.dp, Color(0x1FFFFFFF), RoundedCornerShape(10.dp))
                                .clickable { onPickExtractedLink(link) }
                                .padding(horizontal = 10.dp, vertical = 7.dp)
                        )
                    }
                }

                if (!validationError.isNullOrBlank()) {
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = validationError,
                        color = Color(0xFFFCA5A5),
                        fontSize = 11.sp
                    )
                }
            }
        }

        // Scan Summary section matching screenshot
        Column(modifier = Modifier.padding(horizontal = 18.dp, vertical = 8.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = t.summaryTitle,
                    color = Color.White,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = t.seeAll,
                    color = Color(0xFF8BB6C7),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.clickable { onViewAllHistory() }
                )
            }

            Spacer(Modifier.height(10.dp))

            SummaryMetricRow(
                icon = Icons.Default.CalendarMonth,
                iconTint = Color(0xFFD8F3F7),
                title = t.scannedToday,
                subtitle = t.scannedTodaySub,
                value = todayScans.toString(),
                valueColor = LinkShieldColors.InfoBlue,
                onClick = onViewAllHistory
            )

            Spacer(Modifier.height(9.dp))

            SummaryMetricRow(
                icon = Icons.Default.Groups,
                iconTint = LinkShieldColors.TealSoft,
                title = t.communityAlerts,
                subtitle = t.communityAlertsSub,
                value = communityCount.toString(),
                valueColor = LinkShieldColors.TealSoft,
                onClick = onOpenCommunity
            )
        }
    }
}

@Composable
private fun GlassRiskTile(
    label: String,
    count: Int,
    percentage: String,
    dotColor: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(LinkShieldColors.GlassTileBrush)
            .border(1.dp, LinkShieldColors.CyanBorder, RoundedCornerShape(16.dp))
            .clickable { onClick() }
            .padding(horizontal = 11.dp, vertical = 11.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = label,
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Box(
                modifier = Modifier
                    .size(18.dp)
                    .clip(CircleShape)
                    .background(Color(0xB3031B26)),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(dotColor)
                )
            }
        }
        Spacer(Modifier.height(18.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Bottom
        ) {
            Text(
                text = count.toString(),
                color = Color(0xFFEAFBFF),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold
            )
            Text(
                text = percentage,
                color = LinkShieldColors.AccentSoft,
                fontFamily = FontFamily.Monospace,
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun SummaryMetricRow(
    icon: ImageVector,
    iconTint: Color,
    title: String,
    subtitle: String,
    value: String,
    valueColor: Color,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(LinkShieldColors.GlassRowBrush)
            .border(1.dp, Color(0x14FFFFFF), RoundedCornerShape(16.dp))
            .clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(Color(0x14FFFFFF)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = iconTint,
                    modifier = Modifier.size(18.dp)
                )
            }
            Column(modifier = Modifier.padding(start = 12.dp)) {
                Text(
                    text = title,
                    color = Color.White,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Text(
                    text = subtitle,
                    color = LinkShieldColors.TextMuted,
                    fontSize = 10.5.sp
                )
            }
        }
        Text(
            text = value,
            color = valueColor,
            fontSize = 14.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(start = 10.dp)
        )
    }
}
