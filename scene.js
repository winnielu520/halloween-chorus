/*
BRIEF      Halloween chorus keepsake (v3): a paper path at night; collect 4 friends; a wrapped giant pumpkin opens
           into a stage; the praise appears only in the finale; a keepsake card at the end
SUBJECT    5 cute paper girls (one leads, four join and follow in a line)
LOCKED     no praise text before the finale; staged reveal; kids on the path; config.js holds all words
PALETTE    cream paper, plum/indigo night, amber lantern light, pumpkin accents; ink #3a2418
LIGHT      custom night-plum mood; lanterns light one by one (warm pools); hush -> party at the finale
SOUND      paper flaps + footsteps + small chimes (no music; optional recording slot in config.js)
*/
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, cardClips } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';
import { CONFIG } from './config.js';

await document.fonts.load('900 64px "Noto Sans CJK SC"').catch(() => {});
await document.fonts.ready.catch(() => {});
const FONT = '"Noto Sans CJK SC","Noto Sans CJK","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif';

const C = {
  ground: '#d3c3c8', groundDark: '#b6a2b6', path: '#f8ecd3', wash: '#c1adc2',
  pumpkin: '#ec812f', pumpkinDeep: '#c95e22', pumpkinLite: '#f7a857',
  cream: '#f8eedb', plum: '#56397a', plumDeep: '#36244f', indigo: '#2c2a60',
  leafA: '#d4742f', leafB: '#e6a04a', leafC: '#8c4f8f', moss: '#5f6f92',
  candy: '#ec6c8a', candyB: '#62b6cf', wood: '#7a5038', stem: '#4f7a44',
  ink: '#3a2418', lantern: '#ffc45a', hat: '#6a4592', dress: '#e8789c',
  skin: '#ffdcbf', hair: '#5a3220', fence: '#8a6a58', stone: '#aaa3bb',
  ghost: '#f7f3ec', black: '#2e2840', bone: '#efe6d4', gold: '#f2c14e', velvet: '#8e2f55',
};

// ---- world layout ------------------------------------------------------------------------------
const PATH_HALF = 1.35;
const pathX = (z) => 1.2 + z * 0.08 + Math.sin(z * 0.18 + 0.4) * 2.6 + Math.sin(z * 0.31 + 1.7) * 1.4;
const pathTangent = (z) => { const z1 = z - 0.55; const tx = pathX(z1) - pathX(z), tz = z1 - z, L = Math.hypot(tx, tz) || 1; return [tx / L, tz / L]; };
const START_Z = 7.2, PATH_END = -14.2;
const SX = pathX(PATH_END), SZ = -19.6;          // stage centre (the giant pumpkin)
const BZ = SZ - 1.6;                              // the stage backdrop
const PK_Z = SZ + 2.7;                            // the pumpkin halves' front line
const KS = 1.12;                                  // kid scale
const STATIONS = [
  { z: 3.0, side: -1, prop: 'jack' },
  { z: -1.6, side: 1, prop: 'ghost' },
  { z: -6.2, side: -1, prop: 'tomb' },
  { z: -10.6, side: 1, prop: 'door' },
];
const LANTERNS = [[5.6, 1], [2.0, -1], [-1.0, -1], [-3.8, 1], [-7.6, 1], [-9.6, -1], [-12.8, -1], [-13.4, 1]];

const HW = { key: '#e4d6ff', ki: 2.3, dir: [-0.75, 0.62, 0.45], fill: '#7d6cc4', fi: 1.05, sky: '#7a68b8', skyG: '#2f2550', si: 0.95, leak: '#3e2c7e', wrap: 0.35, glow: 1.3, lamp: 7,
  post: { exposure: 1.0, tint: [1.0, 0.97, 1.03], saturation: 1.05, haze: '#2c1f5c', hazeStart: 22, hazeEnd: 78, hazeAmount: 0.55, vignette: 0.18, vignetteColor: '#0d0820', shadowTint: '#1d1650', shadowLift: 0.03 } };
const HUSH = { ...HW, ki: 0.55, fi: 0.35, si: 0.4, lamp: 2.0, post: { ...HW.post, exposure: 0.7, vignette: 0.38 } };
const PARTY = { ...HW, ki: 2.6, fi: 1.25, si: 1.1, lamp: 9, glow: 1.6, post: { ...HW.post, exposure: 1.06, saturation: 1.1, vignette: 0.14 } };

const H = createHarness({
  ground: C.ground, stock: '#f8f1e6', moods: { ...MOODS, halloween: HW }, mood: 'halloween', play: true, rotate: true, autoOpen: false,
  view: { pitch: 50, dist: 38, target: [pathX(4), 1.4, 3], fov: 28, closer: 1.8 },
  bounds: { x0: -44, x1: 44, z0: -48, z1: 40 },
  walkArea: { x0: -14, x1: 16, z0: -26, z1: 9 },
  subject: [pathX(START_Z), START_Z],
  lens: { taps: 24, maxBlur: 8 },
});
H.pathX = pathX;
H.walkSpeed = 1.05;        // an unhurried walk: the path takes ~8 s of holding
H.pathFollow = (x, z) => pathTangent(z);
const { walk, flags, THREE } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });
let rnd = P2.rng(77);
const D = P2.draw2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const backOut = (u) => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
const lerp = (a, b, k) => a + (b - a) * k;

const inStage = (x, z) => z < PATH_END + 0.6 && z > SZ - 0.6 && Math.abs(x - SX) < 6;
walk.block((x, z) => {
  if (H.freeRoam && inStage(x, z)) return false;
  if (z < PATH_END) return true;
  return Math.abs(x - pathX(z)) > PATH_HALF;
});

// ---- the printed sheet ---------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: gr, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.wash, P2.shade(C.plum, 0.62), P2.shade(C.indigo, 0.55), C.groundDark]);
  // warm pools under the lanterns and the goal (printed, so they read even before the lamps light)
  const pool = (x, z, r, a) => {
    const gg = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * ppu);
    gg.addColorStop(0, P2.rgba('#ffd890', a)); gg.addColorStop(0.55, P2.rgba('#f5c27a', a * 0.45)); gg.addColorStop(1, P2.rgba('#f5c27a', 0));
    g.fillStyle = gg; g.beginPath(); g.ellipse(X(x), Z(z), r * ppu, r * ppu, 0, 0, 7); g.fill();
  };
  for (const [z, s] of LANTERNS) pool(pathX(z) + s * 1.95, z, 3.4, 0.38);
  pool(SX, SZ + 3, 9, 0.32);
  const PZ0 = PATH_END - 1.4;
  torn(band(pathX, (z) => PATH_HALF + 0.15 + Math.sin(z * 0.5) * 0.1, PZ0), C.path);
  ribbon(pathX, 0.7, P2.rgba('#fff6e2', 0.55), PZ0 + 0.5, undefined, 0.18);
  for (const sd of [-1, 1]) ribbon((z) => pathX(z) + sd * (PATH_HALF + 0.25), 0.3, P2.rgba(P2.shade(C.plum, 0.25), 0.22), PZ0 + 0.5, undefined, 0.12);
  // the stage carpet: plum, gold dots, scalloped front
  {
    const xa = X(SX - 7.2), xb = X(SX + 7.2), za = Math.min(Z(SZ - 3), Z(SZ + 3.6)), zb = Math.max(Z(SZ - 3), Z(SZ + 3.6));
    g.fillStyle = P2.shade(C.plum, 0.12); g.beginPath(); if (g.roundRect) g.roundRect(xa, za, xb - xa, zb - za, ppu * 1.2); else g.rect(xa, za, xb - xa, zb - za); g.fill();
    const front = Z(SZ + 3.6) > Z(SZ - 3) ? zb : za;
    for (let x = SX - 6.8; x <= SX + 6.81; x += 0.8) { g.beginPath(); g.ellipse(X(x), front, 0.42 * ppu, 0.36 * ppu, 0, 0, 7); g.fill(); }
    g.fillStyle = P2.rgba(C.gold, 0.75);
    for (let i = 0; i < 70; i++) { const x = SX - 6.6 + gr() * 13.2, z = SZ - 2.6 + gr() * 6; g.beginPath(); g.ellipse(X(x), Z(z), 0.06 * ppu, 0.06 * ppu, 0, 0, 7); g.fill(); }
    g.strokeStyle = P2.rgba(C.gold, 0.8); g.lineWidth = 0.08 * ppu; g.setLineDash([0.3 * ppu, 0.2 * ppu]);
    g.beginPath(); if (g.roundRect) g.roundRect(xa + 0.35 * ppu, za + 0.35 * ppu, xb - xa - 0.7 * ppu, zb - za - 0.7 * ppu, ppu); g.stroke(); g.setLineDash([]);
  }
  drifts((x, y) => {
    g.fillStyle = P2.rgba(gr() < 0.5 ? C.leafA : C.leafC, 0.5);
    g.beginPath(); g.ellipse(x, y, 1.6 + gr() * 1.6, 0.9 + gr(), gr() * 3, 0, 7); g.fill();
  }, { n: 1800 });
  for (let k = 0, n = Math.round(14 * (H.bounds.z1 - PATH_END)); k < n; k++) {
    const z = PATH_END + gr() * (H.bounds.z1 - PATH_END), x = pathX(z) + (gr() - 0.5) * 2.0, r = (0.05 + gr() * 0.05) * ppu;
    g.fillStyle = gr() < 0.55 ? P2.rgba(P2.shade(C.path, -0.22), 0.45) : P2.rgba('#fffaf0', 0.65);
    g.beginPath(); g.ellipse(X(x), Z(z), r * 1.3, r, gr() * 3, 0, 7); g.fill();
  }
});
const paintJack = (face = 0) => (P) => {
  const base = P2.shade(C.pumpkin, (face % 3 - 1) * 0.06);
  P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.16), 0.55); P.felt(0.45);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = P2.shade(C.pumpkinDeep, -0.05);
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x0 + w * (0.2 + i * 0.18), y0 + h * 0.48, w * 0.055, h * 0.36, 0, 0, 7); g.fill(); }
  }, C.pumpkinDeep, { lip: 0.55 });
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.lantern;
    if (face % 3 === 0) {
      g.beginPath(); g.moveTo(x0 + w * 0.28, y0 + h * 0.55); g.lineTo(x0 + w * 0.38, y0 + h * 0.7); g.lineTo(x0 + w * 0.22, y0 + h * 0.7); g.fill();
      g.beginPath(); g.moveTo(x0 + w * 0.72, y0 + h * 0.55); g.lineTo(x0 + w * 0.78, y0 + h * 0.7); g.lineTo(x0 + w * 0.62, y0 + h * 0.7); g.fill();
      g.beginPath(); g.moveTo(x0 + w * 0.32, y0 + h * 0.38); g.lineTo(x0 + w * 0.68, y0 + h * 0.38); g.lineTo(x0 + w * 0.58, y0 + h * 0.28); g.lineTo(x0 + w * 0.42, y0 + h * 0.28); g.fill();
    } else if (face % 3 === 1) {
      g.beginPath(); g.ellipse(x0 + w * 0.34, y0 + h * 0.62, w * 0.07, h * 0.08, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x0 + w * 0.66, y0 + h * 0.62, w * 0.07, h * 0.08, 0, 0, 7); g.fill();
      g.fillRect(x0 + w * 0.38, y0 + h * 0.32, w * 0.24, h * 0.08);
    } else {
      g.beginPath(); g.arc(x0 + w * 0.35, y0 + h * 0.6, w * 0.08, 0, 7); g.fill();
      g.beginPath(); g.arc(x0 + w * 0.65, y0 + h * 0.6, w * 0.08, 0, 7); g.fill();
      g.beginPath(); g.arc(x0 + w * 0.5, y0 + h * 0.35, w * 0.14, Math.PI * 1.1, Math.PI * 1.9); g.fill();
    }
  }, C.lantern, { lip: 0.7 });
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.stem; g.fillRect(x0 + w * 0.42, y0 + h * 0.8, w * 0.16, h * 0.2);
  }, C.stem, { lip: 0.4 });
  P.innerShade(P2.shade(C.pumpkinDeep, -0.4), { alpha: 0.3, blurPx: 7 });
};

const paintGhost = (P) => {
  P.gradient(P2.shade(C.ghost, 0.06), P2.shade(C.ghost, -0.08), 0.5); P.felt(0.35);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.ink;
    g.beginPath(); g.ellipse(x0 + w * 0.35, y0 + h * 0.62, w * 0.07, h * 0.08, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x0 + w * 0.62, y0 + h * 0.62, w * 0.07, h * 0.08, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.42, w * 0.08, h * 0.06, 0, 0, 7); g.fill();
  }, C.ink, { lip: 0.5 });
  P.innerShade('#c8c0b4', { alpha: 0.28, blurPx: 6 });
};

const paintWitch = (P) => {
  P.gradient(P2.shade(C.plum, 0.12), P2.shade(C.plumDeep, 0.05), 0.5); P.felt(0.4);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.skin; g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.62, w * 0.18, h * 0.16, 0, 0, 7); g.fill();
    g.fillStyle = C.hat; g.beginPath();
    g.moveTo(x0 + w * 0.22, y0 + h * 0.72); g.lineTo(x0 + w * 0.78, y0 + h * 0.72); g.lineTo(x0 + w * 0.55, y0 + h * 0.98); g.lineTo(x0 + w * 0.45, y0 + h * 0.98); g.fill();
    g.fillStyle = C.pumpkin; g.fillRect(x0 + w * 0.25, y0 + h * 0.7, w * 0.5, h * 0.05);
    g.fillStyle = C.wood; g.fillRect(x0 + w * 0.05, y0 + h * 0.2, w * 0.12, h * 0.55);
  }, C.skin, { lip: 0.65 });
  P.innerShade(P2.shade(C.plumDeep, -0.2), { alpha: 0.32, blurPx: 6 });
};

