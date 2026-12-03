/* Mega Packaging ERP: who may sign in, to which company, and to which of its departments.

   There is no server, so this file does the checking in the visitor's own browser.
   It keeps each company on its own pages, but it is not a lock: anyone who knows how
   can read these files. What really keeps one company or department out of another's
   figures is how each Google Sheet is shared (see the ...-links.js files). */
const Auth = (() => {
  'use strict';

  /* One entry for each sign-in. `company` is the name of its folder, and `departments`
     are the pages in that folder it may open: take one out, and that user no longer
     sees it.

     To add a user, or to change a password:
       1. open login.html in the browser, press F12 and choose Console
       2. run:  await Auth.makeKey('someone@mpbl.com', 'the password')
       3. copy the result into `key` below
     The password itself is never written here, because anyone can open this file. */
  const USERS = [
    {
      email: 'accounts@mpbl.com',
      key: '0a27041d1f656385e230f8aa44eea89672061af60d9d8796f6e5339549abd60d',
      name: 'Mega Packaging Bangladesh Limited',
      company: 'mega',
      departments: ['accounts', 'marketing', 'commercial', 'production', 'store', 'hrm'],
    },
    {
      email: 'afitex@mpbl.com',
      key: '03a791d29a9421d2d18319c386f9761235d1dc8fc4183da5a53e76c33c2a8d68',
      name: 'Afi Tex Industries',
      company: 'afitex',
      departments: ['accounts', 'marketing', 'production', 'store'],
    },
    {
      email: 'za@mpbl.com',
      key: '834233045488df84790fc272dbf82b366809910379205c2485e1e89527f249d3',
      name: 'Z.A Enterprise',
      company: 'za',
      departments: ['accounts', 'marketing', 'production', 'store'],
    },
  ];

  const SESSION = 'mpbl-erp-user';   // kept until the browser tab is closed
  const ROOT = new URL('../../', document.currentScript.src).href;   // where the ERP lives, whichever page this is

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

  /** The user's entry when the email and password are right, otherwise null */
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

  /** A user's first page: their company's departments */
  const home = (user) => `${ROOT}${user.company}/index.html`;

  function signOut() {
    try {
      sessionStorage.clear();
    } catch (error) { /* nothing was stored */ }
    window.location.replace(`${ROOT}login.html`);
  }

  /** The first thing on every company page: shows it only to a user of that company who
      may open that department. Any other user goes to their own company; anyone who
      isn't signed in goes to the sign-in. */
  let watching = false;
  function guard(company, department) {
    const user = current();
    const allowed = user !== null && user.company === company
      && (department === undefined || user.departments.includes(department));
    document.documentElement.classList.toggle('is-checking', !allowed);
    if (!allowed) window.location.replace(user ? home(user) : `${ROOT}login.html`);

    // and again when the page comes back with the browser's Back button
    if (!watching) window.addEventListener('pageshow', (event) => { if (event.persisted) guard(company, department); });
    watching = true;
    return allowed;
  }

  return { makeKey, signIn, current, home, signOut, guard };
})();
