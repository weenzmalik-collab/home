import * as THREE from 'three';
import { HouseMaterialPalette } from './materials';

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/** Minimalist framed artwork mounted flush on an interior wall */
function makeWallArt(
  mats: HouseMaterialPalette,
  width: number,
  height: number,
  canvasMat: THREE.Material
): THREE.Group {
  const frame = new THREE.Group();
  frame.add(makeBox(width, height, 0.025, mats.warmWood, 0, 0, 0, false, true));
  const art = makeBox(width - 0.05, height - 0.05, 0.01, canvasMat, 0, 0, 0.012, false, false);
  frame.add(art);
  return frame;
}

/** Small indoor potted fiddle-leaf / monstera plant */
function makeIndoorPlant(
  mats: HouseMaterialPalette,
  scale = 1.0
): THREE.Group {
  const p = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15 * scale, 0.11 * scale, 0.34 * scale, 16),
    mats.ceramicWhite
  );
  pot.position.y = 0.17 * scale;
  pot.castShadow = true;
  p.add(pot);

  const soilDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135 * scale, 0.135 * scale, 0.02 * scale, 14),
    mats.soil
  );
  soilDisk.position.y = 0.33 * scale;
  p.add(soilDisk);

  const leafMat = new THREE.MeshStandardMaterial({
    color: '#466D3B',
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const h = (0.48 + (i % 3) * 0.14) * scale;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008 * scale, 0.01 * scale, h, 6),
      leafMat
    );
    stem.position.set(
      Math.cos(angle) * 0.05 * scale,
      0.32 * scale + h * 0.5,
      Math.sin(angle) * 0.05 * scale
    );
    stem.rotation.z = -Math.cos(angle) * 0.18;
    stem.rotation.x = Math.sin(angle) * 0.18;
    p.add(stem);

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.12 * scale, 10, 8),
      leafMat
    );
    leaf.scale.set(1.15, 0.18, 0.72);
    leaf.position.set(
      Math.cos(angle) * 0.15 * scale,
      0.32 * scale + h,
      Math.sin(angle) * 0.15 * scale
    );
    leaf.rotation.y = -angle;
    leaf.rotation.z = -0.35;
    leaf.castShadow = true;
    p.add(leaf);
  }
  return p;
}

/**
 * Living Room (bright warm-oak, light linen sofa, terracotta/sage pillows, wall art, indoor plant)
 */
