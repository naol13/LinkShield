import { ProjectFile } from './projectConfigFiles.ts';

export const COMPOSE_AURORA_FILES: ProjectFile[] = [
  {
    path: 'app/src/main/java/com/linkshield/app/ui/components/AuroraGraphics.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Native Jetpack Compose Canvas emerald-teal aurora ribbons, concentric waves, and Earth horizon.',
    content: `package com.linkshield.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp

@Composable
fun WelcomeAuroraBackdrop(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height

        drawRect(
            brush = Brush.verticalGradient(
                colors = listOf(Color(0xFF04684F), Color(0xFF032D3B), Color(0xFF021121), Color(0xFF031F44))
            )
        )

        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x9910B27C), Color.Transparent),
                center = Offset(w * 0.16f, h * 0.04f),
                radius = w * 0.85f
            ),
            radius = w * 0.85f,
            center = Offset(w * 0.16f, h * 0.04f)
        )

        // Subtle orbital rings top right
        drawCircle(
            color = Color(0x4499F6E4),
            radius = w * 0.48f,
            center = Offset(w * 0.92f, h * 0.06f),
            style = Stroke(width = 1.2f)
        )
        drawCircle(
            color = Color(0x2B5EEAD4),
            radius = w * 0.32f,
            center = Offset(w * 0.82f, h * 0.1f),
            style = Stroke(width = 1f)
        )

        // Bottom electric-blue light highway glow
        drawOval(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x9938BDF8), Color(0x440284C7), Color.Transparent),
                center = Offset(w * 0.5f, h * 0.92f),
                radius = w * 0.72f
            ),
            topLeft = Offset(-w * 0.25f, h * 0.66f),
            size = Size(w * 1.5f, h * 0.46f)
        )

        val ribbon1 = Path().apply {
            moveTo(-w * 0.1f, h * 0.74f)
            cubicTo(w * 0.22f, h * 0.8f, w * 0.56f, h * 0.78f, w * 1.1f, h * 0.72f)
        }
        drawPath(
            path = ribbon1,
            brush = Brush.horizontalGradient(
                listOf(Color.Transparent, Color(0xCC38BDF8), Color(0xFFE0F2FE), Color(0x550EA5E9))
            ),
            style = Stroke(width = 3.5f)
        )

        val ribbon2 = Path().apply {
            moveTo(-w * 0.08f, h * 0.92f)
            cubicTo(w * 0.3f, h * 0.83f, w * 0.64f, h * 0.78f, w * 1.1f, h * 0.75f)
        }
        drawPath(
            path = ribbon2,
            brush = Brush.horizontalGradient(
                listOf(Color(0x330284C7), Color(0xD938BDF8), Color(0xE6A5F3FC), Color(0x331D4ED8))
            ),
            style = Stroke(width = 4.5f)
        )
    }
}

@Composable
fun DashboardWaveHalo(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier.fillMaxWidth().height(160.dp)) {
        val w = size.width
        val h = size.height

        drawOval(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x5519D3DC), Color(0x260E6F9E), Color.Transparent),
                center = Offset(w * 0.5f, h * 0.68f),
                radius = w * 0.5f
            ),
            topLeft = Offset(0f, 0f),
            size = Size(w, h)
        )

        for (i in 0..5) {
            val rx = w * (0.26f + i * 0.075f)
            val ry = h * (0.24f + i * 0.06f)
            val alpha = (0.22f - i * 0.028f).coerceAtLeast(0.05f)
            drawOval(
                color = Color(0xFF38BDF8).copy(alpha = alpha),
                topLeft = Offset(w / 2f - rx, h * 0.72f + i * 4f - ry),
                size = Size(rx * 2f, ry * 2f),
                style = Stroke(width = 1.1f)
            )
        }
    }
}

@Composable
fun EarthHorizonBanner(riskColor: Color, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(132.dp)
            .clip(RoundedCornerShape(18.dp))
            .background(Color(0xFF01060E))
            .border(1.dp, Color(0x338CE7F5), RoundedCornerShape(18.dp))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Starfield
            val stars = listOf(
                Offset(0.10f, 0.16f), Offset(0.24f, 0.11f), Offset(0.36f, 0.22f),
                Offset(0.52f, 0.09f), Offset(0.68f, 0.18f), Offset(0.82f, 0.12f),
                Offset(0.92f, 0.24f), Offset(0.16f, 0.36f), Offset(0.86f, 0.38f)
            )
            stars.forEachIndexed { idx, pt ->
                drawCircle(
                    color = Color(0xFFE0F2FE).copy(alpha = 0.45f + (idx % 3) * 0.12f),
                    radius = 1.6f,
                    center = Offset(w * pt.x, h * pt.y)
                )
            }

            // Atmospheric glow halo
            drawOval(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0x7738BDF8), riskColor.copy(alpha = 0.28f), Color.Transparent),
                    center = Offset(w * 0.5f, h * 0.6f),
                    radius = w * 0.52f
                ),
                topLeft = Offset(0f, h * 0.14f),
                size = Size(w, h * 0.85f)
            )

            // Planet sphere curvature
            drawOval(
                brush = Brush.radialGradient(
                    colors = listOf(Color(0xFF020C18), Color(0xFF04182D), Color(0xFF083C63), Color(0xFF22D3EE)),
                    center = Offset(w * 0.5f, h * 1.48f),
                    radius = w * 0.72f
                ),
                topLeft = Offset(-w * 0.22f, h * 0.38f),
                size = Size(w * 1.44f, h * 2.2f)
            )

            // Crisp luminous horizon arc
            val rim = Path().apply {
                moveTo(-w * 0.05f, h * 0.90f)
                cubicTo(w * 0.26f, h * 0.32f, w * 0.74f, h * 0.32f, w * 1.05f, h * 0.90f)
            }
            drawPath(
                path = rim,
                brush = Brush.horizontalGradient(
                    listOf(Color.Transparent, Color(0xFF22D3EE), Color.White, riskColor, Color.Transparent)
                ),
                style = Stroke(width = 4.5f)
            )

            // City-light node highlights
            val lights = listOf(
                Offset(0.34f, 0.71f), Offset(0.38f, 0.69f), Offset(0.47f, 0.62f),
                Offset(0.51f, 0.65f), Offset(0.57f, 0.69f), Offset(0.64f, 0.64f), Offset(0.69f, 0.73f)
            )
            lights.forEach { pt ->
                drawCircle(color = Color(0xCCFDE68A), radius = 2.4f, center = Offset(w * pt.x, h * pt.y))
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/linkshield/app/ui/WelcomeScreen.kt',
    group: 'Theme & UI',
    language: 'kotlin',
    description: 'Welcome onboarding screen with emerald-to-blue aurora waves and shield emblem.',
    content: `package com.linkshield.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.linkshield.app.ui.components.WelcomeAuroraBackdrop
import com.linkshield.app.ui.theme.LinkShieldColors

@Composable
fun WelcomeScreen(onGetStarted: () -> Unit) {
    Box(modifier = Modifier.fillMaxSize()) {
        WelcomeAuroraBackdrop()

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 32.dp, vertical = 48.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Spacer(Modifier.weight(1f))

            Box(
                modifier = Modifier
                    .size(84.dp)
                    .clip(RoundedCornerShape(24.dp))
                    .background(Color(0xBF051B24))
                    .border(1.dp, Color(0x33FFFFFF), RoundedCornerShape(24.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Shield,
                    contentDescription = "LinkShield",
                    tint = LinkShieldColors.Accent,
                    modifier = Modifier.size(44.dp)
                )
            }

            Spacer(Modifier.height(28.dp))
            Text(
                text = "LinkShield Phishing Attack Shield",
                color = Color.White,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold,
                lineHeight = 32.sp,
                textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(12.dp))
            Text(
                text = "Inspect unfamiliar links offline before opening them — private heuristic protection with zero accounts.",
                color = Color(0xFFC9E5EC),
                fontSize = 14.sp,
                lineHeight = 20.sp,
                textAlign = TextAlign.Center
            )

            Spacer(Modifier.weight(1f))

            IconButton(
                onClick = onGetStarted,
                modifier = Modifier
                    .size(56.dp)
                    .clip(CircleShape)
                    .background(Color(0xFF04111E))
                    .border(1.dp, Color(0x55FFFFFF), CircleShape)
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                    contentDescription = "Start LinkShield",
                    tint = Color.White
                )
            }
        }
    }
}
`,
  },
];
