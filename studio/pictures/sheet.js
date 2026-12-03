// node sheet.js <out name> <cols> <width of each> <files...> : pictures side by side, at the size they will be seen
const { serve, chrome, sleep } = require('../kit/kit'); const fs = require('fs'); const path = require('path'); const [name, cols, w, ...files] = process.argv.slice(2);
(async () => { const c = await chrome(path.join(__dirname, 'out')); await c.size(cols * (+w + 12) + 12, 900, 1); const dir = path.join(__dirname, 'out');
  fs.writeFileSync(path.join(dir, 'sheet.html'), `<body style="margin:0;background:#f5f7fa;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px;padding:12px">${files.map((f) => `<img style="width:100%;border-radius:18px" src="${f}?${Date.now()}">`).join('')}`);
  const s = await serve(dir); await c.go(s.url + '/sheet.html', 900); await c.shot(name, { full: true }); s.close(); await c.close(); process.exit(0); })();