export function buildLivingRoomFurniture(mats: HouseMaterialPalette): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Furniture_LivingRoom';

  // Soft woven ivory area rug
  group.add(makeBox(1.9, 0.016, 2.35, mats.rugFabric, 1.56, 0.008, -6.32, false, true));

  // L-shaped Sectional Sofa
  const sofa = new THREE.Group();
  sofa.add(makeBox(0.84, 0.2, 2.12, mats.sofaFabric, 0.62, 0.19, -6.45));
  sofa.add(makeBox(1.26, 0.2, 0.84, mats.sofaFabric, 1.54, 0.19, -7.09));
  // Layered plush seat cushions
  sofa.add(makeBox(0.76, 0.145, 0.65, mats.beddingWhite, 0.65, 0.36, -5.75));
  sofa.add(makeBox(0.76, 0.145, 0.65, mats.beddingWhite, 0.65, 0.36, -6.44));
  sofa.add(makeBox(0.76, 0.145, 0.7, mats.beddingWhite, 0.65, 0.36, -7.12));
  sofa.add(makeBox(1.18, 0.145, 0.76, mats.beddingWhite, 1.55, 0.36, -7.09));
  // Backrests & armrests
  sofa.add(makeBox(0.19, 0.56, 2.12, mats.sofaFabric, 0.29, 0.56, -6.45));
  sofa.add(makeBox(1.92, 0.56, 0.19, mats.sofaFabric, 1.18, 0.56, -7.42));
  sofa.add(makeBox(0.84, 0.38, 0.14, mats.sofaFabric, 0.62, 0.44, -5.44));
  sofa.add(makeBox(0.14, 0.38, 0.84, mats.sofaFabric, 2.11, 0.44, -7.09));
  // Terracotta & sage accent throw pillows
  const p1 = makeBox(0.14, 0.32, 0.36, mats.pillowAccent, 0.46, 0.58, -5.82);
  p1.rotation.z = -0.18;
  sofa.add(p1);
  const p2 = makeBox(0.14, 0.3, 0.34, mats.pillowSage, 0.48, 0.57, -6.65);
  p2.rotation.z = -0.15;
  sofa.add(p2);
  const p3 = makeBox(0.36, 0.32, 0.14, mats.pillowAccent, 1.48, 0.58, -7.24);
  p3.rotation.x = 0.2;
  sofa.add(p3);
  const p4 = makeBox(0.32, 0.28, 0.13, mats.pillowSage, 1.88, 0.56, -7.22);
  p4.rotation.x = 0.18;
  sofa.add(p4);
  // Natural oak tapered legs
  const legPositions: [number, number][] = [
    [0.26, -5.46],
    [0.98, -5.46],
    [0.26, -7.44],
    [2.08, -7.44],
    [2.08, -6.72],
  ];
  for (const [lx, lz] of legPositions) {
    sofa.add(makeBox(0.036, 0.095, 0.036, mats.darkOak, lx, 0.048, lz));
  }
  group.add(sofa);

  // Two-tier round & oval designer coffee table set
  const table = new THREE.Group();
  const top1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.035, 28),
    mats.quartzCounter
  );
  top1.position.set(1.56, 0.4, -6.12);
  top1.castShadow = true;
  top1.receiveShadow = true;
  table.add(top1);
  const top2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24),
    mats.warmWood
  );
  top2.position.set(1.78, 0.32, -5.66);
  top2.castShadow = true;
  table.add(top2);
  for (const a of [0, 2.09, 4.18]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.01, 0.39, 8),
      mats.satinBrass
    );
    leg.position.set(1.56 + Math.cos(a) * 0.3, 0.195, -6.12 + Math.sin(a) * 0.3);
    table.add(leg);
  }
  // Tabletop ceramic vase & books
  table.add(makeBox(0.22, 0.028, 0.3, mats.beddingWhite, 1.48, 0.432, -6.18));
  table.add(makeBox(0.18, 0.022, 0.25, mats.pillowSage, 1.49, 0.456, -6.18));
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.065, 0.18, 16),
    mats.ceramicWhite
  );
  vase.position.set(1.72, 0.42, -5.66);
  vase.castShadow = true;
  table.add(vase);
  group.add(table);

  // Floating White-Oak TV Console + Slatted Acoustic Backdrop Panel
  const media = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const slat = makeBox(0.022, 1.85, 0.042, mats.woodSlat, 2.91, 1.42, -5.58 - i * 0.12, false, true);
    media.add(slat);
  }
  media.add(makeBox(0.32, 0.32, 1.62, mats.warmWood, 2.75, 0.36, -6.25));
  media.add(makeBox(0.34, 0.032, 1.64, mats.quartzCounter, 2.75, 0.53, -6.25));
  // Slim flat TV
  media.add(makeBox(0.035, 0.72, 1.24, mats.matteBlackMetal, 2.86, 1.22, -6.25));
  media.add(makeBox(0.015, 0.66, 1.18, mats.carGlass, 2.836, 1.22, -6.25, false, false));
  group.add(media);

  // Framed twin gallery art above left sofa wall
  const art1 = makeWallArt(mats, 0.56, 0.74, mats.artCanvasWarm);
  art1.rotation.y = Math.PI / 2;
  art1.position.set(0.165, 1.56, -6.12);
  group.add(art1);
  const art2 = makeWallArt(mats, 0.56, 0.74, mats.artCanvasSage);
  art2.rotation.y = Math.PI / 2;
  art2.position.set(0.165, 1.56, -6.82);
  group.add(art2);

  // Tall indoor potted plant by bright living room window
  const cornerPlant = makeIndoorPlant(mats, 1.05);
  cornerPlant.position.set(0.48, 0.0, -5.05);
  group.add(cornerPlant);

  // Minimalist brass arc floor lamp
  const lamp = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.16, 0.03, 16),
    mats.satinBrass
  );
  base.position.set(2.58, 0.015, -5.18);
  lamp.add(base);
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.016, 1.58, 10),
    mats.satinBrass
  );
  pole.position.set(2.58, 0.8, -5.18);
  lamp.add(pole);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.19, 0.22, 16),
    mats.interiorLampEmissive
  );
  shade.position.set(2.58, 1.58, -5.18);
  lamp.add(shade);
  group.add(lamp);

  return group;
}

