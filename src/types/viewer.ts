export type CameraPresetId =
  | 'exterior_34'
  | 'front_elevation'
  | 'top_roof'
  | 'isometric_cutaway'
  | 'floor_plan'
  | 'right_side'
  | 'carport';

export type TimeOfDayId = 'morning' | 'noon' | 'afternoon' | 'night';

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  description: string;
  /** Three.js world position (x = width 0..6, y = elevation, z = -length 0..-10) */
  position: [number, number, number];
  /** Orbit target in Three.js world space */
  target: [number, number, number];
  /** Whether roof is hidden automatically when activating this preset */
  roofOff: boolean;
  /** Use orthographic projection for technical plan/elevation views */
  orthographic?: boolean;
  /** Half-height frustum in meters when orthographic is true */
  orthoSize?: number;
  /** Optional custom camera up vector (e.g. for straight top-down alignment) */
  up?: [number, number, number];
}

export interface TimeOfDayConfig {
  id: TimeOfDayId;
  label: string;
  defaultAzimuth: number;
  sunElevationDeg: number;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  exposure: number;
  defaultExteriorLights: boolean;
}

export interface RoomAnnotation {
  id: string;
  name: string;
  dimensions: string;
  elevation: string;
  worldPos: [number, number, number];
}

export interface ProjectedRoomLabel {
  id: string;
  name: string;
  dimensions: string;
  elevation: string;
  x: number;
  y: number;
  visible: boolean;
}

export const CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'exterior_34',
    label: '3/4 Exterior',
    shortLabel: '3/4 Exterior',
    description: 'Eye-level front-left perspective (-3.8, -7.2, 1.65)',
    // Mapped from CAD (-3.8, -7.2, 1.65) -> Three.js (x=-3.8, y=1.65, z=+7.2)
    position: [-3.8, 1.65, 7.2],
    target: [3.0, 1.5, -3.2],
    roofOff: false,
    orthographic: false,
  },
  {
    id: 'front_elevation',
    label: 'Front Elevation',
    shortLabel: 'Front',
    description: 'Straight alignment facing the 6.00 m front facade',
    position: [3.0, 1.75, 13.5],
    target: [3.0, 1.75, -1.5],
    roofOff: false,
    orthographic: true,
    orthoSize: 3.4,
  },
  {
    id: 'top_roof',
    label: 'Top View (Roof)',
    shortLabel: 'Top Roof',
    description: 'Top-down view of the 6×10 m spandek roof plan & drainage',
    position: [3.0, 18.0, -4.8],
    target: [3.0, 0.0, -4.8],
    roofOff: false,
    orthographic: true,
    orthoSize: 6.8,
    up: [0, 0, -1],
  },
  {
    id: 'isometric_cutaway',
    label: 'Isometric (Roof Off)',
    shortLabel: 'Isometric',
    description: 'High 45° front-left cutaway inspecting rooms & furniture',
    position: [-6.6, 8.8, 5.4],
    target: [3.1, 0.9, -4.8],
    roofOff: true,
    orthographic: false,
  },
  {
    id: 'floor_plan',
    label: 'Floor Plan (Roof Off)',
    shortLabel: 'Floor Plan',
    description: 'Top-down orthographic 3D floor plan cutaway',
    position: [3.0, 18.0, -5.0],
    target: [3.0, 0.0, -5.0],
    roofOff: true,
    orthographic: true,
    orthoSize: 6.4,
    up: [0, 0, -1],
  },
  {
    id: 'right_side',
    label: 'Right Side',
    shortLabel: 'Right Side',
    description: 'Side elevation displaying 3° roof slope & 10.00 m length',
    position: [16.5, 1.85, -5.0],
    target: [3.0, 1.75, -5.0],
    roofOff: false,
    orthographic: true,
    orthoSize: 4.3,
  },
  {
    id: 'carport',
    label: 'Carport',
    shortLabel: 'Carport',
    description: 'Close-up of the 3.00 × 4.60 m parking bay & entry',
    position: [-1.45, 1.55, 4.35],
    target: [1.65, 1.2, -2.6],
    roofOff: false,
    orthographic: false,
  },
];