const paintCat = (P) => {
  P.gradient(P2.shade(C.black, 0.15), P2.shade(C.black, -0.05), 0.5); P.felt(0.35);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.lantern;
    g.beginPath(); g.ellipse(x0 + w * 0.38, y0 + h * 0.55, w * 0.06, h * 0.07, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x0 + w * 0.58, y0 + h * 0.55, w * 0.06, h * 0.07, 0, 0, 7); g.fill();
  }, C.lantern, { lip: 0.55 });
  P.innerShade('#1a1428', { alpha: 0.3, blurPx: 5 });
};

const paintTomb = (P) => {
  P.gradient(P2.shade(C.stone, 0.1), P2.shade(C.stone, -0.15), 0.5); P.felt(0.4);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = P2.shade(C.stone, -0.25);
    g.fillRect(x0 + w * 0.3, y0 + h * 0.45, w * 0.4, h * 0.06);
    g.fillRect(x0 + w * 0.35, y0 + h * 0.32, w * 0.3, h * 0.05);
  }, P2.shade(C.stone, -0.25), { lip: 0.5 });
  P.marks('tick', { color: P2.shade(C.stone, -0.35), alpha: 0.25, size: 0.05 });
  P.innerShade(P2.shade(C.ink, 0.2), { alpha: 0.28, blurPx: 6 });
};

const paintCauldron = (P) => {
  P.gradient(P2.shade(C.black, 0.2), P2.shade(C.black, -0.05), 0.5); P.felt(0.35);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = '#7ecf6a';
    g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.78, w * 0.32, h * 0.1, 0, 0, 7); g.fill();
    g.fillStyle = C.lantern; g.beginPath(); g.ellipse(x0 + w * 0.4, y0 + h * 0.9, w * 0.06, h * 0.08, 0, 0, 7); g.fill();
  }, '#7ecf6a', { lip: 0.6 });
  P.innerShade('#1a1020', { alpha: 0.35, blurPx: 6 });
};

const paintCandy = (col) => (P) => {
  P.gradient(P2.shade(col, 0.15), P2.shade(col, -0.18), 0.5); P.felt(0.4);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.cream; g.fillRect(x0 + w * 0.12, y0 + h * 0.38, w * 0.76, h * 0.12); g.fillRect(x0 + w * 0.12, y0 + h * 0.58, w * 0.76, h * 0.12);
  }, C.cream, { lip: 0.65 });
  P.innerShade(P2.shade(col, -0.45), { alpha: 0.28, blurPx: 5 });
};

const paintLantern = (P) => {
  P.gradient(P2.shade(C.plum, 0.08), P2.shade(C.plumDeep, 0.05), 0.55); P.felt(0.35);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.lantern;
    g.beginPath();
    if (g.roundRect) g.roundRect(x0 + w * 0.22, y0 + h * 0.22, w * 0.56, h * 0.48, 4);
    else g.rect(x0 + w * 0.22, y0 + h * 0.22, w * 0.56, h * 0.48);
    g.fill();
    g.fillStyle = C.wood; g.fillRect(x0 + w * 0.42, y0, w * 0.16, h * 0.22);
  }, C.lantern, { lip: 0.75 });
  P.innerShade(P2.shade(C.plumDeep, -0.2), { alpha: 0.3, blurPx: 6 });
};

const paintScarecrow = (P) => {
  P.gradient(P2.shade(C.wood, 0.1), P2.shade(C.wood, -0.15), 0.5); P.felt(0.4);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.pumpkinLite; g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.72, w * 0.2, h * 0.16, 0, 0, 7); g.fill();
    g.fillStyle = C.leafA; g.fillRect(x0 + w * 0.22, y0 + h * 0.35, w * 0.56, h * 0.28);
    g.fillStyle = C.ink; g.beginPath(); g.ellipse(x0 + w * 0.42, y0 + h * 0.74, w * 0.03, h * 0.035, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x0 + w * 0.58, y0 + h * 0.74, w * 0.03, h * 0.035, 0, 0, 7); g.fill();
  }, C.pumpkinLite, { lip: 0.6 });
  P.innerShade(P2.shade(C.wood, -0.4), { alpha: 0.3, blurPx: 6 });
};

const paintSkeleton = (P) => {
  P.gradient(P2.shade(C.bone, 0.08), P2.shade(C.bone, -0.12), 0.5); P.felt(0.35);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box;
    g.fillStyle = C.ink;
    g.beginPath(); g.ellipse(x0 + w * 0.38, y0 + h * 0.7, w * 0.05, h * 0.06, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x0 + w * 0.62, y0 + h * 0.7, w * 0.05, h * 0.06, 0, 0, 7); g.fill();
    g.fillRect(x0 + w * 0.42, y0 + h * 0.52, w * 0.16, h * 0.04);
    g.fillRect(x0 + w * 0.35, y0 + h * 0.28, w * 0.3, h * 0.04);
    g.fillRect(x0 + w * 0.35, y0 + h * 0.2, w * 0.3, h * 0.04);
  }, C.ink, { lip: 0.45 });
  P.innerShade('#cfc4b0', { alpha: 0.28, blurPx: 5 });
};

const paintTree = (leaf) => (P) => {
  P.gradient(P2.shade(leaf, 0.12), P2.shade(leaf, -0.2), 0.5); P.felt(0.5);
  P.layer((g) => { const { x0, y0, w, h } = P.box; g.fillStyle = C.wood; g.fillRect(x0 + w * 0.42, y0, w * 0.16, h * 0.38); }, C.wood, { lip: 0.45 });
  P.layer((g) => {
    const { x0, y0, w, h } = P.box; g.fillStyle = P2.shade(leaf, 0.18);
    for (const [ux, uy, ur] of [[0.3, 0.62, 0.18], [0.55, 0.72, 0.2], [0.72, 0.58, 0.16], [0.45, 0.88, 0.15]]) {
      g.beginPath(); g.ellipse(x0 + w * ux, y0 + h * uy, w * ur, h * ur * 0.85, 0, 0, 7); g.fill();
    }
  }, P2.shade(leaf, 0.1), { lip: 0.6 });
  P.innerShade(P2.shade(leaf, -0.45), { alpha: 0.35, blurPx: 8 });
};

const paintBush = (col) => (P) => {
  P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.18), 0.5); P.felt(0.5);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box; g.fillStyle = P2.shade(col, 0.15);
    for (const [ux, uy, ur] of [[0.25, 0.45, 0.22], [0.5, 0.6, 0.26], [0.75, 0.42, 0.2], [0.4, 0.85, 0.18]]) {
      g.beginPath(); g.ellipse(x0 + w * ux, y0 + h * uy, w * ur, h * ur * 0.8, 0, 0, 7); g.fill();
    }
  }, P2.shade(col, 0.12), { lip: 0.55 });
  P.innerShade(P2.shade(col, -0.4), { alpha: 0.3, blurPx: 7 });
};

const jackShape = (s = 1) => P2.roughen([[-0.95*s,0],[0.95*s,0],[1.1*s,0.55*s],[0.75*s,1.2*s],[0,1.4*s],[-0.75*s,1.2*s],[-1.1*s,0.55*s]], rnd, { amp: 0.04 });
const ghostShape = () => P2.roughen([[-0.7,0],[-0.35,0.15],[0,0],[-0.15,0.15],[0.35,0],[0.7,0.1],[0.75,1.4],[0.35,1.85],[-0.35,1.85],[-0.75,1.4]], rnd, { amp: 0.035 });
const witchShape = () => P2.roughen([[-0.55,0],[0.55,0],[0.7,1.1],[0.35,1.55],[0.55,2.35],[0,2.7],[-0.55,2.35],[-0.35,1.55],[-0.7,1.1]], rnd, { amp: 0.03 });
const catShape = () => P2.roughen([[-0.55,0],[0.7,0],[0.75,0.55],[0.35,0.95],[0.55,1.35],[0.15,1.15],[-0.15,1.35],[-0.45,1.05],[-0.7,0.7],[-0.65,0.25]], rnd, { amp: 0.03 });
const tombShape = () => P2.roughen([[-0.7,0],[0.7,0],[0.7,1.5],[0.45,1.85],[-0.45,1.85],[-0.7,1.5]], rnd, { amp: 0.025 });
const cauldronShape = () => P2.roughen([[-0.85,0.15],[-0.55,0],[0.55,0],[0.85,0.15],[0.9,0.85],[0.55,1.25],[-0.55,1.25],[-0.9,0.85]], rnd, { amp: 0.03 });
const candyShape = () => P2.roughen([[-0.55,0.15],[-0.35,0],[0.35,0],[0.55,0.15],[0.55,0.85],[0.35,1],[-0.35,1],[-0.55,0.85]], rnd, { amp: 0.03 });
const lanternShape = () => P2.roughen([[-0.35,0],[0.35,0],[0.4,0.9],[0.28,1.55],[0,1.75],[-0.28,1.55],[-0.4,0.9]], rnd, { amp: 0.025 });
const scareShape = () => P2.roughen([[-0.15,0],[0.15,0],[0.15,0.9],[0.7,1.35],[0.7,1.55],[-0.7,1.55],[-0.7,1.35],[-0.15,0.9],[-0.15,1.9],[0.15,1.9],[0.15,2.35],[-0.15,2.35]], rnd, { amp: 0.03 });
const skelShape = () => P2.roughen([[-0.45,0],[0.45,0],[0.4,0.9],[0.55,1.5],[0.25,2.1],[-0.25,2.1],[-0.55,1.5],[-0.4,0.9]], rnd, { amp: 0.03 });
const treeShape = (s = 1) => P2.roughen([[-0.25*s,0],[0.25*s,0],[0.3*s,1.1*s],[1.1*s,1.6*s],[0.85*s,2.6*s],[0.2*s,3.2*s],[-0.35*s,3.1*s],[-1.0*s,2.4*s],[-1.05*s,1.5*s],[-0.35*s,1.1*s]], rnd, { amp: 0.05 });
const bushShape = (s = 1) => P2.roughen(P2.shape.cloud(rnd, { w: 2.2 * s, h: 1.5 * s, puffs: 6 }), rnd, { amp: 0.04 });

// ---- new pieces ------------------------------------------------------------------------------------
const lanternPostShape = () => P2.roughen([[-0.12, 0], [0.12, 0], [0.12, 1.45], [0.4, 1.55], [0.44, 2.45], [0.24, 2.76], [0, 2.86], [-0.24, 2.76], [-0.44, 2.45], [-0.4, 1.55], [-0.12, 1.45]], rnd, { amp: 0.02 });
const paintLanternPost = (P) => {
  P.gradient(P2.shade(C.plum, 0.12), P2.shade(C.plumDeep, 0.0), 0.5); P.felt(0.35);
  P.layer((g) => { const { x0, y0, w, h } = P.box; g.fillStyle = C.wood; g.fillRect(x0 + w * 0.42, y0, w * 0.16, h * 0.52); }, C.wood, { lip: 0.4 });
  const pane = (g) => { const { x0, y0, w, h } = P.box; g.beginPath(); g.ellipse(x0 + w * 0.5, y0 + h * 0.7, w * 0.3, h * 0.12, 0, 0, 7); g.fill(); };
  P.layer((g) => { g.fillStyle = C.lantern; pane(g); }, C.lantern, { lip: 0.7 });
  P.glow((g) => pane(g));
  P.innerShade(P2.shade(C.plumDeep, -0.2), { alpha: 0.3, blurPx: 6 });
};

// text cards (only built into the finale; hidden until then)
const textPaint = (txt, { size = 0.62, color = C.ink, bg = C.cream, border = C.pumpkin, sub = null, subColor = C.plum, subSize = 0.4 } = {}) => (P) => {
  P.gradient(P2.shade(bg, 0.08), P2.shade(bg, -0.06), 0.5); P.felt(0.35);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box, m = Math.min(w, h) * 0.07;
    g.strokeStyle = border; g.lineWidth = m * 0.9; g.beginPath();
    if (g.roundRect) g.roundRect(x0 + m, y0 + m, w - 2 * m, h - 2 * m, m * 1.4); else g.rect(x0 + m, y0 + m, w - 2 * m, h - 2 * m);
    g.stroke();
  }, border, { lip: 0.5 });
  P.draw((g) => {
    const { x0, y0, w, h } = P.box;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const line = (t, cy, fs, col, wt = 900) => { g.save(); g.translate(x0 + w / 2, cy); g.scale(1, -1); g.fillStyle = col; g.font = `${wt} ${fs}px ${FONT}`; g.fillText(t, 0, 0); g.restore(); };
    if (sub) { line(sub, y0 + h * 0.7, subSize, subColor, 800); line(txt, y0 + h * 0.34, size, color); }
    else line(txt, y0 + h * 0.5, size, color);
  });
  P.innerShade(P2.shade(C.ink, 0.3), { alpha: 0.16, blurPx: 4 });
};

