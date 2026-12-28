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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.KeyboardArrowUp
import androidx.compose.material.icons.filled.Shield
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
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.ui.i18n.AppLang
import com.linkshield.app.ui.i18n.AppStrings
import com.linkshield.app.ui.theme.LinkShieldColors

@Composable
fun TipsScreen(lang: AppLang = AppLang.EN) {
    val t = AppStrings.of(lang)
    var expandedId by remember(lang) { mutableStateOf(t.tips.first().id) }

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
            Text(t.tipsTitle, color = Color.White, fontSize = 19.sp, fontWeight = FontWeight.Bold)
            Text(
                text = t.tipsSubtitle,
                color = Color(0xFFC5E4EC),
                fontSize = 11.5.sp,
                modifier = Modifier.padding(top = 2.dp)
            )
        }

        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 18.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            // Emergency Telegram Recovery Checklist
            item {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(LinkShieldColors.RiskHigh.copy(alpha = 0.12f))
                        .border(1.dp, LinkShieldColors.RiskHigh.copy(alpha = 0.42f), RoundedCornerShape(16.dp))
                        .padding(14.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Shield, contentDescription = null, tint = LinkShieldColors.RiskHigh, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(7.dp))
                        Text(t.recoveryTitle, color = Color(0xFFFECACA), fontSize = 12.5.sp, fontWeight = FontWeight.Bold)
                    }
                    Spacer(Modifier.height(10.dp))
                    t.recoverySteps.forEachIndexed { idx, step ->
                        Row(
                            modifier = Modifier.padding(bottom = if (idx < t.recoverySteps.lastIndex) 8.dp else 0.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            Box(
                                modifier = Modifier
                                    .padding(top = 1.dp)
                                    .size(18.dp)
                                    .clip(CircleShape)
                                    .background(LinkShieldColors.RiskHigh.copy(alpha = 0.30f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = (idx + 1).toString(),
                                    color = Color.White,
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            Column(modifier = Modifier.padding(start = 8.dp)) {
                                Text(step.title, color = Color.White, fontSize = 11.5.sp, fontWeight = FontWeight.SemiBold)
                                Text(
                                    text = step.detail,
                                    color = Color(0xE6FECACA),
                                    fontSize = 10.5.sp,
                                    lineHeight = 15.sp,
                                    modifier = Modifier.padding(top = 1.dp)
                                )
                            }
                        }
                    }
                }
            }

            items(t.tips, key = { it.id }) { tip ->
                val isExpanded = expandedId == tip.id
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(LinkShieldColors.GlassRowBrush)
                        .border(1.dp, Color(0x14FFFFFF), RoundedCornerShape(16.dp))
                        .clickable { expandedId = if (isExpanded) "" else tip.id }
                        .padding(14.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = tip.category,
                                color = if (tip.highlight) Color(0xFFFCA5A5) else LinkShieldColors.TealSoft,
                                fontSize = 10.5.sp,
                                fontWeight = FontWeight.Medium
                            )
                            Text(
                                text = tip.title,
                                color = Color.White,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(top = 1.dp)
                            )
                        }
                        Icon(
                            imageVector = if (isExpanded) Icons.Default.KeyboardArrowUp else Icons.Default.KeyboardArrowDown,
                            contentDescription = null,
                            tint = LinkShieldColors.TextMuted,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    if (isExpanded) {
                        Spacer(Modifier.height(9.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(1.dp)
                                .background(Color(0x12FFFFFF))
                        )
                        Spacer(Modifier.height(9.dp))
                        Text(tip.summary, color = Color(0xFFB6CED9), fontSize = 11.5.sp, lineHeight = 16.5.sp)
                        Spacer(Modifier.height(8.dp))
                        tip.points.forEach { point ->
                            Row(
                                modifier = Modifier.padding(top = 4.dp),
                                verticalAlignment = Alignment.Top
                            ) {
                                Box(
                                    modifier = Modifier
                                        .padding(top = 6.dp)
                                        .size(6.dp)
                                        .clip(CircleShape)
                                        .background(LinkShieldColors.Accent)
                                )
                                Text(
                                    text = point,
                                    color = Color(0xFF95B2C2),
                                    fontSize = 11.sp,
                                    lineHeight = 16.sp,
                                    modifier = Modifier.padding(start = 8.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
