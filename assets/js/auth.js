/* Mega Packaging ERP: who may sign in, and to which department.

   There is no server, so this file does the checking in the visitor's own browser.
   It keeps each department on its own page, but it is not a lock: anyone who knows
   how can read these files. What really keeps one department out of another's
   figures is how each Google Sheet is shared (see accounts-links.js). */
const Auth = (() => {
  'use strict';

  /* One entry for each department's sign-in.

     To add a department, or to change a password:
       1. open login.html in the browser, press F12 and choose Console
       2. run:  await Auth.makeKey('marketing@mpbl.com', 'the password')
       3. copy the result into `key` below
     The password itself is never written here, because anyone can open this file. */
  const USERS = [
    {
      department: 'accounts',
      name: 'Accounts Department',
      email: 'accounts@mpbl.com',
      key: '0a27041d1f656385e230f8aa44eea89672061af60d9d8796f6e5339549abd60d',
      page: 'accounts.html',
    },
  ];

  const SESSION = 'mpbl-erp-user';   // kept until the browser tab is closed

  /* Turns an email and password into a key. It only works one way, and is slow on
     purpose, so the password can't practically be worked back out of the key. */
  async function makeKey(email, password) {
    const text = new TextEncoder();
    const secret = await crypto.subtle.importKey('raw', text.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: text.encode(`mpbl-erp:${email.trim().toLowerCase()}`),
      iterations: 600000,
    }, secret, 256);
    return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  /** The department's entry when the email and password are right, otherwise null */
  async function signIn(email, password) {
    const address = email.trim().toLowerCase();
    const user = USERS.find((entry) => entry.email === address);
    if (user && await makeKey(address, password) === user.key) {
      sessionStorage.setItem(SESSION, user.email);
      return user;
    }
    return null;
  }

  /** Who is signed in on this tab, or null */
  function current() {
    try {
      const email = sessionStorage.getItem(SESSION);
      return USERS.find((entry) => entry.email === email) || null;
    } catch (error) {
      return null;   // the browser is blocking site data
    }
  }

  function signOut() {
    try {
      sessionStorage.removeItem(SESSION);
    } catch (error) { /* nothing was stored */ }
    window.location.replace('login.html');
  }

  /** The first thing on every department page: shows it to that department only.
      Another department goes to its own page; anyone else goes to the sign-in. */
  function guard(department) {
    const user = current();
    const allowed = user !== null && user.department === department;
    document.documentElement.classList.toggle('is-checking', !allowed);
    if (!allowed) window.location.replace(user ? user.page : 'login.html');
    return allowed;
  }

  return { makeKey, signIn, current, signOut, guard };
})();
