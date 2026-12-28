package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.database.CommunityReportItem
import com.linkshield.app.network.ThreatIntelClient
import com.linkshield.app.network.ThreatIntelOutcome
import com.linkshield.app.scanner.RiskLevel
import com.linkshield.app.scanner.ScanResult
import com.linkshield.app.ui.components.EarthHorizonBanner
import com.linkshield.app.ui.components.RiskArcGauge
import com.linkshield.app.ui.i18n.AppLang
import com.linkshield.app.ui.i18n.AppStrings
import com.linkshield.app.ui.theme.LinkShieldColors
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

@Composable
fun ResultScreen(
    result: ScanResult,
    onBack: () -> Unit,
    lang: AppLang = AppLang.EN,
    communityMatches: List<CommunityReportItem> = emptyList(),
    onReportScam: ((ScanResult) -> Unit)? = null
) {
    val t = AppStrings.of(lang)
    val riskColor = when (result.riskLevel) {
        RiskLevel.HIGH -> LinkShieldColors.RiskHigh
        RiskLevel.MEDIUM -> LinkShieldColors.RiskMedium
        RiskLevel.LOW -> LinkShieldColors.RiskLow
    }
    val riskLabel = when (result.riskLevel) {
        RiskLevel.HIGH -> t.riskHighLabel
        RiskLevel.MEDIUM -> t.riskMediumLabel
        RiskLevel.LOW -> t.riskLowLabel
    }

    var threatIntel by remember(result.normalizedUrl) {
        mutableStateOf(
            ThreatIntelOutcome(
                status = "loading",
                message = "Checking threat intelligence proxy..."
            )
        )
    }

    LaunchedEffect(result.normalizedUrl) {
        threatIntel = withContext(Dispatchers.IO) {
            ThreatIntelClient.checkUrl(result.normalizedUrl)
        }
    }

    val (intelColor, intelLabel) = when (threatIntel.status) {
        "flagged" -> LinkShieldColors.RiskHigh to "Threat Listed"
        "clean" -> LinkShieldColors.RiskLow to "No Matches"
        "loading" -> Color(0xFF67E8F9) to "Checking..."
        "unconfigured" -> LinkShieldColors.RiskMedium to "Key Needed"
        "unsupported_scheme" -> LinkShieldColors.RiskMedium to "Deep Link"
        else -> LinkShieldColors.RiskMedium to "Offline"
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
                .padding(horizontal = 10.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
            }
            Text(
                text = t.scanResults,
                color = Color.White,
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.padding(start = 4.dp)
            )
        }

        Column(
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            EarthHorizonBanner(riskColor = riskColor)

            if (result.isTelegramThreat) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(LinkShieldColors.RiskHigh.copy(alpha = 0.16f))
                        .border(1.dp, LinkShieldColors.RiskHigh.copy(alpha = 0.5f), RoundedCornerShape(16.dp))
                        .padding(13.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            Icons.Default.Shield,
                            contentDescription = null,
                            tint = LinkShieldColors.RiskHigh,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(
                            text = t.telegramAlertTitle,
                            color = Color(0xFFFECACA),
                            fontSize = 12.5.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = t.telegramAlertBody,
                        color = Color(0xFFFEE2E2),
                        fontSize = 11.sp,
                        lineHeight = 16.sp
                    )
                }
            }

            // Score Card
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color(0xFF071626))
                    .border(1.dp, riskColor.copy(alpha = 0.38f), RoundedCornerShape(18.dp))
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
                    text = riskLabel,
                    color = riskColor,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = result.classificationMeaning,
                    color = Color(0xFFA5C1CF),
                    fontSize = 11.5.sp,
                    textAlign = TextAlign.Center
                )
            }

            // Layer 1: Google Safe Browsing Proxy
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(intelColor.copy(alpha = 0.11f))
                    .border(1.dp, intelColor.copy(alpha = 0.34f), RoundedCornerShape(16.dp))
                    .padding(13.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(t.threatIntelLayer, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    Text(intelLabel, color = intelColor, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
                Text(
                    text = threatIntel.message,
                    color = Color(0xFFC9DFE8),
                    fontSize = 10.5.sp,
                    lineHeight = 15.sp,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }

            // Layer 2: Community Reports Match
            val hasMatches = communityMatches.isNotEmpty()
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(if (hasMatches) LinkShieldColors.RiskMedium.copy(alpha = 0.12f) else LinkShieldColors.Surface)
                    .border(
                        1.dp,
                        if (hasMatches) LinkShieldColors.RiskMedium.copy(alpha = 0.40f) else LinkShieldColors.Hairline,
                        RoundedCornerShape(16.dp)
                    )
                    .padding(13.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(t.communityLayer, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    Text(
                        text = "${communityMatches.size} ${if (communityMatches.size == 1) "Match" else "Matches"}",
                        color = if (hasMatches) Color(0xFFFCD34D) else Color(0xFF8AA7B8),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Text(
                    text = if (hasMatches) {
                        "Warning: ${result.hostname} matches saved scam reports."
                    } else {
                        "No active community scam reports for ${result.hostname}."
                    },
                    color = Color(0xFF9EB8C8),
                    fontSize = 10.5.sp,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }

            // URL breakdown
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(LinkShieldColors.Surface)
                    .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(16.dp))
                    .padding(13.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text("Submitted URL", color = LinkShieldColors.TextMuted, fontSize = 10.5.sp)
                Text(result.url, color = Color.White, fontFamily = FontFamily.Monospace, fontSize = 11.5.sp)
                if (result.normalizedUrl != result.url) {
                    Text("Normalized URL", color = LinkShieldColors.TextMuted, fontSize = 10.5.sp)
                    Text(result.normalizedUrl, color = LinkShieldColors.AccentSoft, fontFamily = FontFamily.Monospace, fontSize = 11.sp)
                }
                Text("Host: ${result.hostname}", color = LinkShieldColors.TextSecondary, fontSize = 11.sp)
            }

            // Layer 3: Local + Telegram Rules
            Text(
                text = "${t.heuristicsLayer} (${result.detectedIndicators.size})",
                color = Color.White,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold
            )

            if (result.detectedIndicators.isEmpty()) {
                Text(
                    text = t.noIndicatorsText,
                    color = Color(0xFFDCFCE7),
                    fontSize = 11.5.sp,
                    lineHeight = 16.sp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(15.dp))
                        .background(LinkShieldColors.RiskLow.copy(alpha = 0.12f))
                        .border(1.dp, LinkShieldColors.RiskLow.copy(alpha = 0.28f), RoundedCornerShape(15.dp))
                        .padding(13.dp)
                )
            } else {
                result.detectedIndicators.forEach { ind ->
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(15.dp))
                            .background(LinkShieldColors.Surface)
                            .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(15.dp))
                            .padding(13.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = ind.title,
                                color = Color.White,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.weight(1f)
                            )
                            Text(
                                text = "+${ind.weight}",
                                color = Color(0xFFFBBF24),
                                fontSize = 11.sp,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(start = 8.dp)
                            )
                        }
                        Text(
                            text = ind.matchedDetail,
                            color = LinkShieldColors.AccentSoft,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 10.5.sp,
                            modifier = Modifier.padding(top = 3.dp)
                        )
                        Text(
                            text = ind.explanation,
                            color = Color(0xFF9BB6C6),
                            fontSize = 11.sp,
                            lineHeight = 16.sp,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                    }
                }
            }

            // Recommendation
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(15.dp))
                    .background(Color(0xFF06121E))
                    .border(1.dp, Color(0x14FFFFFF), RoundedCornerShape(15.dp))
                    .padding(13.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Info, contentDescription = null, tint = LinkShieldColors.Accent, modifier = Modifier.size(15.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(t.recommendedAction, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
                Text(result.recommendation, color = Color(0xFFB2CAD6), fontSize = 11.5.sp, lineHeight = 16.sp)
                Text(result.disclaimer, color = LinkShieldColors.TextMuted, fontSize = 10.5.sp)
            }

            if (onReportScam != null) {
                Button(
                    onClick = { onReportScam(result) },
                    contentPadding = PaddingValues(0.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(44.dp)
                        .background(LinkShieldColors.ScanButtonBrush, RoundedCornerShape(12.dp))
                ) {
                    Icon(Icons.Default.Flag, contentDescription = null, tint = Color(0xFF021216), modifier = Modifier.size(15.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(t.reportScam, color = Color(0xFF021216), fontSize = 12.5.sp, fontWeight = FontWeight.Bold)
                }
            }

            Button(
                onClick = onBack,
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF0E2B3D)),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(44.dp)
                    .border(1.dp, LinkShieldColors.CyanBorder, RoundedCornerShape(12.dp))
            ) {
                Text(t.backToDashboard, color = Color.White, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}
