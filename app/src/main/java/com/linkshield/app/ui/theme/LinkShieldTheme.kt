package com.linkshield.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

object LinkShieldColors {
    val Canvas = Color(0xFF020A14)
    val Surface = Color(0xFF081523)
    val SurfaceDark = Color(0xFF030B14)
    val SurfaceElevated = Color(0xFF0E2438)
    val BottomBar = Color(0xFF040E1A)
    val Hairline = Color(0x1FFFFFFF)
    val CyanBorder = Color(0x408CE7F5)

    val AuroraEmerald = Color(0xFF0A8F6B)
    val AuroraDeepTeal = Color(0xFF065F5A)
    val AuroraBlue = Color(0xFF042E42)
    val Accent = Color(0xFF22D3C5)
    val AccentSoft = Color(0xFF7CECE3)
    val AccentStrong = Color(0xFF0EA58A)
    val InfoBlue = Color(0xFF38BDF8)
    val TealSoft = Color(0xFF5EEAD4)

    val TextPrimary = Color(0xFFF2FBFC)
    val TextSecondary = Color(0xFFA2C3D2)
    val TextMuted = Color(0xFF7D9BAF)

    val RiskLow = Color(0xFF22C55E)
    val RiskMedium = Color(0xFFF59E0B)
    val RiskHigh = Color(0xFFEF4444)

    val HeaderBrush: Brush = Brush.verticalGradient(
        colors = listOf(Color(0xFF07735C), Color(0xFF054B4D), Color(0xFF032333), Canvas)
    )

    val ScanButtonBrush: Brush = Brush.horizontalGradient(
        colors = listOf(AccentStrong, Accent)
    )

    val GlassTileBrush: Brush = Brush.verticalGradient(
        colors = listOf(Color(0x4D103D52), Color(0x99061B29))
    )

    val GlassRowBrush: Brush = Brush.horizontalGradient(
        colors = listOf(Color(0xF00B1C2D), Color(0xE6081523))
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
