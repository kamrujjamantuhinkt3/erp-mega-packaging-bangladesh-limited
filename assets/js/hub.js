/* Mega Packaging ERP: a company's first page. The welcome, written out by hand as in the
   RTGS Management System, and a door to each of its departments. */
(() => {
  'use strict';

  // auth.js is already sending anyone else away: nothing here is for them
  if (document.documentElement.classList.contains('is-checking')) return;

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /* ---------- The departments this user may open, each with its drawing ---------- */

  const shadows = document.createElement('div');
  shadows.innerHTML = Drawings.shadows;
  document.body.prepend(shadows.firstElementChild);

  const mine = Auth.current().departments;
  document.querySelectorAll('[data-department]').forEach((door) => {
    const name = door.dataset.department;
    door.closest('li').hidden = !mine.includes(name);
    door.querySelector('.dept__stage').innerHTML = Drawings[name]();
  });

  /* ---------- The welcome ----------
     Each line is uncovered left to right behind a pen nib while its outline draws itself
     and the ink fills in. Laid out once the script font has arrived, so the measure is the
     real one. It is written once per visit: coming back from a department finds it already
     written, as does anyone who asks for less motion. */

  const ink = $('welcomeInk');
  const SEEN = 'mpbl-erp-welcomed';
  const narrow = window.matchMedia('(max-width: 640px)');      // a long company name takes two lines
  const HAND = 0.79;      // the size of the hand, the same for every company
  const LINE = 80;        // from one line of it to the next
  let run = 0;

  function welcomed() {
    try {
      const before = sessionStorage.getItem(SEEN) === '1';
      sessionStorage.setItem(SEEN, '1');
      return before;
    } catch (error) {
      return false;
    }
  }

  // The fonts' stylesheet loads without blocking the page: wait for it, then for the hand itself.
  // Never longer than 2.5 s: offline, the welcome is written in the system's script font instead.
  function handFont() {
    const link = $('fontsCss');
    const sheet = link.media === 'all' ? Promise.resolve() : new Promise((resolve) => {
      link.addEventListener('load', resolve, { once: true });
      link.addEventListener('error', resolve, { once: true });
    });
    const font = sheet.then(() => document.fonts.load('700 66px "Dancing Script"')).catch(() => null);
    return Promise.race([font, wait(2500)]);
  }

  // Puts in the words for this width, places the lines and fits the drawing around them
  function layout() {
    const words = (narrow.matches ? ink.dataset.narrow : ink.dataset.wide).split('|');
    const lines = [...ink.querySelectorAll('.ink-line')];
    const reveals = [...ink.querySelectorAll('.ink-reveal')];
    lines.forEach((line, i) => {
      line.textContent = words[i] || '';
      line.setAttribute('y', i ? 4 + i * LINE : 0);
    });

    const written = lines.filter((line) => line.textContent);
    const boxes = written.map((line) => line.getBBox());
    const x0 = Math.min(...boxes.map((b) => b.x)) - 14;
    const x1 = Math.max(...boxes.map((b) => b.x + b.width)) + 14;
    // the height is set, not measured: a script font that arrives late then moves nothing below
    const y0 = -47.8;
    const y1 = 111 + (written.length - 2) * LINE;
    ink.setAttribute('viewBox', [x0, y0, x1 - x0, y1 - y0].map((n) => n.toFixed(1)).join(' '));
    ink.style.aspectRatio = `${(x1 - x0).toFixed(1)} / ${(y1 - y0).toFixed(1)}`;
    ink.parentNode.style.flexBasis = narrow.matches ? '' : `${Math.round((x1 - x0) * HAND)}px`;
    boxes.forEach((b, i) => {
      reveals[i].setAttribute('x', b.x - 8);
      reveals[i].setAttribute('y', b.y - 12);
      reveals[i].setAttribute('height', b.height + 24);
    });
    return { written, boxes, reveals };
  }

  async function write(instant) {
    const mineRun = ++run;
    await handFont();
    if (mineRun !== run) return;
    const { written, boxes, reveals } = layout();
    const nib = ink.querySelector('.ink-nib');

    if (instant || reduceMotion) {
      boxes.forEach((b, i) => reveals[i].setAttribute('width', b.width + 16));
      nib.style.opacity = 0;
      ink.classList.remove('is-writing');
      ink.classList.add('done');
      return;
    }

    // one line after another, each given time in proportion to its length
    let at = 200;
    const plan = boxes.map((b, i) => {
      const step = { i, at, ms: Math.round(Math.max(800, b.width * 2.9)) };
      written[i].style.setProperty('--at', step.at);
      written[i].style.setProperty('--ms', step.ms);
      at += step.ms + 60;
      return step;
    });
    ink.classList.add('is-writing');
    const start = performance.now();

    (function frame(now) {
      if (mineRun !== run) return;
      const t = now - start;
      let pen = null;
      plan.forEach((p) => {
        const k = Math.max(0, Math.min(1, (t - p.at) / p.ms));
        // a hand doesn't move at one speed: a small, steady waver, never backwards
        const e = Math.max(0, Math.min(1, k + 0.012 * Math.sin(k * 50)));
        const b = boxes[p.i];
        reveals[p.i].setAttribute('width', (b.width + 16) * e);
        if (k > 0 && k < 1) pen = [b.x - 8 + (b.width + 16) * e, b.y + b.height * (0.58 + 0.16 * Math.sin(k * 70))];
      });
      if (pen) {
        nib.setAttribute('cx', pen[0].toFixed(1));
        nib.setAttribute('cy', pen[1].toFixed(1));
      }
      nib.style.opacity = pen ? 1 : 0;
      if (t < at + 60) requestAnimationFrame(frame);
      else write(true);      // measured once more, in case the font came late
    })(start);
  }

  write(welcomed());

  // Crossing the narrow width lays the welcome out again, already written
  narrow.addEventListener('change', () => write(true));
})();
