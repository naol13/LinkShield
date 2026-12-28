package com.linkshield.app.ui.theme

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