/**
 * Kitchen (light oak cabinetry, subway tile backsplash, Calacatta quartz counter, appliances, decor)
 */
export function buildKitchenFurniture(mats: HouseMaterialPalette): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Furniture_Kitchen';

  // Lower cabinets in bright natural white oak
  group.add(makeBox(0.6, 0.86, 1.82, mats.warmWood, 0.46, 0.43, -8.94));
  group.add(makeBox(1.42, 0.86, 0.6, mats.warmWood, 1.46, 0.43, -9.54));

  // White Calacatta quartz countertops
  group.add(makeBox(0.64, 0.048, 1.84, mats.quartzCounter, 0.47, 0.884, -8.94));
  group.add(makeBox(1.44, 0.048, 0.64, mats.quartzCounter, 1.47, 0.884, -9.53));

  // Glossy ceramic subway tile backsplash along left wall
  group.add(makeBox(0.018, 0.62, 1.82, mats.toiletWallTile, 0.16, 1.21, -8.94, false, true));

  // Upper minimalist white/oak cabinets + open spice shelf
  group.add(makeBox(0.36, 0.68, 1.6, mats.facadeWhite, 0.34, 1.88, -8.88));
  group.add(makeBox(0.24, 0.032, 0.9, mats.warmWood, 0.28, 1.42, -8.85));
  // Ceramic jars on open shelf
  for (let i = 0; i < 3; i++) {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.11, 12),
      i === 1 ? mats.pillowSage : mats.ceramicWhite
    );
    jar.position.set(0.28, 1.49, -8.62 - i * 0.2);
    group.add(jar);
  }

  // Built-in black ceramic induction cooktop
  group.add(makeBox(0.45, 0.022, 0.7, mats.matteBlackMetal, 0.48, 0.916, -8.55));
  for (const bz of [-8.38, -8.72]) {
    const burner = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.012, 8, 18),
      mats.brushedSteel
    );
    burner.rotation.x = Math.PI / 2;
    burner.position.set(0.48, 0.935, bz);
    group.add(burner);
  }
  // Wooden cutting board & ceramic fruit bowl on counter
  group.add(makeBox(0.3, 0.022, 0.4, mats.darkOak, 0.49, 0.92, -9.28));
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    mats.ceramicWhite
  );
  bowl.position.set(0.95, 0.99, -9.52);
  group.add(bowl);

  // Slim modern cooker hood
  group.add(makeBox(0.44, 0.09, 0.72, mats.matteBlackMetal, 0.38, 1.56, -8.55));
  group.add(makeBox(0.22, 0.45, 0.24, mats.matteBlackMetal, 0.28, 1.82, -8.55));

  // Stainless undermount sink & satin-brass gooseneck faucet (right under enlarged rear window!)
  group.add(makeBox(0.64, 0.02, 0.44, mats.brushedSteel, 1.48, 0.91, -9.52));
  group.add(makeBox(0.56, 0.024, 0.36, mats.matteBlackMetal, 1.48, 0.911, -9.52));
  const faucetStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.016, 0.28, 10),
    mats.satinBrass
  );
  faucetStem.position.set(1.48, 1.04, -9.75);
  group.add(faucetStem);
  const faucetSpout = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.012, 8, 14, Math.PI),
    mats.satinBrass
  );
  faucetSpout.rotation.y = Math.PI / 2;
  faucetSpout.position.set(1.48, 1.17, -9.675);
  group.add(faucetSpout);

  // Sleek stainless double-door refrigerator
  group.add(makeBox(0.66, 1.8, 0.64, mats.brushedSteel, 2.55, 0.9, -9.5));
  group.add(makeBox(0.012, 1.76, 0.02, mats.matteBlackMetal, 2.55, 0.9, -9.175, false, false));
  group.add(makeBox(0.018, 0.56, 0.032, mats.matteBlackMetal, 2.5, 1.12, -9.16));
  group.add(makeBox(0.018, 0.56, 0.032, mats.matteBlackMetal, 2.6, 1.12, -9.16));

  return group;
}

