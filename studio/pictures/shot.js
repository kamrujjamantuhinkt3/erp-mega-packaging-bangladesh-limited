// node shot.js <scene,scene> [w] [h] [samples] [t] : stills into out/
const { serve, chrome, sleep } = require('../kit/kit'); const fs = require('fs'); const path = require('path');
const [names, w = 912, h = 528, samples = 160, t = 0] = process.argv.slice(2);
(async () => {
  const site = await serve(__dirname); const c = await chrome(path.join(__dirname, 'out')); await c.go(site.url + '/index.html', 500);
  for (let i = 0; i < 80 && !(await c.js('window.ready === true')); i++) { if (c.problems.length) break; await sleep(150); }
  if (c.problems.length) console.log(c.problems.slice(0, 4).join('\n'));
  if (process.env.CUT) { for (const n of names.split(",")) fs.writeFileSync(path.join(__dirname, "out", n + ".png"), Buffer.from(await c.js(`cutOut("${n}", ${w}, ${h}, "image/png")`), "base64")); if (c.problems.length) console.log(c.problems.slice(0, 5)); await c.close(); process.exit(0); }
  for (const n of names.split(',')) for (const tt of String(t).split('/')) { const ms = await c.js(`still('${n}', ${w}, ${h}, ${samples}, ${tt})`); const file = path.join(__dirname, 'out', `${n}${String(t).includes('/') ? '-' + tt : ''}.png`); fs.writeFileSync(file, Buffer.from(await c.js('png()'), 'base64')); console.log(n, tt, ms + ' ms'); }
  if (c.problems.length) console.log('problems:', [...new Set(c.problems)].slice(0, 5).join('\n')); await c.close(); site.close(); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
