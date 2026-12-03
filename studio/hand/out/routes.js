// The pen's route through each letter. [left, top, zoom] say where its picture sat on the contact sheet the
// points were read from; a number is a junction or an end of the centre line, a pair is a point to pass.
const ROUTES = {
  W: [8, 28, 0.4938, [[1, [155, 175], [80, 247], [30, 185], [180, 44], [230, 100], [180, 313], 3, 2, 3, [278, 250], [310, 298], [428, 160], 0]]],
  M: [466, 28, 0.4814, [[0, [602, 175], [535, 238], [487, 180], [625, 42], [667, 100], 4, 2, 4, [700, 130], [752, 75], [768, 110], 5, 1, 6, [820, 130], [880, 90], [830, 250], 3]]],
  P: [924, 28, 0.6206, [[0, 3, 4, 5, [1000, 353], [953, 320], 2], [1, [1020, 216], [975, 165], [1180, 60], 4, 3, [1335, 140], [1240, 245], 5]]],
  B: [1382, 28, 0.6304, [[0, 3, 4, 7, 6, [1460, 349], [1409, 315], [1447, 286], 6, 7, [1655, 350], [1772, 268], 5], [1, [1480, 208], [1433, 155], [1630, 57], 4, 3, [1793, 130], 5, 2]]],
  L: [80, 387, 0.6197, [[0, [189, 520], 3, 2, [400, 520], [432, 430], [340, 470], 2, 3, 5, [145, 734], [100, 705], [190, 657], 4, 5, [413, 770], 1]]],
  g: [466, 407, 0.9692, [[0, [715, 438], [582, 580], [610, 629], [705, 530], 3, 1, 3, 4, 5, [545, 816], [496, 775], [580, 700], 5, 4, 2]]],
  k: [998, 387, 1.0501, [[0, 3, 2, 3, [1097, 670], [1180, 608], [1236, 603], [1225, 650], [1155, 680], [1137, 730], [1180, 792], 1]]],
  d: [1382, 407, 1.0329, [[2, [1560, 607], [1424, 770], [1450, 811], [1520, 750], 3], [0, 2, 3, [1545, 790], [1568, 812], 1]]],
  e: [80, 8, 1.6541, [[1, [190, 240], [280, 220], [368, 100], [330, 60], 1, [150, 310], [210, 396], 0]]],
  l: [534, 8, 1.028, [[1, [620, 283], [740, 70], [726, 47], 1, [576, 380], [606, 415], 0]]],
  c: [924, 28, 1.673, [[0, [1219, 125], [1175, 80], [995, 320], [1090, 415], 1]]],
  o: [1382, 28, 1.6296, [[1, [1640, 222], [1670, 205], [1672, 140], [1605, 82], [1450, 310], [1500, 398], 1, 0]]],
  m: [8, 500, 1.0501, [[0, 10, 5, 10, 8, [200, 570], 6, 2, 6, 11, 4, 11, 9, [310, 572], 7, 1, 7, [300, 690], [322, 733], 3]]],
  t: [536, 480, 1.1989, [[0, 4, 5, [584, 820], [618, 882], 3], [2, 5, 4, 1]]],
  a: [924, 500, 1.5278, [[0, [1185, 548], [983, 790], [1015, 851], [1135, 745], 3, 1, 3, [1157, 800], [1187, 853], 2]]],
  i: [1450, 480, 1.2979, [[3, 5, 2, 5, [1500, 830], [1530, 880], 4], 'dot']],
  n: [8, 952, 1.3924, [[0, 6, 3, 6, 5, [280, 1042], 4, 1, 4, [250, 1200], [280, 1260], 2]]],
  s: [466, 952, 1.5172, [[3, [640, 1055], 2, 0, 2, [690, 1160], [695, 1240], 4, 5, [545, 1330], [525, 1280], 3, [566, 1262], [575, 1300], 5, 4, 1]]],
  h: [998, 932, 1.0501, [[0, 6, 3, 6, 5, [1190, 1172], 4, 1, 4, [1180, 1300], [1200, 1336], 2]]],
};
const shortest = (s, w, h, a, b) => { const N = [[-w, 1], [1, 1], [w, 1], [-1, 1], [-w + 1, 1.414], [w + 1, 1.414], [w - 1, 1.414], [-w - 1, 1.414]]; const D = new Map([[a, 0]]), from = new Map(), open = [[0, a]]; while (open.length) { open.sort((p, q) => q[0] - p[0]); const [d, i] = open.pop(); if (i === b) break; if (d > D.get(i)) continue; for (const [k, c] of N) { const j = i + k; if (!s[j]) continue; const e = d + c; if (e < (D.get(j) ?? 1e9)) { D.set(j, e); from.set(j, i); open.push([e, j]); } } } const out = [b]; while (out[0] !== a) { const f = from.get(out[0]); if (f === undefined) return null; out.unshift(f); } return out; };
function build(font, ch) {
  const r = raster(font, ch), s = thin(r.m, r.w, r.h), n = nodes(s, r.w), D = dist(r.m, r.w, r.h), [L, T, Z, strokes] = ROUTES[ch]; const px = []; s.forEach((v, i) => { if (v) px.push(i); });
  const near = (x, y) => px.reduce((b, i) => { const d = Math.hypot(i % r.w - x, ((i / r.w) | 0) - y); return d < b[0] ? [d, i] : b; }, [1e9, 0]); const warn = []; let R = 0;
  const unit = (x, y) => [(x - r.ox) / SC, (y - r.oy) / SC];           // font units, y down, 0 on the line
  const lines = strokes.map((st) => { if (st === 'dot') { const a = n[0], b = n[1]; return { dot: true, at: unit((a.x + b.x) / 2, (a.y + b.y) / 2), r: D[a.i] / SC + 8 }; }
    const way = st.map((p) => { if (typeof p === 'number') return n[p].i; const [d, i] = near((p[0] - L) / Z, (p[1] - T) / Z); if (d > 14) warn.push(`${ch} ${p} is ${d.toFixed(0)} px off`); return i; });
    let all = []; for (let k = 1; k < way.length; k++) { const q = shortest(s, r.w, r.h, way[k - 1], way[k]); if (!q) { warn.push(`${ch} no way ${k}`); continue; } all = all.concat(k > 1 ? q.slice(1) : q); } all.forEach((i) => { R = Math.max(R, D[i]); });
    let P = all.map((i) => [i % r.w + 0.5, ((i / r.w) | 0) + 0.5]);
    for (let it = 0; it < 3; it++) P = P.map((p, i) => { const k = Math.min(4, i, P.length - 1 - i); let x = 0, y = 0; for (let j = -k; j <= k; j++) { x += P[i + j][0]; y += P[i + j][1]; } return [x / (2 * k + 1), y / (2 * k + 1)]; });
    const Q = [P[0]]; let run = 0; for (let i = 1; i < P.length; i++) { run += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (run >= 24 || i === P.length - 1) { Q.push(P[i]); run = 0; } } return { pts: Q.map(([x, y]) => unit(x, y)) }; });
  // how wide must the pen's path be to uncover all of the letter?
  let width = 2 * R / SC + 10, missing = 1; for (; width < 220; width += 6) { const c = new OffscreenCanvas(r.w, r.h), x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.lineWidth = width * SC; for (const l of lines) { x.beginPath(); if (l.dot) { x.arc(l.at[0] * SC + r.ox, l.at[1] * SC + r.oy, l.r * SC, 0, 7); x.fill(); } else { l.pts.forEach(([a, b], i) => (i ? x.lineTo(a * SC + r.ox, b * SC + r.oy) : x.moveTo(a * SC + r.ox, b * SC + r.oy))); x.stroke(); } } const d = x.getImageData(0, 0, r.w, r.h).data; missing = 0; for (let i = 0; i < r.w * r.h; i++) if (r.m[i] && d[i * 4 + 3] < 128) missing++; if (!missing) break; }
  const curve = (p) => { let [X, Y] = p[0].map(Math.round), d = 'M' + X + ' ' + Y; const n = (v, first) => (v < 0 || first ? '' : ' ') + v; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; const q = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(Math.round); d += (i ? (q[0] - X < 0 ? '' : ' ') : 'c') + q.map((v, k) => n(v - (k % 2 ? Y : X), k === 0)).join(''); X = q[4]; Y = q[5]; } return d; };
  return { out: { d: font.charToGlyph(ch).getPath(0, 0, font.unitsPerEm).toPathData(0), w: Math.ceil(width), pen: lines.map((l) => l.dot ? { dot: [Math.round(l.at[0]), Math.round(l.at[1]), Math.round(l.r)] } : curve(l.pts)) }, warn, width, missing };
}
function layout(font, text) { const G = font.stringToGlyphs(text); let x = 0; const out = []; G.forEach((g, i) => { if (text[i] !== ' ') out.push([text[i], Math.round(x)]); x += g.advanceWidth + (G[i + 1] ? font.getKerningValue(g, G[i + 1]) : 0); }); return { at: out, width: Math.round(x) }; }
