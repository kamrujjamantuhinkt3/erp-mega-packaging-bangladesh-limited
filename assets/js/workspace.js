/* Mega Packaging ERP: what every page behind the sign-in shares. Who is signed in, signing
   out, today's date and time, short messages, and playing the drawings. It runs last, once
   hub.js or department.js has put the page together. */
(() => {
  'use strict';

  // auth.js is already sending anyone else away: nothing here is for them
  if (document.documentElement.classList.contains('is-checking')) return;

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('userEmail').textContent = Auth.current().email;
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
    $('todayDate').textContent = dateFormat.format(now);
    $('todayTime').textContent = timeFormat.format(now);
    $('today').dateTime = now.toISOString();
    $('year').textContent = period.year;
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
  const REST_MS = 6500;
  const scenes = [...document.querySelectorAll('[data-plays]')].filter((scene) => !scene.closest('[hidden]'));
  let next = 0;
  let busy = false;      // something is pointed at: the turns wait

  function play(scene) {
    if (reduceMotion || scene.classList.contains('is-playing') || scene.closest('.is-open')) return;
    scene.classList.add('is-playing');
    setTimeout(() => scene.classList.remove('is-playing'), PLAY_MS);
  }

  scenes.forEach((scene, i) => {
    setTimeout(() => play(scene), 700 + i * 650);
    scene.addEventListener('pointerenter', () => { busy = true; play(scene); });
    scene.addEventListener('pointerleave', () => { busy = false; });
    scene.addEventListener('focus', () => { if (scene.matches(':focus-visible')) play(scene); });
  });

  if (scenes.length) {
    setInterval(() => {
      if (busy || document.hidden) return;
      play(scenes[next]);
      next = (next + 1) % scenes.length;
    }, REST_MS);
  }
})();
