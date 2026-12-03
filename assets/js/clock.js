/* Mega Packaging ERP: the clock. Its face is a picture of the company's own clock; the hands
   are laid over it here and keep the time. Beside it the same time in figures that roll over,
   and the date. Used large on a company's first page and small on each department's. */
(() => {
  'use strict';

  // auth.js is already sending anyone else away: nothing here is for them
  if (document.documentElement.classList.contains('is-checking')) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- The hands ----------
     Each is drawn pointing at twelve, with a shadow that always falls the same way. */

  const HANDS = {
    hour: '<path class="hand-dark" d="M0 13 L-5.2 4 L-4.2 -41 L0 -49Z"/><path class="hand-light" d="M0 13 L5.2 4 L4.2 -41 L0 -49Z"/>',
    minute: '<path class="hand-dark" d="M0 15 L-4 4 L-3 -66 L0 -74Z"/><path class="hand-light" d="M0 15 L4 4 L3 -66 L0 -74Z"/>',
    second: '<path class="hand-second" d="M-.75 -78h1.5l.5 78h-2.5z"/><path class="hand-second" d="M-1.5 0h3l.9 20a2.4 2.4 0 0 1 -4.8 0z"/>',
  };
  const clock = document.getElementById('clock');
  const layer = (kind, shadow) => `<svg class="clock__hand${shadow ? ' clock__hand--shadow' : ''}" data-hand="${kind}" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">${HANDS[kind]}</svg>`;
  clock.insertAdjacentHTML('beforeend', `${Object.keys(HANDS).map((kind) => layer(kind, true) + layer(kind, false)).join('')}<i class="clock__cap"></i>`);
  const hands = {};
  Object.keys(HANDS).forEach((kind) => { hands[kind] = [...clock.querySelectorAll(`[data-hand="${kind}"]`)]; });

  const angles = (now) => {
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
    const minutes = now.getMinutes() + seconds / 60;
    return { second: seconds * 6, minute: minutes * 6, hour: ((now.getHours() % 12) + minutes / 60) * 30 };
  };
  const turn = (kind, angle) => hands[kind].forEach((hand) => { hand.style.rotate = `${angle}deg`; });

  // The second hand runs by itself, once round a minute; this puts it right again
  let sweeps = [];
  function sweep() {
    sweeps.forEach((animation) => animation.cancel());
    const { second } = angles(new Date());
    sweeps = hands.second.map((hand) => hand.animate([{ rotate: `${second}deg` }, { rotate: `${second + 360}deg` }], { duration: 60000, iterations: Infinity }));
  }

  /* ---------- The figures, each on a drum that rolls ---------- */

  const time = document.getElementById('clockTime');
  const DRUM = `<span class="drum-digit"><span>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<i>${n}</i>`).join('')}</span></span>`;
  const pair = DRUM + DRUM;
  time.insertAdjacentHTML('beforeend', `<span class="figures" aria-hidden="true">${pair}<b>:</b>${pair}<b>:</b><span class="figures__seconds">${pair}</span><small></small></span>`);
  const digits = [...time.querySelectorAll('.drum-digit > span')];
  const half = time.querySelector('small');
  const spoken = document.getElementById('clockSpoken');
  const day = document.getElementById('todayDay');      // where there's room, the weekday has a line of its own
  const date = document.getElementById('todayDate');
  const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long' });
  const dateFormat = new Intl.DateTimeFormat('en-GB', { ...(day ? {} : { weekday: 'long' }), day: 'numeric', month: 'long', year: 'numeric' });
  const spokenFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

  function tell() {
    const now = new Date();
    const at = angles(now);
    turn('minute', at.minute);
    turn('hour', at.hour);
    const two = (n) => String(n).padStart(2, '0');
    const shown = two(now.getHours() % 12 || 12) + two(now.getMinutes()) + two(now.getSeconds());
    digits.forEach((drum, i) => { drum.style.transform = `translateY(${-10 * shown[i]}%)`; });
    half.textContent = now.getHours() < 12 ? 'AM' : 'PM';
    if (day) day.textContent = dayFormat.format(now);
    date.textContent = dateFormat.format(now);
    if (spoken.textContent !== spokenFormat.format(now)) {
      spoken.textContent = spokenFormat.format(now);
      time.dateTime = now.toISOString();
    }
    setTimeout(tell, 1000 - (Date.now() % 1000) + 5);   // on the turn of the second
  }

  /* ---------- Starting: from twelve, the hands swing round to the time ---------- */

  if (reduceMotion) {
    // no sweeping: the second hand steps
    const step = () => { turn('second', new Date().getSeconds() * 6); setTimeout(step, 1000 - (Date.now() % 1000) + 5); };
    step();
  } else {
    const SWING = 1500;
    const at = angles(new Date(Date.now() + SWING));
    const ease = 'cubic-bezier(.3, 1.12, .45, 1)';
    Object.entries({ hour: at.hour, minute: at.minute + (at.minute < 180 ? 360 : 0), second: at.second + 360 }).forEach(([kind, angle]) => {
      hands[kind].forEach((hand) => hand.animate([{ rotate: '0deg' }, { rotate: `${angle}deg` }], { duration: SWING, easing: kind === 'second' ? 'cubic-bezier(.35, 0, .65, 1)' : ease }));
    });
    setTimeout(sweep, SWING);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sweep(); });
    setInterval(sweep, 60000);
  }
  tell();
})();