function buildBed(
  mats: HouseMaterialPalette,
  width: number,
  length: number,
  pillows: 1 | 2,
  accentMat: THREE.Material
): THREE.Group {
  const bed = new THREE.Group();
  // Natural oak floating platform base
  bed.add(makeBox(width, 0.22, length, mats.warmWood, 0, 0.14, 0));
  // Fluted upholstered headboard
  bed.add(makeBox(width + 0.12, 1.02, 0.11, mats.sofaFabric, 0, 0.51, -length / 2 + 0.05));
  // Crisp white mattress & puffy duvet
  bed.add(makeBox(width - 0.06, 0.21, length - 0.14, mats.beddingWhite, 0, 0.345, 0.04));
  // Folded textured throw blanket
  bed.add(makeBox(width - 0.01, 0.225, length * 0.34, mats.beddingThrow, 0, 0.35, length * 0.28));
  if (pillows === 2) {
    const pw = width * 0.4;
    bed.add(makeBox(pw, 0.14, 0.36, mats.beddingWhite, -width * 0.23, 0.5, -length / 2 + 0.34));
    bed.add(makeBox(pw, 0.14, 0.36, mats.beddingWhite, width * 0.23, 0.5, -length / 2 + 0.34));
    bed.add(makeBox(pw * 0.72, 0.12, 0.24, accentMat, 0, 0.51, -length / 2 + 0.53));
  } else {
    bed.add(makeBox(width * 0.65, 0.14, 0.36, mats.beddingWhite, 0, 0.5, -length / 2 + 0.34));
    bed.add(makeBox(width * 0.48, 0.11, 0.24, accentMat, 0, 0.51, -length / 2 + 0.52));
  }
  return bed;
}

function buildWardrobe(
  mats: HouseMaterialPalette,
  width: number,
  depth = 0.54,
  height = 2.1
): THREE.Group {
  const w = new THREE.Group();
  w.add(makeBox(width, height, depth, mats.facadeWhite, 0, height / 2, 0));
  w.add(makeBox(width + 0.02, 0.038, depth + 0.02, mats.warmWood, 0, height + 0.01, 0));
  w.add(makeBox(0.015, height - 0.08, 0.02, mats.facadeGroove, 0, height / 2, depth / 2 + 0.005));
  w.add(makeBox(0.018, 0.46, 0.028, mats.satinBrass, -0.05, 1.08, depth / 2 + 0.016));
  w.add(makeBox(0.018, 0.46, 0.028, mats.satinBrass, 0.05, 1.08, depth / 2 + 0.016));
  return w;
}

function buildNightstand(mats: HouseMaterialPalette, withLamp = true): THREE.Group {
  const ns = new THREE.Group();
  ns.add(makeBox(0.42, 0.44, 0.4, mats.warmWood, 0, 0.22, 0));
  ns.add(makeBox(0.38, 0.16, 0.02, mats.facadeWhite, 0, 0.31, 0.205));
  if (withLamp) {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.16, 12),
      mats.satinBrass
    );
    base.position.set(0, 0.52, 0);
    ns.add(base);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.125, 0.16, 14),
      mats.interiorLampEmissive
    );
    shade.position.set(0, 0.66, 0);
    ns.add(shade);
  }
  return ns;
}

/**
 * Bedrooms 1, 2, 3 Furniture with bedside rugs, art & plants
 */
