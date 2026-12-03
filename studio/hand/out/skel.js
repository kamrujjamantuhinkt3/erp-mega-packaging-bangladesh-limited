// Finds the centre line of each letter: draws it, thins it to one pixel, and turns the pixels into a graph.
const SC = 0.6, PAD = 24;            // pixels for one unit of the font
const loadFont = async () => opentype.parse(await (await fetch('GreatVibes.ttf')).arrayBuffer());
function raster(font, ch) {
  const g = font.charToGlyph(ch), b = g.getBoundingBox(), w = Math.ceil((b.x2 - b.x1) * SC) + PAD * 2, h = Math.ceil((b.y2 - b.y1) * SC) + PAD * 2, ox = PAD - b.x1 * SC, oy = PAD + b.y2 * SC;
  const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); const p = g.getPath(ox, oy, SC * font.unitsPerEm); x.fill(new Path2D(p.toPathData(3)));
  const d = x.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0; return { g, w, h, ox, oy, m, path: p };
}
function thin(src, w, h) {
  const m = src.slice(); const N = [-w, -w + 1, 1, w + 1, w, w - 1, -1, -w - 1]; let changed = true;
  while (changed) { changed = false; for (const step of [0, 1]) { const del = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!m[i]) continue; const p = N.map((n) => m[i + n]); const b = p.reduce((a, v) => a + v, 0); if (b < 2 || b > 6) continue; let a = 0; for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) a++; if (a !== 1) continue; if (step === 0 ? (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) : (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue; del.push(i); } if (del.length) { changed = true; del.forEach((i) => { m[i] = 0; }); } } }
  return m;
}
function dist(src, w, h) { const d = new Float32Array(w * h).fill(1e9); for (let i = 0; i < w * h; i++) if (!src[i]) d[i] = 0; const r = (i, j, c) => { if (d[j] + c < d[i]) d[i] = d[j] + c; }; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; r(i, i - 1, 1); r(i, i - w, 1); r(i, i - w - 1, 1.414); r(i, i - w + 1, 1.414); } for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; r(i, i + 1, 1); r(i, i + w, 1); r(i, i + w + 1, 1.414); r(i, i + w - 1, 1.414); } return d; }
function nodes(s, w) { const N = [-w, -w + 1, 1, w + 1, w, w - 1, -1, -w - 1]; const ends = [], junc = []; s.forEach((v, i) => { if (!v) return; const n = N.filter((k) => s[i + k]).length; let a = 0; const p = N.map((k) => s[i + k]); for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) a++; if (n === 1) ends.push(i); else if (a >= 3) junc.push(i); });
  const groups = []; for (const i of junc) { const x = i % w, y = (i / w) | 0; const g = groups.find((q) => Math.hypot(q.x - x, q.y - y) < 7); if (!g) groups.push({ x, y, i, t: 'j' }); } return [...ends.map((i) => ({ x: i % w, y: (i / w) | 0, i, t: 'e' })), ...groups]; }
