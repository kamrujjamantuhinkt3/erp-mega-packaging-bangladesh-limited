import { THREE } from './studio.js';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
export const C = { navy: '#12204a', navy2: '#1d3170', royal: '#0b4fbf', sky: '#29abe8', pale: '#dbe8fb', white: '#f7f9fc', kraft: '#c99a63', kraftDark: '#a9793f', green: '#15803d', brick: '#b4452f', gold: '#d9a53a', grey: '#aab4c6', steel: '#c5ccd8', dark: '#232b3d', rubber: '#2a3040', orange: '#ff8a2b' };
const noEnvDiffuse = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '')); }; return m; };
export const mat = (color, { rough = 0.55, metal = 0, clear = 0, clearRough = 0.18, map, bump, bumpScale = 1, env = 1, side, trans } = {}) => noEnvDiffuse(new THREE.MeshPhysicalMaterial({ color: map ? 0xffffff : color, map: map || null, roughness: rough, metalness: metal, clearcoat: clear, clearcoatRoughness: clearRough, bumpMap: bump || null, bumpScale, envMapIntensity: env, side: side ?? THREE.FrontSide, transparent: !!trans, alphaTest: trans ? 0.02 : 0 }));
export const plastic = (c, o = {}) => mat(c, { rough: 0.38, clear: 0.55, clearRough: 0.22, ...o });
export const metal = (c = C.steel, o = {}) => mat(c, { rough: 0.26, metal: 1, ...o });
const on = (m, cast = true) => { m.castShadow = cast; m.receiveShadow = true; return m; };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = on(new THREE.Mesh(g, m)); o.position.set(x, y, z); return o; };
export const rbox = (w, h, d, r, m, x = 0, y = 0, z = 0, seg = 5) => mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z);
export const cyl = (r, h, m, x = 0, y = 0, z = 0, r2 = r, seg = 64) => mesh(new THREE.CylinderGeometry(r2, r, h, seg), m, x, y, z);
export const lathe = (pts, m, x = 0, y = 0, z = 0, seg = 72) => mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m, x, y, z);
export const ball = (r, m, x = 0, y = 0, z = 0) => mesh(new THREE.SphereGeometry(r, 48, 32), m, x, y, z);
export const group = (...c) => { const g = new THREE.Group(); g.add(...c.flat()); return g; };
export const at = (o, x, y, z, ry = 0, rx = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); return o; };
export function tex(w, h, draw, { srgb = true, repeat } = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 16; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
export const images = {}; export async function loadImages(list) { for (const [k, u] of Object.entries(list)) { const i = new Image(); i.src = u; await i.decode(); images[k] = i; } }
// rounded shape cut from a sheet, extruded a little with a soft edge
export function slab(shape, depth, m, bevel = 0.02, curveSegments = 24) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments }); g.translate(0, 0, -depth / 2); return mesh(g, m); }
export function rrect(w, h, r) { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
// a picture laid on a surface; faces +z until turned
export const decal = (w, h, map, o = {}) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat('#fff', { map, rough: 0.6, trans: true, ...o })); m.castShadow = false; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.polygonOffsetUnits = -2; return m; };

