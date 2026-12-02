/* Mega Packaging ERP: Accounts Department
   Wires each button to its Google Sheet (accounts-links.js), opens and closes the list
   of reports, and keeps the date and the drawings alive. */
(() => {
  'use strict';

  // auth.js is already sending anyone else away: nothing here is for them
  const user = Auth.current();
  if (!user || user.department !== 'accounts') return;

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('userEmail').textContent = user.email;
  $('signOut').addEventListener('click', Auth.signOut);

  // Back to this page with the browser's Back button: check again who is signed in
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) Auth.guard('accounts');
  });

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

  /* ---------- Links to the Google Sheets ---------- */

  const toast = $('toast');
  let toastTimer = 0;

  function say(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4500);
  }

  document.querySelectorAll('[data-link]').forEach((button) => {
    const link = String(ACCOUNTS_LINKS[button.dataset.link] || '').trim();
    const name = button.querySelector('.entry__name, .report__name').textContent;
    const label = button.querySelector('.go__label');

    if (/^https:\/\//i.test(link)) {
      button.href = link;
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
      label.innerHTML = `Open${button.dataset.kind === 'form' ? ' form' : ''}<span class="sr-only"> (Google Sheets, in a new tab)</span>`;
      return;
    }

    if (link) console.warn(`accounts-links.js: the link for "${name}" should start with https://`);
    button.classList.add('is-pending');
    button.setAttribute('role', 'link');
    button.setAttribute('aria-disabled', 'true');
    button.tabIndex = 0;
    label.textContent = 'Not linked yet';
    const explain = () => say(`${name} isn't linked to its Google Sheet yet.`);
    button.addEventListener('click', explain);
    button.addEventListener('keydown', (event) => { if (event.key === 'Enter') explain(); });
  });

  /* ---------- Reports: the list behind the cover ---------- */

  const desk = $('desk');
  const toggle = $('reportsToggle');
  const isOpen = () => desk.classList.contains('is-open');

  $('reportCount').textContent = `${document.querySelectorAll('.report').length} statements and registers`;

  toggle.addEventListener('click', () => {
    const open = desk.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    $('coverLabel').textContent = open ? 'Close list' : 'View list';
  });

  /* ---------- The drawings ----------
     Each plays once as the page opens, again when it's pointed at or reached with the
     keyboard, and now and then in turn while nobody is doing anything. */

  const PLAY_MS = 2300;
  const REST_MS = 7000;
  const scenes = [...document.querySelectorAll('.entry'), toggle];
  let next = 0;
  let busy = false;      // something is pointed at: the turns wait

  function play(scene) {
    if (reduceMotion || scene.classList.contains('is-playing') || (scene === toggle && isOpen())) return;
    scene.classList.add('is-playing');
    setTimeout(() => scene.classList.remove('is-playing'), PLAY_MS);
  }

  scenes.forEach((scene, i) => {
    setTimeout(() => play(scene), 700 + i * 650);
    scene.addEventListener('pointerenter', () => { busy = true; play(scene); });
    scene.addEventListener('pointerleave', () => { busy = false; });
    scene.addEventListener('focus', () => { if (scene.matches(':focus-visible')) play(scene); });
  });

  setInterval(() => {
    if (busy || document.hidden) return;
    play(scenes[next]);
    next = (next + 1) % scenes.length;
  }, REST_MS);
})();
