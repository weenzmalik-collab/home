import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  CameraPresetId,
  ProjectedRoomLabel,
  ROOM_ANNOTATIONS,
  TIME_OF_DAY_PRESETS,
  TimeOfDayId,
} from '../types/viewer';
import { createHouseMaterialPalette, HouseMaterialPalette } from './materials';
import { buildHouseModel, BuiltHouseRefs } from './houseBuilder';

export interface SceneControllerCallbacks {
  onRoomLabelsUpdate?: (labels: ProjectedRoomLabel[]) => void;
  onWebGLContextLost?: () => void;
}

// Pre-allocated scratch vectors (zero GC in render loop)
const _vecProj = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _targetUp = new THREE.Vector3(0, 1, 0);
const _sunColor = new THREE.Color();
const _skyTop = new THREE.Color();
const _skyHorizon = new THREE.Color();
const _fogColor = new THREE.Color();
const _hemiSky = new THREE.Color();
const _hemiGround = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createSkyDome(): {
  mesh: THREE.Mesh;
  uniforms: {
    topColor: { value: THREE.Color };
    bottomColor: { value: THREE.Color };
  };
} {
  const uniforms = {
    topColor: { value: new THREE.Color('#3C5478') },
    bottomColor: { value: new THREE.Color('#E0AC82') },
  };

  const skyGeo = new THREE.SphereGeometry(68, 28, 16);
  const skyMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos + vec3(0.0, 4.0, 0.0)).y;
        float t = pow(clamp(h, 0.0, 1.0), 0.55);
        gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.name = 'Procedural_SkyDome';
  return { mesh, uniforms };
}

export class HouseSceneController {
  private container: HTMLElement;
  private callbacks: SceneControllerCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private perspCamera: THREE.PerspectiveCamera;
  private orthoCamera: THREE.OrthographicCamera;
  private activeCamera: THREE.PerspectiveCamera | THREE.OrthographicCamera;
  private controls: OrbitControls;

  private mats: HouseMaterialPalette;
  private house: BuiltHouseRefs;
  private sky: ReturnType<typeof createSkyDome>;

  // Lighting rig
  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private cutawayFillLight: THREE.DirectionalLight;
  private exteriorPointLights: THREE.PointLight[] = [];
  private interiorPointLights: THREE.PointLight[] = [];
  private envTexture: THREE.Texture | null = null;

  // Animation & state
  private roofOffTarget = false;
  private roofOffProgress = 0; // 0 = visible, 1 = hidden
  private timeOfDay: TimeOfDayId = 'morning';
  private sunAzimuthDeg = TIME_OF_DAY_PRESETS.morning.defaultAzimuth;
  private exteriorLightsOn = false;
  private showRoomLabels = false;
  private showCar = true;

  // Camera transition state
  private camAnimating = false;
  private targetOrthoSize = 6.4;
  private currentOrthoSize = 6.4;
  private isOrthographicMode = false;

  // On-demand / software WebGL paced rendering state
  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private disposed = false;
  private lastFrameTime = performance.now();
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: SceneControllerCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const aspect = width / height;