const paintPumpkinHalf = (side) => (P) => {
  // shape units: the half spans x in [0, 6.2] (left half, seam at 6.2) or [-6.2, 0] (right half, seam at -6.2)
  const fx = (xf) => (side < 0 ? xf + 6.2 : xf - 6.2);      // full-pumpkin x -> this card's x
  P.gradient(P2.shade(C.pumpkin, 0.14), P2.shade(C.pumpkinDeep, -0.04), 0.5); P.felt(0.45);
  P.layer((g) => {     // ribs
    g.strokeStyle = P2.shade(C.pumpkinDeep, -0.08); g.lineWidth = 0.13;
    for (const xr of [-4.6, -2.6, -1.0, 1.0, 2.6, 4.6]) { g.beginPath(); g.moveTo(fx(xr * 0.82), 0.3); g.quadraticCurveTo(fx(xr * 1.12), 3.5, fx(xr * 0.82), 6.7); g.stroke(); }
  }, C.pumpkinDeep, { lip: 0.4 });
  const face = (g) => {
    D.poly(g, [[fx(-3.2), 4.1], [fx(-1.5), 4.1], [fx(-2.35), 5.5]]);
    D.poly(g, [[fx(1.5), 4.1], [fx(3.2), 4.1], [fx(2.35), 5.5]]);
    g.beginPath(); g.moveTo(fx(-3.6), 2.9); g.quadraticCurveTo(fx(0), 0.4, fx(3.6), 2.9); g.quadraticCurveTo(fx(0), 1.6, fx(-3.6), 2.9); g.fill();
  };
  P.layer((g) => { g.fillStyle = '#ffd36a'; face(g); }, '#ffd36a', { lip: 0.75 });
  P.glow((g) => face(g));
  P.layer((g) => {     // gift ribbon: the band round the middle and the one up the seam
    g.fillStyle = C.plum; g.fillRect(fx(-6.4), 3.25, 12.8, 0.7);
    g.fillRect(fx(-0.45), 0, 0.9, 7.6);
    g.fillStyle = C.gold; g.fillRect(fx(-6.4), 3.52, 12.8, 0.12); g.fillRect(fx(-0.06), 0, 0.12, 7.6);
  }, C.plum, { lip: 0.6 });
  P.layer((g) => { g.fillStyle = C.stem; g.fillRect(fx(-0.42), 6.9, 0.84, 1.0); }, C.stem, { lip: 0.4 });
  P.innerShade(P2.shade(C.pumpkinDeep, -0.45), { alpha: 0.32, blurPx: 9 });
};
const paintCurtain = (P) => {
  P.gradient(P2.shade(C.velvet, 0.12), P2.shade(C.velvet, -0.18), 0.5); P.felt(0.4);
  P.layer((g) => {
    const { x0, y0, w, h } = P.box; g.fillStyle = P2.shade(C.velvet, -0.22);
    for (let i = 0; i < 9; i++) g.fillRect(x0 + w * (0.05 + i * 0.11), y0, w * 0.035, h);
    g.fillStyle = C.gold; g.fillRect(x0, y0 + h * 0.86, w, h * 0.03);
  }, P2.shade(C.velvet, -0.2), { lip: 0.4 });
};
const pumpkinHalfPts = () => {
  const rx = 6.2, ry = 3.55, cy = 3.45, out = [[0, 0]];
  for (let i = 0; i <= 36; i++) {
    const t = Math.PI * 1.5 - (i / 36) * Math.PI;          // bottom (270deg) -> left -> top (90deg)
    const lobe = 1 - 0.035 * Math.abs(Math.sin(t * 3));
    out.push([Math.cos(t) * rx * lobe, Math.max(0, cy + Math.sin(t) * ry)]);
  }
  out.push([-0.45, 6.95], [-0.5, 7.85], [0, 7.95]);
  return out;     // x in [-6.2, 0]; seam at x = 0
};

// ---- the five girls -----------------------------------------------------------------------------
const kidModel = (look, idx) => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const T = 0.08, GAP = 0.04, SIDE = 0.025, PROFILE = Math.PI / 2, S0 = 600 + idx * 60;
  const ext = (piece) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of piece[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k] || 1); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); };
  let sN = 0;
  const card = (piece, { x = 0, y = 0, z = 0, ry = 0, parent = body, name = '', back = null, cut = null } = {}) => {
    const m = makeCard(cut || piece[0], { paint: piece[1], paper: H.paper, seed: S0 + sN++, thickness: T, back: back || 'kraft', folds: [], rimLight: [-0.55, 0.83] });
    m.position.set(x, y, z); m.rotation.y = ry; if (name) m.name = name; parent.add(m); return m;
  };
  const Z = { hat: 0.2, face: 0.1, dress: 0, legs: -0.32 };
  const dressCol = look.dress, dressSide = P2.shade(look.dress, -0.08), hairC = look.hairColor || C.hair;
  const trim = [C.cream, '#fff3c4', C.cream, '#f6e8ff', '#fff6e0'][idx % 5];
  const dots = [[C.pumpkin, C.candyB], [C.plum, C.cream], [C.gold, C.candy], [C.gold, C.cream], [C.pumpkin, C.plum]][idx % 5];

  const dressFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(dressCol);
    D.poly(gg, [[-0.42, 0.12], [0.42, 0.12], [0.58, 1.05], [0.48, 1.18], [0.3, 1.08], [0.12, 1.2], [0, 1.1], [-0.12, 1.2], [-0.3, 1.08], [-0.48, 1.18], [-0.58, 1.05]]);
    gg.fillStyle = ink(trim, 'print'); D.rect(gg, -0.22, 1.12, 0.44, 0.14, 0.06);
    gg.fillStyle = ink(dots[0], 'print'); D.ell(gg, 0, 0.55, 0.09, 0.09);
    gg.fillStyle = ink(dots[1], 'print'); D.ell(gg, -0.2, 0.35, 0.05, 0.05); D.ell(gg, 0.22, 0.7, 0.05, 0.05); D.ell(gg, 0.26, 0.3, 0.04, 0.04);
  }, { w: 1.25, h: 1.35, name: 'dress' });
  const dressY = 0.7, dx = ext(dressFront);
  card(dressFront, { y: dressY, z: Z.dress, back: plain(P2.shade(dressCol, -0.05)), name: 'dress' });
  const dressSidePiece = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(dressSide); D.rect(gg, -0.26, 0.1, 0.52, 1.15, 0.2); gg.fillStyle = ink(trim, 'print'); D.rect(gg, -0.26, 1.1, 0.52, 0.12); }, { w: 0.6, h: 1.3, name: 'dress side' });
  const dressBack = Z.dress - T / 2 - GAP - 0.34;
  card(dressSidePiece, { y: 0.72, z: behind(dressSidePiece, Z.dress), ry: PROFILE, name: 'dress side', cut: band(dressSidePiece[0], dressBack - behind(dressSidePiece, Z.dress), 9, 0) });

  const sock = ['#ff8ab0', '#7a5ad0', '#2e2840', '#f2c14e', '#ec812f'][idx % 5];
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#fff0e0'); D.rect(gg, -0.1, 0.22, 0.2, 0.7, 0.08); gg.fillStyle = ink(sock); D.rect(gg, -0.12, 0, 0.24, 0.24, 0.1); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade('#fff0e0', -0.05)); D.rect(gg, -0.1, 0.22, 0.2, 0.7, 0.08); gg.fillStyle = ink(sock); D.rect(gg, -0.1, 0, 0.28, 0.24, 0.1); }, { w: 0.42, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE + 0.02;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x, 0.88, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), { y: -0.92, parent: hip, name: `leg ${i}` });
    card(side, { y: -0.92, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });

  // face: bangs per hair style, big eyes, blush, smile (+ whiskers for the cat girl)
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.skin); D.ell(gg, 0, 0.42, 0.42, 0.44);
    gg.fillStyle = ink(hairC, 'print');
    if (look.hair === 'bob') { D.ell(gg, 0, 0.66, 0.42, 0.2); D.ell(gg, -0.33, 0.42, 0.11, 0.3); D.ell(gg, 0.33, 0.42, 0.11, 0.3); }
    else if (look.hair === 'long') { D.ell(gg, -0.12, 0.66, 0.34, 0.2); D.ell(gg, 0.2, 0.7, 0.24, 0.16); D.ell(gg, -0.33, 0.45, 0.1, 0.24); D.ell(gg, 0.33, 0.45, 0.1, 0.24); }
    else if (look.hair === 'ponytail') { D.ell(gg, 0.08, 0.66, 0.38, 0.2); D.ell(gg, 0.3, 0.52, 0.13, 0.18); }
    else if (look.hair === 'buns') { D.ell(gg, 0, 0.68, 0.38, 0.17); D.ell(gg, -0.18, 0.56, 0.12, 0.08); D.ell(gg, 0.18, 0.56, 0.12, 0.08); }
    else { D.ell(gg, 0, 0.62, 0.38, 0.22); D.ell(gg, -0.28, 0.5, 0.14, 0.18); D.ell(gg, 0.28, 0.5, 0.14, 0.18); }
    gg.fillStyle = ink('#fffaf0', 'print'); D.ell(gg, -0.15, 0.4, 0.11, 0.13); D.ell(gg, 0.15, 0.4, 0.11, 0.13);
    gg.fillStyle = ink('#2a1810', 'print'); D.ell(gg, -0.15, 0.39, 0.068, 0.078); D.ell(gg, 0.15, 0.39, 0.068, 0.078);
    gg.fillStyle = ink('#ffffff', 'print'); D.ell(gg, -0.12, 0.41, 0.022, 0.026); D.ell(gg, 0.18, 0.41, 0.022, 0.026);
    gg.fillStyle = ink('#ff9a9a', 'print'); D.ell(gg, -0.26, 0.26, 0.065, 0.038); D.ell(gg, 0.26, 0.26, 0.065, 0.038);
    gg.fillStyle = ink('#d06070', 'print'); D.ell(gg, 0, 0.18, 0.085, 0.04);
    if (look.accent === 'cat') { gg.fillStyle = ink('#5a4048', 'print'); for (const s of [-1, 1]) { D.rect(gg, s * 0.2 - 0.09, 0.2, 0.18, 0.018); D.rect(gg, s * 0.2 - 0.09, 0.15, 0.18, 0.018); } D.ell(gg, 0, 0.25, 0.03, 0.022); }
  }, { w: 0.9, h: 0.9, name: 'face' });
  card(face, { y: 1.95, z: Z.face, back: plain(hairC), name: 'face' });

  const accY = look.accent === 'witch' ? 2.55 : 2.6, headY = 1.92;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(C.skin, -0.03)); D.ell(gg, 0, 0.4, 0.36, 0.42);
    gg.fillStyle = ink(hairC); D.ell(gg, -0.12, 0.5, 0.28, 0.32);
    if (look.hair === 'bob' || look.hair === 'long') D.ell(gg, -0.16, 0.3, 0.22, 0.3);
    gg.fillStyle = ink('#2a1810', 'print'); D.ell(gg, 0.2, 0.4, 0.045, 0.055);
  }, { w: 0.8, h: 0.85, name: 'head side' });
  card(headSide, { y: headY, z: behind(headSide, Z.face) - 0.04, ry: PROFILE, name: 'head side', cut: band(headSide[0], dressY + dx.y1 + GAP * 2 - headY, accY - GAP * 2 - headY) });

  // costume accent: front card + its profile card (reads from the side too)
  const accentPiece = (shade) => {
    const a = look.accent;
    if (a === 'witch') return P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(C.hat, shade)); D.poly(gg, [[-0.58, 0.08], [0.58, 0.08], [0.4, 0.28], [0.14, 1.05], [0, 1.22], [-0.14, 1.05], [-0.4, 0.28]]); gg.fillStyle = ink(C.pumpkin, 'print'); D.rect(gg, -0.52, 0.1, 1.04, 0.12, 0.04); gg.fillStyle = ink(C.lantern, 'print'); D.ell(gg, 0.04, 0.55, 0.07, 0.07); }, { w: 1.25, h: 1.3, name: 'hat' });
    if (a === 'pumpkin') return P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(C.pumpkin, shade)); D.ell(gg, 0, 0.3, 0.5, 0.26); gg.fillStyle = ink(C.stem); D.rect(gg, -0.06, 0.5, 0.12, 0.2, 0.04); D.ell(gg, 0.17, 0.62, 0.13, 0.06, 0.4); gg.fillStyle = ink(C.pumpkinDeep, 'print'); D.rect(gg, -0.2, 0.08, 0.04, 0.42); D.rect(gg, 0.16, 0.08, 0.04, 0.42); }, { w: 1.1, h: 0.8, name: 'pumpkin cap' });
    if (a === 'ghost') return P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(C.ghost, shade)); D.ell(gg, 0, 0.32, 0.5, 0.34); D.poly(gg, [[-0.5, 0.3], [0.5, 0.3], [0.48, 0.04], [0.32, 0.12], [0.16, 0.0], [0, 0.1], [-0.16, 0.0], [-0.32, 0.12], [-0.48, 0.04]]); gg.fillStyle = ink('#3a2a40', 'print'); D.ell(gg, -0.12, 0.42, 0.04, 0.06); D.ell(gg, 0.12, 0.42, 0.04, 0.06); gg.fillStyle = ink('#ffb0c0', 'print'); D.ell(gg, 0, 0.3, 0.05, 0.03); }, { w: 1.1, h: 0.75, name: 'ghost hood' });
    if (a === 'cat') return P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(C.black, shade)); D.rect(gg, -0.44, 0.0, 0.88, 0.12, 0.06); D.poly(gg, [[-0.44, 0.06], [-0.12, 0.06], [-0.36, 0.48]]); D.poly(gg, [[0.12, 0.06], [0.44, 0.06], [0.36, 0.48]]); gg.fillStyle = ink('#ff9ab8', 'print'); D.poly(gg, [[-0.36, 0.1], [-0.2, 0.1], [-0.33, 0.32]]); D.poly(gg, [[0.2, 0.1], [0.36, 0.1], [0.33, 0.32]]); }, { w: 1.0, h: 0.55, name: 'cat ears' });
    return P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(C.black, shade + 0.1)); D.ell(gg, 0, 0.14, 0.12, 0.1); D.poly(gg, [[-0.1, 0.16], [-0.42, 0.34], [-0.34, 0.12], [-0.4, -0.02], [-0.1, 0.08]]); D.poly(gg, [[0.1, 0.16], [0.42, 0.34], [0.34, 0.12], [0.4, -0.02], [0.1, 0.08]]); gg.fillStyle = ink(C.lantern, 'print'); D.ell(gg, -0.04, 0.17, 0.02, 0.02); D.ell(gg, 0.04, 0.17, 0.02, 0.02); }, { w: 1.0, h: 0.45, name: 'bat bow' });
  };
  const acc = accentPiece(0);
  card(acc, { y: accY, z: Z.hat, name: 'accent' });
  { const sp = accentPiece(-0.07), hw = look.accent === 'witch' ? 0.3 : 0.2, cut = band(sp[0], -hw, hw, 0);
    card(sp, { y: accY - 0.02, z: Z.face - T / 2 - GAP - hw, ry: PROFILE, name: 'accent side', cut }); }

  // hair pieces
  const pig = (side, s = 1) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(hairC); D.ell(gg, 0, 0.32 * s, 0.14 * s, 0.28 * s); D.ell(gg, 0.02 * side, 0.06 * s, 0.1 * s, 0.12 * s); gg.fillStyle = ink([C.candy, C.gold, C.candyB, C.pumpkin, C.plum][idx % 5], 'print'); D.ell(gg, 0, 0.52 * s, 0.065, 0.065); }, { w: 0.6, h: 0.95, name: 'pigtail' });
  if (look.hair === 'pigtails') { card(pig(-1), { x: -0.58, y: 2.05, z: Z.face - 0.08, name: 'pigtail L' }); card(pig(1), { x: 0.58, y: 2.05, z: Z.face - 0.08, name: 'pigtail R' }); }
  if (look.hair === 'ponytail') card(pig(1, 1.15), { x: 0.6, y: 1.98, z: Z.face - 0.08, name: 'ponytail' });
  if (look.hair === 'buns') for (const s of [-1, 1]) card(P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(hairC); D.ell(gg, 0, 0.17, 0.17, 0.16); gg.fillStyle = ink(C.candy, 'print'); D.ell(gg, -0.05 * s, 0.06, 0.05, 0.04); }, { w: 0.42, h: 0.38, name: 'bun' }), { x: s * 0.42, y: 2.62, z: Z.face - 0.14, name: `bun ${s}` });
  if (look.hair === 'long') card(P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(hairC); D.rect(gg, -0.55, 0.0, 1.1, 1.2, 0.3); D.ell(gg, 0, 1.15, 0.52, 0.2); }, { w: 1.2, h: 1.4, name: 'long hair' }), { y: 1.45, z: -0.92, back: plain(hairC), name: 'long hair' });
  if (look.accent === 'bat') card(P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#3a2c52'); D.poly(gg, [[0, 0.55], [-0.3, 0.75], [-0.75, 0.95], [-1.05, 0.7], [-0.95, 0.45], [-0.75, 0.3], [-0.55, 0.38], [-0.4, 0.15], [-0.15, 0.2], [0, 0.0], [0.15, 0.2], [0.4, 0.15], [0.55, 0.38], [0.75, 0.3], [0.95, 0.45], [1.05, 0.7], [0.75, 0.95], [0.3, 0.75]]); gg.fillStyle = ink('#6a4a8a', 'print'); D.ell(gg, -0.6, 0.6, 0.12, 0.08); D.ell(gg, 0.6, 0.6, 0.12, 0.08); }, { w: 2.25, h: 1.05, name: 'bat wings' }), { y: 1.25, z: -1.06, back: plain('#3a2c52'), name: 'wings' });

  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.58, 0.1); gg.fillStyle = ink(C.skin); D.ell(gg, 0, 0.1, 0.1, 0.09); }, { w: 0.3, h: 0.78, name });
  const shoulderX = dx.x1 + ext(armArt(dressCol, 'arm')).x1 + SIDE;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new THREE.Group(); sh.position.set(x, 1.92, Z.dress); body.add(sh);
    card(armArt(dressCol, `arm ${i}`), { y: -0.7, parent: sh, name: `arm ${i}` });
    card(armArt(dressSide, `arm ${i} side`), { y: -0.7, z: behind(armArt(dressSide, 's'), 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  // a little thing she carries
  const carry = [
    (gg, ink) => { gg.fillStyle = ink(C.pumpkin); D.rect(gg, -0.2, 0, 0.4, 0.36, 0.08); gg.fillStyle = ink(C.cream, 'print'); D.ell(gg, -0.07, 0.2, 0.05, 0.055); D.ell(gg, 0.08, 0.2, 0.05, 0.055); },
    (gg, ink) => { gg.fillStyle = ink(C.plum); D.rect(gg, -0.19, 0, 0.38, 0.38, 0.1); gg.fillStyle = ink(C.gold, 'print'); D.ell(gg, 0, 0.19, 0.08, 0.08); },
    (gg, ink) => { gg.fillStyle = ink(C.plumDeep); D.rect(gg, -0.15, 0, 0.3, 0.4, 0.05); gg.fillStyle = ink(C.lantern, 'print'); D.rect(gg, -0.09, 0.07, 0.18, 0.24, 0.04); },
    (gg, ink) => { gg.fillStyle = ink(C.ghost); D.ell(gg, 0, 0.24, 0.17, 0.2); D.rect(gg, -0.17, 0, 0.34, 0.24, 0.04); gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.06, 0.27, 0.025, 0.035); D.ell(gg, 0.06, 0.27, 0.025, 0.035); },
    (gg, ink) => { gg.fillStyle = ink(C.candy); D.rect(gg, -0.18, 0, 0.36, 0.38, 0.08); gg.fillStyle = ink(C.cream, 'print'); D.rect(gg, -0.18, 0.12, 0.36, 0.06); D.rect(gg, -0.18, 0.25, 0.36, 0.06); },
  ][idx % 5];
  const bucket = P2.drawnPiece(carry, { w: 0.5, h: 0.48, name: 'carry' });
  card(bucket, { y: -0.7 - GAP - ext(bucket).y1, ry: PROFILE, parent: arms[1], name: 'carry' });

  const legLen = 0.9 * KS, stepLen = 1.1, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.6; arms[1].rotation.x = l1 * 0.6 * 0.35;
    arms[0].rotation.z = 0; arms[1].rotation.z = 0;
    body.position.y = Math.abs(Math.sin(ph)) * 0.04 * gait;
  };
  // a wave: one arm up (in its own plane, outward), the other a little out
  g.userData.wave = (t, k = 1) => {
    legs[0].rotation.x = 0; legs[1].rotation.x = 0; arms[0].rotation.x = 0; arms[1].rotation.x = 0;
    arms[0].rotation.z = -(2.3 + Math.sin(t * 9) * 0.35) * k;
    arms[1].rotation.z = (0.35 + Math.sin(t * 9 + 1) * 0.12) * k;
    body.rotation.z = 0; body.position.y = 0;
  };
  // papercraft left-right sway to the song: one lean per beat (~108 BPM for this clip)
  g.userData.sway = (t, bpm = 108, k = 1) => {
    const beat = (bpm / 60) * Math.PI;           // period of L↔R = 2 beats
    const a = Math.sin(t * beat) * 0.32 * k;
    legs[0].rotation.x = 0; legs[1].rotation.x = 0;
    arms[0].rotation.x = 0; arms[1].rotation.x = 0;
    arms[0].rotation.z = -0.55 + a * 0.7;
    arms[1].rotation.z = 0.55 + a * 0.7;
    body.rotation.z = a;
    body.position.y = Math.abs(Math.sin(t * beat * 2)) * 0.1 * k;
  };
  g.userData.still = () => {
    legs[0].rotation.x = 0; legs[1].rotation.x = 0;
    arms[0].rotation.x = 0; arms[1].rotation.x = 0;
    arms[0].rotation.z = 0; arms[1].rotation.z = 0;
    body.rotation.z = 0; body.position.y = 0;
  };
  g.userData.body = body;
  return g;
};