export const TIME_OF_DAY_PRESETS: Record<TimeOfDayId, TimeOfDayConfig> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    defaultAzimuth: 230, // Crisp warm-white sunlit angle illuminating front facade & right side
    sunElevationDeg: 28,
    sunColor: '#FFF5E4',
    sunIntensity: 2.35,
    hemiSky: '#CBE2F9',
    hemiGround: '#8B8478',
    hemiIntensity: 0.85,
    skyTop: '#5690CA',
    skyHorizon: '#E4EFF9',
    fogColor: '#DCE8F4',
    exposure: 1.06,
    defaultExteriorLights: false,
  },
  noon: {
    id: 'noon',
    label: 'Noon',
    defaultAzimuth: 195,
    sunElevationDeg: 70,
    sunColor: '#FFFFFF',
    sunIntensity: 2.55,
    hemiSky: '#B2D5F7',
    hemiGround: '#989185',
    hemiIntensity: 0.92,
    skyTop: '#3E7EC4',
    skyHorizon: '#D4E6F6',
    fogColor: '#CEE2F3',
    exposure: 1.02,
    defaultExteriorLights: false,
  },
  afternoon: {
    id: 'afternoon',
    label: 'Afternoon',
    defaultAzimuth: 220, // Golden hour casting soft long shadows across enlarged wood slats & windows
    sunElevationDeg: 20,
    sunColor: '#FFD19A',
    sunIntensity: 2.45,
    hemiSky: '#EED0B5',
    hemiGround: '#6B6054',
    hemiIntensity: 0.72,
    skyTop: '#4A6E9C',
    skyHorizon: '#F0CAA8',
    fogColor: '#DEC0A5',
    exposure: 1.08,
    defaultExteriorLights: true,
  },
  night: {
    id: 'night',
    label: 'Night',
    defaultAzimuth: 300,
    sunElevationDeg: 25,
    sunColor: '#7B98C8',
    sunIntensity: 0.42,
    hemiSky: '#212E48',
    hemiGround: '#171A20',
    hemiIntensity: 0.34,
    skyTop: '#0A101C',
    skyHorizon: '#1D2940',
    fogColor: '#182235',
    exposure: 1.04,
    defaultExteriorLights: true,
  },
};

export const ROOM_ANNOTATIONS: RoomAnnotation[] = [
  {
    id: 'carport',
    name: 'Carport',
    dimensions: '3.00 × 4.60 m',
    elevation: '-0.10 m',
    worldPos: [1.5, 0.35, -2.3],
  },
  {
    id: 'living',
    name: 'Living Room',
    dimensions: '3.00 × 3.20 m',
    elevation: '±0.00 m',
    worldPos: [1.5, 0.45, -6.2],
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    dimensions: '3.00 × 2.20 m',
    elevation: '±0.00 m',
    worldPos: [1.5, 0.45, -8.9],
  },
  {
    id: 'bedroom1',
    name: 'Bedroom 1',
    dimensions: '3.00 × 2.80 m',
    elevation: '±0.00 m',
    worldPos: [4.5, 0.45, -1.4],
  },
  {
    id: 'bedroom2',
    name: 'Bedroom 2',
    dimensions: '3.00 × 2.70 m',
    elevation: '±0.00 m',
    worldPos: [4.5, 0.45, -4.15],
  },
  {
    id: 'bedroom3',
    name: 'Bedroom 3',
    dimensions: '3.00 × 2.70 m',
    elevation: '±0.00 m',
    worldPos: [4.5, 0.45, -6.85],
  },
  {
    id: 'corridor',
    name: 'Service',
    dimensions: '1.50 × 1.80 m',
    elevation: '±0.00 m',
    worldPos: [3.75, 0.45, -9.1],
  },
  {
    id: 'toilet',
    name: 'Toilet',
    dimensions: '1.50 × 1.80 m',
    elevation: '-0.05 m',
    worldPos: [5.25, 0.45, -9.1],
  },
];
