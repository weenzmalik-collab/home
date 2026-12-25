import * as THREE from 'three';
import { HouseMaterialPalette } from './materials';
import {
  buildBedroomsFurniture,
  buildKitchenFurniture,
  buildLivingRoomFurniture,
  buildParkedSedan,
  buildToiletAndServiceFurniture,
  buildTropicalLandscaping,
} from './furniture';

export interface BuiltHouseRefs {
  root: THREE.Group;
  roofGroup: THREE.Group;
  wallCapsGroup: THREE.Group;
  carGroup: THREE.Group;
  overhangLightPositions: THREE.Vector3[];
  carportLightPositions: THREE.Vector3[];
  interiorLightPositions: THREE.Vector3[];
}

const WALL_T = 0.15;

function createTiledFloor(
  w: number,
  h: number,
  d: number,
  mat: THREE.MeshStandardMaterial,
  tileUnitMeters: number
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const cloned = mat.clone();
  if (cloned.map) {
    cloned.map = cloned.map.clone();
    cloned.map.needsUpdate = true;
    cloned.map.repeat.set(w / tileUnitMeters, d / tileUnitMeters);
  }
  const mesh = new THREE.Mesh(geo, cloned);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}

/**
 * Builds the 6.00 m x 10.00 m Modern Minimalist Tropical House in a bright
 * warm-white, stone-greige & honey-teak palette with oversized windows and
 * crisp architectural craftsmanship (tali air grooves, sills, wood soffit,
 * sconce lighting, house number plaque, pebble planters, and stepping stones).
 */
