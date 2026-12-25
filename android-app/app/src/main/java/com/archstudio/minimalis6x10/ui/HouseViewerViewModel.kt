package com.archstudio.minimalis6x10.ui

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
    val timeOfDay: TimeOfDayPreset = TimeOfDayPreset.MORNING,
    val sunAzimuthDeg: Float = 230f,
    val exteriorLightsOn: Boolean = false,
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