    // 1. Renderer with ACES Filmic & PCF Soft Shadow Mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // WebGL context loss safety
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);

    // 2. Scene, Environment & Procedural Sky Dome
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#DCE8F4');
    this.scene.fog = new THREE.FogExp2('#DCE8F4', 0.01);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.68;
    pmrem.dispose();

    this.sky = createSkyDome();
    this.scene.add(this.sky.mesh);

    // 3. Cameras (Perspective + Orthographic)
    this.perspCamera = new THREE.PerspectiveCamera(42, aspect, 0.1, 140);
    this.orthoCamera = new THREE.OrthographicCamera(
      -this.currentOrthoSize * aspect,
      this.currentOrthoSize * aspect,
      this.currentOrthoSize,
      -this.currentOrthoSize,
      0.1,
      140
    );
    this.activeCamera = this.perspCamera;

    // 4. OrbitControls (full touch orbit, pan, pinch-to-zoom)
    this.controls = new OrbitControls(this.activeCamera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.075;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enableRotate = true;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 36.0;
    this.controls.maxPolarAngle = Math.PI * 0.492; // Never clip below ground plane
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    this.controls.addEventListener('start', this.handleControlsStart);
    this.controls.addEventListener('change', this.handleControlsChange);

    // 5. Materials & Exact 6x10 m House Geometry
    this.mats = createHouseMaterialPalette(this.renderer, this.isSoftwareGl);
    this.house = buildHouseModel(this.mats);
    this.scene.add(this.house.root);

    // 6. Lighting Rig (Key Sun + Cool/Warm Hemisphere + Cutaway Fill + 3000K Downlights + Interior Lights)
    this.hemiLight = new THREE.HemisphereLight('#E6B995', '#3E3630', 0.65);
    this.hemiLight.position.set(3, 25, -5);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#FFC88A', 2.55);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 52;
    this.sunLight.shadow.camera.left = -12;
    this.sunLight.shadow.camera.right = 12;
    this.sunLight.shadow.camera.top = 12;
    this.sunLight.shadow.camera.bottom = -12;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.sunLight.shadow.radius = 2.5;
    this.sunLight.target.position.set(3.0, 0.8, -5.0);
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Soft top-down shadowless fill light that activates gently when Roof Off is active so interiors read clearly
    this.cutawayFillLight = new THREE.DirectionalLight('#F4F6FA', 0.0);
    this.cutawayFillLight.position.set(3.0, 18.0, -4.0);
    this.cutawayFillLight.target.position.set(3.0, 0.0, -5.0);
    this.scene.add(this.cutawayFillLight);
    this.scene.add(this.cutawayFillLight.target);

    // 3000K Warm LED Downlights (2 front overhang + 4 carport ceiling)
    const warm3000K = '#FFB96A';
    for (const pos of this.house.overhangLightPositions) {
      const pl = new THREE.PointLight(warm3000K, 0, 7.5, 1.8);
      pl.position.copy(pos);
      this.scene.add(pl);
      this.exteriorPointLights.push(pl);
    }
    for (const pos of this.house.carportLightPositions) {
      const pl = new THREE.PointLight(warm3000K, 0, 6.0, 1.8);
      pl.position.copy(pos);
      this.scene.add(pl);
      this.exteriorPointLights.push(pl);
    }

    // Soft interior room lights (illuminated at Night & gently boosted in Roof Off cutaway)
    for (const pos of this.house.interiorLightPositions) {
      const pl = new THREE.PointLight('#FFCC8A', 0, 6.5, 1.7);
      pl.position.copy(pos);
      this.scene.add(pl);
      this.interiorPointLights.push(pl);
    }

    // 7. Apply default preset ("3/4 Exterior") & initial Afternoon golden-hour lighting
    this.applyCameraPreset('exterior_34', true);
    this.applyLighting();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.activeCamera);
    }

    // Responsive ResizeObserver
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // Kick initial render
    this.requestRender();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onWebGLContextLost?.();
  };

  private handleControlsStart = () => {
    // Cancel scripted camera lerp immediately so controls never fight user gestures
    this.camAnimating = false;
  };

  private handleControlsChange = () => {
    this.requestRender();
  };

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const aspect = width / height;

    this.perspCamera.aspect = aspect;
    this.perspCamera.updateProjectionMatrix();

    this.updateOrthoFrustum(aspect);
    this.renderer.setSize(width, height);
    this.requestRender();
  }

  private updateOrthoFrustum(aspect: number) {
    const s = this.currentOrthoSize;
    this.orthoCamera.left = -s * aspect;
    this.orthoCamera.right = s * aspect;
    this.orthoCamera.top = s;
    this.orthoCamera.bottom = -s;
    this.orthoCamera.updateProjectionMatrix();
  }

  public setRoofOff(roofOff: boolean) {
    this.roofOffTarget = roofOff;
    this.updateLightsIntensity();
    this.requestRender();
  }

  public setTimeOfDay(presetId: TimeOfDayId) {
    this.timeOfDay = presetId;
    const cfg = TIME_OF_DAY_PRESETS[presetId];
    this.sunAzimuthDeg = cfg.defaultAzimuth;
    this.exteriorLightsOn = cfg.defaultExteriorLights;
    this.applyLighting();
    this.requestRender();
  }

  public setSunAzimuth(azimuthDeg: number) {
    this.sunAzimuthDeg = azimuthDeg;
    this.updateSunPosition();
    this.requestRender();
  }

  public setExteriorLights(enabled: boolean) {
    this.exteriorLightsOn = enabled;
    this.updateLightsIntensity();
    this.requestRender();
  }

  public setShowRoomLabels(show: boolean) {
    this.showRoomLabels = show;
    this.requestRender();
  }

  public setShowCar(show: boolean) {
    this.showCar = show;
    this.house.carGroup.visible = show;
    this.requestRender();
  }

  public applyCameraPreset(presetId: CameraPresetId, instant = false) {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const aspect = width / height;

    const wantOrtho = Boolean(preset.orthographic);
    const prevPos = this.activeCamera.position.clone();
    const prevTarget = this.controls.target.clone();

    if (wantOrtho !== this.isOrthographicMode) {
      this.isOrthographicMode = wantOrtho;
      this.activeCamera = wantOrtho ? this.orthoCamera : this.perspCamera;
      this.activeCamera.position.copy(prevPos);
      this.controls.object = this.activeCamera;
      this.controls.target.copy(prevTarget);
    }

    _targetPos.set(...preset.position);
    _targetLook.set(...preset.target);
    if (preset.up) {
      _targetUp.set(...preset.up);
    } else {
      _targetUp.set(0, 1, 0);
    }

    if (wantOrtho && preset.orthoSize) {
      this.targetOrthoSize = preset.orthoSize;
      // Scale ortho frustum slightly wider on narrow mobile screens so full 6x10m house stays framed
      if (aspect < 0.85) {
        this.targetOrthoSize = preset.orthoSize * (0.95 / aspect);
      }
      if (instant) {
        this.currentOrthoSize = this.targetOrthoSize;
        this.orthoCamera.zoom = 1;
        this.updateOrthoFrustum(aspect);
      } else {
        this.orthoCamera.zoom = 1;
      }
    }

    // Allow straight top-down without gimbal lock by adjusting maxPolarAngle cleanly
    this.controls.minPolarAngle = 0.0;
    this.controls.maxPolarAngle = Math.PI * 0.492;

    if (instant || this.isSoftwareGl) {
      this.activeCamera.up.copy(_targetUp);
      this.activeCamera.position.copy(_targetPos);
      this.controls.target.copy(_targetLook);
      this.currentOrthoSize = this.targetOrthoSize;
      if (this.isOrthographicMode) this.updateOrthoFrustum(aspect);
      this.activeCamera.lookAt(this.controls.target);
      this.controls.update();
      this.camAnimating = false;
    } else {
      this.camAnimating = true;
    }

    // Automatically apply roof visibility required by preset
    this.roofOffTarget = preset.roofOff;
    if (instant) {
      this.roofOffProgress = preset.roofOff ? 1 : 0;
      this.applyRoofVisualState(this.roofOffProgress);
    }
    this.updateLightsIntensity();
    this.requestRender();
  }

  private applyLighting() {
    const cfg = TIME_OF_DAY_PRESETS[this.timeOfDay];

    _sunColor.set(cfg.sunColor);
    this.sunLight.color.copy(_sunColor);
    this.sunLight.intensity = cfg.sunIntensity;

    _hemiSky.set(cfg.hemiSky);
    _hemiGround.set(cfg.hemiGround);
    this.hemiLight.color.copy(_hemiSky);
    this.hemiLight.groundColor.copy(_hemiGround);
    this.hemiLight.intensity = cfg.hemiIntensity;

    _skyTop.set(cfg.skyTop);
    _skyHorizon.set(cfg.skyHorizon);
    this.sky.uniforms.topColor.value.copy(_skyTop);
    this.sky.uniforms.bottomColor.value.copy(_skyHorizon);

    _fogColor.set(cfg.fogColor);
    this.scene.background = _fogColor.clone();
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(_fogColor);
      this.scene.fog.density = this.timeOfDay === 'night' ? 0.016 : 0.012;
    }

    this.scene.environmentIntensity = this.timeOfDay === 'night' ? 0.25 : 0.68;
    this.renderer.toneMappingExposure = cfg.exposure;

    this.updateSunPosition();
    this.updateLightsIntensity();
  }

  private updateSunPosition() {
    const cfg = TIME_OF_DAY_PRESETS[this.timeOfDay];
    const azRad = THREE.MathUtils.degToRad(this.sunAzimuthDeg);
    const elRad = THREE.MathUtils.degToRad(cfg.sunElevationDeg);
    const radius = 22;

    const horiz = Math.cos(elRad) * radius;
    const x = 3.0 + Math.sin(azRad) * horiz;
    const y = Math.sin(elRad) * radius;
    const z = -5.0 - Math.cos(azRad) * horiz;

    this.sunLight.position.set(x, Math.max(y, 2.5), z);
  }

  private updateLightsIntensity() {
    const isNight = this.timeOfDay === 'night';
    const isAfternoon = this.timeOfDay === 'afternoon';
    const extOn = this.exteriorLightsOn;

    // 3000K exterior LED downlights (stronger in Night, warm accent in Afternoon, off when toggled OFF)
    const extIntensity = extOn ? (isNight ? 3.8 : isAfternoon ? 1.85 : 1.1) : 0;
    for (let i = 0; i < this.exteriorPointLights.length; i++) {
      // Slightly soften the 4 carport ceiling lights compared to overhang wash
      const factor = i < 2 ? 1.0 : 0.72;
      this.exteriorPointLights[i].intensity = extIntensity * factor;
    }
    this.mats.downlightEmissive.emissiveIntensity = extOn
      ? isNight
        ? 3.2
        : 1.6
      : 0.05;

    // Soft interior lighting: illuminated at Night (especially visible through windows & when Roof Off is active)
    const intIntensity = isNight
      ? this.roofOffTarget
        ? 2.2
        : 1.35
      : this.roofOffTarget
        ? 0.45
        : extOn
          ? 0.65
          : 0.0;
    for (const pl of this.interiorPointLights) {
      pl.intensity = intIntensity;
    }
    this.mats.interiorLampEmissive.emissiveIntensity =
      isNight || extOn ? 1.9 : 0.15;

    // Gentle cutaway shadowless fill so interior rooms are cleanly readable when Roof Off is active
    this.cutawayFillLight.intensity = this.roofOffTarget
      ? isNight
        ? 0.45
        : 0.65
      : 0.0;
  }

  private applyRoofVisualState(progress: number) {
    // progress: 0 = fully closed (roof visible), 1 = fully hidden (roof cutaway)
    const p = THREE.MathUtils.clamp(progress, 0, 1);

    // Smooth cubic ease for lift & subtle scale retraction
    const eased = p * p * (3 - 2 * p);
    this.house.roofGroup.position.y = eased * 1.95;
    const scaleXZ = 1 - eased * 0.04;
    this.house.roofGroup.scale.set(scaleXZ, 1 - eased * 0.12, scaleXZ);
    this.house.roofGroup.visible = p < 0.96;

    // Show clean solid dark wall section caps immediately as roof lifts off
    this.house.wallCapsGroup.visible = p > 0.12;
  }

  private projectRoomLabels() {
    if (!this.callbacks.onRoomLabelsUpdate) return;
    if (!this.showRoomLabels) {
      this.callbacks.onRoomLabelsUpdate([]);
      return;
    }

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const results: ProjectedRoomLabel[] = [];

    for (const room of ROOM_ANNOTATIONS) {
      _vecProj.set(...room.worldPos);
      _vecProj.project(this.activeCamera);

      const inFront = _vecProj.z < 1.0 && _vecProj.z > -1.0;
      const sx = (_vecProj.x * 0.5 + 0.5) * width;
      const sy = (-_vecProj.y * 0.5 + 0.5) * height;
      const onScreen = sx > 24 && sx < width - 24 && sy > 48 && sy < height - 80;

      results.push({
        id: room.id,
        name: room.name,
        dimensions: room.dimensions,
        elevation: room.elevation,
        x: sx,
        y: sy,
        visible: inFront && onScreen,
      });
    }
    this.callbacks.onRoomLabelsUpdate(results);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  public requestRender() {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame((now) => {
      if (this.disposed) return;
      this.renderDirty = false;
      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;

      let needsMoreFrames = false;

      // 1. Advance smooth Roof Cutaway transition
      const roofGoal = this.roofOffTarget ? 1 : 0;
      if (Math.abs(this.roofOffProgress - roofGoal) > 0.002) {
        if (this.isSoftwareGl) {
          this.roofOffProgress = roofGoal;
        } else {
          this.roofOffProgress = THREE.MathUtils.damp(
            this.roofOffProgress,
            roofGoal,
            7.5,
            dt
          );
          needsMoreFrames = true;
        }
        this.applyRoofVisualState(this.roofOffProgress);
      } else if (this.roofOffProgress !== roofGoal) {
        this.roofOffProgress = roofGoal;
        this.applyRoofVisualState(this.roofOffProgress);
      }

      // 2. Advance smooth Camera Preset transition
      if (this.camAnimating) {
        const lambda = 6.5;
        this.activeCamera.position.x = THREE.MathUtils.damp(
          this.activeCamera.position.x,
          _targetPos.x,
          lambda,
          dt
        );
        this.activeCamera.position.y = THREE.MathUtils.damp(
          this.activeCamera.position.y,
          _targetPos.y,
          lambda,
          dt
        );
        this.activeCamera.position.z = THREE.MathUtils.damp(
          this.activeCamera.position.z,
          _targetPos.z,
          lambda,
          dt
        );

        this.controls.target.x = THREE.MathUtils.damp(
          this.controls.target.x,
          _targetLook.x,
          lambda,
          dt
        );
        this.controls.target.y = THREE.MathUtils.damp(
          this.controls.target.y,
          _targetLook.y,
          lambda,
          dt
        );
        this.controls.target.z = THREE.MathUtils.damp(
          this.controls.target.z,
          _targetLook.z,
          lambda,
          dt
        );

        this.activeCamera.up.x = THREE.MathUtils.damp(
          this.activeCamera.up.x,
          _targetUp.x,
          lambda,
          dt
        );
        this.activeCamera.up.y = THREE.MathUtils.damp(
          this.activeCamera.up.y,
          _targetUp.y,
          lambda,
          dt
        );
        this.activeCamera.up.z = THREE.MathUtils.damp(
          this.activeCamera.up.z,
          _targetUp.z,
          lambda,
          dt
        );
        this.activeCamera.up.normalize();

        if (this.isOrthographicMode) {
          this.currentOrthoSize = THREE.MathUtils.damp(
            this.currentOrthoSize,
            this.targetOrthoSize,
            lambda,
            dt
          );
          const aspect =
            Math.max(this.container.clientWidth, 1) /
            Math.max(this.container.clientHeight, 1);
          this.updateOrthoFrustum(aspect);
        }

        const posDist = this.activeCamera.position.distanceTo(_targetPos);
        const tgtDist = this.controls.target.distanceTo(_targetLook);
        if (posDist < 0.015 && tgtDist < 0.015) {
          this.activeCamera.position.copy(_targetPos);
          this.controls.target.copy(_targetLook);
          this.activeCamera.up.copy(_targetUp);
          this.camAnimating = false;
        } else {
          needsMoreFrames = true;
        }
      }

      // 3. Update OrbitControls damping
      const controlsMoved = this.controls.update();
      if (controlsMoved && !this.isSoftwareGl) {
        needsMoreFrames = true;
      }

      // 4. Render frame & project 2D room labels
      this.renderer.render(this.scene, this.activeCamera);
      this.projectRoomLabels();

      const done = () => {
        this.renderBusy = false;
        if (!this.disposed && (this.renderDirty || needsMoreFrames)) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    this.controls.removeEventListener('start', this.handleControlsStart);
    this.controls.removeEventListener('change', this.handleControlsChange);
    this.controls.dispose();
    this.renderer.domElement.removeEventListener(
      'webglcontextlost',
      this.handleContextLost
    );

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
      }
    });
    this.mats.dispose();
    this.envTexture?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