// ---- placement helpers ---------------------------------------------------------------------------
const placed = [];
const mark = (x, z, r = 1) => placed.push([x, z, r]);
const free = (x, z, r = 0.8) => placed.every(([px, pz, pr]) => Math.hypot(x - px, z - pz) > (pr + r) * 0.85);
const offPath = (x, z, min = PATH_HALF + 0.55) => Math.abs(x - pathX(z)) >= min;
const reveals = [];
const reveal = (h, z, lead = 6.5) => { reveals.push({ h, z, lead, done: false }); return h; };
const towardPath = (x, z) => clamp(Math.atan2(pathX(z) - x, 6) * 0.9, -0.6, 0.6);   // turn a prop a little toward the road

function put(kind, x, z, o = {}) {
  if (!o.force && !free(x, z, o.r || 0.7)) return null;
  const yaw = o.yaw ?? towardPath(x, z) + (rnd() - 0.5) * 0.3;
  const sc = o.scale || 1;
  const table = {
    jack: () => popup(jackShape(sc), paintJack(o.face ?? Math.floor(rnd() * 3)), { x, z, yaw, sway: 0.12 }),
    ghost: () => popup(ghostShape(), paintGhost, { x, z, yaw, scale: sc, sway: 0.45 }),
    witch: () => popup(witchShape(), paintWitch, { x, z, yaw, scale: sc, sway: 0.2 }),
    cat: () => popup(catShape(), paintCat, { x, z, yaw, scale: sc, sway: 0.25 }),
    tomb: () => popup(tombShape(), paintTomb, { x, z, yaw, scale: sc, sway: 0.08 }),
    cauldron: () => popup(cauldronShape(), paintCauldron, { x, z, yaw, scale: sc, sway: 0.1 }),
    candy: () => popup(candyShape(), paintCandy(rnd() > 0.5 ? C.candy : C.candyB), { x, z, yaw: rnd() * 6, scale: 0.7 * sc, sway: 0.15 }),
    scare: () => popup(scareShape(), paintScarecrow, { x, z, yaw, scale: sc, sway: 0.25 }),
    skel: () => popup(skelShape(), paintSkeleton, { x, z, yaw, scale: sc, sway: 0.15 }),
    tree: () => popup(treeShape(sc), paintTree(o.col || [C.leafC, P2.shade(C.indigo, 0.25), C.leafA][Math.floor(rnd() * 3)]), { x, z, cross: true, yaw, scale: 1, sway: 0.5 }),
    bush: () => {
      const col = o.col || (rnd() > 0.5 ? C.moss : P2.shade(C.plum, 0.3));
      const layers = [0, 1].map((k) => ({ pts: bushShape(0.85 + k * 0.08), paint: paintBush(P2.shade(col, -0.06 + k * 0.1)), z: k * 0.32 }));
      return popup(null, null, { node: layeredCard(layers, H.cardOpts(x, z, 1, null, RES)), height: 1.45, x, z, yaw, sway: 0.4 });
    },
  };
  const h = table[kind]?.(); if (!h) return null;
  if (kind !== 'candy') walk.solid(x, z, (o.r || 0.55) * 0.7);
  mark(x, z, o.r || 0.8);
  if (o.reveal !== false) reveal(h, z, o.lead);
  return h;
}

// ---- sound: small chimes (WebAudio, unlocked by the first gesture; no music) -------------------
let AC = null, finaleAudio = null;
const unlockAudio = () => {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    if (CONFIG.finaleAudio && !finaleAudio) { finaleAudio = new Audio(CONFIG.finaleAudio); finaleAudio.preload = 'auto'; finaleAudio.play().then(() => { finaleAudio.pause(); finaleAudio.currentTime = 0; }).catch(() => {}); }
  } catch (e) { /* no audio */ }
};
addEventListener('pointerdown', unlockAudio); addEventListener('keydown', unlockAudio);
const chime = (freqs, { gap = 0.09, gain = 0.07, decay = 1.1 } = {}) => {
  if (!AC || AC.state !== 'running') return;
  const t0 = AC.currentTime + 0.01;
  freqs.forEach((f, i) => {
    const t = t0 + i * gap;
    for (const [mul, gk] of [[1, 1], [2.76, 0.18], [5.4, 0.06]]) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = f * mul;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * gk, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + decay / (mul > 1 ? 2.2 : 1));
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + decay + 0.05);
    }
  });
};
const NOTE = (n) => 440 * 2 ** ((n - 69) / 12);
const JOIN_CHIMES = [[72, 76, 79], [74, 77, 81], [76, 79, 83], [77, 81, 84], [79, 83, 86]].map((a) => a.map(NOTE));