export function buildBedroomsFurniture(mats: HouseMaterialPalette): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Furniture_Bedrooms';

  // --- Bedroom 1 (Front) ---
  group.add(makeBox(1.85, 0.012, 1.9, mats.rugFabric, 4.78, 0.006, -1.5, false, true));
  const bed1 = buildBed(mats, 1.56, 1.96, 2, mats.pillowAccent);
  bed1.rotation.y = -Math.PI / 2;
  bed1.position.set(4.82, 0.0, -1.5);
  group.add(bed1);
  const ns1 = buildNightstand(mats, true);
  ns1.rotation.y = -Math.PI / 2;
  ns1.position.set(5.58, 0.0, -0.45);
  group.add(ns1);
  const ward1 = buildWardrobe(mats, 1.18, 0.52, 2.1);
  ward1.rotation.y = Math.PI / 2;
  ward1.position.set(3.36, 0.0, -1.18);
  group.add(ward1);
  const bed1Art = makeWallArt(mats, 0.64, 0.78, mats.artCanvasWarm);
  bed1Art.rotation.y = -Math.PI / 2;
  bed1Art.position.set(5.835, 1.55, -1.5);
  group.add(bed1Art);
  const plant1 = makeIndoorPlant(mats, 0.78);
  plant1.position.set(5.55, 0.0, -2.42);
  group.add(plant1);

  // --- Bedroom 2 (Middle) ---
  const bed2 = buildBed(mats, 1.06, 1.92, 1, mats.pillowSage);
  bed2.rotation.y = -Math.PI / 2;
  bed2.position.set(4.84, 0.0, -4.65);
  group.add(bed2);
  const ns2 = buildNightstand(mats, true);
  ns2.rotation.y = -Math.PI / 2;
  ns2.position.set(5.58, 0.0, -3.72);
  group.add(ns2);
  const ward2 = buildWardrobe(mats, 1.05, 0.52, 2.06);
  ward2.position.set(4.85, 0.0, -3.18);
  group.add(ward2);
  // Minimalist study desk + chair along spine wall
  group.add(makeBox(0.48, 0.038, 0.96, mats.warmWood, 3.34, 0.74, -3.7));
  group.add(makeBox(0.44, 0.72, 0.036, mats.matteBlackMetal, 3.34, 0.36, -3.25));
  group.add(makeBox(0.44, 0.72, 0.036, mats.matteBlackMetal, 3.34, 0.36, -4.15));
  group.add(makeBox(0.4, 0.04, 0.4, mats.sofaFabric, 3.74, 0.44, -3.7));
  group.add(makeBox(0.035, 0.44, 0.035, mats.darkOak, 3.58, 0.22, -3.54));
  group.add(makeBox(0.035, 0.44, 0.035, mats.darkOak, 3.9, 0.22, -3.54));
  group.add(makeBox(0.035, 0.44, 0.035, mats.darkOak, 3.58, 0.22, -3.86));
  group.add(makeBox(0.035, 0.44, 0.035, mats.darkOak, 3.9, 0.22, -3.86));

  // --- Bedroom 3 (Rear) ---
  group.add(makeBox(1.8, 0.012, 1.85, mats.rugFabric, 4.78, 0.006, -7.12, false, true));
  const bed3 = buildBed(mats, 1.48, 1.92, 2, mats.pillowSage);
  bed3.rotation.y = -Math.PI / 2;
  bed3.position.set(4.84, 0.0, -7.12);
  group.add(bed3);
  const ns3 = buildNightstand(mats, true);
  ns3.rotation.y = -Math.PI / 2;
  ns3.position.set(5.58, 0.0, -6.08);
  group.add(ns3);
  const ward3 = buildWardrobe(mats, 1.15, 0.52, 2.1);
  ward3.rotation.y = Math.PI / 2;
  ward3.position.set(3.36, 0.0, -7.22);
  group.add(ward3);
  const bed3Art = makeWallArt(mats, 0.6, 0.72, mats.artCanvasSage);
  bed3Art.position.set(4.84, 1.56, -8.108);
  group.add(bed3Art);

  return group;
}

/**
 * Toilet / Bathroom & Rear Service Corridor Fixtures
 */
