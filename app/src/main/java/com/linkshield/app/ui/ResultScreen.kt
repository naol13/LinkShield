package com.linkshield.app.ui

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
                    "${result.riskLevel.label} Risk",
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
                Text("Evaluated host: ${result.hostname}", color = LinkShieldColors.TextSecondary, fontSize = 11.sp)
            }

            Text(
                "Detected Indicators (${result.detectedIndicators.size})",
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
                            Text("+${ind.weight} pts", color = LinkShieldColors.RiskMedium, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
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
                    "${result.disclaimer} LinkShield does not automatically open submitted URLs.",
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