// ---- DOM: hint, note slots, keepsake --------------------------------------------------------------
const $hint = document.getElementById('hint'), $hud = document.getElementById('hud'), $keep = document.getElementById('keep');
const slots = $hud ? [...$hud.querySelectorAll('.slot')] : [];
addEventListener('pointerdown', () => $hint?.classList.add('hide'), { once: true });
addEventListener('keydown', () => $hint?.classList.add('hide'), { once: true });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svgPumpkin = '<svg width="38" height="34" viewBox="0 0 38 34"><path d="M17 6c0-4 3-5 5-5l-1 5z" fill="#4f7a44"/><ellipse cx="19" cy="20" rx="17" ry="13" fill="#ec812f"/><path d="M10 9c-3 6-3 16 0 22M28 9c3 6 3 16 0 22M19 7v26" stroke="#c95e22" stroke-width="2" fill="none"/><path d="M11 17l4-5 4 5zM19 17l4-5 4 5z" fill="#ffd36a"/><path d="M10 23q9 7 18 0q-9 3-18 0z" fill="#ffd36a"/></svg>';
const svgBat = '<svg width="44" height="22" viewBox="0 0 44 22"><path d="M22 6c2 0 3 2 3 4 4-6 10-8 18-6-4 2-5 6-4 10-3-3-7-3-10 1-2-2-4-2-7 1-3-3-5-3-7-1-3-4-7-4-10-1 1-4 0-8-4-10 8-2 14 0 18 6 0-2 1-4 3-4z" fill="#3a2c52"/><circle cx="20.5" cy="9.5" r="1" fill="#ffc45a"/><circle cx="23.5" cy="9.5" r="1" fill="#ffc45a"/></svg>';
function showKeepsake() {
  if (!$keep) return;
  const dotsC = CONFIG.kids.map((k) => k.look?.dress || C.pumpkin);
  $keep.innerHTML = `<div class="card">
    <div class="deco">${svgBat}${svgPumpkin}${svgBat}</div>
    <h1>${esc(CONFIG.songTitle)}</h1>
    <div class="group">${esc(CONFIG.groupLine)}</div>
    <div class="date">${esc(CONFIG.date)}</div>
    <ul>${CONFIG.kids.map((k, i) => `<li><i style="background:${esc(dotsC[i])}"></i><b>${esc(k.name)}</b><span>${esc(k.line)}</span></li>`).join('')}</ul>
    <button class="again" id="again">再走一次</button>
  </div>`;
  $keep.classList.add('show'); $hint?.classList.add('hide');
  $hud?.classList.add('hide');
  document.getElementById('again').addEventListener('click', (e) => { e.stopPropagation(); location.reload(); });
  $keep.addEventListener('pointerdown', (e) => e.stopPropagation());
}

// ---- the world ------------------------------------------------------------------------------------
const lanterns = [];      // { h, lampIdx, z, on, want }
let lampCount = 0;
const addLamp = (x, y, z, k = 1, dist = 10) => { H.lamp(x, y, z, k, dist); return lampCount++; };
const setGlowOf = (group, v) => group.traverse((o) => o.userData.setGlow?.(v));

// lanterns on posts, lighting the way one by one
for (const [z, s] of LANTERNS) {
  const x = pathX(z) + s * 1.95;
  const h = popup(lanternPostShape(), paintLanternPost, { x, z, yaw: towardPath(x, z) * 0.5, scale: 1.15, sway: 0.15 });
  walk.solid(x, z, 0.25); mark(x, z, 0.5);
  lanterns.push({ h, lampIdx: addLamp(x, 2.9, z + 0.3, 1.0, 9), z, on: 0, want: 0, lead: 7.5 });
}
const stageLamp = addLamp(SX, 5.5, SZ + 1.5, 2.2, 16);
const goalLamp = addLamp(SX, 3.5, PK_Z + 2.5, 1.4, 12);

// background: hills, a moon, a few big trees (not a grid of props)
const BG = [];
for (const [hx, hz, col] of [[-17, -31, C.plum], [17, -32, C.indigo], [0, -36, C.plumDeep], [-30, -24, C.indigo], [30, -22, C.plum]]) {
  for (let k = 0; k < 3; k++) {
    const pts = P2.roughen([[-5 + k * 0.3, 0], [5 - k * 0.3, 0], [3.8, 3 - k * 0.35], [0, 4 - k * 0.45], [-3.8, 3 - k * 0.35]], rnd, { amp: 0.08 });
    BG.push(popup(pts, (P) => { const c = P2.shade(col, -0.05 + k * 0.12); P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.15), 0.5); P.felt(0.45); P.innerShade(P2.shade(c, -0.4), { alpha: 0.35, blurPx: 8 }); },
      { x: hx + (k - 1) * 0.8, z: hz + k * 1.3, yaw: 0.05 * (k - 1) }));
  }
}
{
  const moon = P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#f6ecc8'); D.ell(gg, 0, 9, 2.6, 2.6); D.rect(gg, -0.12, 0, 0.24, 7); gg.fillStyle = ink('#e8d9a8', 'print'); D.ell(gg, -0.8, 9.6, 0.5, 0.45); D.ell(gg, 0.9, 8.4, 0.35, 0.3); D.ell(gg, 0.3, 10.2, 0.25, 0.22); }, { w: 5.6, h: 11.8, name: 'moon' });
  const mh = popup(moon[0], (P) => { moon[1](P); P.glow((g) => { g.globalAlpha = 0.5; D.ell(g, 0, 9, 2.6, 2.6); }); }, { x: SX + 11, z: -33, yaw: -0.15 });
  setGlowOf(mh.group, 0.6); BG.push(mh);
}
for (const [x, z, sc, col] of [[-9, -2.5, 1.35, C.leafC], [9.5, -5.5, 1.3, P2.shade(C.indigo, 0.3)], [-10.5, -12, 1.45, P2.shade(C.indigo, 0.3)], [11, -14, 1.4, C.leafC], [-8, 5.5, 1.2, C.leafA], [8.5, 3, 1.25, C.leafC], [-14, -21, 1.6, C.leafC], [15, -23, 1.6, P2.shade(C.indigo, 0.3)]]) {
  put('tree', x, z, { scale: sc, r: 1.4, col, lead: z < -18 ? 99 : 7 });
}
for (const [x, z] of [[-6.5, -0.5], [7, -3], [-7.5, -8.5], [7.5, -11], [5.5, 5], [-6, 3.5], [-8.5, -17], [9, -18.5]]) put('bush', x, z, { r: 0.9, lead: z < -15 ? 99 : 6.5 });
// small clusters near the lanterns: a pumpkin, a candy, now and then a cauldron or skeleton (each kind a few times only)
const SMALL = [
  [5.0, -1, 'jack', 1.0], [4.4, -1, 'candy', 1], [1.0, 1, 'cauldron', 0.95], [-2.2, -1, 'candy', 1], [-3.2, 1, 'jack', 0.9],
  [-8.4, -1, 'skel', 0.95], [-8.0, 1, 'candy', 1], [-12.0, -1, 'jack', 1.05], [-12.4, 1, 'scare', 1.0], [-4.6, -1, 'witch', 0.95],
];
const smallProps = [];
for (const [z, s, kind, sc] of SMALL) {
  const x = pathX(z) + s * (2.9 + rnd() * 0.6);
  const h = put(kind, x, z, { scale: sc, r: kind === 'candy' ? 0.45 : 0.75 });
  if (h) smallProps.push(h);
}

// ---- the goal: a gift-wrapped giant pumpkin with a glowing "?" ----------------------------------
const pkHalf = (side) => {
  const base = pumpkinHalfPts();                                   // x in [-6.2, 0]
  const pts = side < 0 ? base.map(([x, y]) => [x + 6.2, y]) : base.map(([x, y]) => [-x - 6.2, y]);
  const node = makeCard(pts, { paint: paintPumpkinHalf(side), back: paintCurtain, paper: H.paper, seed: 900 + side, thickness: 0.1, pxPerUnit: 40, effects: 1, folds: ['bottom'] });
  const h = popup(null, null, { node, height: 7.9, x: SX + side * 6.2, z: PK_Z + (side > 0 ? 0.03 : 0), yaw: 0, level: true });
  return h;
};
const pumpkinL = pkHalf(-1), pumpkinR = pkHalf(1);
const giftTag = (() => {
  const piece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.plum);
    D.rect(gg, -0.36, 0, 0.72, 7.1, 0.05);
    D.ell(gg, -1.0, 7.55, 0.95, 0.55, 0.35); D.ell(gg, 1.0, 7.55, 0.95, 0.55, -0.35); D.ell(gg, 0, 7.35, 0.4, 0.4);
    gg.fillStyle = ink(C.cream); D.ell(gg, 0, 3.7, 0.95, 0.95);
    gg.fillStyle = ink(C.gold, 'print'); D.rect(gg, -0.05, 0, 0.1, 2.75); D.rect(gg, -0.05, 4.65, 0.1, 2.5);
  }, { w: 3.3, h: 8.3, name: 'gift' });
  const paint = (P) => {
    piece[1](P);
    P.draw((g) => { g.save(); g.translate(0, 3.66); g.scale(1, -1); g.fillStyle = C.pumpkin; g.font = `900 1.25px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 0); g.restore(); });
    P.glow((g) => { g.save(); g.translate(0, 3.66); g.scale(1, -1); g.font = `900 1.25px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 0); g.restore(); });
  };
  return popup(piece[0], paint, { x: SX, z: PK_Z + 0.22, yaw: 0, level: true });
})();
BG.push(pumpkinL, pumpkinR, giftTag);

// ---- the stage behind it (all flat until the finale) ---------------------------------------------
const backdropPiece = P2.drawnPiece((gg, ink) => {
  gg.fillStyle = ink(C.indigo);
  D.rect(gg, -5.8, 0, 11.6, 6.1, 0.2);
  for (let x = -5.6; x <= 5.61; x += 0.8) D.ell(gg, x, 6.1, 0.42, 0.36);
  gg.fillStyle = ink('#f6ecc8', 'print'); D.ell(gg, 3.9, 4.4, 0.8, 0.8);
  gg.fillStyle = ink(C.indigo, 'print'); D.ell(gg, 4.25, 4.6, 0.7, 0.7);
  gg.fillStyle = ink(C.gold, 'print');
  for (const [x, y, r] of [[-4.6, 4.9, 0.12], [-3.2, 5.4, 0.08], [-1.6, 4.6, 0.1], [0.4, 5.5, 0.09], [1.8, 4.9, 0.12], [-4.9, 3.0, 0.08], [4.8, 2.6, 0.1], [2.8, 5.6, 0.07], [-2.4, 3.6, 0.07]]) D.ell(gg, x, y, r, r);
  gg.fillStyle = ink(C.plum, 'print'); D.rect(gg, -5.8, 0, 11.6, 0.55, 0.1);
  gg.fillStyle = ink(C.pumpkin, 'print'); for (let x = -5.2; x <= 5.21; x += 1.3) D.ell(gg, x, 0.3, 0.26, 0.2);
}, { w: 12.6, h: 6.7, name: 'backdrop' });
const backdrop = popup(backdropPiece[0], backdropPiece[1], { x: SX, z: BZ, yaw: 0, level: true });
const starStick = (col, hgt, k) => P2.drawnPiece((gg, ink) => {
  gg.fillStyle = ink(C.wood); D.rect(gg, -0.06, 0, 0.12, hgt);
  gg.fillStyle = ink(col); const pts = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.32 : 0.75; pts.push([Math.cos(a) * r, hgt + 0.6 + Math.sin(a) * r]); } D.poly(gg, pts);
  gg.fillStyle = ink('#fff3c4', 'print'); D.ell(gg, -0.12, hgt + 0.72, 0.1, 0.1);
}, { w: 1.7, h: hgt + 1.5, name: `star ${k}` });
const stars = [[-5.1, 3.2, C.gold], [5.1, 3.6, C.gold], [-5.6, 1.6, C.candy], [5.6, 2.0, C.candyB], [-4.6, 4.6, C.pumpkinLite], [4.6, 4.9, C.candy]].map(([dx, hh, col], k) => {
  const p = starStick(col, hh, k); return popup(p[0], p[1], { x: SX + dx, z: BZ + 0.55 + (k % 2) * 0.12, yaw: 0, level: true });
});
const burstCard = (col, k) => P2.drawnPiece((gg, ink) => {
  gg.fillStyle = ink(C.wood); D.rect(gg, -0.07, 0, 0.14, 6.2);
  gg.fillStyle = ink(col); const pts = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 0.6 : 1.55; pts.push([Math.cos(a) * r, 7.4 + Math.sin(a) * r]); } D.poly(gg, pts);
  gg.fillStyle = ink('#fff3c4', 'print'); D.ell(gg, 0, 7.4, 0.45, 0.45);
  gg.fillStyle = ink(C.plum, 'print'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; D.ell(gg, Math.cos(a) * 0.95, 7.4 + Math.sin(a) * 0.95, 0.1, 0.1); }
}, { w: 3.4, h: 9.2, name: `burst ${k}` });
const bursts = [[-7.6, C.candy], [7.6, C.gold], [-8.4, C.candyB], [8.4, C.pumpkinLite]].map(([dx, col], k) => { const p = burstCard(col, k); return popup(p[0], p[1], { x: SX + dx, z: BZ + 0.2 - (k > 1 ? 1.2 : 0), yaw: dx < 0 ? 0.2 : -0.2, level: true }); });