export function buildToiletAndServiceFurniture(mats: HouseMaterialPalette): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Furniture_Toilet_Service';

  const fy = -0.05;

  // Seated modern ceramic toilet
  const toilet = new THREE.Group();
  toilet.position.set(5.45, fy, -9.52);
  toilet.add(makeBox(0.4, 0.42, 0.18, mats.ceramicWhite, 0, 0.58, -0.18));
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.13, 0.38, 16),
    mats.ceramicWhite
  );
  bowl.position.set(0, 0.19, 0.06);
  bowl.castShadow = true;
  toilet.add(bowl);
  const seat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.04, 16),
    mats.ceramicWhite
  );
  seat.position.set(0, 0.4, 0.06);
  toilet.add(seat);
  toilet.add(makeBox(0.07, 0.015, 0.04, mats.satinBrass, 0, 0.8, -0.18));
  group.add(toilet);

  // Floating oak vanity cabinet with ceramic vessel sink & backlit round mirror
  const sink = new THREE.Group();
  sink.position.set(5.56, fy, -8.56);
  sink.add(makeBox(0.42, 0.36, 0.48, mats.warmWood, 0, 0.62, 0));
  sink.add(makeBox(0.44, 0.04, 0.5, mats.quartzCounter, 0, 0.82, 0));
  const vessel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.14, 0.12, 18),
    mats.ceramicWhite
  );
  vessel.position.set(-0.02, 0.9, 0);
  sink.add(vessel);
  sink.add(makeBox(0.028, 0.14, 0.028, mats.satinBrass, 0.15, 0.95, 0));
  const mirrorHalo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.014, 24),
    mats.interiorLampEmissive
  );
  mirrorHalo.rotation.z = Math.PI / 2;
  mirrorHalo.position.set(0.245, 1.42, 0);
  sink.add(mirrorHalo);
  const mirror = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.022, 24),
    mats.brushedSteel
  );
  mirror.rotation.z = Math.PI / 2;
  mirror.position.set(0.24, 1.42, 0);
  sink.add(mirror);
  group.add(sink);

  // Walk-in rain shower with glass screen & towel rack
  const shower = new THREE.Group();
  const riser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 1.28, 10),
    mats.satinBrass
  );
  riser.position.set(4.88, fy + 1.55, -9.8);
  shower.add(riser);
  shower.add(makeBox(0.025, 0.025, 0.32, mats.satinBrass, 4.88, fy + 2.18, -9.64));
  const rainHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16),
    mats.satinBrass
  );
  rainHead.position.set(4.88, fy + 2.15, -9.49);
  shower.add(rainHead);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.98, 0.74), mats.glass);
  screen.position.set(5.18, fy + 0.99, -9.46);
  screen.renderOrder = 3;
  shower.add(screen);
  shower.add(makeBox(0.032, 2.0, 0.032, mats.matteBlackMetal, 5.18, fy + 1.0, -9.09));
  // Shower curb
  shower.add(makeBox(0.62, 0.055, 0.08, mats.quartzCounter, 4.88, fy + 0.028, -9.08));
  shower.add(makeBox(0.14, 0.008, 0.14, mats.brushedSteel, 4.88, fy + 0.005, -9.52, false, true));
  // Mounted towel rail with folded ivory towel
  shower.add(makeBox(0.03, 0.03, 0.48, mats.matteBlackMetal, 4.62, fy + 1.24, -9.48));
  shower.add(makeBox(0.04, 0.34, 0.36, mats.beddingWhite, 4.63, fy + 1.08, -9.48));
  group.add(shower);

  // Rear Service Corridor: Washing machine + laundry shelf + hamper
  const washer = new THREE.Group();
  washer.position.set(3.85, 0.0, -9.5);
  washer.add(makeBox(0.6, 0.84, 0.56, mats.ceramicWhite, 0, 0.42, 0));
  const drumRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.028, 10, 20),
    mats.matteBlackMetal
  );
  drumRing.position.set(0, 0.44, 0.285);
  washer.add(drumRing);
  const drumGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.02, 18),
    mats.carGlass
  );
  drumGlass.rotation.x = Math.PI / 2;
  drumGlass.position.set(0, 0.44, 0.275);
  washer.add(drumGlass);
  washer.add(makeBox(0.92, 0.035, 0.28, mats.warmWood, 0, 1.38, -0.14));
  // Woven laundry basket beside washer
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.14, 0.44, 14),
    mats.beddingThrow
  );
  basket.position.set(-0.48, 0.22, 0.02);
  basket.castShadow = true;
  washer.add(basket);
  group.add(washer);

  return group;
}

/**
 * Sleek pearl-white metallic minimalist sedan in the Carport
 */
