package com.linkshield.app.ui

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