// the words: hidden (not in the scene graph's sight) until the ceremony
const textTop = new THREE.Group(); textTop.position.set(SX, 6.62, BZ + 0.12); textTop.visible = false; H.scene.add(textTop);
const glyphs = [...CONFIG.groupLine];
const CW = Math.min(1.22, 11.4 / Math.max(1, glyphs.length));
const groupCards = glyphs.map((ch, i) => {
  const w = CW * 0.94, hgt = 1.3;
  const h = popup(P2.shape.rect(w, hgt), textPaint(ch, { size: Math.min(w, hgt) * 0.72, color: i % 2 ? C.plum : C.ink, border: i % 2 ? C.pumpkin : C.gold }), { parent: textTop, x: (i - (glyphs.length - 1) / 2) * CW, z: 0, yaw: 0, level: true });
  h.group.visible = false; return h;
});
const medalTop = new THREE.Group(); medalTop.position.set(SX, 6.62, BZ - 0.25); medalTop.visible = false; H.scene.add(medalTop);
const medal = (() => {
  const p = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.candy); D.poly(gg, [[-0.7, 0], [-0.15, 0], [-0.05, 1.6], [-0.75, 1.6]]); gg.fillStyle = ink(C.candyB); D.poly(gg, [[0.15, 0], [0.7, 0], [0.75, 1.6], [0.05, 1.6]]);
    gg.fillStyle = ink(C.gold); D.ell(gg, 0, 2.55, 1.15, 1.15);
    gg.fillStyle = ink('#fff0b0', 'print'); const pts = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.3 : 0.72; pts.push([Math.cos(a) * r, 2.55 + Math.sin(a) * r]); } D.poly(gg, pts);
    gg.fillStyle = ink(C.pumpkinDeep, 'print'); D.ell(gg, 0, 2.55, 0.16, 0.16);
  }, { w: 2.6, h: 3.9, name: 'medal' });
  const h = popup(p[0], p[1], { parent: medalTop, x: 0, z: 0, yaw: 0, level: true }); h.group.visible = false; return h;
})();
const lineTop = new THREE.Group(); lineTop.position.set(SX, 4.5, BZ + 2.15); lineTop.visible = false; H.scene.add(lineTop);
const kidLineCards = CONFIG.kids.map((k, i) => {
  const L = [...k.line].length, w = clamp(L * 0.88 + 1.8, 6.8, 12.4), hgt = 2.35;
  const h = popup(P2.shape.rect(w, hgt), textPaint(k.line, { size: Math.min(0.9, (w - 1.2) / L), sub: k.name, subSize: 0.7, color: C.ink, border: k.look?.dress || C.pumpkin, subColor: C.plum }), { parent: lineTop, x: 0, z: 0, yaw: 0, level: true });
  h.group.visible = false; return h;
});

// a ring of bats and ghosts that fly out of the pumpkin
const flyerPiece = (kind) => kind === 'bat'
  ? P2.drawnPiece((gg, ink) => { gg.fillStyle = ink('#3a2c52'); D.ell(gg, 0, 0.5, 0.22, 0.25); D.poly(gg, [[-0.1, 0.6], [-0.6, 0.95], [-1.1, 0.75], [-0.85, 0.5], [-0.95, 0.25], [-0.55, 0.38], [-0.2, 0.35]]); D.poly(gg, [[0.1, 0.6], [0.6, 0.95], [1.1, 0.75], [0.85, 0.5], [0.95, 0.25], [0.55, 0.38], [0.2, 0.35]]); D.poly(gg, [[-0.18, 0.66], [-0.1, 0.9], [-0.02, 0.7]]); D.poly(gg, [[0.18, 0.66], [0.1, 0.9], [0.02, 0.7]]); gg.fillStyle = ink(C.lantern, 'print'); D.ell(gg, -0.08, 0.56, 0.04, 0.05); D.ell(gg, 0.08, 0.56, 0.04, 0.05); }, { w: 2.4, h: 1.1, name: 'bat' })
  : P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(C.ghost); D.ell(gg, 0, 0.75, 0.48, 0.5); D.poly(gg, [[-0.48, 0.75], [0.48, 0.75], [0.5, 0.05], [0.25, 0.18], [0, 0.0], [-0.25, 0.18], [-0.5, 0.05]]); gg.fillStyle = ink('#3a2a40', 'print'); D.ell(gg, -0.15, 0.85, 0.06, 0.09); D.ell(gg, 0.15, 0.85, 0.06, 0.09); gg.fillStyle = ink('#ffb0c0', 'print'); D.ell(gg, 0, 0.62, 0.08, 0.05); }, { w: 1.1, h: 1.3, name: 'ghost' });
const ring = new THREE.Group(); ring.position.set(SX, 0, SZ + 0.5); ring.visible = false; H.scene.add(ring);
const ringFlyers = ['bat', 'ghost', 'bat', 'ghost', 'bat', 'ghost', 'bat'].map((kind, i) => {
  const p = flyerPiece(kind), m = makeCard(p[0], { paint: p[1], paper: H.paper, seed: 950 + i, back: 'mirror', folds: [] });
  m.scale.setScalar(kind === 'bat' ? 0.9 : 1.05); ring.add(m); return { m, kind, a0: i / 7 * Math.PI * 2, hgt: 4.2 + (i % 3) * 1.0 };
});

// surprises along the way
const witchFly = (() => {
  const p = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.wood); D.rect(gg, -1.4, 0.35, 2.6, 0.12, 0.05);
    gg.fillStyle = ink('#d9a650'); D.poly(gg, [[1.1, 0.2], [1.8, 0.05], [1.9, 0.75], [1.1, 0.6]]);
    gg.fillStyle = ink(C.plum); D.poly(gg, [[-0.35, 0.4], [0.45, 0.4], [0.3, 1.2], [-0.2, 1.2]]);
    gg.fillStyle = ink(C.skin); D.ell(gg, 0.05, 1.45, 0.26, 0.27);
    gg.fillStyle = ink(C.hat); D.poly(gg, [[-0.42, 1.6], [0.5, 1.6], [0.0, 2.55]]);
    gg.fillStyle = ink(C.pumpkin, 'print'); D.rect(gg, -0.3, 1.6, 0.66, 0.1);
    gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.05, 1.47, 0.035, 0.045); D.ell(gg, 0.13, 1.47, 0.035, 0.045);
    gg.fillStyle = ink('#ff9a9a', 'print'); D.ell(gg, 0.2, 1.35, 0.05, 0.03);
  }, { w: 3.6, h: 2.8, name: 'witch on a broom' });
  const m = makeCard(p[0], { paint: p[1], paper: H.paper, seed: 970, back: 'mirror', folds: [] });
  m.visible = false; m.scale.setScalar(1.4); H.scene.add(m); return m;
})();
const hopCat = (() => { const m = makeCard(catShape(), { paint: paintCat, paper: H.paper, seed: 971, back: 'mirror', folds: [] }); m.visible = false; m.scale.setScalar(1.1); H.scene.add(m); return m; })();

// Stage-sky flyers: classic witch, cute zombie, cute monster (no extra ghost — ghosts already in the scene).
const stageSky = new THREE.Group(); stageSky.visible = false; H.scene.add(stageSky);
const makeSkyCard = (piece, seed, sc = 1.35) => {
  const m = makeCard(piece[0], { paint: piece[1], paper: H.paper, seed, back: 'mirror', folds: [], rimLight: [-0.55, 0.83] });
  m.scale.setScalar(sc); stageSky.add(m); return m;
};
const skyWitchPiece = P2.drawnPiece((gg, ink) => {
  // classic tall witch on a broom — distinct from the path surprise figure and from the little girl with a hat
  gg.fillStyle = ink(C.wood); D.rect(gg, -1.7, 0.55, 3.5, 0.14, 0.05);
  gg.fillStyle = ink('#d9a650'); D.poly(gg, [[1.55, 0.3], [2.35, 0.05], [2.45, 1.0], [1.55, 0.85]]);
  gg.fillStyle = ink(C.plumDeep); D.poly(gg, [[-0.55, 0.55], [0.55, 0.55], [0.45, 1.55], [-0.35, 1.55]]);
  gg.fillStyle = ink(C.plum); D.poly(gg, [[0.15, 0.7], [1.15, 0.35], [1.35, 0.55], [0.35, 1.35]]); // cloak flap
  gg.fillStyle = ink(C.skin); D.ell(gg, 0.05, 1.85, 0.28, 0.3);
  gg.fillStyle = ink(C.hat); D.poly(gg, [[-0.55, 2.0], [0.6, 2.0], [0.05, 3.15]]);
  gg.fillStyle = ink(C.pumpkin, 'print'); D.rect(gg, -0.45, 1.95, 0.9, 0.12);
  gg.fillStyle = ink(C.ink, 'print'); D.ell(gg, -0.08, 1.88, 0.04, 0.05); D.ell(gg, 0.16, 1.88, 0.04, 0.05);
  gg.fillStyle = ink('#ff9a9a', 'print'); D.ell(gg, 0.22, 1.72, 0.05, 0.03);
  gg.fillStyle = ink(C.black); D.ell(gg, -0.55, 0.35, 0.18, 0.12); // cat familiar tip
}, { w: 4.6, h: 3.4, name: 'sky witch' });
const skyZombiePiece = P2.drawnPiece((gg, ink) => {
  // kid-friendly paper zombie with little bat-wings so it can sail the sky
  gg.fillStyle = ink('#7a9a68'); D.ell(gg, 0, 1.55, 0.55, 0.55);
  gg.fillStyle = ink('#6a8a5a'); D.rect(gg, -0.45, 0.35, 0.9, 1.05, 0.15);
  gg.fillStyle = ink('#5a7a4a'); D.rect(gg, -0.85, 0.85, 0.35, 0.55, 0.12); D.rect(gg, 0.5, 0.85, 0.45, 0.22, 0.1); // arms (one floppy)
  gg.fillStyle = ink('#8ab078', 'print'); D.ell(gg, -0.18, 1.62, 0.12, 0.14); D.ell(gg, 0.2, 1.62, 0.12, 0.14);
  gg.fillStyle = ink('#2a3820', 'print'); D.ell(gg, -0.18, 1.6, 0.055, 0.07); D.ell(gg, 0.2, 1.6, 0.055, 0.07);
  gg.fillStyle = ink('#3a4828', 'print'); D.rect(gg, -0.18, 1.35, 0.36, 0.06, 0.02);
  gg.fillStyle = ink('#c8d8a8', 'print'); D.rect(gg, -0.2, 1.28, 0.08, 0.1); D.rect(gg, 0.12, 1.28, 0.08, 0.1); // cute teeth
  gg.fillStyle = ink('#4a3a68'); // tiny paper wings
  D.poly(gg, [[-0.4, 1.0], [-1.25, 1.35], [-1.35, 0.95], [-0.95, 0.75], [-0.5, 0.85]]);
  D.poly(gg, [[0.4, 1.0], [1.25, 1.35], [1.35, 0.95], [0.95, 0.75], [0.5, 0.85]]);
  gg.fillStyle = ink('#9a7a40'); D.rect(gg, -0.35, 0, 0.28, 0.4, 0.08); D.rect(gg, 0.1, 0, 0.28, 0.4, 0.08);
}, { w: 3.0, h: 2.4, name: 'sky zombie' });
const skyMonsterPiece = P2.drawnPiece((gg, ink) => {
  // round purple paper monster with horns, big eyes, tiny wings
  gg.fillStyle = ink('#6b4aa0'); D.ell(gg, 0, 0.95, 0.95, 0.9);
  gg.fillStyle = ink('#7d5ab8'); D.ell(gg, 0, 1.15, 0.75, 0.55);
  gg.fillStyle = ink('#4a3068'); D.poly(gg, [[-0.55, 1.55], [-0.25, 1.55], [-0.55, 2.15]]); D.poly(gg, [[0.25, 1.55], [0.55, 1.55], [0.55, 2.15]]);
  gg.fillStyle = ink('#fff6e0', 'print'); D.ell(gg, -0.28, 1.15, 0.22, 0.26); D.ell(gg, 0.28, 1.15, 0.22, 0.26);
  gg.fillStyle = ink('#2a1838', 'print'); D.ell(gg, -0.28, 1.12, 0.1, 0.12); D.ell(gg, 0.28, 1.12, 0.1, 0.12);
  gg.fillStyle = ink('#ff9ab8', 'print'); D.ell(gg, 0, 0.75, 0.18, 0.1);
  gg.fillStyle = ink('#f2c14e', 'print'); D.ell(gg, -0.55, 0.55, 0.08, 0.08); D.ell(gg, 0.55, 0.55, 0.08, 0.08); // spots
  gg.fillStyle = ink('#56397a');
  D.poly(gg, [[-0.7, 1.0], [-1.55, 1.45], [-1.65, 1.05], [-1.15, 0.75], [-0.75, 0.85]]);
  D.poly(gg, [[0.7, 1.0], [1.55, 1.45], [1.65, 1.05], [1.15, 0.75], [0.75, 0.85]]);
  gg.fillStyle = ink('#4a3068'); D.ell(gg, -0.35, 0.15, 0.22, 0.18); D.ell(gg, 0.35, 0.15, 0.22, 0.18);
}, { w: 3.6, h: 2.5, name: 'sky monster' });
const skyFlyers = [
  // keep orbits tight and high so they stay in the phone's upper sky band above the kids/banners
  { m: makeSkyCard(skyWitchPiece, 980, 1.45), kind: 'witch', a0: 0.4, r: 6.4, h0: 10.6, hz: 0.45, speed: 0.42, zOff: -5.8 },
  { m: makeSkyCard(skyZombiePiece, 981, 1.3), kind: 'zombie', a0: 2.5, r: 5.6, h0: 9.6, hz: 0.55, speed: 0.55, zOff: -5.0 },
  { m: makeSkyCard(skyMonsterPiece, 982, 1.4), kind: 'monster', a0: 4.4, r: 6.0, h0: 11.2, hz: 0.5, speed: 0.36, zOff: -6.4 },
];
const showStageSky = (on = true) => { stageSky.visible = !!on; if (!on) return; };

const peekZ = 0.4, peekX = pathX(peekZ) + 3.3;
put('bush', peekX + 0.1, peekZ + 0.5, { r: 0.6, force: true, col: P2.shade(C.plum, 0.32) });
const peekGhost = popup(ghostShape(), paintGhost, { x: peekX - 0.15, z: peekZ - 0.25, yaw: -0.3, scale: 1.05, sway: 0.5 });

