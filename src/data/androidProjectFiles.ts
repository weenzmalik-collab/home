export interface AndroidSourceFile {
  path: string;
  language: 'kotlin' | 'xml' | 'html' | 'gradle';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    description: 'Root Gradle settings defining the :app module and Google/Maven Central repositories.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "RumahMinimalis6x10"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'gradle',
    description: 'Top-level Gradle build file with Android Application, Kotlin, and Compose Compiler plugins.',
    content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    description: 'Module-level Gradle config using Jetpack Compose Material 3 and AndroidX WebKit for offline WebViewAssetLoader.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.archstudio.minimalis6x10"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.archstudio.minimalis6x10"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.12.01")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    // Offline local HTTPS asset serving for Three.js ES modules inside WebView
    implementation("androidx.webkit:webkit:1.12.1")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    description: 'Hardware-accelerated single-activity manifest with edge-to-edge WebGL support (works 100% offline).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-feature
        android:glEsVersion="0x00030000"
        android:required="true" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="true"
        android:label="Rumah Minimalis 6x10"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:exported="true"
            android:hardwareAccelerated="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/java/com/archstudio/minimalis6x10/MainActivity.kt',
    language: 'kotlin',
    description: 'Edge-to-edge Jetpack Compose activity hosting the interactive 3D house viewer.',
    content: `package com.archstudio.minimalis6x10

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.archstudio.minimalis6x10.ui.HouseViewerScreen
import com.archstudio.minimalis6x10.ui.theme.MinimalistHouseTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
        )
        setContent {
            MinimalistHouseTheme {
                HouseViewerScreen()
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/archstudio/minimalis6x10/ui/theme/Theme.kt',
    language: 'kotlin',
    description: 'Minimalist dark Material 3 color scheme matched to the house charcoal, concrete, and timber palette.',
    content: `package com.archstudio.minimalis6x10.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val ArchitecturalDarkScheme = darkColorScheme(
    primary = Color(0xFFD4965E),          // Warm timber slat accent
    onPrimary = Color(0xFF141414),
    secondary = Color(0xFF7A7E82),        // Right facade light concrete grey
    onSecondary = Color(0xFF101214),
    background = Color(0xFF0E1012),       // Deep matte charcoal
    onBackground = Color(0xFFF1F2F4),
    surface = Color(0xFF16181C),          // Control dock surface
    onSurface = Color(0xFFF1F2F4),
    surfaceVariant = Color(0xFF23262B),   // Exposed charcoal concrete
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
`,
  },
  {
    path: 'app/src/main/java/com/archstudio/minimalis6x10/ui/HouseViewerViewModel.kt',
    language: 'kotlin',
    description: 'StateFlow ViewModel coordinating roof cutaway, 7 camera presets, time-of-day lighting, sun azimuth, and exterior downlights.',
    content: `package com.archstudio.minimalis6x10.ui

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

enum class CameraPreset(
    val jsId: String,
    val label: String,
    val autoRoofOff: Boolean
) {
    EXTERIOR_34("exterior_34", "3/4 Exterior", false),
    FRONT_ELEVATION("front_elevation", "Front Elevation", false),
    TOP_ROOF("top_roof", "Top View (Roof)", false),
    ISOMETRIC_CUTAWAY("isometric_cutaway", "Isometric (Roof Off)", true),
    FLOOR_PLAN("floor_plan", "Floor Plan (Roof Off)", true),
    RIGHT_SIDE("right_side", "Right Side", false),
    CARPORT("carport", "Carport", false)
}

enum class TimeOfDayPreset(
    val jsId: String,
    val label: String,
    val defaultAzimuth: Float,
    val defaultLightsOn: Boolean
) {
    MORNING("morning", "Morning", 245f, false),
    NOON("noon", "Noon", 195f, false),
    AFTERNOON("afternoon", "Afternoon", 225f, true),
    NIGHT("night", "Night", 300f, true)
}

data class HouseViewerUiState(
    val activeCamera: CameraPreset = CameraPreset.EXTERIOR_34,
    val roofOff: Boolean = false,
    val timeOfDay: TimeOfDayPreset = TimeOfDayPreset.AFTERNOON,
    val sunAzimuthDeg: Float = 225f,
    val exteriorLightsOn: Boolean = true,
    val controlsExpanded: Boolean = true
)

class HouseViewerViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(HouseViewerUiState())
    val uiState: StateFlow<HouseViewerUiState> = _uiState.asStateFlow()

    fun selectCamera(preset: CameraPreset) {
        _uiState.update {
            it.copy(
                activeCamera = preset,
                roofOff = preset.autoRoofOff
            )
        }
    }

    fun toggleRoofOff(enabled: Boolean) {
        _uiState.update { it.copy(roofOff = enabled) }
    }

    fun selectTimeOfDay(preset: TimeOfDayPreset) {
        _uiState.update {
            it.copy(
                timeOfDay = preset,
                sunAzimuthDeg = preset.defaultAzimuth,
                exteriorLightsOn = preset.defaultLightsOn
            )
        }
    }

    fun setSunAzimuth(degrees: Float) {
        _uiState.update { it.copy(sunAzimuthDeg = degrees.coerceIn(0f, 360f)) }
    }

    fun toggleExteriorLights(enabled: Boolean) {
        _uiState.update { it.copy(exteriorLightsOn = enabled) }
    }

    fun toggleControlsExpanded() {
        _uiState.update { it.copy(controlsExpanded = !it.controlsExpanded) }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/archstudio/minimalis6x10/ui/HouseViewerScreen.kt',
    language: 'kotlin',
    description: 'Full-screen offline WebView + Jetpack Compose dark-mode control overlay with Roof Off cutaway toggle, camera presets, and solar lighting controls.',
    content: `package com.archstudio.minimalis6x10.ui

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
    var activeTab by remember { mutableIntStateOf(0) } // 0 = Camera, 1 = Lighting

    // Serves local APK assets at https://appassets.androidplatform.net/assets/ 100% offline
    val assetLoader = remember(context) {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
            .build()
    }

    // Push Compose state updates into the Three.js WebView engine
    LaunchedEffect(state.activeCamera) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setCameraPreset('\${state.activeCamera.jsId}');",
            null
        )
    }
    LaunchedEffect(state.roofOff) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setRoofOff(\${state.roofOff});",
            null
        )
    }
    LaunchedEffect(state.timeOfDay) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setTimeOfDay('\${state.timeOfDay.jsId}');",
            null
        )
    }
    LaunchedEffect(state.sunAzimuthDeg) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setSunAzimuth(\${state.sunAzimuthDeg});",
            null
        )
    }
    LaunchedEffect(state.exteriorLightsOn) {
        webViewRef?.evaluateJavascript(
            "window.HouseViewerAPI?.setExteriorLights(\${state.exteriorLightsOn});",
            null
        )
    }

    Box(modifier = Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        // 1. Offline Hardware-Accelerated Three.js WebView Viewport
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

        // 2. Top Bar: Architectural Title + Primary Roof-Off Cutaway Toggle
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

            // Primary Roof-Off Cutaway Chip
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

        // 3. Collapsible Bottom Control Dock (Camera Presets & Real-Time Lighting)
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
                    // Tab Switcher: Camera vs Lighting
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
                        // Time of Day Presets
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

                        // Sun Azimuth Slider + Exterior Lights Toggle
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
                                        "\${state.sunAzimuthDeg.roundToInt()}°",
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
`,
  },
  {
    path: 'app/src/main/assets/viewer/index.html',
    language: 'html',
    description: 'Offline WebView Three.js entry point bridged to Jetpack Compose via window.HouseViewerAPI (bundle dist/ from this web app or place three.module.min.js in assets/viewer/lib/).',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Rumah Minimalis 6x10m — Offline Three.js Engine</title>
  <style>
    html, body, #canvas-root {
      margin: 0; padding: 0; width: 100%; height: 100%;
      overflow: hidden; background: #0e1012; touch-action: none;
    }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "./lib/three.module.min.js",
        "three/addons/": "./lib/addons/"
      }
    }
  </script>
