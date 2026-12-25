import React, { useEffect, useRef, useState } from 'react';
import {
  CameraPresetId,
  ProjectedRoomLabel,
  TimeOfDayId,
} from '../types/viewer';
import { HouseSceneController } from '../three/HouseSceneController';

interface HouseViewportProps {
  activePreset: CameraPresetId;
  presetTrigger: number;
  roofOff: boolean;
  timeOfDay: TimeOfDayId;
  sunAzimuth: number;
  exteriorLights: boolean;
  showRoomLabels: boolean;
  showCar: boolean;
}

declare global {
  interface Window {
    HouseViewerAPI?: {
      setCameraPreset: (id: CameraPresetId) => void;
      setRoofOff: (off: boolean) => void;
      setTimeOfDay: (tod: TimeOfDayId) => void;
      setSunAzimuth: (deg: number) => void;
      setExteriorLights: (on: boolean) => void;
    };
  }
}

export const HouseViewport: React.FC<HouseViewportProps> = ({
  activePreset,
  presetTrigger,
  roofOff,
  timeOfDay,
  sunAzimuth,
  exteriorLights,
  showRoomLabels,
  showCar,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<HouseSceneController | null>(null);
  const [roomLabels, setRoomLabels] = useState<ProjectedRoomLabel[]>([]);
  const [contextLost, setContextLost] = useState(false);

  // Initialize Three.js WebGLRenderer & Scene once inside dedicated ref container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const controller = new HouseSceneController(container, {
      onRoomLabelsUpdate: (labels) => setRoomLabels(labels),
      onWebGLContextLost: () => setContextLost(true),
    });
    controllerRef.current = controller;

    // Expose Android WebView JS bridge API
    window.HouseViewerAPI = {
      setCameraPreset: (id) => controller.applyCameraPreset(id, false),
      setRoofOff: (off) => controller.setRoofOff(off),
      setTimeOfDay: (tod) => controller.setTimeOfDay(tod),
      setSunAzimuth: (deg) => controller.setSunAzimuth(deg),
      setExteriorLights: (on) => controller.setExteriorLights(on),
    };

    return () => {
      delete window.HouseViewerAPI;
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Sync camera preset changes
  useEffect(() => {
    if (presetTrigger === 0) return;
    controllerRef.current?.applyCameraPreset(activePreset, false);
  }, [activePreset, presetTrigger]);

  // Sync Roof-Off cutaway toggle
  useEffect(() => {
    controllerRef.current?.setRoofOff(roofOff);
  }, [roofOff]);

  // Sync Time of Day preset
  useEffect(() => {
    controllerRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay]);

  // Sync Sun Azimuth slider
  useEffect(() => {
    controllerRef.current?.setSunAzimuth(sunAzimuth);
  }, [sunAzimuth]);

  // Sync Exterior Lights ON/OFF
  useEffect(() => {
    controllerRef.current?.setExteriorLights(exteriorLights);
  }, [exteriorLights]);

  // Sync Room Labels projection
  useEffect(() => {
    controllerRef.current?.setShowRoomLabels(showRoomLabels);
  }, [showRoomLabels]);

  // Sync Parked Car visibility
  useEffect(() => {
    controllerRef.current?.setShowCar(showCar);
  }, [showCar]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0E1012]">
      {/* Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Optional Projected 2D Architectural Room Labels (Semantic DOM Layer) */}
      {showRoomLabels && roomLabels.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
          {roomLabels.map((lbl) =>
            lbl.visible ? (
              <div
                key={lbl.id}
                style={{
                  transform: `translate(-50%, -50%) translate3d(${lbl.x}px, ${lbl.y}px, 0)`,
                }}
                className="absolute top-0 left-0 px-2.5 py-1 rounded-md bg-[#121417]/90 border border-white/15 text-center shadow-lg"
              >
                <div className="text-[11px] font-semibold tracking-wide text-[#F4F5F7] whitespace-nowrap leading-tight">
                  {lbl.name}
                </div>
                <div className="font-mono-tech text-[10px] text-[#C8CDD4] whitespace-nowrap leading-tight mt-0.5">
                  {lbl.dimensions} · {lbl.elevation}
                </div>
              </div>
            ) : null
          )}
        </div>
      )}

      {/* WebGL Context Lost Graceful Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0E1012]/95 p-6 text-center">
          <p className="font-display text-lg font-semibold text-[#F1F2F4]">
            3D WebGL Viewport Paused
          </p>
          <p className="mt-2 max-w-md text-sm text-[#9DA3AD]">
            Graphics context was interrupted by the browser. Reload the page to restore hardware-accelerated 3D rendering.
          </p>
        </div>
      )}
    </div>
  );
};