// stations: a prop the friend hides behind
const stationProps = STATIONS.map((st) => {
  const x = pathX(st.z) + st.side * 3.0, z = st.z, yaw = st.side < 0 ? 0.32 : -0.32;
  let h;
  if (st.prop === 'jack') h = popup(jackShape(1.55), paintJack(2), { x, z, yaw, sway: 0.1 });
  else if (st.prop === 'ghost') h = popup(ghostShape(), paintGhost, { x, z, yaw, scale: 1.55, sway: 0.4 });
  else if (st.prop === 'tomb') h = popup(tombShape(), paintTomb, { x, z, yaw, scale: 1.45, sway: 0.06 });
  else {
    const p = P2.drawnPiece((gg, ink) => {
      gg.fillStyle = ink(C.plum); D.rect(gg, -1.0, 0, 2.0, 2.4, 0.08); D.ell(gg, 0, 2.4, 1.0, 0.75);
      gg.fillStyle = ink(C.pumpkin, 'print'); D.rect(gg, -0.72, 0, 1.44, 2.3, 0.05); D.ell(gg, 0, 2.3, 0.72, 0.55);
      gg.fillStyle = ink('#ffd36a', 'print'); D.ell(gg, 0, 2.3, 0.3, 0.3);
      gg.fillStyle = ink(C.gold, 'print'); D.ell(gg, 0.45, 1.2, 0.08, 0.08);
      gg.fillStyle = ink(C.stem, 'print'); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.09); D.ell(gg, Math.cos(a) * 0.9, 2.42 + Math.sin(a) * 0.68, 0.14, 0.11); }
    }, { w: 2.2, h: 3.3, name: 'paper door' });
    h = popup(p[0], (P) => { p[1](P); P.glow((g) => D.ell(g, 0, 2.3, 0.3, 0.3)); }, { x, z, yaw, sway: 0.05 });
  }
  walk.solid(x, z, 0.8); mark(x, z, 1.2); reveal(h, z, 7);
  return { ...st, x, h, done: false, t: -1 };
});

// ---- the five kids --------------------------------------------------------------------------------
const kids = CONFIG.kids.slice(0, 5).map((k, i) => {
  const doll = kidModel(k.look || {}, i);
  if (i === 0) {
    const h = popup(null, null, { node: doll, height: 3.7, x: pathX(START_Z), z: START_Z, sway: 0.08, scale: KS, level: true });
    H.setHero(h, { stride: doll.userData.stride, surface: () => 'grass' });
    return { i, h, doll, state: 'lead', walked: 0, heading: Math.PI };
  }
  const st = stationProps[i - 1], hx = st.x + st.side * 0.15, hz = st.z - 1.15;
  const h = popup(null, null, { node: doll, height: 3.7, x: hx, z: hz, sway: 0, scale: KS, level: true });
  h.group.visible = false; h.group.rotation.y = st.side < 0 ? 0.5 : -0.5;
  return { i, h, doll, state: 'hidden', x: hx, z: hz, walked: 0, heading: 0, slot: 0 };
});

// ---- life ------------------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 31, wind: [0.6, 0.3] });
life.fallers({ count: 18, cut: 'leaf', colors: [C.leafA, C.leafB, C.leafC], size: [0.16, 0.24], land: 8 });
life.flock({ size: 4, height: 3.2, every: 26, cross: 12, colors: ['#3a2c52', '#2e2840'], cut: 'birdWing', wing: 0.36, flap: 9, night: 1 });
life.flyers({ count: 14, colors: ['#ffd36a', '#ffe7a0'], size: 0.09, roam: 1.6, height: [0.4, 1.1], glow: 1.6, anchors: LANTERNS.map(([z, s]) => [pathX(z) + s * 1.95, z]), day: 0.4, night: 1 });
const STAR = (() => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.22 : 0.5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; })();
const confetti = life.bursts({ capacity: 260, cut: 'confetti', colors: [C.gold, C.candy, C.candyB, C.pumpkinLite, '#b48ae0', C.cream], size: [0.07, 0.11], gravity: 0.9, drag: 1.6 });
const starBurst = life.bursts({ capacity: 90, cut: STAR, colors: [C.gold, '#fff0b0', C.pumpkinLite], size: [0.1, 0.16], gravity: 0.7, drag: 1.4, glow: 1.4 });
life.setNight(1);
life.reset(H.target);
H.onRestart(() => { life.reset(H.target); showStageSky(false); if (G.fin) G.fin.skyT = null; });

// ---- the game --------------------------------------------------------------------------------------
const G = { joined: 1, phase: 'walk', fin: null, time: 0, lead: null, trail: [], events: [] };
const GAP_K = 2.15;
// the trail the leader walks (seeded behind her start along the road) - followers keep their place on it
for (let z = START_Z + 12; z >= START_Z; z -= 0.12) G.trail.push([pathX(z), z]);
const pointBack = (dist) => {
  const T = G.trail; let acc = 0;
  for (let i = T.length - 1; i > 0; i--) {
    const [ax, az] = T[i], [bx, bz] = T[i - 1], L = Math.hypot(ax - bx, az - bz);
    if (acc + L >= dist) { const u = (dist - acc) / (L || 1); const x = ax + (bx - ax) * u, z = az + (bz - az) * u; return [x, z, Math.atan2(ax - bx, az - bz)]; }
    acc += L;
  }
  const [x, z] = T[0]; return [x, z, Math.PI];
};
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const after = (dt, fn) => G.events.push({ at: G.time + dt, fn });
const anims = [];
const anim = (dur, fn, done = null) => anims.push({ t: 0, dur, fn, done });
const flap = (size = 0.4, key = 'x', pan = 0) => H.recordFlap({ size, up: true, key, pan, distance: 0.4, seed: (Math.random() * 1e6) | 0 });

const fillSlot = (n) => { const s = slots[n]; if (s) s.classList.add('on'); };
fillSlot(0);

function joinFriend(st, idx) {
  const kid = kids[idx];
  // the prop wiggles... then out she pops
  anim(0.5, (u) => { st.h.group.rotation.z = Math.sin(u * Math.PI * 6) * 0.08 * (1 - u); }, () => { st.h.group.rotation.z = 0; });
  after(0.42, () => {
    kid.h.group.visible = true; kid.h.reset?.(0); H.fold(kid.h, true);
    starBurst.spawn([kid.x, 3.2, kid.z + 0.4], { count: 18, speed: [1.0, 1.8], upBoost: 1.1, life: [0.9, 1.4] });
    chime(JOIN_CHIMES[idx]);
  });
  after(0.75, () => { fillSlot(idx); });
  after(1.15, () => { kid.state = 'run'; kid.slot = G.joined; G.joined++; });
}

// ---- finale ----------------------------------------------------------------------------------------
const ROW = [-4.6, -2.3, 0, 2.3, 4.6].map((dx) => [SX + dx, SZ + 1.05]);
let lampBase = HW.lamp, moodFrom = HW, moodTo = HW, moodK = 0;
const setMood = (a, b, k) => { moodFrom = a; moodTo = b; moodK = k; H.mixMood(a, b, k); lampBase = lerp(a.lamp, b.lamp, clamp(k)); };
const camState = { on: false, t: 0, p0: new THREE.Vector3(), t0: new THREE.Vector3(), p1: new THREE.Vector3(), t1: new THREE.Vector3(), fitted: false };
const _tv = new THREE.Vector3(), _pv = new THREE.Vector3();
function startCamera() {
  camState.on = true; camState.t = 0;
  camState.p0.copy(H.camera.position); camState.t0.copy(H.target);
  const pitch = 30 * Math.PI / 180, tV = Math.tan(H.camera.fov * Math.PI / 360), tH = tV * H.camera.aspect, dist = Math.max(6.5 / tH, 6.4 / tV);
  camState.t1.set(SX, 4.6, SZ + 0.6);
  camState.p1.set(SX, camState.t1.y + Math.sin(pitch) * dist, camState.t1.z + Math.cos(pitch) * dist);
  H.setCameraController((time, dt, ctx) => {
    camState.t = Math.min(1, camState.t + dt / 2.6);
    const e = smooth(camState.t), sway = Math.sin(time * 0.35) * 0.25 * e;
    _tv.lerpVectors(camState.t0, camState.t1, e); _pv.lerpVectors(camState.p0, camState.p1, e); _pv.x += sway;
    if (camState.shift != null) { camState.shift = Math.min(1, camState.shift + dt / 1.4); const k = smooth(camState.shift); _tv.y -= 4.2 * k; _pv.y -= 4.2 * k; _tv.z += 9 * k; _pv.z += 9 * k; }
    ctx.target.copy(_tv); ctx.camera.position.copy(_pv); ctx.camera.lookAt(_tv);
    ctx.setFocus(SX, 3.2, SZ + 1.2);
    if (!camState.fitted || camState.t < 1) { ctx.shadowAt.copy(_tv); ctx.fitShadow(ctx.lights, ctx.shadowAt); camState.fitted = camState.t >= 1; }
  });
}
function startFinale() {
  G.phase = 'finale'; G.fin = { t: 0 };
  H.walkLocked = true; H.setForward(false);
  for (const k of kids) { k.from = k.i === 0 ? [H.hero.group.position.x, H.hero.group.position.z] : [k.x, k.z]; }
  startCamera();
  const T = (t, fn) => after(t, fn);
  // 0. the props by the road fold away (clearing the view to the stage)
  [...stationProps.map((st) => st.h), ...smallProps, peekGhost].forEach((h, k) => T(0.15 + k * 0.06, () => H.fold(h, false)));
  // 1. a hush
  anim(0.7, (u) => setMood(HW, HUSH, smooth(u)));
  // 2. the gift opens: the tag drops, the halves swing out like a pop-up book, light floods back
  T(1.35, () => { H.fold(giftTag, false); after(0.45, () => { giftTag.group.visible = false; }); chime([NOTE(84), NOTE(88)], { gap: 0.12, gain: 0.05 }); });
  T(1.75, () => {
    flap(0.9, 'pkL', -0.5); flap(0.9, 'pkR', 0.5);
    anim(1.1, (u) => { const a = backOut(u) * 1.48; pumpkinL.group.rotation.y = -a; pumpkinR.group.rotation.y = a; });
    anim(0.9, (u) => setMood(HUSH, PARTY, smooth(u)));
    starBurst.spawn([SX, 4.5, SZ + 1.5], { count: 40, speed: [2.2, 3.6], upBoost: 1.3, life: [1.2, 2.0], spreadZ: 1.4 });
    confetti.spawn([SX, 5.5, SZ + 1], { count: 40, speed: [2.0, 3.2], upBoost: 1.2, life: [1.6, 2.4], spreadZ: 1.2 });
    chime([NOTE(72), NOTE(76), NOTE(79), NOTE(84)], { gap: 0.07, gain: 0.06 });
  });
  // 3. the stage pops up behind it, then stars and fireworks, then the ring of bats and ghosts
  T(2.05, () => H.fold(backdrop, true));
  stars.forEach((h, k) => T(2.45 + k * 0.12, () => H.fold(h, true)));
  bursts.forEach((h, k) => T(2.6 + k * 0.18, () => { H.fold(h, true); after(0.55, () => starBurst.spawn([h.group.position.x, 7.6, h.group.position.z + 0.3], { count: 16, speed: [1.4, 2.4], life: [1.0, 1.6] })); }));
  T(2.5, () => { ring.visible = true; G.fin.ringT = 0; });
  // 4. the five walk onto the stage and turn to face us
  T(2.9, () => { H.freeRoam = true; G.fin.walkT = 0; showStageSky(true); G.fin.skyT = 0; });
  // 5. once lined up: play the song and sway left-right together (no praise text yet)
  const linedAt = 5.2;                 // walkT starts at 2.9; ~2.0 s to arrive + a beat
  const songLen = (finaleAudio && isFinite(finaleAudio.duration) && finaleAudio.duration > 1)
    ? finaleAudio.duration
    : (CONFIG.audioDuration || 12.04);
  const bpm = CONFIG.danceBpm || 108;
  T(linedAt, () => {
    G.fin.dance = 0; G.fin.danceBpm = bpm; G.fin.songLen = songLen;
    unlockAudio();
    if (finaleAudio) {
      try { finaleAudio.pause(); finaleAudio.currentTime = 0; } catch (e) {}
      const p = finaleAudio.play();
      if (p && p.catch) p.catch(() => {});
    }
  });
  const afterSong = linedAt + songLen + 0.35;
  T(afterSong, () => {
    G.fin.dance = null;
    for (const k of kids) k.doll.userData.still?.();
  });
  // 6. after the song: group line card-by-card, then each kid's praise
  T(afterSong + 0.2, () => { textTop.visible = true; });
  groupCards.forEach((h, k) => T(afterSong + 0.2 + k * 0.24, () => { h.group.visible = true; H.fold(h, true); }));
  const gEnd = afterSong + 0.2 + groupCards.length * 0.24 + 0.45;
  T(gEnd, () => { chime([NOTE(79), NOTE(84), NOTE(88), NOTE(91)], { gap: 0.1, gain: 0.06 }); confetti.spawn([SX, 8, BZ + 1], { count: 50, speed: [1.5, 3], life: [2.2, 3.2] }); });
  const per = 2.3, kStart = gEnd + 0.8;
  kidLineCards.forEach((h, k) => {
    T(kStart + k * per, () => { lineTop.visible = true; h.group.visible = true; H.fold(h, true); G.fin.star = k; G.fin.starT = 0; chime(JOIN_CHIMES[k], { gap: 0.08, gain: 0.06 }); starBurst.spawn([ROW[k][0], 4.6, ROW[k][1] + 0.4], { count: 14, speed: [1, 1.8], life: [0.9, 1.3] }); });
    if (k < kidLineCards.length - 1) T(kStart + k * per + per - 0.35, () => { H.fold(h, false); after(0.55, () => { h.group.visible = false; }); });
  });
  // 7. celebration after all comments
  const cStart = kStart + kidLineCards.length * per;
  T(cStart, () => {
    G.fin.party = 0; G.fin.star = -1;
    for (const L of lanterns) L.want = 1;
    medalTop.visible = true; medal.group.visible = true; H.fold(medal, true);
    chime([NOTE(72), NOTE(76), NOTE(79), NOTE(84), NOTE(88), NOTE(91)], { gap: 0.08, gain: 0.07, decay: 1.6 });
    witchFly.visible = true; G.fin.witchT = 0;
    confetti.spawn([SX, 8, SZ + 1], { count: 90, speed: [2, 3.5], upBoost: 1.1, life: [2.6, 3.6], spreadZ: 1.3 });
  });
  // 8. the keepsake card
  T(cStart + 3.6, () => { camState.shift = 0; });
  T(cStart + 4.4, () => { showKeepsake(); G.phase = 'keepsake'; });
}

