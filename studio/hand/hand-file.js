const fs = require('fs'); const opentype = require('./out/opentype.js'); const font = opentype.loadSync('./out/GreatVibes.ttf'); const { glyphs, words } = JSON.parse(fs.readFileSync('out/hand.json', 'utf8'));
const box = (text) => { const b = words[text]; let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9; for (const [ch, x] of b.at) { const g = font.charToGlyph(ch).getBoundingBox(); x1 = Math.min(x1, x + g.x1); x2 = Math.max(x2, x + g.x2); y1 = Math.min(y1, -g.y2); y2 = Math.max(y2, -g.y1); } return [x1, y1, x2, y2].map(Math.round); };
// the font's outlines repeat each corner as a line of no length: leave those out
const tidy = (d) => { let x = 0, y = 0; return d.replace(/([MLQCZ])([^MLQCZ]*)/g, (all, c, n) => { const v = (n.match(/-?\d+/g) || []).map(Number); if (c === 'L' && v[0] === x && v[1] === y) return ''; if (v.length) [x, y] = v.slice(-2); return all; }); };
const q = (s) => `'${s}'`;
let t = `/* Mega Packaging ERP: the hand the welcome is written in. For each letter its shape (d), the
   way the pen goes through it (pen: one line for each time it's put to the paper, or a dot),
   and how wide that line must be to uncover the whole letter (w). For each line of the
   welcome, where its letters stand and the room it takes (box: left, top, right, bottom).
   1000 units are the size of the hand.

   The letters are from Great Vibes by TypeSETit (SIL Open Font License 1.1). Only the ones
   the welcome needs are here. */
const HAND = {
  letters: {
`;
for (const [ch, g] of Object.entries(glyphs)) t += `    ${ch}: { w: ${g.w}, d: ${q(tidy(g.d))},\n      pen: [${g.pen.map((p) => (typeof p === 'string' ? q(p) : `{ dot: [${p.dot.join(', ')}] }`)).join(',\n        ')}] },\n`;
t += '  },\n  lines: {\n'; for (const [text, l] of Object.entries(words)) t += `    ${q(text)}: { box: [${box(text).join(', ')}], at: ${q(l.at.map(([c, x]) => c + x).join(' '))} },\n`; t += '  },\n};\n';
fs.writeFileSync(process.argv[2], t); console.log(Math.round(t.length / 1024) + ' KB', words && Object.keys(words).map((w) => w + ' ' + box(w)).join(' | '));
