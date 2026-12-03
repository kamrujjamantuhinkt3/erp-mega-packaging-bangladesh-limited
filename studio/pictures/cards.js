// node cards.js <folder> <samples> [departments] : the first page's cards, each as its picture (card-accounts.webp) and the top that rises over the card (card-accounts-top.webp)
const { serve, chrome, sleep } = require('../kit/kit'); const fs = require('fs'); const path = require('path'); const [dir, samples = 420, only = 'accounts,marketing,commercial,production,store,hrm'] = process.argv.slice(2);
const UNTIL = { production: 690, marketing: 768 };      // further right something moves: the cartons on the belt, the blue bubble
const W = 912, H = 480, ABOVE = 110, UNDER = 48;      // the same numbers are in dashboard.css (.door__top)
(async () => { fs.mkdirSync(dir, { recursive: true }); const site = await serve(__dirname); const c = await chrome(path.join(__dirname, 'out')); await c.go(site.url + '/index.html', 500); for (let i = 0; i < 80 && !(await c.js('window.ready === true')); i++) await sleep(150);
  const save = (name, b) => { const f = path.join(dir, `card-${name}.webp`); fs.writeFileSync(f, Buffer.from(b, 'base64')); console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024) + ' KB'); };
  for (const n of only.split(',')) { await c.js(`still('${n}-card', ${W}, ${H}, ${samples}, 0)`); save(n, await c.js("png('image/webp', 0.9)")); save(n + '-top', await c.js(`topOf('${n}-card', ${W}, ${H}, ${ABOVE}, ${UNDER}, ${Math.max(60, Math.round(samples / 2))}, ${UNTIL[n] || W})`)); }
  const bad = [...new Set(c.problems)].filter((p) => !/favicon|not an instance/.test(p)); if (bad.length) console.log(bad.slice(0, 4).join('\n'));
  await c.close(); site.close(); process.exit(0); })().catch((e) => { console.error(e); process.exit(1); });
