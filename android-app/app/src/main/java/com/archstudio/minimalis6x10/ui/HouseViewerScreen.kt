package com.archstudio.minimalis6x10.ui

import android.annotation.SuppressLint
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.webkit.WebViewAssetLoader
import kotlin.math.roundToInt

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun HouseViewerScreen(vm: HouseViewerViewModel = viewModel()) {
    val state by vm.uiState.collectAsState()
    val context = LocalContext.current
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    var activeTab by remember { mutableIntStateOf(0) }

    val assetLoader = remember(context) {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()
    }

    LaunchedEffect(state.activeCamera) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setCameraPreset('${state.activeCamera.jsId}');",
            null
        )
    }
    LaunchedEffect(state.roofOff) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setRoofOff(${state.roofOff});",
            null
        )
    }
    LaunchedEffect(state.timeOfDay) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setTimeOfDay('${state.timeOfDay.jsId}');",
            null
        )
    }
    LaunchedEffect(state.sunAzimuthDeg) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setSunAzimuth(${state.sunAzimuthDeg});",
            null
        )
    }
    LaunchedEffect(state.exteriorLightsOn) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setExteriorLights(${state.exteriorLightsOn});",
            null
        )
    }

    Box(modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { ctx ->
                WebView(ctx).apply {
                    setBackgroundColor(android.graphics.Color.parseColor("#0E1012"))
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.allowFileAccess = false
                    settings.cacheMode = WebSettings.LOAD_NO_CACHE
                    webViewClient = object : WebViewClient() {
                        override fun shouldInterceptRequest(
                            view: WebView,
                            request: WebResourceRequest
                        ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)
                    }
                    loadUrl("https://appassets.androidplatform.net/assets/viewer/index.html")
                    webViewRef = this
                }
            }
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "Rumah Minimalis 6×10 m",
                    color = Color(0xFFF4F5F7),
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 16.sp
                )
                Text(
                    text = "6.00 × 10.00 m · 1:1 Scale",
                    color = Color(0xFFA6ABB2),
                    fontSize = 12.sp
                )
            }

            FilterChip(
                selected = state.roofOff,
                onClick = { vm.toggleRoofOff(!state.roofOff) },
                label = {
                    Text(
                        text = if (state.roofOff) "Roof Off" else "Roof On",
                        fontWeight = FontWeight.Medium
                    )
                },
                leadingIcon = {
                    Icon(
                        imageVector = if (state.roofOff) Icons.Rounded.LayersClear else Icons.Rounded.Roofing,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                },
                colors = FilterChipDefaults.filterChipColors(
                    containerColor = Color(0xEB16181C),
                    labelColor = Color(0xFFF1F2F4),
                    selectedContainerColor = MaterialTheme.colorScheme.primary,
                    selectedLabelColor = Color(0xFF141414),
                    selectedLeadingIconColor = Color(0xFF141414)
                )
            )
        }

        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = 12.dp, vertical = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                onClick = { vm.toggleControlsExpanded() },
                color = Color(0xEB16181C),
                shape = RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp),
                modifier = Modifier.border(
                    1.dp,
                    Color(0x22FFFFFF),
                    RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp)
                )
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = if (state.controlsExpanded) Icons.Rounded.KeyboardArrowDown else Icons.Rounded.KeyboardArrowUp,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp),
                        tint = Color(0xFFA6ABB2)
                    )
                    Text(
                        text = if (state.controlsExpanded) "Hide Controls" else "Show Controls",
                        fontSize = 12.sp,
                        color = Color(0xFFD2D5DA)
                    )
                }
            }

            AnimatedVisibility(visible = state.controlsExpanded) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Color(0xF2141619), RoundedCornerShape(16.dp))
                        .border(1.dp, Color(0x22FFFFFF), RoundedCornerShape(16.dp))
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("Camera Presets", "Lighting & Sun").forEachIndexed { idx, title ->
                            val selected = activeTab == idx
                            Surface(
                                onClick = { activeTab = idx },
                                color = if (selected) Color(0xFF282B30) else Color.Transparent,
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(
                                    text = title,
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                    fontSize = 13.sp,
                                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
                                    color = if (selected) Color(0xFFF4F5F7) else Color(0xFF9399A2)
                                )
                            }
                        }
                    }

                    if (activeTab == 0) {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(CameraPreset.entries) { preset ->
                                val isSelected = state.activeCamera == preset
                                FilterChip(
                                    selected = isSelected,
                                    onClick = { vm.selectCamera(preset) },
                                    label = { Text(preset.label, fontSize = 12.sp) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        containerColor = Color(0xFF1F2227),
                                        labelColor = Color(0xFFD6D9DE),
                                        selectedContainerColor = MaterialTheme.colorScheme.primary,
                                        selectedLabelColor = Color(0xFF141414)
                                    )
                                )
                            }
                        }
                    } else {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            TimeOfDayPreset.entries.forEach { tod ->
                                val isSelected = state.timeOfDay == tod
                                FilterChip(
                                    modifier = Modifier.weight(1f),
                                    selected = isSelected,
                                    onClick = { vm.selectTimeOfDay(tod) },
                                    label = { Text(tod.label, fontSize = 12.sp) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        containerColor = Color(0xFF1F2227),
                                        labelColor = Color(0xFFD6D9DE),
                                        selectedContainerColor = MaterialTheme.colorScheme.primary,
                                        selectedLabelColor = Color(0xFF141414)
                                    )
                                )
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text("Sun Direction", fontSize = 12.sp, color = Color(0xFFA6ABB2))
                                    Text(
                                        "${state.sunAzimuthDeg.roundToInt()}°",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = Color(0xFFF1F2F4)
                                    )
                                }
                                Slider(
                                    value = state.sunAzimuthDeg,
                                    onValueChange = { vm.setSunAzimuth(it) },
                                    valueRange = 0f..360f,
                                    colors = SliderDefaults.colors(
                                        thumbColor = MaterialTheme.colorScheme.primary,
                                        activeTrackColor = MaterialTheme.colorScheme.primary
                                    )
                                )
                            }

                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text("Ext. Lights", fontSize = 11.sp, color = Color(0xFFA6ABB2))
                                Switch(
                                    checked = state.exteriorLightsOn,
                                    onCheckedChange = { vm.toggleExteriorLights(it) },
                                    colors = SwitchDefaults.colors(
                                        checkedThumbColor = Color(0xFF141414),
                                        checkedTrackColor = MaterialTheme.colorScheme.primary
                                    )
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