export function buildHouseModel(mats: HouseMaterialPalette): BuiltHouseRefs {
  const root = new THREE.Group();
  root.name = 'House_Minimalis_6x10';

  const structureGroup = new THREE.Group();
  structureGroup.name = 'Group_Walls_Floors';
  root.add(structureGroup);

  const wallCapsGroup = new THREE.Group();
  wallCapsGroup.name = 'Group_Wall_Section_Caps';
  wallCapsGroup.visible = false;
  root.add(wallCapsGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'Group_Roof_Ceiling';
  root.add(roofGroup);

  const overhangLightPositions: THREE.Vector3[] = [];
  const carportLightPositions: THREE.Vector3[] = [];
  const interiorLightPositions: THREE.Vector3[] = [
    new THREE.Vector3(1.5, 2.55, -6.2), // Living Room
    new THREE.Vector3(1.5, 2.55, -8.9), // Kitchen
    new THREE.Vector3(4.5, 2.55, -1.4), // Bedroom 1
    new THREE.Vector3(4.5, 2.55, -4.15), // Bedroom 2
    new THREE.Vector3(4.5, 2.55, -6.85), // Bedroom 3
    new THREE.Vector3(5.2, 2.35, -9.1), // Toilet
  ];

  function addWall(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    y1: number,
    y2: number,
    material: THREE.Material | THREE.Material[],
    capTop = true
  ) {
    const w = Math.abs(x2 - x1);
    const d = Math.abs(z2 - z1);
    const h = y2 - y1;
    if (w <= 0.001 || d <= 0.001 || h <= 0.001) return;

    const cx = (x1 + x2) * 0.5;
    const cy = (y1 + y2) * 0.5;
    const cz = (z1 + z2) * 0.5;

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    structureGroup.add(mesh);

    if (capTop && Math.abs(y2 - 3.0) < 0.05) {
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.004, 0.018, d + 0.004),
        mats.wallSectionCap
      );
      cap.position.set(cx, y2 + 0.007, cz);
      cap.receiveShadow = true;
      wallCapsGroup.add(cap);
    }
  }

  /**
   * Subtle recessed horizontal plaster groove ("tali air") for modern tropical facade realism
   */
  function addGroove(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number
  ) {
    const g = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      mats.facadeGroove
    );
    g.position.set(x, y, z);
    g.receiveShadow = true;
    structureGroup.add(g);
  }

  /**
   * Oversized detailed architectural aluminum window with projecting sill,
   * deep outer casing, multi-pane mullions, sliding track bars, louvers/canopy & sheer curtains
   */
  function addWindow(
    cx: number,
    cy: number,
    cz: number,
    width: number,
    height: number,
    depth: number,
    orientation: 'front' | 'right' | 'rear',
    splitPanes = 2,
    options: {
      withRainCanopy?: boolean;
      withCurtains?: boolean;
      withHorizontalTransom?: boolean;
      withSill?: boolean;
      withSideLouvers?: boolean;
    } = {}
  ) {
    const {
      withRainCanopy = false,
      withCurtains = false,
      withHorizontalTransom = false,
      withSill = true,
      withSideLouvers = false,
    } = options;

    const winGroup = new THREE.Group();
    winGroup.position.set(cx, cy, cz);
    if (orientation === 'right') winGroup.rotation.y = Math.PI / 2;
    if (orientation === 'rear') winGroup.rotation.y = Math.PI;

    const frameT = 0.052;
    const outerD = depth + 0.03;

    // Outer bronze-charcoal extruded frame perimeter
    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.02, frameT, outerD),
      mats.matteBlackMetal
    );
    topBar.position.y = height / 2 - frameT / 2;
    topBar.castShadow = true;
    winGroup.add(topBar);

    const botBar = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.02, frameT, outerD),
      mats.matteBlackMetal
    );
    botBar.position.y = -height / 2 + frameT / 2;
    botBar.castShadow = true;
    winGroup.add(botBar);

    for (const side of [-1, 1]) {
      const jamb = new THREE.Mesh(
        new THREE.BoxGeometry(frameT, height, outerD),
        mats.matteBlackMetal
      );
      jamb.position.x = side * (width / 2 - frameT / 2);
      jamb.castShadow = true;
      winGroup.add(jamb);
    }

    // Inner sliding/casement sash mullions
    const innerW = width - frameT * 2;
    const innerH = height - frameT * 2;
    if (splitPanes >= 2) {
      for (let i = 1; i < splitPanes; i++) {
        const mx = -innerW / 2 + (innerW / splitPanes) * i;
        const mullion = new THREE.Mesh(
          new THREE.BoxGeometry(0.042, innerH, depth * 0.88),
          mats.matteBlackMetal
        );
        mullion.position.set(mx, 0, i % 2 === 0 ? 0.012 : -0.012);
        mullion.castShadow = true;
        winGroup.add(mullion);
      }

      // Slim vertical sliding latch handle on inner frame
      const latch = new THREE.Mesh(
        new THREE.BoxGeometry(0.016, 0.16, 0.025),
        mats.satinBrass
      );
      latch.position.set(-innerW / 2 + innerW / splitPanes + 0.032, -0.05, 0.042);
      winGroup.add(latch);
    }

    // Optional upper horizontal transom bar (gives tall modern architectural proportion)
    if (withHorizontalTransom) {
      const ty = height * 0.24;
      const transom = new THREE.Mesh(
        new THREE.BoxGeometry(innerW, 0.036, depth * 0.9),
        mats.matteBlackMetal
      );
      transom.position.set(0, ty, 0.008);
      transom.castShadow = true;
      winGroup.add(transom);
    }

    // Clear sky-reflective glass pane
    const pane = new THREE.Mesh(
      new THREE.BoxGeometry(innerW + 0.01, innerH + 0.01, 0.016),
      mats.glass
    );
    pane.renderOrder = 2;
    winGroup.add(pane);

    // Subtle interior pleated sheer linen curtains
    if (withCurtains) {
      const cWidth = width * 0.22;
      const pleats = 4;
      const pW = cWidth / pleats;
      for (const side of [-1, 1]) {
        for (let p = 0; p < pleats; p++) {
          const offsetX =
            side * (width / 2 - frameT - pW * (p + 0.5) - 0.02);
          const pleat = new THREE.Mesh(
            new THREE.CylinderGeometry(pW * 0.42, pW * 0.46, height - 0.06, 8),
            mats.curtain
          );
          pleat.scale.set(1.0, 1.0, 0.65);
          pleat.position.set(
            offsetX,
            0,
            -depth * 0.65 + (p % 2 === 0 ? 0.015 : -0.015)
          );
          winGroup.add(pleat);
        }
      }
      // Subtle curtain rod
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, width + 0.14, 10),
        mats.matteBlackMetal
      );
      rod.rotation.z = Math.PI / 2;
      rod.position.set(0, height / 2 - 0.02, -depth * 0.65);
      winGroup.add(rod);
    }

    // Projecting light stone/concrete window sill ledge
    if (withSill) {
      const sill = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.14, 0.055, depth + 0.16),
        mats.concreteCurb
      );
      sill.position.set(0, -height / 2 - 0.022, 0.055);
      sill.castShadow = true;
      sill.receiveShadow = true;
      winGroup.add(sill);
    }

    // Sleek exterior metal rain canopy hood with underside wood strip accent
    if (withRainCanopy) {
      const hood = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.24, 0.055, 0.4),
        mats.matteBlackMetal
      );
      hood.position.set(0, height / 2 + 0.045, depth / 2 + 0.17);
      hood.castShadow = true;
      hood.receiveShadow = true;
      winGroup.add(hood);

      const hoodSoffit = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.16, 0.016, 0.34),
        mats.soffitWood
      );
      hoodSoffit.position.set(0, height / 2 + 0.014, depth / 2 + 0.16);
      winGroup.add(hoodSoffit);
    }

    // Optional delicate vertical wood side louver fin (for tall rear/side windows)
    if (withSideLouvers) {
      for (const side of [-1, 1]) {
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.032, height + 0.08, 0.16),
          mats.woodSlat
        );
        fin.position.set(side * (width / 2 + 0.05), 0.02, depth / 2 + 0.06);
        fin.castShadow = true;
        winGroup.add(fin);
      }
    }

    structureGroup.add(winGroup);
  }

  /**
   * Architectural door builder with recessed casing, optional vertical glass vision strip,
   * and satin-brass long pull handle.
   */
  function addDoor(
    cx: number,
    floorY: number,
    cz: number,
    width: number,
    height: number,
    orientation: 'front' | 'left' | 'right',
    leafMat: THREE.Material,
    openAngleRad = 0,
    isMainEntry = false
  ) {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(cx, floorY, cz);
    if (orientation === 'left') doorGroup.rotation.y = Math.PI / 2;
    if (orientation === 'right') doorGroup.rotation.y = -Math.PI / 2;

    const frameT = 0.05;
    const depth = WALL_T + 0.02;

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.02, frameT, depth),
      mats.matteBlackMetal
    );
    head.position.y = height - frameT / 2;
    doorGroup.add(head);

    for (const side of [-1, 1]) {
      const jamb = new THREE.Mesh(
        new THREE.BoxGeometry(frameT, height, depth),
        mats.matteBlackMetal
      );
      jamb.position.set(side * (width / 2 - frameT / 2), height / 2, 0);
      doorGroup.add(jamb);
    }

    const hinge = new THREE.Group();
    hinge.position.set(-width / 2 + frameT, 0, 0);
    hinge.rotation.y = openAngleRad;

    const leafW = width - frameT * 2;
    const leafH = height - frameT - 0.01;
    const leaf = new THREE.Mesh(
      new THREE.BoxGeometry(leafW, leafH, 0.048),
      leafMat
    );
    leaf.position.set(leafW / 2, leafH / 2 + 0.005, 0);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    hinge.add(leaf);

    if (isMainEntry) {
      // Vertical decorative timber groove slats on main entry door + glass sidelight strip
      for (let i = 0; i < 4; i++) {
        const rib = new THREE.Mesh(
          new THREE.BoxGeometry(0.018, leafH - 0.08, 0.056),
          mats.darkOak
        );
        rib.position.set(0.16 + i * 0.075, leafH / 2 + 0.005, 0);
        hinge.add(rib);
      }
      const glassStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, leafH - 0.34, 0.054),
        mats.glass
      );
      glassStrip.position.set(leafW - 0.24, leafH / 2 + 0.02, 0);
      hinge.add(glassStrip);

      // Long satin-brass vertical architectural pull handle
      const pull = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.92, 12),
        mats.satinBrass
      );
      pull.position.set(leafW - 0.1, 1.12, 0.055);
      hinge.add(pull);
      for (const py of [0.76, 1.48]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.009, 0.009, 0.06, 8),
          mats.satinBrass
        );
        post.rotation.x = Math.PI / 2;
        post.position.set(leafW - 0.1, py, 0.028);
        hinge.add(post);
      }
    } else {
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, 0.28, 0.08),
        mats.satinBrass
      );
      handle.position.set(leafW - 0.09, 1.02, 0);
      hinge.add(handle);
    }

    doorGroup.add(hinge);
    structureGroup.add(doorGroup);
  }

  // =========================================================================
  // 1. FLOORS & ELEVATIONS (Exact 1:1 meters)
  // =========================================================================

  // Carport floor: X 0.00..3.00, Z 0.00..-4.60, top at y = -0.10 (40x40 cm warm sandstone tiles)
  const carportFloor = createTiledFloor(3.0, 0.14, 4.6, mats.carportTile, 0.8);
  carportFloor.position.set(1.5, -0.17, -2.3);
  structureGroup.add(carportFloor);

  // Subtle decorative light concrete grass-joint border framing carport floor
  const carportBorder = new THREE.Mesh(
    new THREE.BoxGeometry(3.02, 0.014, 0.14),
    mats.concreteCurb
  );
  carportBorder.position.set(1.5, -0.098, 0.05);
  carportBorder.receiveShadow = true;
  structureGroup.add(carportBorder);

  // Left interior floor (Living Room + Kitchen): top y = 0.00 (60x60 cm ivory marble porcelain)
  const leftInteriorFloor = createTiledFloor(3.0, 0.16, 5.4, mats.interiorTile, 1.2);
  leftInteriorFloor.position.set(1.5, -0.08, -7.3);
  structureGroup.add(leftInteriorFloor);

  // Right bedrooms floor (Bedrooms 1, 2, 3): top y = 0.00
  const rightBedroomsFloor = createTiledFloor(3.0, 0.16, 8.2, mats.interiorTile, 1.2);
  rightBedroomsFloor.position.set(4.5, -0.08, -4.1);
  structureGroup.add(rightBedroomsFloor);

  // Rear Service Corridor floor: top y = 0.00
  const serviceFloor = createTiledFloor(1.5, 0.16, 1.8, mats.interiorTile, 1.2);
  serviceFloor.position.set(3.75, -0.08, -9.1);
  structureGroup.add(serviceFloor);

  // Toilet floor (stepped down -0.05 m)
  const toiletFloor = createTiledFloor(1.5, 0.12, 1.8, mats.toiletTile, 0.9);
  toiletFloor.position.set(5.25, -0.11, -9.1);
  structureGroup.add(toiletFloor);

  // Subtle interior baseboard skirting strips along key walls for high craft finish
  function addSkirting(x: number, y: number, z: number, w: number, d: number) {
    const sk = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.09, d),
      mats.warmWood
    );
    sk.position.set(x, y + 0.045, z);
    structureGroup.add(sk);
  }
  addSkirting(0.16, 0.0, -7.25, 0.02, 5.2);
  addSkirting(2.91, 0.0, -6.9, 0.02, 2.2);

  // =========================================================================
  // 2. EXTERIOR & INTERIOR WALLS (0.15 m thick, top +3.00 m)
  // =========================================================================

  const leftLivingWallMats = [
    mats.interiorWall,
    mats.charcoalConcrete,
    mats.wallSectionCap,
    mats.charcoalConcrete,
    mats.charcoalConcrete,
    mats.charcoalConcrete,
  ];

  const rightWhiteExtMats = [
    mats.facadeWhite,
    mats.interiorWall,
    mats.wallSectionCap,
    mats.facadeWhite,
    mats.facadeWhite,
    mats.facadeWhite,
  ];

  const rightAccentExtMats = [
    mats.charcoalConcrete,
    mats.interiorWall,
    mats.wallSectionCap,
    mats.charcoalConcrete,
    mats.charcoalConcrete,
    mats.charcoalConcrete,
  ];

  const rightToiletExtMats = [
    mats.facadeWhite,
    mats.toiletWallTile,
    mats.wallSectionCap,
    mats.facadeWhite,
    mats.facadeWhite,
    mats.facadeWhite,
  ];

  const rearWallMats = [
    mats.charcoalConcrete,
    mats.charcoalConcrete,
    mats.wallSectionCap,
    mats.charcoalConcrete,
    mats.interiorWall,
    mats.charcoalConcrete,
  ];

  const rearToiletWallMats = [
    mats.charcoalConcrete,
    mats.charcoalConcrete,
    mats.wallSectionCap,
    mats.charcoalConcrete,
    mats.toiletWallTile,
    mats.charcoalConcrete,
  ];

  const frontBed1Mats = [
    mats.facadeWhite,
    mats.facadeWhite,
    mats.wallSectionCap,
    mats.facadeWhite,
    mats.facadeWhite,
    mats.interiorWall,
  ];

  // --- LEFT EXTERIOR WALL (X 0.00..0.15) ---
  // Carport proud warm stone-greige wing wall (Z +0.34..-4.60)
  addWall(0.0, 0.34, WALL_T, -4.6, -0.15, 3.0, mats.charcoalConcrete, true);
  // Living + Kitchen left wall (Z -4.60..-10.00)
  addWall(0.0, -4.6, WALL_T, -10.0, -0.15, 3.0, leftLivingWallMats, true);
  // Subtle left facade vertical & horizontal plaster reveal grooves
  addGroove(-0.003, 0.9, -2.1, 0.012, 0.02, 4.8);
  addGroove(-0.003, 1.9, -2.1, 0.012, 0.02, 4.8);
  addGroove(-0.003, 0.9, -7.3, 0.012, 0.02, 5.2);
  addGroove(-0.003, 1.9, -7.3, 0.012, 0.02, 5.2);

  // Subtle exterior base plinth trim on front wing walls (moisture protection detail)
  const leftPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 4.98),
    mats.concreteCurb
  );
  leftPlinth.position.set(0.075, -0.04, -2.13);
  leftPlinth.receiveShadow = true;
  structureGroup.add(leftPlinth);

  // --- CARPORT HEADER BEAM (X 0.15..2.74, Z +0.10..-0.30, Y 2.52..2.98) ---
  addWall(WALL_T, 0.1, 2.74, -0.3, 2.52, 2.98, mats.charcoalConcrete, false);
  // Warm wood soffit trim strip tucked under the carport front beam
  const beamWoodTrim = new THREE.Mesh(
    new THREE.BoxGeometry(2.58, 0.03, 0.38),
    mats.soffitWood
  );
  beamWoodTrim.position.set(1.445, 2.51, -0.1);
  structureGroup.add(beamWoodTrim);

  // --- FRONT CENTRAL PIER (X 2.74..3.26, Z +0.22..-0.15, Y -0.15..3.00) ---
  addWall(2.74, 0.22, 3.26, -0.15, -0.15, 3.0, mats.charcoalConcrete, true);
  // Crisp vertical groove reveals along central pier
  addGroove(3.0, 1.0, 0.223, 0.52, 0.018, 0.012);
  addGroove(3.0, 2.0, 0.223, 0.52, 0.018, 0.012);

  // Modern architectural House Number Plaque ("06") & Up/Down LED Wall Sconce on central pier
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 0.024),
    mats.matteBlackMetal
  );
  plaque.position.set(3.0, 1.48, 0.232);
  plaque.castShadow = true;
  structureGroup.add(plaque);
  // Raised brushed-brass numerals bar styling
  const numBar1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.08, 0.012),
    mats.satinBrass
  );
  numBar1.position.set(2.94, 1.48, 0.246);
  structureGroup.add(numBar1);
  const numBar2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.08, 0.012),
    mats.satinBrass
  );
  numBar2.position.set(3.06, 1.48, 0.246);
  structureGroup.add(numBar2);

  // Sleek cylindrical up/down wall sconce lamp above plaque
  const sconceBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.24, 14),
    mats.matteBlackMetal
  );
  sconceBody.position.set(3.0, 2.02, 0.265);
  sconceBody.castShadow = true;
  structureGroup.add(sconceBody);
  for (const ly of [1.895, 2.145]) {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.014, 12),
      mats.downlightEmissive
    );
    lens.position.set(3.0, ly, 0.265);
    structureGroup.add(lens);
  }
  overhangLightPositions.push(new THREE.Vector3(3.0, 2.02, 0.42));

  // --- FRONT FACADE RIGHT — BEDROOM 1 (ENLARGED PANORAMIC WINDOW: 2.16 x 1.85 m, sill +0.45 m) ---
  // Lower apron wall (Y -0.15..0.45) — bright alabaster white
  addWall(3.26, 0.0, 5.85, -0.15, -0.15, 0.45, frontBed1Mats, false);
  // Upper spandrel wall (Y 2.30..3.00) — bright alabaster white
  addWall(3.26, 0.0, 5.85, -0.15, 2.3, 3.0, frontBed1Mats, true);
  // Horizontal plaster groove reveals on front white spandrel
  addGroove(4.56, 2.65, 0.004, 2.58, 0.018, 0.012);

  // Recessed natural honey-teak timber slat walls flanking the enlarged 2.16 m window (X 3.50..5.66)
  addWall(3.26, -0.075, 3.5, -0.15, 0.45, 2.3, mats.lightConcrete, false);
  addWall(5.66, -0.075, 5.85, -0.15, 0.45, 2.3, mats.lightConcrete, false);

  // Tall full-height honey-teak vertical timber slats (#A56F44) beside Bedroom 1 window
  const tallSlatGeo = new THREE.BoxGeometry(0.026, 1.84, 0.052);
  for (let sx = 3.285; sx <= 3.47; sx += 0.045) {
    const slat = new THREE.Mesh(tallSlatGeo, mats.woodSlat);
    slat.position.set(sx, 1.375, -0.036);
    slat.castShadow = true;
    slat.receiveShadow = true;
    structureGroup.add(slat);
  }
  for (let sx = 5.685; sx <= 5.83; sx += 0.045) {
    const slat = new THREE.Mesh(tallSlatGeo, mats.woodSlat);
    slat.position.set(sx, 1.375, -0.036);
    slat.castShadow = true;
    slat.receiveShadow = true;
    structureGroup.add(slat);
  }

  // Enlarged Bedroom 1 Main Front Sliding Window (2.16 m wide x 1.85 m tall, sill +0.45 m, 3-pane + transom)
  addWindow(4.58, 1.375, -0.05, 2.16, 1.85, 0.12, 'front', 3, {
    withCurtains: true,
    withHorizontalTransom: true,
    withSill: true,
  });

  // Subtle decorative teak horizontal louver accent under the right overhang header above Bedroom 1
  const rightWingPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.22, 3.16),
    mats.concreteCurb
  );
  rightWingPlinth.position.set(5.925, -0.04, -1.23);
  rightWingPlinth.receiveShadow = true;
  structureGroup.add(rightWingPlinth);

  // --- RIGHT EXTERIOR WALL (X 5.85..6.00) WITH ENLARGED WINDOWS ---
  // Proud front-right stone-greige fin (Z +0.34..-2.80)
  addWall(5.85, 0.34, 6.0, -2.8, -0.15, 3.0, rightAccentExtMats, true);
  addGroove(6.003, 0.9, -1.23, 0.012, 0.018, 3.12);
  addGroove(6.003, 1.9, -1.23, 0.012, 0.018, 3.12);

  // Bedroom 2 right wall (Z -2.80..-5.50) — ENLARGED window: 1.65 x 1.25 m (sill +0.95 m, head +2.20 m)
  addWall(5.85, -2.8, 6.0, -3.32, -0.15, 3.0, rightWhiteExtMats, true);
  addWall(5.85, -3.32, 6.0, -4.97, -0.15, 0.95, rightWhiteExtMats, false);
  addWall(5.85, -3.32, 6.0, -4.97, 2.2, 3.0, rightWhiteExtMats, true);
  addWall(5.85, -4.97, 6.0, -5.5, -0.15, 3.0, rightAccentExtMats, true);
  addWindow(5.925, 1.575, -4.145, 1.65, 1.25, 0.14, 'right', 2, {
    withRainCanopy: true,
    withSill: true,
    withCurtains: true,
    withSideLouvers: true,
  });

  // Bedroom 3 right wall (Z -5.50..-8.20) — ENLARGED window: 1.65 x 1.25 m (sill +0.95 m, head +2.20 m)
  addWall(5.85, -5.5, 6.0, -6.02, -0.15, 3.0, rightWhiteExtMats, true);
  addWall(5.85, -6.02, 6.0, -7.67, -0.15, 0.95, rightWhiteExtMats, false);
  addWall(5.85, -6.02, 6.0, -7.67, 2.2, 3.0, rightWhiteExtMats, true);
  addWall(5.85, -7.67, 6.0, -8.2, -0.15, 3.0, rightWhiteExtMats, true);
  addWindow(5.925, 1.575, -6.845, 1.65, 1.25, 0.14, 'right', 2, {
    withRainCanopy: true,
    withSill: true,
    withCurtains: true,
    withSideLouvers: true,
  });

  // Toilet right wall (Z -8.20..-10.00) — ENLARGED frosted vent window: 0.85 x 0.70 m (sill +1.60 m, head +2.30 m)
  addWall(5.85, -8.2, 6.0, -8.68, -0.15, 3.0, rightToiletExtMats, true);
  addWall(5.85, -8.68, 6.0, -9.53, -0.15, 1.6, rightToiletExtMats, false);
  addWall(5.85, -8.68, 6.0, -9.53, 2.3, 3.0, rightToiletExtMats, true);
  addWall(5.85, -9.53, 6.0, -10.0, -0.15, 3.0, rightToiletExtMats, true);
  addWindow(5.925, 1.95, -9.105, 0.85, 0.7, 0.14, 'right', 2, {
    withRainCanopy: true,
    withSill: true,
  });

  // Horizontal reveal grooves along right facade plaster
  addGroove(6.003, 0.95, -6.4, 0.012, 0.016, 7.2);
  addGroove(6.003, 2.2, -6.4, 0.012, 0.016, 7.2);

  // --- REAR EXTERIOR WALL (Z -9.85..-10.00) WITH ENLARGED WINDOWS ---
  // Kitchen rear wall — ENLARGED window: 1.65 x 1.05 m (sill +1.10 m, head +2.15 m)
  addWall(0.15, -9.85, 0.68, -10.0, -0.15, 3.0, rearWallMats, true);
  addWall(0.68, -9.85, 2.33, -10.0, -0.15, 1.1, rearWallMats, false);
  addWall(0.68, -9.85, 2.33, -10.0, 2.15, 3.0, rearWallMats, true);
  addWindow(1.505, 1.625, -9.925, 1.65, 1.05, 0.14, 'rear', 3, {
    withRainCanopy: true,
    withSill: true,
  });
  addWall(2.33, -9.85, 3.22, -10.0, -0.15, 3.0, rearWallMats, true);

  // Service corridor rear wall — ENLARGED utility window: 1.05 x 0.90 m (sill +1.25 m, head +2.15 m)
  addWall(3.22, -9.85, 4.27, -10.0, -0.15, 1.25, rearWallMats, false);
  addWall(3.22, -9.85, 4.27, -10.0, 2.15, 3.0, rearWallMats, true);
  addWindow(3.745, 1.7, -9.925, 1.05, 0.9, 0.14, 'rear', 2, {
    withRainCanopy: true,
    withSill: true,
  });
  addWall(4.27, -9.85, 4.5, -10.0, -0.15, 3.0, rearWallMats, true);

  // Toilet rear wall (X 4.50..5.85)
  addWall(4.5, -9.85, 5.85, -10.0, -0.15, 3.0, rearToiletWallMats, true);

  // --- CARPORT REAR WALL / MAIN ENTRANCE (Z -4.525..-4.675, X 0.15..2.925) ---
  const carportRearMats = [
    mats.charcoalConcrete,
    mats.charcoalConcrete,
    mats.wallSectionCap,
    mats.charcoalConcrete,
    mats.facadeWhite, // Bright crisp entry wall facing Carport
    mats.interiorWall,
  ];
  // Left pier
  addWall(0.15, -4.525, 0.32, -4.675, -0.1, 3.0, carportRearMats, true);
  // ENLARGED Living room floor-to-ceiling sidelight window facing carport (1.28 x 2.05 m, sill +0.25 m)
  addWall(0.32, -4.525, 1.6, -4.675, -0.1, 0.25, carportRearMats, false);
  addWall(0.32, -4.525, 1.6, -4.675, 2.3, 3.0, carportRearMats, true);
  addWindow(0.96, 1.275, -4.6, 1.28, 2.05, 0.14, 'front', 2, {
    withCurtains: true,
    withHorizontalTransom: true,
    withSill: true,
  });
  // Slender pier between window & main entry door
  addWall(1.6, -4.525, 1.9, -4.675, -0.1, 3.0, carportRearMats, true);
  // Main entrance door opening (X 1.90..2.85, Y 0.00..2.30) + lintel above
  addWall(1.9, -4.525, 2.85, -4.675, 2.3, 3.0, carportRearMats, true);
  addWall(2.85, -4.525, 2.925, -4.675, -0.1, 3.0, carportRearMats, true);
  addDoor(2.375, 0.0, -4.6, 0.95, 2.3, 'front', mats.warmWood, 0, true);

  // Clean entry step threshold with subtle warm LED under-step lip
  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.095, 0.32),
    mats.concreteCurb
  );
  threshold.position.set(2.375, -0.052, -4.42);
  threshold.receiveShadow = true;
  structureGroup.add(threshold);

  const stepLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.012, 0.016),
    mats.downlightEmissive
  );
  stepLed.position.set(2.375, -0.088, -4.258);
  structureGroup.add(stepLed);

  // Vertical teak feature panel framing the main entry wall next to the window
  for (let vx = 1.63; vx <= 1.87; vx += 0.048) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 2.3, 0.036),
      mats.woodSlat
    );
    slat.position.set(vx, 1.15, -4.508);
    slat.castShadow = true;
    structureGroup.add(slat);
  }

  // --- CENTRAL SPINE WALL (X 2.925..3.075, Z -0.15..-9.85) ---
  const spineCarportMats = [
    mats.interiorWall,
    mats.facadeWhite,
    mats.wallSectionCap,
    mats.facadeWhite,
    mats.facadeWhite,
    mats.facadeWhite,
  ];
  addWall(2.925, -0.15, 3.075, -4.68, -0.1, 3.0, spineCarportMats, true);

  // Bedroom 2 doorway
  addWall(2.925, -4.68, 3.075, -5.42, 2.1, 3.0, mats.interiorWall, true);
  addDoor(3.0, 0.0, -5.05, 0.74, 2.1, 'right', mats.warmWood, 0.42);

  addWall(2.925, -5.42, 3.075, -5.72, 0.0, 3.0, mats.interiorWall, true);

  // Bedroom 3 doorway
  addWall(2.925, -5.72, 3.075, -6.46, 2.1, 3.0, mats.interiorWall, true);
  addDoor(3.0, 0.0, -6.09, 0.74, 2.1, 'right', mats.warmWood, 0.42);

  addWall(2.925, -6.46, 3.075, -8.28, 0.0, 3.0, mats.interiorWall, true);

  // Open archway from Kitchen into Rear Service Corridor
  addWall(2.925, -8.28, 3.075, -9.85, 2.55, 3.0, mats.interiorWall, true);

  // --- RIGHT SIDE INTERNAL PARTITION WALLS (X 3.075..5.85) ---
  addWall(3.075, -2.725, 3.22, -2.875, 0.0, 3.0, mats.interiorWall, true);
  addWall(3.22, -2.725, 3.96, -2.875, 2.1, 3.0, mats.interiorWall, true);
  addWall(3.96, -2.725, 5.85, -2.875, 0.0, 3.0, mats.interiorWall, true);
  addDoor(3.59, 0.0, -2.8, 0.74, 2.1, 'front', mats.warmWood, -0.35);

  addWall(3.075, -5.425, 5.85, -5.575, 0.0, 3.0, mats.interiorWall, true);

  const toiletFrontPartitionMats = [
    mats.interiorWall,
    mats.interiorWall,
    mats.wallSectionCap,
    mats.interiorWall,
    mats.interiorWall,
    mats.toiletWallTile,
  ];
  addWall(3.075, -8.125, 4.5, -8.275, 0.0, 3.0, mats.interiorWall, true);
  addWall(4.5, -8.125, 5.85, -8.275, -0.05, 3.0, toiletFrontPartitionMats, true);

  const toiletSidePartitionMats = [
    mats.toiletWallTile,
    mats.interiorWall,
    mats.wallSectionCap,
    mats.interiorWall,
    mats.interiorWall,
    mats.interiorWall,
  ];
  addWall(4.425, -8.275, 4.575, -8.42, -0.05, 3.0, toiletSidePartitionMats, true);
  addWall(4.425, -8.42, 4.575, -9.14, 2.05, 3.0, toiletSidePartitionMats, true);
  addWall(4.425, -9.14, 4.575, -9.85, -0.05, 3.0, toiletSidePartitionMats, true);
  addDoor(4.5, -0.05, -8.78, 0.72, 2.1, 'right', mats.lightConcrete, 0.45);

  // =========================================================================
  // 3. MODULAR ROOF & CEILING GROUP (`Group_Roof_Ceiling`)
  // =========================================================================
  const mainCeiling1 = new THREE.Mesh(
    new THREE.BoxGeometry(5.72, 0.08, 8.06),
    mats.soffitWhite
  );
  mainCeiling1.position.set(3.0, 3.04, -4.18);
  mainCeiling1.castShadow = true;
  mainCeiling1.receiveShadow = true;
  roofGroup.add(mainCeiling1);

  const mainCeiling2 = new THREE.Mesh(
    new THREE.BoxGeometry(4.36, 0.08, 1.66),
    mats.soffitWhite
  );
  mainCeiling2.position.set(2.33, 3.04, -9.03);
  mainCeiling2.castShadow = true;
  mainCeiling2.receiveShadow = true;
  roofGroup.add(mainCeiling2);

  // Toilet dropped ceiling slab at +2.60 m
  const toiletCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.07, 1.6),
    mats.soffitWhite
  );
  toiletCeiling.position.set(5.2, 2.635, -9.05);
  toiletCeiling.receiveShadow = true;
  roofGroup.add(toiletCeiling);

  // Upper bright warm-white concrete band beneath sloped roof deck
  const upperBandLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.42, 10.0),
    mats.charcoalConcrete
  );
  upperBandLeft.position.set(0.075, 3.21, -5.0);
  upperBandLeft.castShadow = true;
  roofGroup.add(upperBandLeft);

  const upperBandRight = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.42, 10.0),
    mats.facadeWhite
  );
  upperBandRight.position.set(5.925, 3.21, -5.0);
  upperBandRight.castShadow = true;
  roofGroup.add(upperBandRight);

  const upperBandFront = new THREE.Mesh(
    new THREE.BoxGeometry(5.7, 0.44, 0.16),
    mats.charcoalConcrete
  );
  upperBandFront.position.set(3.0, 3.22, -0.08);
  upperBandFront.castShadow = true;
  roofGroup.add(upperBandFront);

  const upperBandRear = new THREE.Mesh(
    new THREE.BoxGeometry(5.7, 0.24, 0.15),
    mats.charcoalConcrete
  );
  upperBandRear.position.set(3.0, 3.12, -9.925);
  upperBandRear.castShadow = true;
  roofGroup.add(upperBandRear);

  // Sloped Single-Pitch Roof Assembly (~3° slope from +3.60 front to +3.20 rear)
  const slopeAngle = THREE.MathUtils.degToRad(2.65);
  const slopedRoofPivot = new THREE.Group();
  slopedRoofPivot.name = 'Sloped_Roof_Deck_3deg';
  slopedRoofPivot.position.set(3.0, 3.22, -10.0);
  slopedRoofPivot.rotation.x = -slopeAngle;

  const deckLength = 10.66;
  const deckWidth = 6.38;

  // Main soffit deck underside
  const overhangSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth - 0.12, 0.05, deckLength - 0.12),
    mats.soffitWhite
  );
  overhangSoffit.position.set(0, -0.01, deckLength / 2);
  overhangSoffit.castShadow = true;
  overhangSoffit.receiveShadow = true;
  slopedRoofPivot.add(overhangSoffit);

  // Warm honey-teak slatted soffit accent lining the front 0.50 m roof overhang
  const frontWoodSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth - 0.28, 0.022, 0.62),
    mats.soffitWood
  );
  frontWoodSoffit.position.set(0, -0.032, deckLength - 0.36);
  slopedRoofPivot.add(frontWoodSoffit);

  // Bronze-charcoal metal fascia perimeter wrapping the cantilevered roof
  const fasciaH = 0.175;
  const fasciaT = 0.062;
  const fasciaFront = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth, fasciaH, fasciaT),
    mats.matteBlackMetal
  );
  fasciaFront.position.set(0, 0.06, deckLength - fasciaT / 2);
  fasciaFront.castShadow = true;
  slopedRoofPivot.add(fasciaFront);

  // Subtle top satin-bronze drip-edge highlight line on front fascia
  const fasciaTrim = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth + 0.02, 0.02, 0.025),
    mats.satinBrass
  );
  fasciaTrim.position.set(0, 0.135, deckLength - 0.005);
  slopedRoofPivot.add(fasciaTrim);

  const fasciaRear = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth, fasciaH, fasciaT),
    mats.matteBlackMetal
  );
  fasciaRear.position.set(0, 0.06, fasciaT / 2);
  fasciaRear.castShadow = true;
  slopedRoofPivot.add(fasciaRear);

  const fasciaLeft = new THREE.Mesh(
    new THREE.BoxGeometry(fasciaT, fasciaH, deckLength),
    mats.matteBlackMetal
  );
  fasciaLeft.position.set(-deckWidth / 2 + fasciaT / 2, 0.06, deckLength / 2);
  fasciaLeft.castShadow = true;
  slopedRoofPivot.add(fasciaLeft);

  const fasciaRight = new THREE.Mesh(
    new THREE.BoxGeometry(fasciaT, fasciaH, deckLength),
    mats.matteBlackMetal
  );
  fasciaRight.position.set(deckWidth / 2 - fasciaT / 2, 0.06, deckLength / 2);
  fasciaRight.castShadow = true;
  slopedRoofPivot.add(fasciaRight);

  // Parapet coping caps
  const copingH = 0.062;
  const copingFront = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth + 0.06, copingH, 0.24),
    mats.matteBlackMetal
  );
  copingFront.position.set(0, 0.172, deckLength - 0.1);
  copingFront.castShadow = true;
  slopedRoofPivot.add(copingFront);

  const copingRear = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth + 0.06, copingH, 0.2),
    mats.matteBlackMetal
  );
  copingRear.position.set(0, 0.172, 0.08);
  copingRear.castShadow = true;
  slopedRoofPivot.add(copingRear);

  for (const side of [-1, 1]) {
    const copingSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, copingH, deckLength + 0.04),
      mats.matteBlackMetal
    );
    copingSide.position.set(side * (deckWidth / 2 - 0.09), 0.172, deckLength / 2);
    copingSide.castShadow = true;
    slopedRoofPivot.add(copingSide);
  }

  // Light Silver Spandek / Zincalume Corrugated Roof Deck
  const spandekLen = deckLength - 0.74;
  const spandekBase = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth - 0.36, 0.04, spandekLen),
    mats.spandekRoof
  );
  spandekBase.position.set(0, 0.08, 0.52 + spandekLen / 2);
  spandekBase.castShadow = true;
  spandekBase.receiveShadow = true;
  slopedRoofPivot.add(spandekBase);

  const ribCount = 26;
  const ribGeo = new THREE.BoxGeometry(0.034, 0.03, spandekLen - 0.04);
  const ribInst = new THREE.InstancedMesh(ribGeo, mats.spandekRoof, ribCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribCount; i++) {
    const rx = -2.88 + (i / (ribCount - 1)) * 5.76;
    dummy.position.set(rx, 0.114, 0.52 + spandekLen / 2);
    dummy.updateMatrix();
    ribInst.setMatrixAt(i, dummy.matrix);
  }
  ribInst.computeBoundingSphere();
  ribInst.receiveShadow = true;
  slopedRoofPivot.add(ribInst);

  // Subtle architectural roof ventilation exhaust cap above rear toilet/service corridor
  const ventBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.12, 0.42),
    mats.matteBlackMetal
  );
  ventBase.position.set(2.15, 0.15, 1.45);
  ventBase.castShadow = true;
  slopedRoofPivot.add(ventBase);
  const ventCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.12, 16),
    mats.brushedSteel
  );
  ventCap.position.set(2.15, 0.26, 1.45);
  ventCap.castShadow = true;
  slopedRoofPivot.add(ventCap);

  // Compact minimalist skylight box brightening the rear service corridor from Top View
  const skylightFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.09, 0.62),
    mats.matteBlackMetal
  );
  skylightFrame.position.set(0.75, 0.145, 1.5);
  slopedRoofPivot.add(skylightFrame);
  const skylightGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.025, 0.5),
    mats.glass
  );
  skylightGlass.position.set(0.75, 0.185, 1.5);
  slopedRoofPivot.add(skylightGlass);

  // Rear Concrete Gutter (+3.20 m)
  const gutterFloor = new THREE.Mesh(
    new THREE.BoxGeometry(deckWidth - 0.36, 0.06, 0.36),
    mats.concreteCurb
  );
  gutterFloor.position.set(0, 0.02, 0.34);
  gutterFloor.receiveShadow = true;
  slopedRoofPivot.add(gutterFloor);

  for (const side of [-1, 1]) {
    const drain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.02, 16),
      mats.matteBlackMetal
    );
    drain.position.set(side * 2.75, 0.055, 0.34);
    slopedRoofPivot.add(drain);
  }

  // 3 Warm 3000K Recessed Downlights along front wood soffit overhang
  for (const lx of [-1.85, 0.0, 1.85]) {
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.018, 16),
      mats.matteBlackMetal
    );
    housing.position.set(lx, -0.044, deckLength - 0.34);
    slopedRoofPivot.add(housing);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.012, 16),
      mats.downlightEmissive
    );
    lens.position.set(lx, -0.049, deckLength - 0.34);
    slopedRoofPivot.add(lens);

    overhangLightPositions.push(new THREE.Vector3(3.0 + lx, 3.5, 0.32));
  }

  roofGroup.add(slopedRoofPivot);

  // 4 Recessed Warm 3000K LED Downlights in Carport Ceiling (+3.00 m)
  const carportLampCoords: [number, number][] = [
    [0.9, -1.25],
    [2.1, -1.25],
    [0.9, -3.15],
    [2.1, -3.15],
  ];
  for (const [cx, cz] of carportLampCoords) {
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.018, 16),
      mats.matteBlackMetal
    );
    housing.position.set(cx, 2.995, cz);
    roofGroup.add(housing);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.012, 16),
      mats.downlightEmissive
    );
    lens.position.set(cx, 2.99, cz);
    roofGroup.add(lens);

    carportLightPositions.push(new THREE.Vector3(cx, 2.86, cz));
  }

  // =========================================================================
  // 4. REAR 3" RAINWATER DOWNPIPES (Rear Left & Rear Right)
  // =========================================================================
  for (const px of [0.16, 5.84]) {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 3.32, 14),
      mats.matteBlackMetal
    );
    pipe.position.set(px, 1.52, -10.06);
    pipe.castShadow = true;
    structureGroup.add(pipe);

    const elbowTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.13, 0.13),
      mats.matteBlackMetal
    );
    elbowTop.position.set(px, 3.16, -10.02);
    roofGroup.add(elbowTop);

    for (const cy of [0.65, 1.65, 2.65]) {
      const clamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.032, 0.095),
        mats.matteBlackMetal
      );
      clamp.position.set(px, cy, -10.03);
      structureGroup.add(clamp);
    }

    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.18, 12),
      mats.matteBlackMetal
    );
    spout.rotation.x = Math.PI / 3;
    spout.position.set(px, -0.09, -10.12);
    structureGroup.add(spout);
  }

  // =========================================================================
  // 5. SITE ENVIRONMENT (Bright Modern Lot, Pebble Planters, Stepping Stones)
  // =========================================================================
  const siteGroup = new THREE.Group();
  siteGroup.name = 'Environment_Site';

  const groundLawn = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    mats.grass
  );
  groundLawn.rotation.x = -Math.PI / 2;
  groundLawn.position.set(3.0, -0.15, -5.0);
  groundLawn.receiveShadow = true;
  siteGroup.add(groundLawn);

  // Clean residential asphalt road in front
  const road = new THREE.Mesh(new THREE.BoxGeometry(90, 0.04, 6.0), mats.asphalt);
  road.position.set(3.0, -0.152, 4.55);
  road.receiveShadow = true;
  siteGroup.add(road);

  // Crisp light concrete road curbs
  const curbRight = new THREE.Mesh(
    new THREE.BoxGeometry(32, 0.11, 0.24),
    mats.concreteCurb
  );
  curbRight.position.set(19.05, -0.125, 1.45);
  curbRight.receiveShadow = true;
  curbRight.castShadow = true;
  siteGroup.add(curbRight);

  const curbLeft = new THREE.Mesh(
    new THREE.BoxGeometry(32, 0.11, 0.24),
    mats.concreteCurb
  );
  curbLeft.position.set(-16.05, -0.125, 1.45);
  curbLeft.receiveShadow = true;
  curbLeft.castShadow = true;
  siteGroup.add(curbLeft);

  // Bright sloped concrete driveway apron with expansion joint groove
  const driveway = new THREE.Mesh(
    new THREE.BoxGeometry(3.04, 0.08, 1.58),
    mats.concreteCurb
  );
  driveway.position.set(1.5, -0.145, 0.78);
  driveway.rotation.x = 0.022;
  driveway.receiveShadow = true;
  siteGroup.add(driveway);

  // Stepping stone walkway pads on the right front side leading alongside the planter
  for (let i = 0; i < 4; i++) {
    const stone = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.04, 0.42),
      mats.concreteCurb
    );
    stone.position.set(3.45 + i * 0.78, -0.125, 1.08);
    stone.receiveShadow = true;
    stone.castShadow = true;
    siteGroup.add(stone);
  }

  // Front Planter Box with river-pebble top mulch & crisp white coping rim
  const frontPlanterWall = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.26, 0.78),
    mats.facadeWhite
  );
  frontPlanterWall.position.set(4.53, -0.03, 0.39);
  frontPlanterWall.castShadow = true;
  frontPlanterWall.receiveShadow = true;
  siteGroup.add(frontPlanterWall);

  const frontPlanterPebble = new THREE.Mesh(
    new THREE.BoxGeometry(2.78, 0.035, 0.6),
    mats.pebble
  );
  frontPlanterPebble.position.set(4.53, 0.09, 0.39);
  frontPlanterPebble.receiveShadow = true;
  siteGroup.add(frontPlanterPebble);

  // Right Side Planter Strip with river pebbles
  const rightPlanterWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.24, 10.28),
    mats.facadeWhite
  );
  rightPlanterWall.position.set(6.37, -0.04, -4.87);
  rightPlanterWall.castShadow = true;
  rightPlanterWall.receiveShadow = true;
  siteGroup.add(rightPlanterWall);

  const rightPlanterPebble = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.035, 10.08),
    mats.pebble
  );
  rightPlanterPebble.position.set(6.37, 0.07, -4.87);
  rightPlanterPebble.receiveShadow = true;
  siteGroup.add(rightPlanterPebble);

  // Low modern minimalist garden bollard lights (front planter & right strip)
  const bollardCoords: [number, number][] = [
    [3.8, 0.56],
    [5.3, 0.56],
    [6.54, -2.5],
    [6.54, -5.6],
    [6.54, -8.2],
  ];
  for (const [bx, bz] of bollardCoords) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, 0.48, 12),
      mats.matteBlackMetal
    );
    post.position.set(bx, 0.3, bz);
    post.castShadow = true;
    siteGroup.add(post);

    const lampRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.08, 12),
      mats.downlightEmissive
    );
    lampRing.position.set(bx, 0.48, bz);
    siteGroup.add(lampRing);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.046, 0.025, 12),
      mats.matteBlackMetal
    );
    cap.position.set(bx, 0.53, bz);
    siteGroup.add(cap);
  }

  // Light cream neighborhood perimeter fence with clean top coping
  const rearFence = new THREE.Mesh(
    new THREE.BoxGeometry(19.0, 1.8, 0.18),
    mats.perimeterWall
  );
  rearFence.position.set(3.0, 0.75, -12.6);
  rearFence.receiveShadow = true;
  rearFence.castShadow = true;
  siteGroup.add(rearFence);

  const leftFence = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.75, 11.8),
    mats.perimeterWall
  );
  leftFence.position.set(-4.5, 0.72, -6.7);
  leftFence.receiveShadow = true;
  siteGroup.add(leftFence);

  const rightFence = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.75, 11.8),
    mats.perimeterWall
  );
  rightFence.position.set(10.5, 0.72, -6.7);
  rightFence.receiveShadow = true;
  siteGroup.add(rightFence);

  siteGroup.add(buildTropicalLandscaping(mats));
  root.add(siteGroup);

  // =========================================================================
  // 6. DETAILED INTERIOR FURNITURE & PEARL-WHITE CARPORT SEDAN
  // =========================================================================
  const interiorGroup = new THREE.Group();
  interiorGroup.name = 'Group_Interior_Furniture';
  interiorGroup.add(buildLivingRoomFurniture(mats));
  interiorGroup.add(buildKitchenFurniture(mats));
  interiorGroup.add(buildBedroomsFurniture(mats));
  interiorGroup.add(buildToiletAndServiceFurniture(mats));
  root.add(interiorGroup);

  const carGroup = buildParkedSedan(mats);
  root.add(carGroup);

  return {
    root,
    roofGroup,
    wallCapsGroup,
    carGroup,
    overhangLightPositions,
    carportLightPositions,
    interiorLightPositions,
  };
}
