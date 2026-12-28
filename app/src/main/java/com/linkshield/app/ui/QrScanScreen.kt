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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.QrCode2
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.ui.i18n.AppLang
import com.linkshield.app.ui.i18n.AppStrings
import com.linkshield.app.ui.theme.LinkShieldColors

private data class SampleQrPayload(
    val label: String,
    val payload: String,
    val risk: String,
    val riskColor: Color
)

private val sampleQrPayloads = listOf(
    SampleQrPayload(
        label = "Telegram Login QR (Hijack)",
        payload = "tg://login?token=demo_session_qr_884",
        risk = "High",
        riskColor = LinkShieldColors.RiskHigh
    ),
    SampleQrPayload(
        label = "Fake Telegram Verify QR",
        payload = "https://te1egram-verify.example/auth",
        risk = "Medium",
        riskColor = LinkShieldColors.RiskMedium
    ),
    SampleQrPayload(
        label = "Official Telegram FAQ QR",
        payload = "https://telegram.org/faq",
        risk = "Low",
        riskColor = LinkShieldColors.RiskLow
    )
)

@Composable
fun QrScanScreen(
    lang: AppLang,
    onInspectQrPayload: (String) -> Unit
) {
    val t = AppStrings.of(lang)
    val clipboard = LocalClipboardManager.current
    var qrInput by remember { mutableStateOf("") }
    var lastDecoded by remember { mutableStateOf<String?>(null) }
    var errorText by remember { mutableStateOf<String?>(null) }

    fun inspect(raw: String) {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) {
            errorText = t.qrInputPlaceholder
            return
        }
        errorText = null
        lastDecoded = trimmed
        onInspectQrPayload(trimmed)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(LinkShieldColors.Canvas)
            .verticalScroll(rememberScrollState())
            .padding(bottom = 20.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(LinkShieldColors.HeaderBrush)
                .padding(horizontal = 18.dp, vertical = 16.dp)
        ) {
            Text(
                text = t.qrTitle,
                color = Color.White,
                fontSize = 19.sp,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = t.qrSubtitle,
                color = Color(0xFFC5E4EC),
                fontSize = 11.5.sp,
                modifier = Modifier.padding(top = 2.dp)
            )
        }

        Column(
            modifier = Modifier.padding(horizontal = 18.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Safe warning banner
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(LinkShieldColors.Accent.copy(alpha = 0.10f))
                    .border(1.dp, LinkShieldColors.Accent.copy(alpha = 0.28f), RoundedCornerShape(16.dp))
                    .padding(12.dp),
                verticalAlignment = Alignment.Top
            ) {
                Icon(
                    imageVector = Icons.Default.WarningAmber,
                    contentDescription = null,
                    tint = LinkShieldColors.TealSoft,
                    modifier = Modifier.size(16.dp).padding(top = 1.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = t.qrSafeNote,
                    color = Color(0xFFCCFBF1),
                    fontSize = 11.sp,
                    lineHeight = 16.sp
                )
            }

            // QR Card with offline paste input
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color(0xFF071524))
                    .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(18.dp))
                    .padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Box(
                    modifier = Modifier
                        .size(52.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF0D2B3D))
                        .border(1.dp, LinkShieldColors.Accent.copy(alpha = 0.35f), RoundedCornerShape(16.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.QrCode2,
                        contentDescription = null,
                        tint = LinkShieldColors.TealSoft,
                        modifier = Modifier.size(28.dp)
                    )
                }
                Spacer(Modifier.height(10.dp))
                Text(
                    text = t.qrCameraHint,
                    color = Color(0xFF8AA7B8),
                    fontSize = 11.sp,
                    lineHeight = 16.sp,
                    textAlign = TextAlign.Center
                )
                Spacer(Modifier.height(12.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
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
                        Box(modifier = Modifier.weight(1f)) {
                            if (qrInput.isEmpty()) {
                                Text(
                                    text = t.qrInputPlaceholder,
                                    color = Color(0xFF5C7C90),
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            BasicTextField(
                                value = qrInput,
                                onValueChange = {
                                    qrInput = it
                                    errorText = null
                                },
                                singleLine = true,
                                textStyle = TextStyle(
                                    color = Color.White,
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.sp
                                ),
                                cursorBrush = SolidColor(LinkShieldColors.Accent),
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }

                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(LinkShieldColors.SurfaceElevated)
                            .border(1.dp, Color(0x22FFFFFF), RoundedCornerShape(12.dp))
                            .clickable {
                                val clip = clipboard.getText()?.text.orEmpty().trim()
                                if (clip.isNotEmpty()) {
                                    qrInput = clip
                                    errorText = null
                                }
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.ContentPaste,
                            contentDescription = "Paste QR",
                            tint = Color(0xFFCFEAF0),
                            modifier = Modifier.size(17.dp)
                        )
                    }
                }

                Spacer(Modifier.height(10.dp))

                Button(
                    onClick = { inspect(qrInput) },
                    contentPadding = PaddingValues(0.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.Transparent),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(42.dp)
                        .background(LinkShieldColors.ScanButtonBrush, RoundedCornerShape(12.dp))
                ) {
                    Text(
                        text = t.qrInspectBtn,
                        color = Color(0xFF021216),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            errorText?.let { err ->
                Text(
                    text = err,
                    color = Color(0xFFFCA5A5),
                    fontSize = 11.sp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(LinkShieldColors.RiskHigh.copy(alpha = 0.12f))
                        .border(1.dp, LinkShieldColors.RiskHigh.copy(alpha = 0.35f), RoundedCornerShape(12.dp))
                        .padding(10.dp)
                )
            }

            lastDecoded?.let { decoded ->
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(LinkShieldColors.Surface)
                        .border(1.dp, LinkShieldColors.Hairline, RoundedCornerShape(14.dp))
                        .padding(12.dp)
                ) {
                    Text(t.qrLastDecoded, color = LinkShieldColors.TextMuted, fontSize = 10.sp)
                    Text(
                        text = decoded,
                        color = LinkShieldColors.AccentSoft,
                        fontFamily = FontFamily.Monospace,
                        fontSize = 10.5.sp,
                        modifier = Modifier.padding(top = 3.dp)
                    )
                }
            }

            Text(
                text = t.qrSamplesTitle,
                color = Color.White,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.padding(top = 2.dp)
            )

            sampleQrPayloads.forEach { sample ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(15.dp))
                        .background(LinkShieldColors.GlassRowBrush)
                        .border(1.dp, Color(0x14FFFFFF), RoundedCornerShape(15.dp))
                        .clickable { inspect(sample.payload) }
                        .padding(horizontal = 13.dp, vertical = 11.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = sample.label,
                            color = Color.White,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = sample.payload,
                            color = LinkShieldColors.TextMuted,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 10.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.padding(top = 2.dp)
                        )
                    }
                    Text(
                        text = sample.risk,
                        color = sample.riskColor,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(start = 10.dp)
                    )
                }
            }
        }
    }
}