</head>
<body>
  <div id="canvas-root"></div>
  <script type="module">
    // Build this Vite project with 'npm run build' and copy dist/ into
    // app/src/main/assets/viewer/ OR import HouseSceneController directly.
    // The compiled bundle registers window.HouseViewerAPI automatically:
    //   window.HouseViewerAPI.setCameraPreset(id)
    //   window.HouseViewerAPI.setRoofOff(boolean)
    //   window.HouseViewerAPI.setTimeOfDay('morning'|'noon'|'afternoon'|'night')
    //   window.HouseViewerAPI.setSunAzimuth(0..360)
    //   window.HouseViewerAPI.setExteriorLights(boolean)
    import { mountOfflineHouseViewer } from './house-viewer-bundle.js';
    const controller = mountOfflineHouseViewer(document.getElementById('canvas-root'));
    window.HouseViewerAPI = {
      setCameraPreset: (id) => controller.applyCameraPreset(id, false),
      setRoofOff: (off) => controller.setRoofOff(off),
      setTimeOfDay: (tod) => controller.setTimeOfDay(tod),
      setSunAzimuth: (deg) => controller.setSunAzimuth(deg),
      setExteriorLights: (on) => controller.setExteriorLights(on),
    };
  </script>
</body>
</html>
`,
  },
];
