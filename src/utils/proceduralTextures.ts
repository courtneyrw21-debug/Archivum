import * as THREE from 'three';

/**
 * Procedural Wood/Stone Texture Generator
 * Generates natural light limestone/travertine grain, plank seams, and gentle perimeter vignette.
 */
export function makeWoodTexture(
  baseColor: string = '#f1f5f9',
  grainColor: string = 'rgba(148,163,184,',
  w: number = 512,
  h: number = 512,
  plankWidth: number = 64
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Plank seams
  const pw = plankWidth || 64;
  ctx.strokeStyle = 'rgba(203,213,225,0.7)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= w; x += pw) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Grain lines
  for (let i = 0; i < 220; i++) {
    const yy = Math.random() * h;
    const amp = 4 + Math.random() * 10;
    const freq = 0.01 + Math.random() * 0.02;
    ctx.strokeStyle = grainColor + (0.06 + Math.random() * 0.1).toFixed(2) + ')';
    ctx.lineWidth = 0.6 + Math.random() * 1.4;
    ctx.beginPath();
    for (let x2 = 0; x2 <= w; x2 += 6) {
      const y2 = yy + Math.sin(x2 * freq + i) * amp;
      if (x2 === 0) ctx.moveTo(x2, y2);
      else ctx.lineTo(x2, y2);
    }
    ctx.stroke();
  }

  // Natural subtle mineral mottles
  for (let k = 0; k < 5; k++) {
    const kx = Math.random() * w;
    const ky = Math.random() * h;
    const kr = 6 + Math.random() * 10;
    const grad = ctx.createRadialGradient(kx, ky, 1, kx, ky, kr);
    grad.addColorStop(0, 'rgba(203,213,225,0.4)');
    grad.addColorStop(1, 'rgba(203,213,225,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(kx, ky, kr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75);
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(1, 'rgba(226,232,240,0.4)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export interface MarbleOptions {
  baseLight?: string;
  baseDark?: string;
  veinGold?: string;
  veinGrey?: string;
  veinCount?: number;
}

/**
 * Procedural Italian White Carrara Marble Texture Generator
 * Features multi-frequency soft grey and subtle mineral veining, cloudy mottling, and specular sheen.
 */
export function makeMarbleTexture(
  w: number = 1024,
  h: number = 1024,
  options: MarbleOptions = {}
): THREE.CanvasTexture {
  const baseLight = options.baseLight || '#ffffff';
  const baseDark = options.baseDark || '#f1f5f9';
  const veinGold = options.veinGold || 'rgba(148,163,184,';
  const veinGrey = options.veinGrey || 'rgba(100,116,139,';
  const veinCount = options.veinCount || 9;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Base marble field
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, baseLight);
  baseGrad.addColorStop(0.5, baseDark);
  baseGrad.addColorStop(1, baseLight);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Cloudy mottling
  for (let m = 0; m < 60; m++) {
    const mx = Math.random() * w;
    const my = Math.random() * h;
    const mr = 40 + Math.random() * 160;
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
    const shade = Math.random() > 0.5 ? 'rgba(255,255,255,0.4)' : 'rgba(226,232,240,0.3)';
    mg.addColorStop(0, shade);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw complex flowing veins
  function drawVein(
    startX: number,
    startY: number,
    segments: number,
    widthStart: number,
    colorFn: (alpha: number) => string
  ) {
    if (!ctx) return;
    let x = startX;
    let y = startY;
    let angle = Math.random() * Math.PI * 2;
    const points: [number, number][] = [[x, y]];

    for (let s = 0; s < segments; s++) {
      angle += (Math.random() - 0.5) * 0.9;
      const stepLen = 20 + Math.random() * 50;
      x += Math.cos(angle) * stepLen;
      y += Math.sin(angle) * stepLen;
      points.push([x, y]);
    }

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let p = 1; p < points.length - 1; p++) {
      const midX = (points[p][0] + points[p + 1][0]) / 2;
      const midY = (points[p][1] + points[p + 1][1]) / 2;
      ctx.quadraticCurveTo(points[p][0], points[p][1], midX, midY);
    }
    ctx.lineWidth = widthStart;
    ctx.strokeStyle = colorFn(0.35 + Math.random() * 0.25);
    ctx.lineCap = 'round';
    ctx.stroke();

    const branches = 2 + Math.floor(Math.random() * 3);
    for (let br = 0; br < branches; br++) {
      const originIdx = Math.floor(Math.random() * (points.length - 2)) + 1;
      const ox = points[originIdx][0];
      const oy = points[originIdx][1];
      let bAngle = angle + (Math.random() - 0.5) * 2.2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      let bx = ox;
      let by = oy;
      for (let bs = 0; bs < 4 + Math.floor(Math.random() * 4); bs++) {
        bAngle += (Math.random() - 0.5) * 0.7;
        bx += Math.cos(bAngle) * (10 + Math.random() * 22);
        by += Math.sin(bAngle) * (10 + Math.random() * 22);
        ctx.lineTo(bx, by);
      }
      ctx.lineWidth = widthStart * 0.35;
      ctx.strokeStyle = colorFn(0.15 + Math.random() * 0.2);
      ctx.stroke();
    }
  }

  for (let v = 0; v < veinCount; v++) {
    const sx = Math.random() * w;
    const sy = Math.random() * h;
    const isGold = Math.random() > 0.4;
    drawVein(sx, sy, 6 + Math.floor(Math.random() * 5), 1.4 + Math.random() * 2.2, (alpha) => {
      return (isGold ? veinGold : veinGrey) + alpha.toFixed(2) + ')';
    });
  }

  // Hairline micro-fractures
  ctx.globalAlpha = 1;
  for (let f = 0; f < 140; f++) {
    const fx = Math.random() * w;
    const fy = Math.random() * h;
    const flen = 8 + Math.random() * 30;
    const fang = Math.random() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(fang) * flen, fy + Math.sin(fang) * flen);
    ctx.lineWidth = 0.4 + Math.random() * 0.5;
    ctx.strokeStyle = 'rgba(148,163,184,' + (0.08 + Math.random() * 0.12).toFixed(2) + ')';
    ctx.stroke();
  }

  // Specular sheen
  const sheen = ctx.createRadialGradient(w * 0.3, h * 0.25, 10, w * 0.5, h * 0.5, w * 0.8);
  sheen.addColorStop(0, 'rgba(255,255,255,0.4)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Procedural Marble Bump Map Generator
 */
export function makeMarbleBumpTexture(w: number = 512, h: number = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 220; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 10 + Math.random() * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const v = 210 + Math.floor(Math.random() * 40);
    g.addColorStop(0, `rgba(${v},${v},${v},0.5)`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Procedural Manuscript Page Texture Generator
 */
export function makePageTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(71,85,105,0.4)';
  ctx.lineWidth = 1.4;
  for (let y = 14; y < h - 10; y += 10) {
    ctx.beginPath();
    const xEnd = w - 16 - Math.random() * 30;
    ctx.moveTo(14, y);
    ctx.lineTo(xEnd, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(15,23,42,0.4)';
  ctx.beginPath();
  ctx.moveTo(w * 0.18, 0);
  ctx.lineTo(w * 0.18, h);
  ctx.stroke();
  return new THREE.CanvasTexture(canvas);
}

/**
 * Procedural Cloud Sprite Texture Generator
 */
export function makeCloudTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, w, h);
  const puffs = [
    { x: 70, y: 95, r: 55 },
    { x: 120, y: 75, r: 62 },
    { x: 170, y: 90, r: 52 },
    { x: 100, y: 105, r: 48 },
    { x: 150, y: 110, r: 45 },
    { x: 200, y: 100, r: 38 }
  ];
  puffs.forEach((p) => {
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  return new THREE.CanvasTexture(canvas);
}

/**
 * Procedural Celestial Music Note Glyph Texture Generator
 */
export function makeMusicNoteTexture(glyph: string = '\u266A'): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, w, h);
  ctx.font = '92px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f172a';
  ctx.shadowColor = 'rgba(148,163,184,0.6)';
  ctx.shadowBlur = 10;
  ctx.fillText(glyph, w / 2, h / 2 + 4);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Procedural Carrara White & Statuario Marble Texture Generator
 * Distinctive bright white ground with soft slate-grey veins and crisp marble sheen.
 */
export function makeGoldenCalcuttaMarbleTexture(
  w: number = 1024,
  h: number = 1024
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // 1. Pure crisp white marble base
  const baseGrad = ctx.createLinearGradient(0, 0, w, h);
  baseGrad.addColorStop(0, '#ffffff');
  baseGrad.addColorStop(0.35, '#f8fafc');
  baseGrad.addColorStop(0.7, '#f1f5f9');
  baseGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Translucent mineral clouds
  for (let i = 0; i < 45; i++) {
    const cx = Math.random() * w;
    const cy = Math.random() * h;
    const cr = 40 + Math.random() * 150;
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
    cg.addColorStop(0, 'rgba(241, 245, 249, 0.4)');
    cg.addColorStop(0.5, 'rgba(226, 232, 240, 0.25)');
    cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Flowing Slate Marble Ribbon Veins
  const drawCalcuttaVein = (
    sx: number,
    sy: number,
    angle: number,
    len: number,
    color1: string,
    color2: string,
    width: number
  ) => {
    let currX = sx;
    let currY = sy;
    let currAngle = angle;
    ctx.beginPath();
    ctx.moveTo(currX, currY);

    const steps = 14;
    const stepSize = len / steps;
    const pts: [number, number][] = [[currX, currY]];

    for (let s = 0; s < steps; s++) {
      currAngle += (Math.random() - 0.5) * 0.75;
      currX += Math.cos(currAngle) * stepSize;
      currY += Math.sin(currAngle) * stepSize;
      pts.push([currX, currY]);
    }

    // Smooth spline
    for (let p = 1; p < pts.length - 1; p++) {
      const mx = (pts[p][0] + pts[p + 1][0]) / 2;
      const my = (pts[p][1] + pts[p + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[p][0], pts[p][1], mx, my);
    }

    const veinGrad = ctx.createLinearGradient(sx, sy, currX, currY);
    veinGrad.addColorStop(0, color1);
    veinGrad.addColorStop(0.5, color2);
    veinGrad.addColorStop(1, color1);

    ctx.strokeStyle = veinGrad;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Vein inner fine line
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
    ctx.lineWidth = Math.max(0.8, width * 0.3);
    ctx.stroke();

    // Side micro-branches
    for (let b = 0; b < 3; b++) {
      const idx = Math.floor(Math.random() * (pts.length - 2)) + 1;
      const bx = pts[idx][0];
      const by = pts[idx][1];
      let branchAngle = currAngle + (Math.random() - 0.5) * 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      let px = bx;
      let py = by;
      for (let k = 0; k < 4; k++) {
        branchAngle += (Math.random() - 0.5) * 0.6;
        px += Math.cos(branchAngle) * (15 + Math.random() * 20);
        py += Math.sin(branchAngle) * (15 + Math.random() * 20);
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = width * 0.25;
      ctx.stroke();
    }
  };

  // Primary slate & soft graphite veins
  drawCalcuttaVein(0, h * 0.2, 0.5, w * 1.2, 'rgba(148, 163, 184, 0.55)', 'rgba(100, 116, 139, 0.45)', 5.5);
  drawCalcuttaVein(w * 0.1, 0, 0.8, h * 1.3, 'rgba(148, 163, 184, 0.45)', 'rgba(71, 85, 105, 0.4)', 4.5);
  drawCalcuttaVein(w * 0.7, h, -0.6, h * 1.1, 'rgba(203, 213, 225, 0.6)', 'rgba(148, 163, 184, 0.4)', 3.5);
  drawCalcuttaVein(w, h * 0.6, -2.4, w * 0.9, 'rgba(148, 163, 184, 0.5)', 'rgba(100, 116, 139, 0.45)', 4);

  // Micro-fracture web
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
  ctx.lineWidth = 0.8;
  for (let f = 0; f < 80; f++) {
    const fx = Math.random() * w;
    const fy = Math.random() * h;
    const flen = 10 + Math.random() * 40;
    const fang = Math.random() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(fang) * flen, fy + Math.sin(fang) * flen);
    ctx.stroke();
  }

  // Specular sheen overlay
  const sheen = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, w * 0.75);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Procedural Classical Fluted White Carrara Marble Pillar Texture
 * Fluted Doric/Corinthian columns with carved Greek uncial stone inscriptions and subtle marble shading.
 */
export function makeBlackAncientDamagedGreekPillarTexture(
  w: number = 512,
  h: number = 1024
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // 1. Pristine White Carrara Marble Base
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // 2. Classical Doric/Corinthian column fluting vertical striations (Light stone shading)
  const numFlutes = 16;
  const fluteWidth = w / numFlutes;
  for (let i = 0; i < numFlutes; i++) {
    const fx = i * fluteWidth;
    const fluteGrad = ctx.createLinearGradient(fx, 0, fx + fluteWidth, 0);
    fluteGrad.addColorStop(0, 'rgba(226, 232, 240, 0.7)');
    fluteGrad.addColorStop(0.3, 'rgba(241, 245, 249, 0.95)');
    fluteGrad.addColorStop(0.7, 'rgba(255, 255, 255, 1.0)');
    fluteGrad.addColorStop(1, 'rgba(203, 213, 225, 0.7)');
    ctx.fillStyle = fluteGrad;
    ctx.fillRect(fx, 0, fluteWidth, h);

    // Arris groove ridge
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    ctx.lineTo(fx, h);
    ctx.stroke();
  }

  // 3. Ancient Weathering & Chiseled Stone Relief
  for (let c = 0; c < 25; c++) {
    const cx = Math.random() * w;
    const cy = Math.random() * h;
    const cr = 4 + Math.random() * 16;
    const chipGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
    chipGrad.addColorStop(0, 'rgba(203, 213, 225, 0.5)');
    chipGrad.addColorStop(0.7, 'rgba(241, 245, 249, 0.3)');
    chipGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = chipGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();

    // Fracture lines from chip
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + (Math.random() - 0.5) * 30, cy + (Math.random() - 0.5) * 35);
    ctx.stroke();
  }

  // 4. Carved Ancient Greek Lettering / Sacred Nomina Sacra in Classic Incised Stone
  const greekGlyphs = ['Α', 'Ω', 'ΙϹ', 'ΧϹ', 'ΘΕΟϹ', 'ΛΟΓΟϹ', 'ΦΩϹ', 'ΖΩΗ', 'ΣΟΦΙΑ', 'ΔΟΞΑ', 'ΕΝΩΧ', 'ΜΙΧΑΗΛ', 'ΓΑΒΡΙΗΛ'];
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  for (let g = 0; g < 18; g++) {
    const gx = (g % 4 + 0.5) * (w / 4);
    const gy = 120 + Math.floor(g / 4) * 180 + (Math.random() - 0.5) * 40;
    const glyph = greekGlyphs[g % greekGlyphs.length];

    // Carved shadow
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillText(glyph, gx + 1, gy + 1);

    // Incised slate-grey carved text
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.fillText(glyph, gx, gy);
  }

  // 5. Soft grey marble micro-veins across the white column
  for (let v = 0; v < 8; v++) {
    const vx = Math.random() * w;
    const vy = Math.random() * h;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.lineTo(vx + (Math.random() - 0.5) * 120, vy + (Math.random() - 0.5) * 180);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Procedural White Marble & Travertine Alphabetical Bookshelf Texture
 * Refined light vellum, parchment, cloth and embossed spines organized alphabetically (A-Z)
 */
export function makeAlphabeticalBookshelfTexture(
  w: number = 1024,
  h: number = 512,
  letterRange: string = 'A – D'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // White travertine marble shelf background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  const numShelves = 3;
  const shelfHeight = h / numShelves;

  const bookColors = [
    '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569',
    '#334155', '#1e293b', '#0f172a', '#e0e7ff', '#c7d2fe',
    '#f1f5f9', '#f8fafc', '#dbeafe', '#bfdbfe', '#93c5fd'
  ];

  for (let s = 0; s < numShelves; s++) {
    const sy = s * shelfHeight;

    // Shelf carved stone molding
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, sy + shelfHeight - 14, w, 14);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, sy + shelfHeight - 4, w, 4);

    // Books on this shelf
    let bx = 16;
    let bookIndex = 0;
    while (bx < w - 24) {
      const bookWidth = 14 + (Math.sin(s * 10 + bookIndex) * 0.5 + 0.5) * 18;
      const bookH = shelfHeight - 20 - (Math.cos(s * 7 + bookIndex) * 0.5 + 0.5) * 16;
      const by = sy + (shelfHeight - 14 - bookH);

      const color = bookColors[(s * 13 + bookIndex) % bookColors.length];
      ctx.fillStyle = color;
      ctx.fillRect(bx, by, bookWidth, bookH);

      // Spine ribbing & embossing
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(bx, by, 2, bookH);
      ctx.fillRect(bx + bookWidth - 2, by, 2, bookH);

      // Silver/slate spine accents
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(bx + 2, by + bookH * 0.18, bookWidth - 4, 2);
      ctx.fillRect(bx + 2, by + bookH * 0.24, bookWidth - 4, 1.5);
      ctx.fillRect(bx + 2, by + bookH * 0.78, bookWidth - 4, 2);

      // Micro title lettering simulation
      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
      for (let l = 0; l < 4; l++) {
        ctx.fillRect(bx + 3, by + bookH * 0.38 + l * 5, Math.max(3, bookWidth - 6), 2);
      }

      bx += bookWidth + 1.5;
      bookIndex++;
    }

    // Shelf Alphabetical Inscription Plaque
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w * 0.42, sy + shelfHeight - 12, w * 0.16, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${letterRange} • VOL. ${s + 1}`, w * 0.5, sy + shelfHeight - 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Procedural Hyper-Realistic Angel Wing Feather Diffuse Texture
 * Features multi-tier remiges feathers, micro-barb filaments, keratin rachis quill,
 * base plumules (downy fluff), and subtle photonic opal iridescence.
 */
export function makeAngelWingFeatherTexture(
  w: number = 1024,
  h: number = 2048,
  glowColor: string = 'rgba(254, 240, 138, 0.4)'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, w, h);

  // 1. Soft ethereal feather silhouette base
  const featherGrad = ctx.createLinearGradient(w * 0.5, 0, w * 0.5, h);
  featherGrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  featherGrad.addColorStop(0.3, 'rgba(254, 252, 247, 0.96)');
  featherGrad.addColorStop(0.7, 'rgba(248, 250, 252, 0.92)');
  featherGrad.addColorStop(1, 'rgba(226, 232, 240, 0.8)');

  // 2. Render Layered Primary & Secondary Flight Feathers (Remiges)
  const numPlumes = 14;
  for (let p = 0; p < numPlumes; p++) {
    const py = (p / numPlumes) * h * 0.9 + 40;
    const pWidth = w * (0.35 + (p / numPlumes) * 0.55);
    const pLength = h * 0.22;
    const curveTilt = ((p - numPlumes / 2) / numPlumes) * 0.45;

    ctx.save();
    ctx.translate(w * 0.5, py);
    ctx.rotate(curveTilt);

    // Feather Vane Body Shape (Left & Right Vanes)
    const vaneGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, pWidth * 0.55);
    vaneGrad.addColorStop(0, '#ffffff');
    vaneGrad.addColorStop(0.4, '#fafaf9');
    vaneGrad.addColorStop(0.75, '#f1f5f9');
    vaneGrad.addColorStop(0.92, '#e2e8f0');
    vaneGrad.addColorStop(1, 'rgba(203, 213, 225, 0)');

    ctx.fillStyle = vaneGrad;
    ctx.beginPath();
    ctx.moveTo(0, -pLength * 0.5);
    ctx.bezierCurveTo(pWidth * 0.6, -pLength * 0.3, pWidth * 0.5, pLength * 0.4, 0, pLength * 0.5);
    ctx.bezierCurveTo(-pWidth * 0.5, pLength * 0.4, -pWidth * 0.6, -pLength * 0.3, 0, -pLength * 0.5);
    ctx.fill();

    // Thousands of Micro-Barb Filaments with directional angling
    const barbsCount = 140;
    for (let b = 0; b < barbsCount; b++) {
      const by = -pLength * 0.5 + (b / barbsCount) * pLength;
      const bFrac = b / barbsCount;
      const curVaneW = pWidth * Math.sin(bFrac * Math.PI) * 0.5;
      const angle = (bFrac - 0.5) * 0.35;

      // Left vane barb
      ctx.strokeStyle =
        b % 4 === 0 ? 'rgba(203, 213, 225, 0.45)' : 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = b % 7 === 0 ? 1.2 : 0.6;
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.quadraticCurveTo(
        -curVaneW * 0.5,
        by + curVaneW * 0.3 + angle * 20,
        -curVaneW,
        by + curVaneW * 0.5
      );
      ctx.stroke();

      // Right vane barb
      ctx.strokeStyle =
        b % 4 === 0 ? 'rgba(203, 213, 225, 0.45)' : 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.quadraticCurveTo(
        curVaneW * 0.5,
        by + curVaneW * 0.3 + angle * 20,
        curVaneW,
        by + curVaneW * 0.5
      );
      ctx.stroke();
    }

    // Central Keratin Rachis (Quill Shaft)
    const shaftGrad = ctx.createLinearGradient(-4, 0, 4, 0);
    shaftGrad.addColorStop(0, '#cbd5e1');
    shaftGrad.addColorStop(0.3, '#ffffff');
    shaftGrad.addColorStop(0.7, '#f8fafc');
    shaftGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(-2.5, -pLength * 0.5);
    ctx.lineTo(2.5, -pLength * 0.5);
    ctx.lineTo(4.5, pLength * 0.5);
    ctx.lineTo(-4.5, pLength * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 3. Base Downy Fluff (Plumules & Afterfeathers)
  for (let f = 0; f < 300; f++) {
    const fx = w * 0.5 + (Math.random() - 0.5) * (w * 0.4);
    const fy = h * 0.05 + Math.random() * (h * 0.3);
    const flen = 15 + Math.random() * 45;
    const fangle = (Math.random() - 0.5) * Math.PI;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 0.8 + Math.random() * 0.8;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.bezierCurveTo(
      fx + Math.cos(fangle) * flen * 0.5,
      fy + Math.sin(fangle) * flen * 0.5 + 5,
      fx + Math.cos(fangle) * flen,
      fy + Math.sin(fangle) * flen + 12,
      fx + Math.cos(fangle) * flen * 1.2,
      fy + Math.sin(fangle) * flen * 1.2 + 20
    );
    ctx.stroke();
  }

  // 4. Subtle Opaline & Golden Photonic Iridescence
  const opalescence = ctx.createLinearGradient(0, 0, w, h);
  opalescence.addColorStop(0, 'rgba(254, 240, 138, 0.15)'); // Soft Gold
  opalescence.addColorStop(0.35, 'rgba(186, 230, 253, 0.12)'); // Sky Cyan
  opalescence.addColorStop(0.65, 'rgba(244, 114, 182, 0.08)'); // Rose Quartz
  opalescence.addColorStop(1, 'rgba(216, 180, 254, 0.1)'); // Violet
  ctx.fillStyle = opalescence;
  ctx.fillRect(0, 0, w, h);

  // 5. Main Central Wing Arm Quill Skeleton
  const mainSpine = ctx.createLinearGradient(w * 0.5 - 6, 0, w * 0.5 + 6, 0);
  mainSpine.addColorStop(0, 'rgba(203, 213, 225, 0.7)');
  mainSpine.addColorStop(0.3, 'rgba(255, 255, 255, 0.95)');
  mainSpine.addColorStop(0.7, 'rgba(248, 250, 252, 0.9)');
  mainSpine.addColorStop(1, 'rgba(148, 163, 184, 0.8)');
  ctx.fillStyle = mainSpine;
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 4, 0);
  ctx.lineTo(w * 0.5 + 4, 0);
  ctx.lineTo(w * 0.5 + 1.5, h);
  ctx.lineTo(w * 0.5 - 1.5, h);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 16;
  return tex;
}

/**
 * Procedural Hyper-Realistic Angel Wing Normal Map Generator
 * Generates true 3D tangent-space vectors for quills, vane grooves, barb ridges, and down fluff.
 */
export function makeAngelWingNormalMap(w: number = 512, h: number = 1024): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // 1. Neutral Tangent Space Normal (0.5, 0.5, 1.0) -> RGB (128, 128, 255)
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, w, h);

  // 2. Feather Vane Curved Normal Relief
  const numPlumes = 14;
  for (let p = 0; p < numPlumes; p++) {
    const py = (p / numPlumes) * h * 0.9 + 20;
    const pWidth = w * (0.35 + (p / numPlumes) * 0.55);
    const pLength = h * 0.22;
    const curveTilt = ((p - numPlumes / 2) / numPlumes) * 0.45;

    ctx.save();
    ctx.translate(w * 0.5, py);
    ctx.rotate(curveTilt);

    // Left Vane (Angled Normal: Red < 128)
    const leftGrad = ctx.createLinearGradient(-pWidth * 0.5, 0, 0, 0);
    leftGrad.addColorStop(0, 'rgb(95, 128, 240)');
    leftGrad.addColorStop(1, 'rgb(128, 128, 255)');
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(0, -pLength * 0.5);
    ctx.bezierCurveTo(-pWidth * 0.6, -pLength * 0.3, -pWidth * 0.5, pLength * 0.4, 0, pLength * 0.5);
    ctx.closePath();
    ctx.fill();

    // Right Vane (Angled Normal: Red > 128)
    const rightGrad = ctx.createLinearGradient(0, 0, pWidth * 0.5, 0);
    rightGrad.addColorStop(0, 'rgb(128, 128, 255)');
    rightGrad.addColorStop(1, 'rgb(165, 128, 240)');
    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(0, -pLength * 0.5);
    ctx.bezierCurveTo(pWidth * 0.6, -pLength * 0.3, pWidth * 0.5, pLength * 0.4, 0, pLength * 0.5);
    ctx.closePath();
    ctx.fill();

    // Prominent Quill Ridge Normal (Embossed Center)
    const quillGrad = ctx.createLinearGradient(-3, 0, 3, 0);
    quillGrad.addColorStop(0, 'rgb(90, 128, 220)');
    quillGrad.addColorStop(0.5, 'rgb(128, 128, 255)');
    quillGrad.addColorStop(1, 'rgb(170, 128, 220)');
    ctx.fillStyle = quillGrad;
    ctx.fillRect(-3, -pLength * 0.5, 6, pLength);

    // Micro-Barb Grooves
    for (let b = 0; b < 60; b++) {
      const by = -pLength * 0.5 + (b / 60) * pLength;
      ctx.strokeStyle = b % 2 === 0 ? 'rgb(115, 128, 245)' : 'rgb(145, 128, 245)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-pWidth * 0.45, by + 4);
      ctx.lineTo(pWidth * 0.45, by + 4);
      ctx.stroke();
    }

    ctx.restore();
  }

  // 3. Central Wing Spine Normal
  const mainSpineGrad = ctx.createLinearGradient(w * 0.5 - 5, 0, w * 0.5 + 5, 0);
  mainSpineGrad.addColorStop(0, 'rgb(80, 128, 210)');
  mainSpineGrad.addColorStop(0.5, 'rgb(128, 128, 255)');
  mainSpineGrad.addColorStop(1, 'rgb(180, 128, 210)');
  ctx.fillStyle = mainSpineGrad;
  ctx.fillRect(w * 0.5 - 4, 0, 8, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 16;
  return tex;
}

/**
 * Procedural Angel Wing Roughness & Specular Map
 */
export function makeAngelWingRoughnessMap(w: number = 512, h: number = 1024): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Velvety feather vane base roughness (0.45 - 0.6)
  ctx.fillStyle = '#7a7a7a';
  ctx.fillRect(0, 0, w, h);

  // Micro-sheen highlights across vanes
  for (let i = 0; i < 40; i++) {
    const y = (i / 40) * h;
    ctx.fillStyle = i % 2 === 0 ? '#5a5a5a' : '#686868';
    ctx.fillRect(0, y, w, 12);
  }

  // Highly specular polished Keratin Quill Shaft (Roughness ~0.15 = dark grey)
  ctx.fillStyle = '#282828';
  ctx.fillRect(w * 0.5 - 3, 0, 6, h);

  // Soft high-roughness down at base (Roughness ~0.85 = bright white/grey)
  const downGrad = ctx.createLinearGradient(0, 0, 0, h * 0.35);
  downGrad.addColorStop(0, 'rgba(220, 220, 220, 0.85)');
  downGrad.addColorStop(1, 'rgba(220, 220, 220, 0)');
  ctx.fillStyle = downGrad;
  ctx.fillRect(0, 0, w, h * 0.35);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * Procedural Hyper-Realistic Translucent Alabaster & Carrara Skin Texture
 * Simulates subsurface scattering, fine micro-crystalline structure, subtle skin undertones,
 * and gold leaf alchemical filigree.
 */
export function makeHyperRealisticAngelicSkinTexture(
  w: number = 512,
  h: number = 512
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // 1. Translucent Ivory & Rose Subsurface Base
  const baseGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, w * 0.7);
  baseGrad.addColorStop(0, '#fffbf5'); // Luminous ivory
  baseGrad.addColorStop(0.5, '#fef3e7'); // Warm rose undertone
  baseGrad.addColorStop(0.85, '#faebd7'); // Antique alabaster
  baseGrad.addColorStop(1, '#f3e8df');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Micro-crystalline Alabaster Mottling
  for (let m = 0; m < 150; m++) {
    const mx = Math.random() * w;
    const my = Math.random() * h;
    const mr = 4 + Math.random() * 20;
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
    mg.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
    mg.addColorStop(1, 'rgba(254, 240, 225, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Delicate Alchemical Gold Leaf Micro-Filigree Veining
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.25)';
  ctx.lineWidth = 0.75;
  for (let v = 0; v < 6; v++) {
    let vx = (v + 0.5) * (w / 6) + (Math.random() - 0.5) * 30;
    let vy = Math.random() * h;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 8; s++) {
      vx += (Math.random() - 0.5) * 35;
      vy += (Math.random() - 0.5) * 45;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Procedural Hyper-Realistic Liturgical Damask Robe Fabric Texture
 * Woven silk damask with gold-thread floral rosettes, liturgical cross medallions,
 * and micro-thread weave texture.
 */
export function makeHyperRealisticAngelicRobeDamaskTexture(
  w: number = 1024,
  h: number = 1024
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // 1. Pristine Luminous Cream/Ivory Silk Ground
  ctx.fillStyle = '#fafaf9';
  ctx.fillRect(0, 0, w, h);

  // 2. Micro-Thread Weave Striations (Damask Twill Weave)
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 0.8;
  for (let x = 0; x <= w; x += 3) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // 3. Gold-Thread Damask Rosettes & Celestial Motifs Grid
  const tileSize = 128;
  for (let row = 0; row < h / tileSize; row++) {
    for (let col = 0; col < w / tileSize; col++) {
      const cx = col * tileSize + tileSize * 0.5;
      const cy = row * tileSize + tileSize * 0.5;

      ctx.save();
      ctx.translate(cx, cy);

      // Gold Brocade Rosette Petals
      ctx.fillStyle = 'rgba(217, 119, 6, 0.18)';
      for (let petal = 0; petal < 8; petal++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, 18, 7, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Central Gold Medallion Core
      ctx.fillStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();

      // Interlocking Vine Arches
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, tileSize * 0.4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }
  }

  // 4. Gold-Embroidered Hem Band with Inscribed Ancient Uncial Lettering
  ctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
  ctx.fillRect(0, h - 60, w, 60);

  ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, h - 60);
  ctx.lineTo(w, h - 60);
  ctx.moveTo(0, h - 4);
  ctx.lineTo(w, h - 4);
  ctx.stroke();

  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.textAlign = 'center';
  const hemScript = '✦ SANCTUS • SANCTUS • SANCTUS • DOMINUS DEUS SABAOTH ✦';
  ctx.fillText(hemScript, w * 0.5, h - 25);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Procedural Hammered Ancient Celestial Gold Texture
 */
export function makeHyperRealisticAncientGoldTexture(
  w: number = 512,
  h: number = 512
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // 1. Rich Imperial Gold Gradient Field
  const goldGrad = ctx.createLinearGradient(0, 0, w, h);
  goldGrad.addColorStop(0, '#fef08a');
  goldGrad.addColorStop(0.25, '#fbbf24');
  goldGrad.addColorStop(0.5, '#d97706');
  goldGrad.addColorStop(0.75, '#f59e0b');
  goldGrad.addColorStop(1, '#b45309');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Hammered Repoussé Dents & Micro-Faceted Highlights
  for (let d = 0; d < 120; d++) {
    const dx = Math.random() * w;
    const dy = Math.random() * h;
    const dr = 6 + Math.random() * 18;
    const dentGrad = ctx.createRadialGradient(dx - 2, dy - 2, 1, dx, dy, dr);
    dentGrad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    dentGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.3)');
    dentGrad.addColorStop(0.85, 'rgba(180, 83, 9, 0.4)');
    dentGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = dentGrad;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Anisotropic Micro-Burnish Scratches
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 0.6;
  for (let s = 0; s < 180; s++) {
    const sx = Math.random() * w;
    const sy = Math.random() * h;
    const slen = 10 + Math.random() * 30;
    const sang = Math.PI / 4 + (Math.random() - 0.5) * 0.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(sang) * slen, sy + Math.sin(sang) * slen);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}


