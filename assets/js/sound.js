/* Mega Packaging ERP: the sound of a sign-in. It plays once, behind the page: there is nothing to
   see and nothing to stop it by. That's why it isn't an <audio> player: browsers, keyboards and
   phones have buttons of their own for those.

   A browser keeps a page silent until someone clicks on it. In Chrome, Edge and the others built on
   Chromium, the click on "Sign in" counts for the next pages too, so the sound comes as the company's
   first page opens, and goes on if a department is opened before it's over. Firefox and Safari count
   it for the sign-in page alone, so there it's played on that page, which waits for it. */
window.Sound = (() => {
  'use strict';

  /* The companies that have a sound, each with its file in assets/audio. Take a line out, and that
     company has none; a company put in here needs this script in its pages, as in mega/. Give a new
     sound a new file name: browsers keep the old file for a while. */
  const FILES = {
    mega: 'dipjol-meme-sound.m4a',
  };

  const FOLDER = new URL('../audio/', document.currentScript.src).href;
  const HEARD = 'mpbl-erp-sound';                      // from the sign-in until it's over: how much has been heard, in seconds
  const ON_NEXT_PAGE = 'userAgentData' in navigator;   // only the browsers built on Chromium have it
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let speaker = null;

  // The promise is kept when it's over, or if it can't be played
  async function play(file) {
    try {
      speaker = speaker || new AudioContext();
      const response = await fetch(FOLDER + file, { signal: AbortSignal.timeout(4000) });
      if (!response.ok) throw new Error(`${response.url} (${response.status})`);
      const source = speaker.createBufferSource();
      source.buffer = await speaker.decodeAudioData(await response.arrayBuffer());
      source.connect(speaker.destination);
      await Promise.race([speaker.resume(), wait(2000)]);
      if (speaker.state !== 'running') throw new Error('the browser is keeping this page silent');
      if (sessionStorage.getItem(HEARD) !== null) await letOut(source);      // if not, the next page was quicker
    } catch (error) {
      console.warn(`The sound of the sign-in wasn't played: ${error.message}`);
    }
    sessionStorage.removeItem(HEARD);
    const used = speaker;
    speaker = null;
    if (used) setTimeout(() => used.close().catch(() => { /* closed already */ }), 1000);      // the last of it is still on its way out
  }

  // From where it had got to, until it's over
  async function letOut(source) {
    const from = Number(sessionStorage.getItem(HEARD));
    const began = speaker.currentTime;
    const leave = () => {      // before it's over: the next page goes on from here
      if (sessionStorage.getItem(HEARD) !== null) sessionStorage.setItem(HEARD, from + speaker.currentTime - began);
      speaker.close();
    };
    window.addEventListener('pagehide', leave, { once: true });
    const over = new Promise((resolve) => source.addEventListener('ended', resolve));
    source.start(0, from);
    await Promise.race([over, wait((source.buffer.duration - from) * 1000 + 2000)]);      // some speakers are slow to wake up
    window.removeEventListener('pagehide', leave);
  }

  /** During the click on "Sign in": Safari turns down a page that only asks after the password check */
  function open() {
    if (ON_NEXT_PAGE || speaker) return;
    try {
      speaker = new AudioContext();
      speaker.resume().catch(() => { /* play() finds out */ });
    } catch (error) { /* no sound in this browser: the sign-in goes on without it */ }
  }

  /** Someone has signed in. When this page is the one to play their sound, gives a promise: kept when it's over. */
  function signedIn(user) {
    const file = FILES[user.company];
    if (!file || window.location.protocol === 'file:') return undefined;      // opened from the disk, a page may not read other files
    sessionStorage.setItem(HEARD, '0');
    return ON_NEXT_PAGE ? undefined : play(file);
  }

  // On the pages after the sign-in: the sound is still to come, or to go on
  const user = Auth.current();
  if (user && FILES[user.company] && sessionStorage.getItem(HEARD) !== null) play(FILES[user.company]);

  return { open, signedIn };
})();
