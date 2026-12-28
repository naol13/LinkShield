package com.linkshield.app.ui.components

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
        animationSpec = tween(durationMillis = 360),
        label = "risk_arc_sweep"
    )

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 6.dp),
        contentAlignment = Alignment.BottomCenter
    ) {
        Canvas(
            modifier = Modifier
                .width(if (isHomeMode) 244.dp else 200.dp)
                .height(if (isHomeMode) 138.dp else 114.dp)
        ) {
            val strokePx = if (isHomeMode) 24.dp.toPx() else 16.dp.toPx()
            val arcDiameter = size.width - strokePx * 1.4f
            val topLeft = Offset(
                (size.width - arcDiameter) / 2f,
                size.height - (arcDiameter / 2f) - 10.dp.toPx()
            )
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
                val glowBase = if (isHomeMode) Color(0xFF99F6E4) else accentColor
                // Multi-pass soft outer glow approximating SVG blur filter
                drawArc(
                    color = glowBase.copy(alpha = 0.14f),
                    startAngle = 180f,
                    sweepAngle = 180f * animatedFraction,
                    useCenter = false,
                    topLeft = topLeft,
                    size = arcSize,
                    style = Stroke(width = strokePx + 18.dp.toPx(), cap = StrokeCap.Butt)
                )
                drawArc(
                    color = glowBase.copy(alpha = 0.24f),
                    startAngle = 180f,
                    sweepAngle = 180f * animatedFraction,
                    useCenter = false,
                    topLeft = topLeft,
                    size = arcSize,
                    style = Stroke(width = strokePx + 8.dp.toPx(), cap = StrokeCap.Butt)
                )

                val sweepBrush = if (isHomeMode) {
                    Brush.horizontalGradient(
                        listOf(Color(0xFF99F6E4), Color(0xFFECFEFF), Color.White, Color(0xFFCFFAFE))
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
                fontSize = if (isHomeMode) 36.sp else 28.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
            Text(
                text = caption,
                fontSize = 11.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFFCBE8EF)
            )
        }
    }
}
