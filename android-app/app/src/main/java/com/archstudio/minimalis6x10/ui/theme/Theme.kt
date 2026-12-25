package com.archstudio.minimalis6x10.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val ArchitecturalDarkScheme = darkColorScheme(
    primary = Color(0xFFD4965E),
    onPrimary = Color(0xFF141414),
    secondary = Color(0xFF7A7E82),
    onSecondary = Color(0xFF101214),
    background = Color(0xFF0E1012),
    onBackground = Color(0xFFF1F2F4),
    surface = Color(0xFF16181C),
    onSurface = Color(0xFFF1F2F4),
    surfaceVariant = Color(0xFF23262B),
    onSurfaceVariant = Color(0xFFA6ABB2),
    outline = Color(0xFF34383E)
)

@Composable
fun MinimalistHouseTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = ArchitecturalDarkScheme,
        content = content
    )
}
