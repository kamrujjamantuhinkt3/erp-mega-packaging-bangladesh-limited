/* Mega Packaging ERP: what every page behind the sign-in shares. Who is signed in, signing
   out, today's date and time, short messages, and playing the drawings and the films. It
   runs last, once the page's other scripts have put it together. */
(() => {
  'use strict';

  // auth.js is already sending anyone else away: nothing here is for them
  if (document.documentElement.classList.contains('is-checking')) return;

  const $ = (id) => document.getElementById(id);
  const write = (id, text) => { if ($(id)) $(id).textContent = text; };      // not every page has every part
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  write('userName', Auth.current().name);
  write('userEmail', Auth.current().email);
  $('signOut').addEventListener('click', Auth.signOut);

  /* ---------- Today: the calendar leaves, the date and the time ---------- */

  const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short' });
  const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });

  function tick() {
    const now = new Date();
    const period = {
      year: String(now.getFullYear()),
      month: monthFormat.format(now).slice(0, 3),
      day: String(now.getDate()),
    };
    document.querySelectorAll('[data-period]').forEach((el) => { el.textContent = period[el.dataset.period]; });
    if ($('today')) {      // the pages with the large clock have clock.js for this
      write('todayDate', dateFormat.format(now));
      write('todayTime', timeFormat.format(now));
      $('today').dateTime = now.toISOString();
    }
    write('year', period.year);
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);   // on the turn of the second
  }

  tick();

  /* ---------- Short messages (department.js sends a 'say' event) ---------- */

  const toast = $('toast');
  let toastTimer = 0;

  document.addEventListener('say', (event) => {
    toast.textContent = event.detail;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4500);
  });

  /* ---------- The drawings ----------
     Each plays once as the page opens, again when it's pointed at or reached with the
     keyboard, and now and then in turn while nobody is doing anything. */

  const PLAY_MS = 2900;
  const scenes = [...document.querySelectorAll('[data-plays]')].filter((scene) => !scene.closest('[hidden]'));
  const films = scenes.some((scene) => scene.querySelector('[data-film]'));
  const REST_MS = films ? 4600 : 6500;
  let next = 0;
  let busy = false;      // something is pointed at: the turns wait

  function play(scene) {
    if (reduceMotion || scene.classList.contains('is-playing') || scene.closest('.is-open')) return;
    scene.classList.add('is-playing');
    const picture = scene.querySelector('[data-film]');
    if (picture) film(scene, picture);
    else setTimeout(() => scene.classList.remove('is-playing'), PLAY_MS);
  }

  // A picture's film begins and ends as the picture itself. It's only fetched when it first plays.
  function film(scene, picture) {
    let video = scene.querySelector('video');
    if (!video) {
      video = document.createElement('video');
      video.className = picture.className;
      video.muted = true;
      video.playsInline = true;
      video.tabIndex = -1;
      video.setAttribute('aria-hidden', 'true');
      video.src = picture.dataset.film;
      const rest = () => { video.classList.remove('is-shown'); scene.classList.remove('is-playing'); };
      video.addEventListener('playing', () => video.classList.add('is-shown'));
      video.addEventListener('ended', rest);
      video.addEventListener('error', rest);
      picture.after(video);
    }
    video.currentTime = 0;
    video.play().catch(() => scene.classList.remove('is-playing'));
  }

  const inView = (scene) => {
    const { top, bottom } = scene.getBoundingClientRect();
    return bottom > 80 && top < window.innerHeight - 80;
  };

  scenes.forEach((scene, i) => {
    if (!films) setTimeout(() => play(scene), 700 + i * 650);
    scene.addEventListener('pointerenter', () => { busy = true; play(scene); });
    scene.addEventListener('pointerleave', () => { busy = false; });
    scene.addEventListener('focus', () => { if (scene.matches(':focus-visible')) play(scene); });
  });

  if (scenes.length) {
    setInterval(() => {
      if (busy || document.hidden || (films && document.querySelector('.is-writing'))) return;      // one thing at a time
      const turn = films ? [...scenes.slice(next), ...scenes.slice(0, next)].find(inView) : scenes[next];
      if (!turn) return;
      play(turn);
      next = (scenes.indexOf(turn) + 1) % scenes.length;
    }, REST_MS);
  }
})();
