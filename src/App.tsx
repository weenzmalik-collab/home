import React, { useCallback, useEffect, useState } from 'react';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  TIME_OF_DAY_PRESETS,
  TimeOfDayId,
} from './types/viewer';
import { HouseViewport } from './components/HouseViewport';
import { ControlDock } from './components/ControlDock';
import { BlueprintsModal } from './components/BlueprintsModal';
import { AndroidProjectModal } from './components/AndroidProjectModal';

export function App() {
  const [activePreset, setActivePreset] = useState<CameraPresetId>('exterior_34');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [roofOff, setRoofOff] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayId>('morning');
  const [sunAzimuth, setSunAzimuth] = useState<number>(
    TIME_OF_DAY_PRESETS.morning.defaultAzimuth
  );
  const [exteriorLights, setExteriorLights] = useState<boolean>(
    TIME_OF_DAY_PRESETS.morning.defaultExteriorLights
  );
  const [showRoomLabels, setShowRoomLabels] = useState(false);
  const [showCar, setShowCar] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [blueprintsOpen, setBlueprintsOpen] = useState(false);
  const [androidModalOpen, setAndroidModalOpen] = useState(false);

  const handleSelectPreset = useCallback((id: CameraPresetId) => {
    const preset = CAMERA_PRESETS.find((p) => p.id === id);
    setActivePreset(id);
    setPresetTrigger((n) => n + 1);
    if (preset) {
      setRoofOff(preset.roofOff);
      // Automatically show room labels in Floor Plan cutaway for clear architectural read
      if (id === 'floor_plan') {
        setShowRoomLabels(true);
      } else if (!preset.roofOff) {
        setShowRoomLabels(false);
      }
    }
  }, []);

  const handleSelectTimeOfDay = useCallback((id: TimeOfDayId) => {
    const cfg = TIME_OF_DAY_PRESETS[id];
    setTimeOfDay(id);
    setSunAzimuth(cfg.defaultAzimuth);
    setExteriorLights(cfg.defaultExteriorLights);
  }, []);

  const handleResetView = useCallback(() => {
    handleSelectPreset('exterior_34');
    handleSelectTimeOfDay('morning');
    setShowCar(true);
    setShowRoomLabels(false);
  }, [handleSelectPreset, handleSelectTimeOfDay]);

  // Keyboard shortcuts: H = Hide/Show Controls, R = Toggle Roof Off, Escape = Close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        setBlueprintsOpen(false);
        setAndroidModalOpen(false);
      } else if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        setRoofOff((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0E1012]">
      <HouseViewport
        activePreset={activePreset}
        presetTrigger={presetTrigger}
        roofOff={roofOff}
        timeOfDay={timeOfDay}
        sunAzimuth={sunAzimuth}
        exteriorLights={exteriorLights}
        showRoomLabels={showRoomLabels}
        showCar={showCar}
      />

      <ControlDock
        activePreset={activePreset}
        roofOff={roofOff}
        timeOfDay={timeOfDay}
        sunAzimuth={sunAzimuth}
        exteriorLights={exteriorLights}
        showRoomLabels={showRoomLabels}
        showCar={showCar}
        dockOpen={dockOpen}
        onSelectPreset={handleSelectPreset}
        onToggleRoofOff={() => setRoofOff((prev) => !prev)}
        onSelectTimeOfDay={handleSelectTimeOfDay}
        onChangeSunAzimuth={setSunAzimuth}
        onToggleExteriorLights={() => setExteriorLights((prev) => !prev)}
        onToggleRoomLabels={() => setShowRoomLabels((prev) => !prev)}
        onToggleCar={() => setShowCar((prev) => !prev)}
        onResetView={handleResetView}
        onToggleDock={() => setDockOpen((prev) => !prev)}
        onOpenBlueprints={() => setBlueprintsOpen(true)}
        onOpenAndroidCode={() => setAndroidModalOpen(true)}
      />

      <BlueprintsModal
        open={blueprintsOpen}
        onClose={() => setBlueprintsOpen(false)}
      />

      <AndroidProjectModal
        open={androidModalOpen}
        onClose={() => setAndroidModalOpen(false)}
      />
    </main>
  );
}

export default App;
