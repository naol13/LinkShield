import { ProjectFile } from './projectConfigFiles.ts';

export const COMPOSE_UI_FILES: ProjectFile[] = [
  {
    path: 'app/src/main/java/com/linkshield/app/ui/theme/LinkShieldTheme.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Emerald-teal aurora dark Material 3 palette and semantic SRS risk colors.',
    content: `package com.linkshield.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

object LinkShieldColors {
    val Canvas = Color(0xFF020810)
    val Surface = Color(0xFF0A1826)
    val SurfaceElevated = Color(0xFF0F2438)
    val BottomBar = Color(0xFF040E1A)
    val Hairline = Color(0x2894E0E8)

    val AuroraEmerald = Color(0xFF0A9E74)
    val AuroraDeepTeal = Color(0xFF065F5A)
    val AuroraBlue = Color(0xFF0C62B5)
    val Accent = Color(0xFF22D3C5)
    val AccentStrong = Color(0xFF0EA58A)

    val TextPrimary = Color(0xFFF2FBFC)
    val TextSecondary = Color(0xFFA2C3D2)
    val TextMuted = Color(0xFF6F90A3)

    val RiskLow = Color(0xFF22C55E)
    val RiskMedium = Color(0xFFF59E0B)
    val RiskHigh = Color(0xFFEF4444)

    val HeaderBrush: Brush = Brush.verticalGradient(
        colors = listOf(AuroraEmerald, Color(0xFF053546), Canvas)
    )
}

private val DarkScheme = darkColorScheme(
    primary = LinkShieldColors.Accent,
    onPrimary = Color(0xFF021216),
    background = LinkShieldColors.Canvas,
    onBackground = LinkShieldColors.TextPrimary,
    surface = LinkShieldColors.Surface,
    onSurface = LinkShieldColors.TextPrimary,
    surfaceVariant = LinkShieldColors.SurfaceElevated,
    onSurfaceVariant = LinkShieldColors.TextSecondary,
    error = LinkShieldColors.RiskHigh
)

@Composable
fun LinkShieldTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkScheme,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/ui/components/RiskArcGauge.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Luminous thick semi-circular Jetpack Compose Canvas gauge matching the inspiration arch.',
    content: `package com.linkshield.app.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.ui.theme.LinkShieldColors

@Composable
fun RiskArcGauge(
    value: Int,
    maxValue: Int,
    displayValue: String,
    caption: String,
    accentColor: Color = LinkShieldColors.Accent,
    isHomeMode: Boolean = false
) {
    val targetFraction = if (maxValue <= 0) 0f else (value.toFloat() / maxValue.toFloat()).coerceIn(0f, 1f)
    val animatedFraction by animateFloatAsState(
        targetValue = targetFraction,
        animationSpec = tween(durationMillis = 320),
        label = "risk_arc_sweep"
    )

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        contentAlignment = Alignment.BottomCenter
    ) {
        Canvas(
            modifier = Modifier
                .width(if (isHomeMode) 236.dp else 196.dp)
                .height(if (isHomeMode) 132.dp else 112.dp)
        ) {
            val strokePx = if (isHomeMode) 24.dp.toPx() else 16.dp.toPx()
            val arcDiameter = size.width - strokePx
            val topLeft = Offset(strokePx / 2f, size.height - (arcDiameter / 2f) - strokePx / 2f)
            val arcSize = Size(arcDiameter, arcDiameter)

            drawArc(
                color = Color(0x28B4F8FF),
                startAngle = 180f,
                sweepAngle = 180f,
                useCenter = false,
                topLeft = topLeft,
                size = arcSize,
                style = Stroke(width = strokePx, cap = StrokeCap.Butt)
            )

            if (animatedFraction > 0f) {
                val sweepBrush = if (isHomeMode) {
                    Brush.horizontalGradient(
                        listOf(Color(0xFF99F6E4), Color.White, Color(0xFFCFFAFE))
                    )
                } else {
                    Brush.horizontalGradient(
                        listOf(accentColor.copy(alpha = 0.82f), accentColor)
                    )
                }
                drawArc(
                    brush = sweepBrush,
                    startAngle = 180f,
                    sweepAngle = 180f * animatedFraction,
                    useCenter = false,
                    topLeft = topLeft,
                    size = arcSize,
                    style = Stroke(width = strokePx, cap = StrokeCap.Butt)
                )
            }
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(bottom = 8.dp)
        ) {
            Text(
                text = displayValue,
                fontSize = 30.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
            Text(
                text = caption,
                fontSize = 11.sp,
                color = LinkShieldColors.TextSecondary
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/ui/HomeScreen.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Home screen with aurora header, scan summary arc, risk trio, URL input, Paste, Scan, and recent scans.',
    content: `package com.linkshield.app.ui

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
                                "\${record.riskLevel.label} · \${record.riskScore}/100 · \${record.scanDate}",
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
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/ui/ResultScreen.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Scan Results screen displaying score gauge, URL details, indicator explanations, and disclaimer.',
    content: `package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.scanner.ScanResult
import com.linkshield.app.ui.components.EarthHorizonBanner
import com.linkshield.app.ui.components.RiskArcGauge
import com.linkshield.app.ui.theme.LinkShieldColors

@Composable
fun ResultScreen(result: ScanResult, onBack: () -> Unit) {
    val riskColor = when (result.riskLevel) {
        RiskLevel.HIGH -> LinkShieldColors.RiskHigh
        RiskLevel.MEDIUM -> LinkShieldColors.RiskMedium
        RiskLevel.LOW -> LinkShieldColors.RiskLow
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LinkShieldColors.Canvas)
            .verticalScroll(rememberScrollState())
            .padding(bottom = 24.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(LinkShieldColors.HeaderBrush)
                .padding(horizontal = 12.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
            }
            Text(
                "Scan Results",
                color = Color.White,
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.padding(start = 4.dp)
            )
        }

        Column(
            modifier = Modifier.padding(horizontal = 20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            EarthHorizonBanner(riskColor = riskColor)

            if (result.isTelegramThreat) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(LinkShieldColors.RiskHigh.copy(alpha = 0.16f))
                        .border(1.dp, LinkShieldColors.RiskHigh.copy(alpha = 0.5f), RoundedCornerShape(16.dp))
                        .padding(14.dp)
                ) {
                    Text(
                        "Telegram Account Hijack Warning",
                        color = Color(0xFFFECACA),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        "Never enter your phone number, 5-digit Telegram login code, or 2FA password through any link, and never scan an untrusted login QR.",
                        color = Color(0xFFFEE2E2),
                        fontSize = 11.sp,
                        lineHeight = 16.sp
                    )
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .background(LinkShieldColors.Surface)
                    .border(1.dp, riskColor.copy(alpha = 0.4f), RoundedCornerShape(20.dp))
                    .padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                RiskArcGauge(
                    value = result.riskScore,
                    maxValue = 100,
                    displayValue = result.riskScore.toString(),
                    caption = "Heuristic score (0-100)",
                    accentColor = riskColor
                )
                Text(
                    "\${result.riskLevel.label} Risk",
                    color = riskColor,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    result.classificationMeaning,
                    color = LinkShieldColors.TextSecondary,
                    fontSize = 12.sp,
                    textAlign = TextAlign.Center
                )
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(LinkShieldColors.Surface)
                    .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(16.dp))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("Submitted URL", color = LinkShieldColors.TextMuted, fontSize = 11.sp)
                Text(result.url, color = Color.White, fontFamily = FontFamily.Monospace, fontSize = 12.sp)
                if (result.normalizedUrl != result.url) {
                    Text("Normalized URL", color = LinkShieldColors.TextMuted, fontSize = 11.sp)
                    Text(result.normalizedUrl, color = LinkShieldColors.Accent, fontFamily = FontFamily.Monospace, fontSize = 11.sp)
                }
                Text("Evaluated host: \${result.hostname}", color = LinkShieldColors.TextSecondary, fontSize = 11.sp)
            }

            Text(
                "Detected Indicators (\${result.detectedIndicators.size})",
                color = Color.White,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold
            )

            if (result.detectedIndicators.isEmpty()) {
                Text(
                    "None of the ten configured suspicious or Telegram hijack indicators were detected. A Low result is never a guarantee that a website is safe.",
                    color = Color(0xFFDCFCE7),
                    fontSize = 12.sp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(LinkShieldColors.RiskLow.copy(alpha = 0.14f))
                        .padding(14.dp)
                )
            } else {
                result.detectedIndicators.forEach { ind ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(LinkShieldColors.Surface)
                            .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(16.dp))
                            .padding(14.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(ind.title, color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                            Text("+\${ind.weight} pts", color = LinkShieldColors.RiskMedium, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(ind.matchedDetail, color = LinkShieldColors.Accent, fontFamily = FontFamily.Monospace, fontSize = 11.sp)
                        Spacer(Modifier.height(4.dp))
                        Text(ind.explanation, color = LinkShieldColors.TextSecondary, fontSize = 12.sp, lineHeight = 17.sp)
                    }
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0xFF081625))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text("Recommended Action", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                Text(result.recommendation, color = LinkShieldColors.TextSecondary, fontSize = 12.sp, lineHeight = 17.sp)
                Text(
                    "\${result.disclaimer} LinkShield does not automatically open submitted URLs.",
                    color = LinkShieldColors.TextMuted,
                    fontSize = 11.sp
                )
            }

            Button(
                onClick = onBack,
                colors = ButtonDefaults.buttonColors(containerColor = LinkShieldColors.SurfaceElevated),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(46.dp),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Scan Another Link", color = Color.White, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/ui/HistoryScreen.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Scan History screen with SQLite list, delete confirmation, and clear-all dialog.',
    content: `package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.model.ScanHistory
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.ui.theme.LinkShieldColors

@Composable
fun HistoryScreen(
    history: List<ScanHistory>,
    onOpenRecord: (ScanHistory) -> Unit,
    onDeleteRecord: (Long) -> Unit,
    onClearAll: () -> Unit
) {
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
                .padding(horizontal = 20.dp, vertical = 18.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Scan History", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Text(
                    "Stored privately on this device · \${history.size} saved",
                    color = LinkShieldColors.TextSecondary,
                    fontSize = 11.sp
                )
            }
            if (history.isNotEmpty()) {
                TextButton(onClick = { showClearDialog = true }) {
                    Text("Clear All", color = Color(0xFFFCA5A5), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        if (history.isEmpty()) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("No scan history available.", color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                Text(
                    "Completed URL scans are stored locally in SQLite so you can review them offline.",
                    color = LinkShieldColors.TextMuted,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(top = 6.dp)
                )
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(history, key = { it.id }) { record ->
                    val riskColor = when (record.riskLevel) {
                        RiskLevel.HIGH -> LinkShieldColors.RiskHigh
                        RiskLevel.MEDIUM -> LinkShieldColors.RiskMedium
                        RiskLevel.LOW -> LinkShieldColors.RiskLow
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(LinkShieldColors.Surface)
                            .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(16.dp))
                            .clickable { onOpenRecord(record) }
                            .padding(start = 14.dp, top = 12.dp, bottom = 12.dp, end = 6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                record.url,
                                color = Color.White,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 12.sp,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                "\${record.riskLevel.label} Risk · \${record.riskScore}/100",
                                color = riskColor,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(top = 2.dp)
                            )
                            Text(
                                record.scanDate,
                                color = LinkShieldColors.TextMuted,
                                fontSize = 10.sp,
                                modifier = Modifier.padding(top = 2.dp)
                            )
                        }
                        IconButton(onClick = { pendingDelete = record }) {
                            Icon(Icons.Default.Delete, contentDescription = "Delete record", tint = LinkShieldColors.TextMuted)
                        }
                    }
                }
            }
        }
    }

    pendingDelete?.let { record ->
        AlertDialog(
            onDismissRequest = { pendingDelete = null },
            title = { Text("Delete scan record?") },
            text = { Text("This removes this entry from your local device database.") },
            confirmButton = {
                TextButton(onClick = {
                    onDeleteRecord(record.id)
                    pendingDelete = null
                }) { Text("Delete", color = LinkShieldColors.RiskHigh) }
            },
            dismissButton = {
                TextButton(onClick = { pendingDelete = null }) { Text("Cancel") }
            }
        )
    }

    if (showClearDialog) {
        AlertDialog(
            onDismissRequest = { showClearDialog = false },
            title = { Text("Clear all history?") },
            text = { Text("All \${history.size} saved scan records will be permanently removed.") },
            confirmButton = {
                TextButton(onClick = {
                    onClearAll()
                    showClearDialog = false
                }) { Text("Clear All", color = LinkShieldColors.RiskHigh) }
            },
            dismissButton = {
                TextButton(onClick = { showClearDialog = false }) { Text("Cancel") }
            }
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/ui/TipsScreen.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Offline Security Tips educational screen covering all SRS awareness topics.',
    content: `package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.ui.theme.LinkShieldColors

private data class SecurityTip(
    val id: String,
    val category: String,
    val title: String,
    val summary: String,
    val points: List<String>
)

private val offlineTips = listOf(
    SecurityTip(
        "telegram_hijack",
        "Telegram Safety",
        "Stopping Telegram Account Takeovers",
        "Fake voting contests, free Premium/Stars gifts, and tg://login QR codes let hackers control your account.",
        listOf(
            "1. Open Telegram -> Settings -> Devices and terminate every unknown session immediately.",
            "2. Turn on Two-Step Verification (Settings -> Privacy & Security -> Two-Step Verification).",
            "3. Never share your 5-digit Telegram login code with anyone.",
            "4. Warn group admins and contacts right away if a link was tapped."
        )
    ),
    SecurityTip(
        "phishing",
        "Awareness",
        "Recognizing Phishing Messages",
        "Phishing links imitate banks, universities, mobile money services, or government portals to create urgency.",
        listOf(
            "Be cautious when messages threaten sudden account suspension.",
            "Watch for unexpected prize or reward claims on Telegram, WhatsApp, or SMS.",
            "Verify through an official app or phone number before tapping unfamiliar links."
        )
    ),
    SecurityTip(
        "urls",
        "URL Inspection",
        "How to Read a Website Address",
        "Read the real domain name right before the first slash (/) and after any @ symbol.",
        listOf(
            "Punycode domains starting with xn-- may mimic trusted names.",
            "Excessive subdomains can hide the real owner on the right.",
            "Shortened links obscure their final destination."
        )
    ),
    SecurityTip(
        "passwords",
        "Credentials",
        "Protecting Your Passwords",
        "Only enter passwords on official websites or apps opened directly.",
        listOf(
            "Use unique passwords for banking, email, and social accounts.",
            "Never sign in from a link posted in an unverified group chat."
        )
    ),
    SecurityTip(
        "otp",
        "OTP Safety",
        "Keep One-Time Passwords Private",
        "An OTP acts like a temporary key to your account or wallet.",
        listOf(
            "Legitimate support staff never ask for SMS verification codes.",
            "Never enter an OTP on a page linked from a surprise reward message."
        )
    ),
    SecurityTip(
        "https",
        "Encryption",
        "HTTP vs. HTTPS Explained",
        "HTTPS encrypts traffic using TLS while HTTP sends data in plain text.",
        listOf(
            "Avoid entering personal data on unencrypted HTTP pages.",
            "Remember that phishing sites can still use HTTPS — check the domain name too."
        )
    )
)

@Composable
fun TipsScreen() {
    var expandedId by remember { mutableStateOf(offlineTips.first().id) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LinkShieldColors.Canvas)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(LinkShieldColors.HeaderBrush)
                .padding(horizontal = 20.dp, vertical = 18.dp)
        ) {
            Text("Security Tips", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Text(
                "Offline phishing awareness & safe browsing guide",
                color = LinkShieldColors.TextSecondary,
                fontSize = 11.sp
            )
        }

        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(offlineTips, key = { it.id }) { tip ->
                val isExpanded = expandedId == tip.id
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(LinkShieldColors.Surface)
                        .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(16.dp))
                        .clickable { expandedId = if (isExpanded) "" else tip.id }
                        .padding(16.dp)
                ) {
                    Row(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(tip.category, color = LinkShieldColors.Accent, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                            Text(tip.title, color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                    if (isExpanded) {
                        Spacer(Modifier.height(8.dp))
                        Text(tip.summary, color = LinkShieldColors.TextSecondary, fontSize = 12.sp, lineHeight = 18.sp)
                        Spacer(Modifier.height(8.dp))
                        tip.points.forEach { point ->
                            Text(
                                "•  $point",
                                color = Color(0xFF95B2C2),
                                fontSize = 12.sp,
                                lineHeight = 18.sp,
                                modifier = Modifier.padding(top = 4.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/MainActivity.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Entry point handling bottom navigation and incoming Android ACTION_SEND text shares.',
    content: `package com.linkshield.app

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
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/InterceptActivity.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Opt-in VIEW intent interceptor that screens tapped links before handing off via a loop-safe browser chooser.',
    content: `package com.linkshield.app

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
`,
  },
];