export function buildParkedSedan(mats: HouseMaterialPalette): THREE.Group {
  const car = new THREE.Group();
  car.name = 'Carport_Sedan';
  car.position.set(1.52, -0.1, -2.28);

  const profile = new THREE.Shape();
  profile.moveTo(-2.05, 0.24);
  profile.lineTo(2.05, 0.24);
  profile.lineTo(2.12, 0.42);
  profile.lineTo(2.04, 0.68);
  profile.lineTo(1.22, 0.82);
  profile.lineTo(0.58, 1.32);
  profile.lineTo(-0.78, 1.32);
  profile.lineTo(-1.58, 0.86);
  profile.lineTo(-2.06, 0.82);
  profile.lineTo(-2.12, 0.46);
  profile.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 1.68,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  bodyGeo.translate(0, 0, -0.84);
  bodyGeo.rotateY(-Math.PI / 2);

  const body = new THREE.Mesh(bodyGeo, mats.carPaint);
  body.castShadow = true;
  body.receiveShadow = true;
  car.add(body);

  const cabinProfile = new THREE.Shape();
  cabinProfile.moveTo(-1.42, 0.86);
  cabinProfile.lineTo(1.06, 0.84);
  cabinProfile.lineTo(0.54, 1.27);
  cabinProfile.lineTo(-0.75, 1.27);
  cabinProfile.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinProfile, {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  cabinGeo.translate(0, 0, -0.78);
  cabinGeo.rotateY(-Math.PI / 2);

  const cabin = new THREE.Mesh(cabinGeo, mats.carGlass);
  cabin.position.y = 0.01;
  car.add(cabin);

  // Grille, LED headlights, DRL bar & taillights
  car.add(makeBox(0.9, 0.24, 0.06, mats.matteBlackMetal, 0, 0.54, 2.13));
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: '#EBF5FF',
    emissiveIntensity: 0.4,
    roughness: 0.1,
  });
  car.add(makeBox(0.36, 0.095, 0.05, headlightMat, -0.62, 0.62, 2.11, false, false));
  car.add(makeBox(0.36, 0.095, 0.05, headlightMat, 0.62, 0.62, 2.11, false, false));

  const tailMat = new THREE.MeshStandardMaterial({
    color: '#991818',
    emissive: '#D42222',
    emissiveIntensity: 0.32,
    roughness: 0.2,
  });
  car.add(makeBox(1.52, 0.09, 0.05, tailMat, 0, 0.68, -2.11, false, false));

  car.add(makeBox(0.18, 0.09, 0.12, mats.carPaint, -0.94, 0.92, 0.68));
  car.add(makeBox(0.18, 0.09, 0.12, mats.carPaint, 0.94, 0.92, 0.68));

  const wheelPositions: [number, number][] = [
    [-0.84, 1.32],
    [0.84, 1.32],
    [-0.84, -1.28],
    [0.84, -1.28],
  ];
  const tireGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.22, 20);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.23, 14);
  rimGeo.rotateZ(Math.PI / 2);

  for (const [wx, wz] of wheelPositions) {
    const tire = new THREE.Mesh(tireGeo, mats.rubberTire);
    tire.position.set(wx, 0.31, wz);
    tire.castShadow = true;
    car.add(tire);
    const rim = new THREE.Mesh(rimGeo, mats.brushedSteel);
    rim.position.set(wx, 0.31, wz);
    car.add(rim);
  }

  return car;
}

/**
 * Richer sunlit multi-species tropical landscaping with flowering white accents
 */
