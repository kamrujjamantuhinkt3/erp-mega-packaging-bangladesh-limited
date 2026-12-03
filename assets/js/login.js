/* Mega Packaging ERP: sign-in page
   Email and password, checked by auth.js, then on to that company's departments. */
(() => {
  'use strict';

  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const $ = (id) => document.getElementById(id);

  const form = $('paneSignin');
  const formBody = form.querySelector('.pane__body');
  const alertBox = $('signinAlert');
  const button = $('signinBtn');
  const email = $('email');
  const password = $('password');
  const capsNote = $('capsNote');
  const toggle = form.querySelector('.field__toggle');
  let signingIn = false;

  /* ---------- Small things that make the page feel alive ---------- */

  $('year').textContent = String(new Date().getFullYear());

  const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

  function tick() {
    const now = new Date();
    const hour = now.getHours();
    $('clockText').textContent = `${dateFormat.format(now)} · ${timeFormat.format(now)}`;
    $('greeting').textContent = hour >= 5 && hour < 12 ? 'Good morning'
      : hour >= 12 && hour < 17 ? 'Good afternoon'
      : hour >= 17 && hour < 22 ? 'Good evening'
      : 'Welcome back';
  }

  tick();
  setInterval(tick, 15000);

  /* ---------- Messages and the button ---------- */

  function showAlert(message) {
    alertBox.querySelector('.alert__text').textContent = message;
    alertBox.classList.add('is-visible');
  }

  function hideAlert() {
    alertBox.classList.remove('is-visible');
  }

  function shake(el) {
    el.classList.remove('is-shaking');
    void el.offsetWidth; // restart the animation
    el.classList.add('is-shaking');
  }

  function setBusy(on, label) {
    button.classList.toggle('is-loading', on);
    button.setAttribute('aria-busy', String(on));
    button.querySelector('.btn__label').textContent = label;
  }

  function markInvalid(fields) {
    for (const input of [email, password]) {
      const invalid = fields.includes(input);
      input.closest('.field').classList.toggle('is-invalid', invalid);
      if (invalid) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  // Says what's wrong, marks the fields and puts the cursor where to start again
  function refuse(message, fields, next = fields[0]) {
    showAlert(message);
    markInvalid(fields);
    shake(formBody);
    next.focus();
    next.select();
  }

  /* ---------- Email and password ---------- */

  for (const input of [email, password]) {
    input.addEventListener('input', () => {
      input.closest('.field').classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
    });
  }

  // a gentle warning when Caps Lock is on
  function checkCaps(event) {
    if (event.getModifierState) capsNote.hidden = !event.getModifierState('CapsLock');
  }
  password.addEventListener('keydown', checkCaps);
  password.addEventListener('keyup', checkCaps);
  password.addEventListener('blur', () => { capsNote.hidden = true; });

  // show / hide the password, without taking focus away from it
  toggle.addEventListener('mousedown', (event) => event.preventDefault());
  toggle.addEventListener('click', () => {
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(show));
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (signingIn) return;

    const address = email.value.trim();
    if (address === '' && password.value === '') return refuse('Please enter your email and password.', [email, password]);
    if (address === '') return refuse('Please enter your email.', [email]);
    if (!/^\S+@\S+\.\S+$/.test(address)) return refuse('Please enter your full email address.', [email]);
    if (password.value === '') return refuse('Please enter your password.', [password]);

    hideAlert();
    markInvalid([]);
    signingIn = true;
    setBusy(true, 'Checking…');
    window.Sound?.open();      // the sign-in works without its sound (sound.js)

    try {
      // a short minimum keeps the spinner from flashing
      const [user] = await Promise.all([
        Auth.signIn(address, password.value),
        wait(reduceMotion ? 0 : 600),
      ]);

      if (user) {
        const sound = window.Sound?.signedIn(user);
        setBusy(false, 'Signed in');
        button.classList.add('is-success');
        await wait(reduceMotion ? 0 : 450);
        finish(user, sound);
        return;
      }

      setBusy(false, 'Sign in');
      refuse('Incorrect email or password.', [email, password], password);
    } catch (error) {
      setBusy(false, 'Sign in');
      showAlert(window.isSecureContext
        ? "This browser is blocking the sign-in. Allow site data (cookies) for this site and try again."
        : 'Open the ERP with https:// at the start of its address. Browsers only allow the password check on a secure address.');
    }
    signingIn = false;
  });

  /* ---------- Signed in ---------- */

  // sound: in Firefox and Safari, a promise kept when the company's sound is over
  async function finish(user, sound) {
    $('doneName').textContent = user.name;
    form.classList.remove('is-active');
    $('paneDone').classList.add('is-active');
    await Promise.all([wait(reduceMotion ? 300 : 1550), sound]);
    body.classList.add('is-leaving');
    await wait(reduceMotion ? 0 : 450);
    window.location.assign(Auth.home(user));
  }

  /* ---------- After the preloader ---------- */

  function focusFirst() {
    // skip on touch screens so the on-screen keyboard doesn't pop up uninvited
    if (!window.matchMedia('(pointer: fine)').matches || document.activeElement !== body) return;
    email.focus({ preventScroll: true });
  }

  // assets/js/preloader.js announces when the sign-in has been uncovered
  if ($('preloader')) {
    document.addEventListener('preloader:done', focusFirst, { once: true });
  } else {
    focusFirst();
  }

  // coming back with the browser's Back button: reload, so anyone signed in goes on to their page
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
  });
})();
