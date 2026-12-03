/* Mega Packaging ERP: a company's first page. Which department doors this user sees, and
   the welcome, written out by a pen that follows every letter (the letters are in hand.js). */
(() => {
  'use strict';

  // auth.js is already sending anyone else away: nothing here is for them
  if (document.documentElement.classList.contains('is-checking')) return;

  /* ---------- The departments this user may open ---------- */

  const mine = Auth.current().departments;
  document.querySelectorAll('[data-department]').forEach((door) => {
    door.closest('li').hidden = !mine.includes(door.dataset.department);
  });

  /* ---------- A card leans a little towards the pointer ---------- */

  if (window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    const LEAN = 5;      // degrees, at its edges
    document.querySelectorAll('.door').forEach((door) => {
      const lean = (x, y) => {
        door.style.setProperty('--lean-x', `${(-y * LEAN).toFixed(2)}deg`);
        door.style.setProperty('--lean-y', `${(x * LEAN).toFixed(2)}deg`);
      };
      const place = door.closest('li');      // it doesn't lean itself, so it can be measured
      door.addEventListener('pointermove', (event) => {
        const { left, width, bottom } = place.getBoundingClientRect();
        const height = door.offsetHeight;
        const within = (n) => Math.max(-1, Math.min(1, n));
        lean(within(((event.clientX - left) / width) * 2 - 1), within(((event.clientY - (bottom - height)) / height) * 2 - 1));
      });
      door.addEventListener('pointerleave', () => lean(0, 0));
    });
  }

  /* ---------- The welcome ----------
     Each letter is its finished shape, uncovered along the line the pen takes through it.
     It's written once per visit: coming back from a department finds it already written,
     as does anyone who asks for less motion. */

  const hand = document.getElementById('hand');
  const ink = hand.querySelector('.hand__ink');
  const pen = hand.querySelector('.hand__pen');
  const narrow = window.matchMedia('(max-width: 760px)');      // the company's name takes two lines
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEEN = 'mpbl-erp-welcomed';
  const FIRST = 0.72;           // the size of "Welcome to", next to the company's name
  const LINE = 1130;            // from one line to the next
  const WRITING_MS = 4400;      // the pen on the paper, from the first letter to the last
  const TIP = [0.023, 0.977];   // where the nib is in the pen's picture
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

  // Moves a letter's shape (corners given as x and y in turn) to where it stands on its line
  const place = (d, by) => {
    let across = true;
    return d.replace(/-?\d+/g, (number) => {
      const moved = across ? Number(number) + by : Number(number);
      across = !across;
      return ` ${moved}`;
    });
  };
  const placePen = (d, by) => d.replace(/^M(-?\d+)/, (all, x) => `M${Number(x) + by}`);

  // Puts the lines for this width into the drawing, every letter already written
  function layout() {
    const words = (narrow.matches ? ink.dataset.narrow : ink.dataset.wide).split('|');
    const lines = words.map((text, i) => ({ ...HAND.lines[text], size: i ? 1 : FIRST, y: i * LINE }));
    const letters = [];
    ink.querySelector('g').innerHTML = lines.map(({ at, box, size, y }, i) => `
      <linearGradient id="ink${i}" gradientUnits="userSpaceOnUse" x1="${box[0]}" x2="${box[2]}" y1="0" y2="0"><stop offset="0" class="ink-a"/><stop offset=".55" class="ink-b"/><stop offset="1" class="ink-c"/></linearGradient>
      <g transform="translate(${-box[0] * size} ${y}) scale(${size})" fill="url(#ink${i})">${at.split(' ').map((spot) => {
        const letter = HAND.letters[spot[0]];
        const x = Number(spot.slice(1));
        const n = letters.push({ letter, x, y, size, left: -box[0] * size, line: i }) - 1;
        return `<path d="${place(letter.d, x)}" data-letter="${n}"/>`;
      }).join('')}</g>`).join('');
    const wide = Math.max(...lines.map(({ box, size }) => (box[2] - box[0]) * size));
    const top = lines[0].box[1] * FIRST;
    const bottom = (lines.length - 1) * LINE + lines[lines.length - 1].box[3];
    ink.setAttribute('viewBox', `-20 ${Math.floor(top) - 10} ${Math.ceil(wide) + 40} ${Math.ceil(bottom - top) + 20}`);
    return letters;
  }

  const SVG = 'http://www.w3.org/2000/svg';
  const add = (parent, name, attributes) => {
    const el = document.createElementNS(SVG, name);
    Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
    parent.append(el);
    return el;
  };

  // Every stroke of every letter in the order they're written, each with its share of the time
  function plan(letters) {
    const masks = ink.querySelector('defs');
    masks.replaceChildren();
    const strokes = [];
    letters.forEach(({ letter, x, y, size, left, line }, n) => {
      const shape = ink.querySelector(`[data-letter="${n}"]`);
      const mask = add(masks, 'mask', { id: `pen${n}`, maskUnits: 'userSpaceOnUse', x: x - 400, y: -1000, width: 2400, height: 1500 });
      shape.style.visibility = 'hidden';
      letter.pen.forEach((way, i) => {
        const dot = way.dot;
        const path = dot
          ? add(mask, 'circle', { cx: dot[0] + x, cy: dot[1], r: 0, fill: '#fff' })
          : add(mask, 'path', { d: placePen(way, x), fill: 'none', stroke: '#fff', 'stroke-width': letter.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        const length = dot ? 260 : path.getTotalLength();
        if (!dot) {
          path.style.strokeDasharray = `${length} ${length + 400}`;
          path.style.strokeDashoffset = length + letter.w;   // the round end of the line stays out of sight too
          path.style.visibility = 'hidden';
        }
        const point = (k) => {
          const p = dot ? { x: dot[0] + x, y: dot[1] } : path.getPointAtLength(length * k);
          return [left + p.x * size, y + p.y * size];
        };
        strokes.push({ n, shape, path, dot, length, point, weight: length * size, lift: i ? 80 : 0, line, last: i === letter.pen.length - 1 });
      });
    });

    const total = strokes.reduce((sum, stroke) => sum + stroke.weight, 0);
    let at = 400;      // the pen comes down to the paper first
    strokes.forEach((stroke, i) => {
      const before = strokes[i - 1];
      if (before) {
        const [a, b] = [before.point(1), stroke.point(0)];
        const gap = Math.hypot(b[0] - a[0], b[1] - a[1]);
        at += before.line !== stroke.line ? 340 : Math.max(stroke.lift, Math.min(110, gap * 0.1));
      }
      stroke.at = at;
      stroke.ms = (stroke.weight / total) * WRITING_MS;
      at += stroke.ms;
    });
    return { strokes, end: at };
  }

  const finish = () => {
    hand.classList.remove('is-writing');
    ink.querySelector('defs').replaceChildren();
    ink.querySelectorAll('[data-letter]').forEach((shape) => { shape.removeAttribute('mask'); shape.style.visibility = ''; });
  };

  function write() {
    const mineRun = ++run;
    const { strokes, end } = plan(layout());
    const view = ink.viewBox.baseVal;
    hand.classList.add('is-writing');
    let current = 0;
    let start = 0;

    // The nib on a point of the drawing; lifted: how far it is from the paper, 0 to 1
    const hold = ([x, y], lifted, turn) => {
      const scale = ink.clientWidth / view.width;
      const size = pen.offsetWidth;
      const px = (x - view.x) * scale - TIP[0] * size;
      const py = (y - view.y) * scale - TIP[1] * size;
      pen.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
      pen.style.setProperty('--lift', lifted.toFixed(3));
      pen.style.setProperty('--turn', `${turn.toFixed(2)}deg`);
    };

    function frame(now) {
      if (mineRun !== run) return;
      start = start || now;
      const t = now - start;

      while (current < strokes.length && t >= strokes[current].at + strokes[current].ms) {
        const done = strokes[current];
        done.shape.style.visibility = '';
        if (done.dot) done.path.setAttribute('r', done.dot[2]);
        else { done.path.style.visibility = ''; done.path.style.strokeDashoffset = 0; }
        if (done.last) done.shape.removeAttribute('mask');
        else done.shape.setAttribute('mask', `url(#pen${done.n})`);
        current += 1;
      }

      if (current === strokes.length) {
        const k = Math.min(1, (t - end) / 700);      // up and away
        const [x, y] = strokes[current - 1].point(1);
        hold([x + 500 * k * k, y - 420 * k * k], k, 6 * k);
        pen.style.opacity = 1 - k * k;
        if (k < 1) requestAnimationFrame(frame);
        else finish();
        return;
      }

      const stroke = strokes[current];
      const k = (t - stroke.at) / stroke.ms;
      if (k >= 0) {
        // a hand slows into its turns: a small, steady waver, never backwards
        const e = Math.max(0, Math.min(1, k + 0.02 * Math.sin(k * Math.PI * 4)));
        stroke.shape.style.visibility = '';
        stroke.shape.setAttribute('mask', `url(#pen${stroke.n})`);
        if (stroke.dot) stroke.path.setAttribute('r', stroke.dot[2] * e);
        else { stroke.path.style.visibility = ''; stroke.path.style.strokeDashoffset = stroke.length * (1 - e); }
        hold(stroke.point(e), 0, 2.4 * Math.sin(t / 210));
        pen.style.opacity = 1;
      } else {
        // on its way through the air to the next stroke
        const before = strokes[current - 1];
        const to = stroke.point(0);
        const from = before ? before.point(1) : [to[0] + 900, to[1] - 700];
        const left = before ? before.at + before.ms : 0;
        const a = Math.max(0, Math.min(1, (t - left) / (stroke.at - left)));
        const s = a * a * (3 - 2 * a);
        hold([from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * s], before ? Math.sin(a * Math.PI) * 0.5 : 1 - s, 2.4 * Math.sin(t / 210));
        pen.style.opacity = before ? 1 : s;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (welcomed() || reduceMotion) layout();
  else if (pen.querySelector('img').complete) write();
  else {
    layout();
    ink.style.visibility = 'hidden';
    const begin = () => { ink.style.visibility = ''; write(); };
    pen.querySelector('img').decode().then(begin, begin);
  }

  // Crossing the narrow width lays the welcome out again, already written
  narrow.addEventListener('change', () => { run += 1; pen.style.opacity = 0; layout(); finish(); });
})();