export function buildTropicalLandscaping(mats: HouseMaterialPalette): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Environment_Tropical_Plants';

  const leafDark = new THREE.MeshStandardMaterial({
    color: '#345B2A',
    roughness: 0.68,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const leafMid = new THREE.MeshStandardMaterial({
    color: '#4B7D38',
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const leafBright = new THREE.MeshStandardMaterial({
    color: '#6C9A48',
    roughness: 0.58,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const blossomMat = new THREE.MeshStandardMaterial({
    color: '#FAF7EE',
    roughness: 0.72,
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: '#6B5846',
    roughness: 0.9,
  });

  function addPalmClump(x: number, y: number, z: number, scale: number) {
    const palm = new THREE.Group();
    palm.position.set(x, y, z);
    const frondCount = 10;
    for (let i = 0; i < frondCount; i++) {
      const angle = (i / frondCount) * Math.PI * 2 + scale * 1.7;
      const tilt = 0.38 + (i % 3) * 0.2;
      const len = (0.76 + (i % 2) * 0.22) * scale;

      const stem = new THREE.Group();
      stem.rotation.y = angle;
      stem.rotation.x = tilt;

      const bladeGeo = new THREE.ConeGeometry(0.16 * scale, len, 4);
      bladeGeo.scale(1.0, 1.0, 0.14);
      bladeGeo.translate(0, len * 0.5, 0);
      const blade = new THREE.Mesh(bladeGeo, i % 2 === 0 ? leafMid : leafBright);
      blade.castShadow = true;
      blade.receiveShadow = true;
      stem.add(blade);
      palm.add(stem);
    }
    group.add(palm);
  }

  function addBush(x: number, y: number, z: number, radius: number, flowers = false) {
    const bush = new THREE.Group();
    bush.position.set(x, y, z);
    const offsets: [number, number, number, number][] = [
      [0, radius * 0.65, 0, radius],
      [radius * 0.55, radius * 0.45, radius * 0.35, radius * 0.72],
      [-radius * 0.5, radius * 0.5, -radius * 0.3, radius * 0.76],
      [radius * 0.25, radius * 0.52, -radius * 0.5, radius * 0.68],
    ];
    offsets.forEach(([ox, oy, oz, r], idx) => {
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        idx % 2 === 0 ? leafDark : leafMid
      );
      m.position.set(ox, oy, oz);
      m.scale.set(1.15, 0.78, 1.15);
      m.castShadow = true;
      m.receiveShadow = true;
      bush.add(m);
    });
    if (flowers) {
      for (let f = 0; f < 4; f++) {
        const dot = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.036, 0),
          blossomMat
        );
        dot.position.set(
          Math.cos(f * 1.7) * radius * 0.62,
          radius * 0.88 + (f % 2) * 0.08,
          Math.sin(f * 1.7) * radius * 0.52
        );
        bush.add(dot);
      }
    }
    group.add(bush);
  }

  function addBackgroundTree(x: number, z: number, height: number) {
    const tree = new THREE.Group();
    tree.position.set(x, -0.15, z);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.18, height * 0.55, 8),
      trunkMat
    );
    trunk.position.y = height * 0.275;
    trunk.castShadow = true;
    tree.add(trunk);

    const clusters: [number, number, number, number][] = [
      [0, height * 0.75, 0, height * 0.34],
      [height * 0.18, height * 0.64, height * 0.14, height * 0.26],
      [-height * 0.18, height * 0.67, -height * 0.1, height * 0.28],
      [height * 0.05, height * 0.88, -height * 0.12, height * 0.22],
    ];
    clusters.forEach(([cx, cy, cz, r], i) => {
      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        i % 2 === 0 ? leafDark : leafMid
      );
      canopy.position.set(cx, cy, cz);
      canopy.scale.set(1.1, 0.85, 1.1);
      canopy.castShadow = true;
      tree.add(canopy);
    });
    group.add(tree);
  }

  // Front Planter Box — keep middle slightly lower so enlarged Bedroom 1 panoramic window shines!
  addPalmClump(3.38, 0.09, 0.36, 0.88);
  addBush(3.96, 0.09, 0.42, 0.24, true);
  addBush(4.56, 0.09, 0.44, 0.22, true);
  addBush(5.16, 0.09, 0.4, 0.24, false);
  addPalmClump(5.68, 0.09, 0.34, 1.12);

  // Right Side Planter Strip
  addPalmClump(6.37, 0.07, -0.65, 0.82);
  addBush(6.36, 0.07, -1.85, 0.32, true);
  addBush(6.37, 0.07, -3.1, 0.3, false);
  addPalmClump(6.35, 0.07, -4.45, 0.68);
  addBush(6.37, 0.07, -5.85, 0.32, true);
  addBush(6.36, 0.07, -7.25, 0.3, false);
  addPalmClump(6.37, 0.07, -8.65, 0.78);

  // Sunlit background trees
  addBackgroundTree(-4.2, -6.5, 5.2);
  addBackgroundTree(-3.4, -12.8, 6.0);
  addBackgroundTree(2.8, -14.5, 5.6);
  addBackgroundTree(9.2, -11.5, 5.8);
  addBackgroundTree(9.8, -4.2, 4.9);

  void mats.pebble;
  return group;
}
