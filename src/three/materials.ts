import * as THREE from 'three';

export interface HouseMaterialPalette {
  /** Primary bright exterior plaster (warm off-white) */
  charcoalConcrete: THREE.MeshStandardMaterial;
  /** Secondary architectural accent concrete (warm light greige stone) */
  lightConcrete: THREE.MeshStandardMaterial;
  /** Crisp alabaster right-facade wall */
  facadeWhite: THREE.MeshStandardMaterial;
  /** Soft warm white interior plaster */
  interiorWall: THREE.MeshStandardMaterial;
  /** Recessed plaster shadow groove (tali air) */
  facadeGroove: THREE.MeshStandardMaterial;
  /** Natural honey-teak vertical timber slats */
  woodSlat: THREE.MeshStandardMaterial;
  /** Deep architectural bronze-charcoal frames & fascia */
  matteBlackMetal: THREE.MeshStandardMaterial;
  /** Light silver zincalume spandek roof */
  spandekRoof: THREE.MeshStandardMaterial;
  /** Warm white ceiling soffit */
  soffitWhite: THREE.MeshStandardMaterial;
  /** Clean timber overhang soffit accent */
  soffitWood: THREE.MeshStandardMaterial;
  /** Architectural wall section cap (Roof Off cutaway) */
  wallSectionCap: THREE.MeshStandardMaterial;
  /** Light warm sandstone-grey 40x40 carport tiles */
  carportTile: THREE.MeshStandardMaterial;
  /** Bright ivory 60x60 veined porcelain interior tiles */
  interiorTile: THREE.MeshStandardMaterial;
  /** Soft light-slate toilet floor tiles */
  toiletTile: THREE.MeshStandardMaterial;
  /** Bright glossy subway ceramic toilet & kitchen backsplash tiles */
  toiletWallTile: THREE.MeshStandardMaterial;
  /** Large clear reflective low-iron architectural glass */
  glass: THREE.MeshPhysicalMaterial;
  /** Airy sheer linen curtains */
  curtain: THREE.MeshStandardMaterial;
  /** Clean light-toned modern residential asphalt */
  asphalt: THREE.MeshStandardMaterial;
  /** Pale concrete curb & stepping stones */
  concreteCurb: THREE.MeshStandardMaterial;
  /** Lush sunlit tropical lawn */
  grass: THREE.MeshStandardMaterial;
  /** Garden soil & dark mulch */
  soil: THREE.MeshStandardMaterial;
  /** River pebble decorative planter groundcover */
  pebble: THREE.MeshStandardMaterial;
  /** Bright cream neighborhood perimeter fence */
  perimeterWall: THREE.MeshStandardMaterial;
  /** Warm 3000K recessed downlight & sconce lenses */
  downlightEmissive: THREE.MeshStandardMaterial;
  /** Warm interior lamp shades */
  interiorLampEmissive: THREE.MeshStandardMaterial;
  /** Bright natural white-oak interior woodwork */
  warmWood: THREE.MeshStandardMaterial;
  /** Medium walnut furniture accent */
  darkOak: THREE.MeshStandardMaterial;
  /** Light warm stone-grey linen sofa upholstery */
  sofaFabric: THREE.MeshStandardMaterial;
  /** Terracotta/sage accent cushions */
  pillowAccent: THREE.MeshStandardMaterial;
  pillowSage: THREE.MeshStandardMaterial;
  /** Crisp white cotton bedding */
  beddingWhite: THREE.MeshStandardMaterial;
  /** Soft sand-beige bed throw blanket */
  beddingThrow: THREE.MeshStandardMaterial;
  /** Bright ivory woven area rug */
  rugFabric: THREE.MeshStandardMaterial;
  /** White Calacatta quartz countertop */
  quartzCounter: THREE.MeshStandardMaterial;
  /** Brushed stainless steel & satin chrome */
  brushedSteel: THREE.MeshStandardMaterial;
  /** Satin brass/gold architectural hardware accent */
  satinBrass: THREE.MeshStandardMaterial;
  /** Glossy white ceramic sanitaryware & pots */
  ceramicWhite: THREE.MeshStandardMaterial;
  /** Minimalist framed artwork canvases */
  artCanvasWarm: THREE.MeshStandardMaterial;
  artCanvasSage: THREE.MeshStandardMaterial;
  /** Pearl-white metallic parked sedan */
  carPaint: THREE.MeshPhysicalMaterial;
  carGlass: THREE.MeshPhysicalMaterial;
  rubberTire: THREE.MeshStandardMaterial;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createConcreteTexture(
  baseHex: string,
  variation: number,
  seed: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const baseColor = new THREE.Color(baseHex);
  const r0 = Math.round(baseColor.r * 255);
  const g0 = Math.round(baseColor.g * 255);
  const b0 = Math.round(baseColor.b * 255);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const rand = seededRandom(seed);

  // Fine architectural stucco trowel mottling
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 16 + rand() * 68;
    const delta = (rand() - 0.5) * variation * 2;
    const rr = THREE.MathUtils.clamp(Math.round(r0 + delta), 0, 255);
    const gg = THREE.MathUtils.clamp(Math.round(g0 + delta), 0, 255);
    const bb = THREE.MathUtils.clamp(Math.round(b0 + delta), 0, 255);

    const grad = ctx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, `rgba(${rr},${gg},${bb},0.14)`);
    grad.addColorStop(1, `rgba(${rr},${gg},${bb},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle mineral plaster grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = (rand() - 0.5) * (variation * 0.45);
    data[i] = THREE.MathUtils.clamp(data[i] + grain, 0, 255);
    data[i + 1] = THREE.MathUtils.clamp(data[i + 1] + grain, 0, 255);
    data[i + 2] = THREE.MathUtils.clamp(data[i + 2] + grain, 0, 255);
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWoodTexture(
  baseHex: string,
  grainHex: string,
  highlightHex: string,
  maxAnisotropy: number,
  seed: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // Rich natural teak / oak fibers
  for (let i = 0; i < 190; i++) {
    const x = rand() * w;
    const width = 0.8 + rand() * 3.0;
    ctx.fillStyle = i % 3 === 0 ? highlightHex : grainHex;
    ctx.globalAlpha = 0.12 + rand() * 0.18;
    ctx.fillRect(x, 0, width, h);
  }
  ctx.globalAlpha = 1;

  // Fine organic wood cathedral streaks
  ctx.strokeStyle = grainHex;
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 45; i++) {
    const x0 = rand() * w;
    ctx.lineWidth = 0.6 + rand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    for (let y = 0; y <= h; y += 28) {
      ctx.lineTo(x0 + Math.sin(y * 0.022 + i) * 3.2, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createTileTexture(
  baseHex: string,
  groutHex: string,
  gridCount: number,
  variation: number,
  veining: boolean,
  maxAnisotropy: number,
  seed: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(seed);

  const cell = size / gridCount;
  const base = new THREE.Color(baseHex);
  const r0 = base.r * 255;
  const g0 = base.g * 255;
  const b0 = base.b * 255;

  for (let gx = 0; gx < gridCount; gx++) {
    for (let gy = 0; gy < gridCount; gy++) {
      const shade = (rand() - 0.5) * variation;
      const rr = THREE.MathUtils.clamp(Math.round(r0 + shade), 0, 255);
      const gg = THREE.MathUtils.clamp(Math.round(g0 + shade), 0, 255);
      const bb = THREE.MathUtils.clamp(Math.round(b0 + shade), 0, 255);
      ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      ctx.fillRect(gx * cell, gy * cell, cell, cell);

      if (veining) {
        ctx.strokeStyle = 'rgba(155, 148, 136, 0.18)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        const sx = gx * cell + rand() * cell;
        const sy = gy * cell + rand() * cell * 0.25;
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(
          gx * cell + rand() * cell,
          gy * cell + cell * 0.5,
          gx * cell + rand() * cell,
          gy * cell + cell
        );
        ctx.stroke();
      } else {
        for (let k = 0; k < 36; k++) {
          const sx = gx * cell + rand() * cell;
          const sy = gy * cell + rand() * cell;
          ctx.fillStyle =
            rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(60,55,48,0.06)';
          ctx.fillRect(sx, sy, 2, 2);
        }
      }
    }
  }

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = gridCount >= 4 ? 2.5 : 2.2;
  for (let i = 0; i <= gridCount; i++) {
    const p = i * cell;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPebbleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(7731);

  ctx.fillStyle = '#9D968A';
  ctx.fillRect(0, 0, size, size);

  const palette = ['#DFDBD2', '#CFCAC0', '#B5AEA2', '#E9E6E0', '#A49E94'];
  for (let i = 0; i < 480; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 3 + rand() * 6;
    const ry = 2.5 + rand() * 5;
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,55,48,0.18)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSpandekTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C9CED4';
  ctx.fillRect(0, 0, size, size);

  const ribs = 16;
  const ribW = size / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * ribW;
    const grad = ctx.createLinearGradient(x, 0, x + ribW, 0);
    grad.addColorStop(0.0, '#A5ABB2');
    grad.addColorStop(0.18, '#E4E8EC');
    grad.addColorStop(0.32, '#CFD4DA');
    grad.addColorStop(0.7, '#BCC2C9');
    grad.addColorStop(0.86, '#9AA0A8');
    grad.addColorStop(1.0, '#A5ABB2');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, ribW, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(4421);

  ctx.fillStyle = '#4B4F54';
  ctx.fillRect(0, 0, size, size);

  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 24;
    d[i] = THREE.MathUtils.clamp(d[i] + n, 0, 255);
    d[i + 1] = THREE.MathUtils.clamp(d[i + 1] + n, 0, 255);
    d[i + 2] = THREE.MathUtils.clamp(d[i + 2] + n, 0, 255);
  }
  ctx.putImageData(img, 0, 0);

  // Subtle clean white road edge marking line
  ctx.fillStyle = 'rgba(236, 236, 232, 0.55)';
  ctx.fillRect(0, 22, size, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(9923);

  ctx.fillStyle = '#628246';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 3 + rand() * 7;
    const shade = rand();
    ctx.strokeStyle =
      shade > 0.65 ? '#789B54' : shade > 0.3 ? '#537239' : '#82A25E';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 3, y - len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createArtworkTexture(
  bg: string,
  shape1: string,
  shape2: string
): THREE.CanvasTexture {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = shape1;
  ctx.beginPath();
  ctx.arc(w * 0.45, h * 0.44, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shape2;
  ctx.fillRect(w * 0.25, h * 0.62, w * 0.52, h * 0.16);

  ctx.strokeStyle = '#33302C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w * 0.58, h * 0.5, 42, 0.2, Math.PI * 1.4);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHouseMaterialPalette(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): HouseMaterialPalette {
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Bright warm-white & soft stone-greige architectural palette
  const warmWhiteTex = trackTex(createConcreteTexture('#ECE9E2', 11, 101, maxAniso));
  const softGreigeTex = trackTex(createConcreteTexture('#C8C3BA', 14, 202, maxAniso));
  const facadeWhiteTex = trackTex(createConcreteTexture('#F5F3EF', 9, 205, maxAniso));
  const teakSlatTex = trackTex(
    createWoodTexture('#A56F44', '#6E4526', '#C99567', maxAniso, 8841)
  );
  const whiteOakTex = trackTex(
    createWoodTexture('#C59C72', '#8B6542', '#DFBC94', maxAniso, 8852)
  );
  const soffitWoodTex = trackTex(
    createWoodTexture('#B58052', '#7E5431', '#D0A276', maxAniso, 8863)
  );
  const spandekTex = trackTex(createSpandekTexture(maxAniso));
  const asphaltTex = trackTex(createAsphaltTexture(maxAniso));
  const grassTex = trackTex(createGrassTexture(maxAniso));
  const pebbleTex = trackTex(createPebbleTexture(maxAniso));

  // Carport: bright warm sandstone-grey 40x40 cm outdoor matte tiles
  const carportTileTex = trackTex(
    createTileTexture('#C8C4BC', '#9D988E', 2, 11, false, maxAniso, 303)
  );
  // Interior: luminous ivory-cream 60x60 cm marble-veined porcelain tiles
  const interiorTileTex = trackTex(
    createTileTexture('#F1EEE7', '#D6D0C6', 2, 6, true, maxAniso, 404)
  );
  // Toilet floor: light terrazzo-slate 30x30 cm tiles
  const toiletTileTex = trackTex(
    createTileTexture('#B5B7B4', '#8E918E', 3, 9, false, maxAniso, 505)
  );
  // Toilet & kitchen backsplash walls: bright crisp glossy ceramic tiles
  const toiletWallTex = trackTex(
    createTileTexture('#ECECE9', '#C8CBC8', 4, 4, false, maxAniso, 606)
  );

  const artWarmTex = trackTex(createArtworkTexture('#F4F0E8', '#C98E66', '#9B8773'));
  const artSageTex = trackTex(createArtworkTexture('#F2F1EC', '#8DA08A', '#C8B8A2'));

  // Main primary wall (bright warm stone-white)
  const charcoalConcrete = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: softGreigeTex,
      roughness: 0.85,
      metalness: 0.02,
    })
  );

  // Secondary light architectural plaster
  const lightConcrete = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: warmWhiteTex,
      roughness: 0.84,
      metalness: 0.02,
    })
  );

  const facadeWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: facadeWhiteTex,
      roughness: 0.82,
      metalness: 0.02,
    })
  );

  const interiorWall = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#F7F5F0',
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const facadeGroove = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#9C968C',
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const woodSlat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: teakSlatTex,
      roughness: 0.56,
      metalness: 0.04,
    })
  );

  // Sleek dark architectural bronze-charcoal metal frames (crisp contrast against bright plaster)
  const matteBlackMetal = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#2B2D30',
      roughness: 0.34,
      metalness: 0.58,
    })
  );

  const spandekRoof = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#DCE1E6',
      map: spandekTex,
      roughness: 0.38,
      metalness: 0.55,
    })
  );

  const soffitWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#F6F4EF',
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const soffitWood = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: soffitWoodTex,
      roughness: 0.58,
      metalness: 0.04,
    })
  );

  const wallSectionCap = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#34383E',
      roughness: 0.72,
      metalness: 0.08,
    })
  );

  const carportTile = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: carportTileTex,
      roughness: 0.78,
      metalness: 0.03,
    })
  );

  const interiorTile = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: interiorTileTex,
      roughness: 0.24,
      metalness: 0.05,
    })
  );

  const toiletTile = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: toiletTileTex,
      roughness: 0.6,
      metalness: 0.03,
    })
  );

  const toiletWallTile = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: toiletWallTex,
      roughness: 0.26,
      metalness: 0.04,
    })
  );

  // Crystal-clear reflective sky-tinted low-iron architectural glass
  const glass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#C9E1EE',
      roughness: 0.04,
      metalness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.82,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.92,
      ior: 1.52,
      thickness: 0.06,
      reflectivity: 0.95,
      envMapIntensity: 1.5,
      depthWrite: false,
    })
  );

  const curtain = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FAF7F2',
      roughness: 0.92,
      metalness: 0.0,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    })
  );

  const asphalt = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: asphaltTex,
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const concreteCurb = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#D5D2CB',
      roughness: 0.82,
      metalness: 0.02,
    })
  );

  const grass = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: grassTex,
      roughness: 0.94,
      metalness: 0.0,
    })
  );

  const soil = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#46372C',
      roughness: 0.96,
      metalness: 0.0,
    })
  );

  const pebble = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: pebbleTex,
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const perimeterWall = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#DEDAD2',
      roughness: 0.86,
      metalness: 0.02,
    })
  );

  const downlightEmissive = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFF8EA',
      emissive: new THREE.Color('#FFC472'),
      emissiveIntensity: 0.0,
      roughness: 0.2,
      metalness: 0.1,
    })
  );

  const interiorLampEmissive = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFF7E8',
      emissive: new THREE.Color('#FFCB80'),
      emissiveIntensity: 0.0,
      roughness: 0.3,
      metalness: 0.0,
    })
  );

  const warmWood = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: whiteOakTex,
      roughness: 0.52,
      metalness: 0.03,
    })
  );

  const darkOak = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#6E4B32',
      roughness: 0.48,
      metalness: 0.04,
    })
  );

  const sofaFabric = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#A9A39A',
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const pillowAccent = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#C27A52',
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const pillowSage = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#7D927B',
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const beddingWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FAF8F4',
      roughness: 0.86,
      metalness: 0.0,
    })
  );

  const beddingThrow = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#B5A894',
      roughness: 0.9,
      metalness: 0.0,
    })
  );

  const rugFabric = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#E7E2D8',
      roughness: 0.95,
      metalness: 0.0,
    })
  );

  const quartzCounter = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#F5F3EE',
      roughness: 0.2,
      metalness: 0.04,
    })
  );

  const brushedSteel = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#B8BDC2',
      roughness: 0.24,
      metalness: 0.85,
    })
  );

  const satinBrass = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#C9A46B',
      roughness: 0.28,
      metalness: 0.84,
    })
  );

  const ceramicWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FAFBFC',
      roughness: 0.14,
      metalness: 0.03,
    })
  );

  const artCanvasWarm = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: artWarmTex,
      roughness: 0.85,
    })
  );

  const artCanvasSage = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: artSageTex,
      roughness: 0.85,
    })
  );

  // Sleek pearl-white metallic sedan matching the light modern house palette
  const carPaint = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#E8ECEF',
      roughness: 0.18,
      metalness: 0.45,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.35,
    })
  );

  const carGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#202A34',
      roughness: 0.06,
      metalness: 0.25,
      clearcoat: 1.0,
      envMapIntensity: 1.4,
    })
  );

  const rubberTire = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#232528',
      roughness: 0.86,
      metalness: 0.05,
    })
  );

  return {
    charcoalConcrete,
    lightConcrete,
    facadeWhite,
    interiorWall,
    facadeGroove,
    woodSlat,
    matteBlackMetal,
    spandekRoof,
    soffitWhite,
    soffitWood,
    wallSectionCap,
    carportTile,
    interiorTile,
    toiletTile,
    toiletWallTile,
    glass,
    curtain,
    asphalt,
    concreteCurb,
    grass,
    soil,
    pebble,
    perimeterWall,
    downlightEmissive,
    interiorLampEmissive,
    warmWood,
    darkOak,
    sofaFabric,
    pillowAccent,
    pillowSage,
    beddingWhite,
    beddingThrow,
    rugFabric,
    quartzCounter,
    brushedSteel,
    satinBrass,
    ceramicWhite,
    artCanvasWarm,
    artCanvasSage,
    carPaint,
    carGlass,
    rubberTire,
    dispose: () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