// ---- per-frame -------------------------------------------------------------------------------------
const kidPos = (k) => (k.i === 0 ? [H.hero.group.position.x, H.hero.group.position.z] : [k.x, k.z]);
const surprises = { cat: -1, witch: -1, peek: false };
let lastLead = null, started = false;

H.onStep((time, dt) => {
  G.time += dt;
  life.update(dt, H.target);
  for (let i = G.events.length - 1; i >= 0; i--) if (G.time >= G.events[i].at) { const e = G.events[i]; G.events.splice(i, 1); e.fn(); }
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt; const u = Math.min(1, a.t / a.dur); a.fn(u, dt); if (u >= 1) { anims.splice(i, 1); a.done?.(); } }

  const hp = H.hero.group.position, lx = hp.x, lz = hp.z;
  if (!started && time > 0.25) {
    started = true;
    for (const h of BG) H.fold(h, true, 0.2 + Math.random() * 0.5);
    H.fold(kids[0].h, true, 0.1);
    setGlowOf(pumpkinL.group, 1.2); setGlowOf(pumpkinR.group, 1.2);
  }
  // staged reveal: pieces rise as she nears them
  if (started) for (const r of reveals) if (!r.done && lz < r.z + r.lead) { r.done = true; H.fold(r.h, true, 0.05 + Math.random() * 0.25); }
  for (const L of lanterns) {
    if (!L.want && started && lz < L.z + L.lead) { L.want = 1; H.fold(L.h, true, 0.05); }
    L.on += (L.want - L.on) * (1 - Math.exp(-dt * 2.2));
  }
  // lamps: each lantern by its own switch, the goal glow, the stage
  const lights = H.lampLights;
  if (lights.length) {
    for (const L of lanterns) { const P = lights[L.lampIdx]; if (P) P.intensity = lampBase * P.userData.k * L.on * (G.fin?.party != null ? 1.25 : 1); }
    const pulse = 0.85 + Math.sin(time * 2.2) * 0.15;
    if (lights[goalLamp]) lights[goalLamp].intensity = lampBase * lights[goalLamp].userData.k * (G.phase === 'walk' ? pulse : 0.6);
    if (lights[stageLamp]) lights[stageLamp].intensity = lampBase * lights[stageLamp].userData.k * (G.phase === 'walk' ? 0 : clamp((G.fin?.t ?? 0) - 1.8, 0, 1));
  }
  for (const L of lanterns) setGlowOf(L.h.group, 0.15 + L.on * 1.5);
  if (G.phase === 'walk') setGlowOf(giftTag.group, 1.0 + Math.sin(time * 2.6) * 0.6);

  // leader trail + followers
  const moved = lastLead ? Math.hypot(lx - lastLead[0], lz - lastLead[1]) : 0;
  lastLead = [lx, lz];
  const last = G.trail[G.trail.length - 1];
  if (Math.hypot(lx - last[0], lz - last[1]) > 0.05) { G.trail.push([lx, lz]); if (G.trail.length > 1600) G.trail.splice(0, 400); }
  const leadGait = clamp(moved / Math.max(dt, 1e-4) / 6, 0, 1);

  if (G.phase === 'walk') {
    // stations
    stationProps.forEach((st, k) => { if (!st.done && lz < st.z + 2.3) { st.done = true; joinFriend(st, k + 1); } });
    // surprises
    if (!surprises.peek && lz < peekZ + 5) { surprises.peek = true; H.fold(peekGhost, true, 0.3); }
    if (surprises.cat < 0 && lz < -2.0) { surprises.cat = 0; hopCat.visible = true; flap(0.3, 'cat'); }
    if (surprises.witch < 0 && lz < -6.8) { surprises.witch = 0; witchFly.visible = true; flap(0.5, 'witch'); }
    for (const k of kids) {
      if (k.i === 0 || k.state === 'hidden') continue;
      const [tx, tz, th] = pointBack(GAP_K * k.slot);
      if (k.state === 'run') {
        const dx = tx - k.x, dz = tz - k.z, d = Math.hypot(dx, dz), sp = 7.5 * dt;
        if (d < 0.12 + sp) { k.x = tx; k.z = tz; k.state = 'follow'; }
        else { k.x += dx / d * sp; k.z += dz / d * sp; k.heading += wrapA(Math.atan2(dx, dz) - k.heading) * (1 - Math.exp(-dt * 12)); }
        k.walked += sp; k.doll.userData.stride(k.walked, 1);
      } else {
        const d = Math.hypot(tx - k.x, tz - k.z);
        k.x = tx; k.z = tz; k.walked += d;
        if (d > 1e-4) k.heading += wrapA(th - k.heading) * (1 - Math.exp(-dt * 10));
        k.gait = (k.gait || 0) + ((d > 1e-4 ? 1 : 0) - (k.gait || 0)) * (1 - Math.exp(-dt * 10));
        k.doll.userData.stride(k.walked, k.gait);
      }
      k.h.group.position.set(k.x, 0.03, k.z); k.h.group.rotation.y = k.heading;
    }
    if (G.joined >= 5 && kids.every((k) => k.i === 0 || k.state === 'follow') && lz < PATH_END + 1.6) startFinale();
  }
  // surprise motion
  if (surprises.cat >= 0 && surprises.cat < 1) {
    surprises.cat = Math.min(1, surprises.cat + dt / 2.0);
    const u = surprises.cat, z = -6.6, x0 = pathX(z) - 5, x1 = pathX(z) + 4.2, hop = Math.abs(Math.sin(u * Math.PI * 4)) * 0.9 * (1 - u * 0.6);
    hopCat.position.set(lerp(x0, x1, smooth(u)), hop, z); hopCat.rotation.set(0, 0, -Math.sin(u * Math.PI * 8) * 0.12);
  }
  if (surprises.witch >= 0 && surprises.witch < 1 && G.fin?.witchT == null) {
    surprises.witch = Math.min(1, surprises.witch + dt / 3.2);
    const u = surprises.witch;
    witchFly.position.set(lerp(pathX(-10) - 13, pathX(-10) + 13, u), 6.2 + Math.sin(u * Math.PI * 3) * 0.8, -11.5);
    witchFly.rotation.set(0, 0, Math.sin(u * Math.PI * 5) * 0.08);
    if (u >= 1) witchFly.visible = false;
  }

  // finale choreography
  if (G.fin) {
    const F = G.fin; F.t += dt;
    if (F.dance != null) F.dance += dt;
    if (F.skyT != null) {
      F.skyT += dt;
      skyFlyers.forEach((f, i) => {
        const a = f.a0 + F.skyT * f.speed;
        const x = SX + Math.cos(a) * f.r;
        const y = f.h0 + Math.sin(a * 1.7 + i) * f.hz;
        const z = SZ + f.zOff + Math.sin(a * 0.9) * 1.1;
        f.m.position.set(x, y, z);
        // face the direction of travel a little; soft wing/bob tilt
        f.m.rotation.set(Math.sin(F.skyT * 3 + i) * 0.08, Math.cos(a) > 0 ? 0 : Math.PI, Math.sin(F.skyT * (f.kind === 'witch' ? 2.2 : 4) + i) * 0.12);
      });
    }
    if (F.ringT != null) {
      F.ringT += dt;
      const out = smooth(F.ringT / 1.6), r = lerp(0.3, 7.2, out);
      ringFlyers.forEach((f, i) => {
        const a = f.a0 + F.ringT * (F.party != null ? 1.1 : 0.55);
        f.m.position.set(Math.cos(a) * r, lerp(2.5, f.hgt, out) + Math.sin(F.ringT * 3 + i) * 0.35, Math.sin(a) * r * 0.55 - 0.5);
        f.m.rotation.set(0, 0, Math.sin(F.ringT * (f.kind === 'bat' ? 14 : 4) + i) * (f.kind === 'bat' ? 0.25 : 0.12));
      });
    }
    if (F.walkT != null) {
      F.walkT += dt;
      kids.forEach((k, i) => {
        const u = clamp((F.walkT - i * 0.12) / 2.0), e = smooth(u), [fx, fz] = k.from, [tx, tz] = ROW[i];
        const x = lerp(fx, tx, e), z = lerp(fz, tz, e);
        const prev = kidPos(k), d = Math.hypot(x - prev[0], z - prev[1]);
        const want = u < 0.92 && d > 1e-4 ? Math.atan2(x - prev[0], z - prev[1]) : 0;
        k.heading += wrapA(want - k.heading) * (1 - Math.exp(-dt * (u < 0.92 ? 10 : 6)));
        k.walked += d;
        let hop = 0;
        if (F.star === i) { F.starT += dt / 5; hop = Math.abs(Math.sin(F.t * 7)) * 0.55; }
        if (F.party != null) hop = Math.abs(Math.sin(F.t * 6.5 + i * 1.3)) * 0.5;
        if (i === 0) { H.poseHero(x, z, k.heading); hp.set(x, 0.03 + hop, z); H.hero.group.rotation.y = k.heading; }
        else { k.x = x; k.z = z; k.h.group.position.set(x, 0.03 + hop, z); k.h.group.rotation.y = k.heading; }
        if (u < 1) k.doll.userData.stride(k.walked, u < 0.95 ? 1 : 0);
        else if (F.dance != null) k.doll.userData.sway(F.dance + i * 0.08, F.danceBpm || 108, 1);
        else if (F.party != null || F.star === i) k.doll.userData.wave(F.t + i, 1);
        else { k.doll.userData.still?.(); }
      });
    } else {
      // standing still while the gift opens
      for (const k of kids) k.doll.userData.stride(k.walked, 0);
    }
    if (F.party != null) {
      F.party += dt;
      if (Math.floor(F.party * 1.6) !== Math.floor((F.party - dt) * 1.6)) confetti.spawn([SX + (Math.random() - 0.5) * 10, 9, SZ + (Math.random() - 0.5) * 3], { count: 26, speed: [1.2, 2.4], upBoost: 0.5, life: [2.6, 3.6] });
      if (F.witchT != null) {
        F.witchT += dt; const a = F.witchT * 0.9;
        witchFly.position.set(SX + Math.cos(a) * 10.5, 11.5 + Math.sin(a * 2) * 0.6, SZ - 7 + Math.sin(a) * 2.5);
        witchFly.rotation.set(0, Math.cos(a) > 0 ? Math.PI : 0, Math.sin(a * 3) * 0.08);
      }
      hopCat.visible = true; hopCat.position.set(SX + 5.6, Math.abs(Math.sin(F.party * 5)) * 0.7, SZ + 4.2); hopCat.rotation.set(0, -0.3, 0);
    }
  }
});

// ---- test hooks (used by the automated playthrough; harmless for players) ----------------------------
window.__game = {
  get phase() { return G.phase; }, get joined() { return G.joined; }, get finT() { return G.fin?.t ?? -1; },
  get dancing() { return G.fin?.dance != null; }, get danceT() { return G.fin?.dance ?? -1; },
  skyVisible: () => !!(stageSky && stageSky.visible),
  skyKinds: () => skyFlyers.map((f) => f.kind),
  get songLen() { return G.fin?.songLen ?? (CONFIG.audioDuration || 12.04); },
  audioPlaying: () => !!(finaleAudio && !finaleAudio.paused && !finaleAudio.ended),
  audioSrc: () => finaleAudio ? (finaleAudio.currentSrc || finaleAudio.src || '') : (CONFIG.finaleAudio || ''),
  forward: (on) => { unlockAudio(); $hint?.classList.add('hide'); H.setForward(on); },
  textShown: () => textTop.visible || lineTop.visible || groupCards.some((h) => h.group.visible) || kidLineCards.some((h) => h.group.visible) || ($keep?.textContent || '').trim().length > 0,
  kidClips: () => kids.map((k) => cardClips(k.doll).length),
  kidClipList: () => kids.map((k) => cardClips(k.doll).slice(0, 6)),
  lead: () => [H.hero.group.position.x, H.hero.group.position.z],
  kids: () => kids.map((k) => ({ state: k.state ?? 'lead', pos: kidPos(k).map((v) => +v.toFixed(2)), onPath: +Math.abs(kidPos(k)[0] - pathX(kidPos(k)[1])).toFixed(2) })),
};

H.start();