const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
let kraftT, kraftB;
export function kraft() {
  kraftT ||= tex(512, 512, (g, w, h) => { const r = rnd(7); g.fillStyle = '#cfa06a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.strokeStyle = r() > 0.5 ? `rgba(120,78,35,${0.03 + r() * 0.06})` : `rgba(255,232,196,${0.03 + r() * 0.07})`; g.lineWidth = 0.6 + r(); g.beginPath(); const x = r() * w, y = r() * h, a = (r() - 0.5) * 0.8; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * (6 + r() * 16), y + Math.sin(a) * 10); g.stroke(); } });
  kraftB ||= tex(512, 512, (g, w, h) => { const r = rnd(11); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, y, w, 4); } for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(r() * w, r() * h, 1 + r() * 5, 1); } }, { srgb: false });
  return { map: kraftT, bump: kraftB };
}
// one-colour print of the company's mark, as a carton plant prints it
export function markPrint(colour = '#12204a', words = true) {
  return tex(1024, words ? 860 : 620, (g, w, h) => { const img = images.full; const s = w / img.width * 0.94; const src = words ? img.height : 248; const t = document.createElement('canvas'); t.width = w; t.height = h; const k = t.getContext('2d'); k.drawImage(img, 0, 0, img.width, src, w * 0.03, 10, img.width * s, src * s); k.globalCompositeOperation = 'source-in'; k.fillStyle = colour; k.fillRect(0, 0, w, h); g.drawImage(t, 0, 0); });
}
let markNavy;
export function carton(w = 1.2, h = 0.9, d = 1, { tape = C.royal, print = true, seam = true, arrows = true } = {}) {
  const k = kraft(); const m = mat(C.kraft, { map: k.map, bump: k.bump, bumpScale: 0.6, rough: 0.82, env: 0.35 }); const g = group(rbox(w, h, d, 0.022, m, 0, h / 2, 0, 3)); markNavy ||= markPrint();
  if (seam) g.add(at(decal(w * 0.995, 0.012, tex(8, 8, (c) => { c.fillStyle = 'rgba(70,40,10,.75)'; c.fillRect(0, 0, 8, 8); })), 0, h + 0.001, 0, 0, -Math.PI / 2));
  if (tape) { const tm = mat(tape, { rough: 0.28, clear: 0.5, env: 0.9 }); g.add(rbox(w + 0.006, 0.006, d * 0.13, 0.003, tm, 0, h + 0.001, 0, 2), rbox(0.006, h * 0.26, d * 0.13, 0.003, tm, w / 2 + 0.001, h * 0.872, 0, 2), rbox(0.006, h * 0.26, d * 0.13, 0.003, tm, -w / 2 - 0.001, h * 0.872, 0, 2)); }
  if (print) { const s = Math.min(w * 0.6, h * 0.72); const a = decal(s, s * 0.84, markNavy, { rough: 0.8, env: 0.2 }); g.add(at(a, 0, h * 0.5, d / 2 + 0.002)); const s2 = Math.min(d * 0.6, h * 0.62); if (!tape || true) g.add(at(decal(s2, s2 * 0.84, markNavy, { rough: 0.8, env: 0.2 }), w / 2 + 0.003, h * 0.4, 0, Math.PI / 2)); }
  return g;
}
export function ground(scene, inner = '#f3f7fd', outer = '#dde7f6', cx = 0.5, cy = 0.5) {
  const t = tex(2048, 2048, (g, w, h) => { const r = g.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, w * 0.11); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const p = mesh(new THREE.PlaneGeometry(90, 90), mat('#fff', { map: t, rough: 0.9, env: 0 })); p.rotation.x = -Math.PI / 2; p.castShadow = false; scene.add(p); return p;
}
const coinFace = () => tex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2); g.strokeStyle = '#fff'; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 226, 0, 7); g.stroke(); g.lineWidth = 5; g.setLineDash([3, 12]); g.beginPath(); g.arc(0, 0, 200, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '700 270px "Nirmala UI"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('৳', 0, 18); }, { srgb: false });
let coinM, coinE;
export function coin(r = 0.3, h = 0.07) {
  coinM ||= mat('#ffd469', { metal: 0.85, rough: 0.25, bump: coinFace(), bumpScale: 5, env: 1.15 });
  coinE ||= mat('#f5c04e', { metal: 0.85, rough: 0.32, env: 1.1, bump: tex(1024, 8, (g, w, h) => { for (let x = 0; x < w; x += 8) { g.fillStyle = '#fff'; g.fillRect(x, 0, 4, h); g.fillStyle = '#555'; g.fillRect(x + 4, 0, 4, h); } }, { srgb: false, repeat: [1, 1] }), bumpScale: 3 });
  const b = h * 0.16; const side = lathe([[r - b, 0], [r, b], [r, h - b], [r - b, h]], coinE); const top = mesh(new THREE.CircleGeometry(r - b, 64), coinM); top.rotation.x = -Math.PI / 2; top.position.y = h; const bot = mesh(new THREE.CircleGeometry(r - b, 64), coinM); bot.rotation.x = Math.PI / 2; return group(side, top, bot);
}
