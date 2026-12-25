import React, { useState } from 'react';
import {
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  FileImage,
  Home,
  Layers,
  Lightbulb,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Tag,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  TIME_OF_DAY_PRESETS,
  TimeOfDayId,
} from '../types/viewer';
import { PWAInstallButton } from './PWAInstallButton';

interface ControlDockProps {
  activePreset: CameraPresetId;
  roofOff: boolean;
  timeOfDay: TimeOfDayId;
  sunAzimuth: number;
  exteriorLights: boolean;
  showRoomLabels: boolean;
  showCar: boolean;
  dockOpen: boolean;
  onSelectPreset: (id: CameraPresetId) => void;
  onToggleRoofOff: () => void;
  onSelectTimeOfDay: (id: TimeOfDayId) => void;
  onChangeSunAzimuth: (deg: number) => void;
  onToggleExteriorLights: () => void;
  onToggleRoomLabels: () => void;
  onToggleCar: () => void;
  onResetView: () => void;
  onToggleDock: () => void;
  onOpenBlueprints: () => void;
  onOpenAndroidCode: () => void;
}

type DockTab = 'camera' | 'lighting' | 'display';

export const ControlDock: React.FC<ControlDockProps> = ({
  activePreset,
  roofOff,
  timeOfDay,
  sunAzimuth,
  exteriorLights,
  showRoomLabels,
  showCar,
  dockOpen,
  onSelectPreset,
  onToggleRoofOff,
  onSelectTimeOfDay,
  onChangeSunAzimuth,
  onToggleExteriorLights,
  onToggleRoomLabels,
  onToggleCar,
  onResetView,
  onToggleDock,
  onOpenBlueprints,
  onOpenAndroidCode,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('camera');
  const activePresetInfo = CAMERA_PRESETS.find((p) => p.id === activePreset);

  return (
    <>
      {/* TOP BAR: Minimal Architectural Header + Prominent Roof-Off Cutaway Toggle */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between gap-4 px-4 py-3.5 sm:px-6 sm:py-4">
        {/* Top-Left: Clean Title & Unboxed Dimension Metadata */}
        <div className="pointer-events-auto rounded-xl bg-[#141619]/92 border border-white/10 px-3.5 py-2.5 shadow-lg">
          <h1 className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#F4F5F7] leading-tight whitespace-nowrap">
            Rumah Minimalis 6×10 m
          </h1>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] sm:text-xs text-[#9EA4AE] whitespace-nowrap">
            <span className="font-mono-tech">6.00 × 10.00 m</span>
            <span aria-hidden="true">·</span>
            <span>3° Single Pitch</span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline font-mono-tech">1:1 m</span>
          </div>
        </div>

        {/* Top-Right: Prominent Instal App + Roof Off (Cutaway) + Reference Sheets & Android Source */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <PWAInstallButton onOpenAndroidCode={onOpenAndroidCode} />

          <button
            type="button"
            onClick={onToggleRoofOff}
            aria-pressed={roofOff}
            className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4965E] ${
              roofOff
                ? 'bg-[#D4965E] text-[#141414] border-[#E5AC78]'
                : 'bg-[#141619]/92 text-[#F1F2F4] border-white/12 hover:bg-[#1E2126]'
            }`}
          >
            {roofOff ? (
              <Layers className="w-4 h-4 shrink-0" />
            ) : (
              <Home className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {roofOff ? 'Roof Off (Cutaway)' : 'Roof Off'}
            </span>
            <span className="sm:hidden">{roofOff ? 'Off' : 'Roof'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBlueprints}
            title="View ARS-02, ARS-03 & Render Reference"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#141619]/92 hover:bg-[#1E2126] border border-white/12 px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm font-medium text-[#D6DAE0] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4965E]"
          >
            <FileImage className="w-4 h-4 shrink-0 text-[#D4965E]" />
            <span className="hidden lg:inline">Drawings</span>
          </button>

          <button
            type="button"
            onClick={onOpenAndroidCode}
            title="Inspect & Copy Android Studio Kotlin + Compose Project"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#141619]/92 hover:bg-[#1E2126] border border-white/12 px-2.5 sm:px-3 py-2.5 text-xs sm:text-sm font-medium text-[#D6DAE0] hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4965E]"
          >
            <Code2 className="w-4 h-4 shrink-0 text-[#D4965E]" />
            <span className="hidden lg:inline">Android Project</span>
          </button>
        </div>
      </header>

      {/* BOTTOM CENTER: Unified Collapsible Control Dock (Zero Mid-Screen Occlusion) */}
      <div className="pointer-events-none fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 w-[calc(100vw-20px)] max-w-[900px] flex flex-col items-center">
        {/* Collapse / Expand Handle */}
        <button
          type="button"
          onClick={onToggleDock}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-t-xl bg-[#141619]/95 border border-b-0 border-white/12 px-4 py-1.5 text-[11px] font-medium text-[#C8CDD5] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4965E]"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show Controls</span>
            </>
          )}
        </button>

        {/* Main Dock Body */}
        {dockOpen && (
          <div className="pointer-events-auto w-full rounded-2xl bg-[#141619]/95 border border-white/12 shadow-2xl px-3.5 py-3 sm:px-4 sm:py-3.5">
            {/* Row 1: Mode Tabs + Subtle Active View Context */}
            <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-white/8">
              <div
                className="flex items-center gap-1 rounded-lg bg-[#0D0F11] p-1 border border-white/6"
                role="tablist"
                aria-label="Viewer Controls"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'camera'}
                  onClick={() => setActiveTab('camera')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'camera'
                      ? 'bg-[#262A30] text-[#F5F6F8]'
                      : 'text-[#9298A3] hover:text-[#E2E5EA]'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'lighting'}
                  onClick={() => setActiveTab('lighting')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'lighting'
                      ? 'bg-[#262A30] text-[#F5F6F8]'
                      : 'text-[#9298A3] hover:text-[#E2E5EA]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Lighting</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'display'}
                  onClick={() => setActiveTab('display')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'display'
                      ? 'bg-[#262A30] text-[#F5F6F8]'
                      : 'text-[#9298A3] hover:text-[#E2E5EA]'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Scene</span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-xs text-[#9298A3] truncate">
                <span className="truncate">{activePresetInfo?.description}</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Drag orbit · Pinch zoom</span>
              </div>
            </div>

            {/* Row 2: Tab Content */}
            <div className="pt-2.5">
              {activeTab === 'camera' && (
                <div className="flex items-center gap-1.5 overflow-x-auto arch-scroll pb-0.5">
                  {CAMERA_PRESETS.map((preset) => {
                    const isActive = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectPreset(preset.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4965E] ${
                          isActive
                            ? 'bg-[#D4965E] text-[#141414] border-[#E5AC78]'
                            : 'bg-[#1D2025] text-[#D8DCE2] border-white/8 hover:bg-[#272B32] hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeTab === 'lighting' && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  {/* Time of Day Presets */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {(Object.keys(TIME_OF_DAY_PRESETS) as TimeOfDayId[]).map(
                      (todId) => {
                        const tod = TIME_OF_DAY_PRESETS[todId];
                        const isActive = timeOfDay === todId;
                        return (
                          <button
                            key={todId}
                            type="button"
                            onClick={() => onSelectTimeOfDay(todId)}
                            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border ${
                              isActive
                                ? 'bg-[#D4965E] text-[#141414] border-[#E5AC78]'
                                : 'bg-[#1D2025] text-[#D8DCE2] border-white/8 hover:bg-[#272B32]'
                            }`}
                          >
                            {tod.label}
                          </button>
                        );
                      }
                    )}
                  </div>

                  {/* Sun Azimuth 0-360° Slider */}
                  <div className="flex-1 flex items-center gap-3 min-w-[180px]">
                    <div className="flex items-center gap-1.5 text-xs text-[#9EA4AE] whitespace-nowrap shrink-0">
                      <Compass className="w-3.5 h-3.5 text-[#D4965E]" />
                      <span>Sun</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={1}
                      value={Math.round(sunAzimuth)}
                      onChange={(e) => onChangeSunAzimuth(Number(e.target.value))}
                      aria-label="Sun Direction Azimuth"
                      className="arch-slider w-full"
                    />
                    <span className="font-mono-tech text-xs text-[#F1F2F4] w-9 text-right shrink-0">
                      {Math.round(sunAzimuth)}°
                    </span>
                  </div>

                  {/* Exterior Lights ON/OFF Toggle */}
                  <button
                    type="button"
                    onClick={onToggleExteriorLights}
                    aria-pressed={exteriorLights}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border ${
                      exteriorLights
                        ? 'bg-[#2C241B] text-[#F5C58A] border-[#D4965E]/50'
                        : 'bg-[#1D2025] text-[#9EA4AE] border-white/8 hover:text-white'
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>
                      Exterior Lights {exteriorLights ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              )}

              {activeTab === 'display' && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onToggleRoofOff}
                      aria-pressed={roofOff}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        roofOff
                          ? 'bg-[#D4965E] text-[#141414] border-[#E5AC78]'
                          : 'bg-[#1D2025] text-[#D8DCE2] border-white/8 hover:bg-[#272B32]'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Roof Cutaway: {roofOff ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleRoomLabels}
                      aria-pressed={showRoomLabels}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        showRoomLabels
                          ? 'bg-[#262A30] text-[#F5F6F8] border-white/20'
                          : 'bg-[#1D2025] text-[#9EA4AE] border-white/8 hover:text-white'
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Room Labels: {showRoomLabels ? 'ON' : 'OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleCar}
                      aria-pressed={showCar}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        showCar
                          ? 'bg-[#262A30] text-[#F5F6F8] border-white/20'
                          : 'bg-[#1D2025] text-[#9EA4AE] border-white/8 hover:text-white'
                      }`}
                    >
                      <Car className="w-3.5 h-3.5" />
                      <span>Carport Sedan: {showCar ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onResetView}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1D2025] hover:bg-[#272B32] border border-white/8 text-xs font-medium text-[#D8DCE2] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset View</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
