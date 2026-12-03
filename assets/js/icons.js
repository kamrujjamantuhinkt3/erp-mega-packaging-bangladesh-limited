/* Mega Packaging ERP: the icons of the departments, forms and reports. All on the same grid
   (40 by 40, lines 2 wide) and in the same two tones, which dashboard.css takes from the
   company's colours: line, tint (behind the lines), main and bright. In and out are the green
   and the brick red of money. <i data-icon="name"></i> puts one into a page. */
const Icons = (() => {
  'use strict';

  const svg = (inside) => `<svg class="icon" viewBox="0 0 40 40" aria-hidden="true" focusable="false">${inside}</svg>`;

  const SHEET = '<path class="tint" d="M9 8.5A3.5 3.5 0 0 1 12.5 5H24l8 8v18.5a3.5 3.5 0 0 1-3.5 3.5h-16A3.5 3.5 0 0 1 9 31.5z"/><path class="line" d="M24 5h-11.5A3.5 3.5 0 0 0 9 8.5v23a3.5 3.5 0 0 0 3.5 3.5h16a3.5 3.5 0 0 0 3.5-3.5V13z"/><path class="line" d="M24 5v5a3 3 0 0 0 3 3h5"/>';
  const calendar = (page) => svg(`
    <rect class="tint" x="5" y="7.5" width="30" height="28" rx="5.5"/>
    <path class="main" d="M5 13a5.5 5.5 0 0 1 5.5-5.5h19A5.5 5.5 0 0 1 35 13v3.5H5z"/>
    <rect class="line" x="5" y="7.5" width="30" height="28" rx="5.5"/>
    <path class="line ring" d="M13 4.5v6M27 4.5v6"/>${page}`);
  const arrow = (x, way, className) => `<path class="line ${className}" d="${way === 'down' ? `M${x} 13.5v12M${x - 3.5} 22.2l3.5 3.5 3.5-3.5` : `M${x} 26.5v-12M${x - 3.5} 17.8l3.5-3.5 3.5 3.5`}"/>`;
  const tray = (way) => svg(`
    <path class="tint" d="M5.5 22h7.2l2.3 4h10l2.3-4h7.2v8a5 5 0 0 1-5 5h-19a5 5 0 0 1-5-5z"/>
    <path class="line" d="M12.5 22h-7v8a5 5 0 0 0 5 5h19a5 5 0 0 0 5-5v-8h-7l-2.5 4H15z"/>
    <path class="line" d="${way === 'in' ? 'M20 4.5V19M14 13.2l6 6 6-6' : 'M20 19.5V5M14 10.8l6-6 6 6'}"/>`);

  return {
    /* ---------- Departments ---------- */

    accounts: svg(`
      <path class="tint" d="M7 9.5A4.5 4.5 0 0 1 11.5 5H29v25H11.5A4.5 4.5 0 0 0 7 34.5z"/>
      <path class="line" d="M29 18V5H11.5A4.5 4.5 0 0 0 7 9.5v21A4.5 4.5 0 0 0 11.5 35H17M7 31a4.5 4.5 0 0 1 4.5-4.5H17M13.5 12H23M13.5 18h5"/>
      <circle class="main" cx="28" cy="28" r="7.8"/><text class="taka" x="28" y="32.3">৳</text>`),
    marketing: svg(`
      <path class="tint" d="M6 18.5a3 3 0 0 1 3-3h5.5L28 8v23l-13.5-7.5H9a3 3 0 0 1-3-3z"/>
      <path class="main" d="M28 6.8a2 2 0 0 1 4 0v25.400a2 2 0 0 1-4 0z"/>
      <path class="line" d="M28 8.5 14.5 15.5H9a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h5.5l13.5 7M14.5 15.5v8M11 23.5l1.8 8.3a2.5 2.5 0 0 0 2.4 2h1.3a2 2 0 0 0 2-2.5L17 25"/>
      <path class="line bright-line" d="M35.5 16.5a5 5 0 0 1 0 6"/>`),
    commercial: svg(`
      <path class="tint" d="M4.5 25h31l-3 7.8A3.5 3.5 0 0 1 29.2 35H10.8a3.5 3.5 0 0 1-3.3-2.2zM27.6 25V12.5h5.2V25z"/>
      <rect class="main" x="7" y="16.4" width="8.3" height="7" rx="1.2"/><rect class="bright" x="16.3" y="16.4" width="8.3" height="7" rx="1.2"/><rect class="main" x="16.3" y="8.4" width="8.3" height="7" rx="1.2"/>
      <path class="line" d="M4.5 25h31l-3 7.8A3.5 3.5 0 0 1 29.2 35H10.8a3.5 3.5 0 0 1-3.3-2.2zM27.6 25V14a1.5 1.5 0 0 1 1.5-1.5h2.2a1.5 1.5 0 0 1 1.5 1.5v11M30.2 12.5V8"/>`),
    production: svg(`
      <path class="tint" d="M5 35V19.5l8.5 4.5v-4.5l8.5 4.5V7.5a2 2 0 0 1 2-2h3.5a2 2 0 0 1 2 2L31 20l4 2v13z"/>
      <path class="line" d="M5 34.5V19.5l8.5 4.5v-4.5l8.5 4.5 1-16.7a2 2 0 0 1 2-1.8h2.5a2 2 0 0 1 2 1.8L31 22l4 2v10.5zM4 35h32"/>
      <rect class="main" x="10" y="27.5" width="4.6" height="4" rx="1"/><rect class="main" x="17.7" y="27.5" width="4.6" height="4" rx="1"/><rect class="bright" x="25.4" y="27.5" width="4.6" height="4" rx="1"/>`),
    store: svg(`
      <path class="tint" d="M5 15.5 20 6l15 9.5V35H5z"/>
      <path class="line" d="M5 35V16.5a2 2 0 0 1 .9-1.7L18.9 6.5a2 2 0 0 1 2.2 0l13 8.3a2 2 0 0 1 .9 1.7V35M4 35h32"/>
      <rect class="main" x="11" y="26.5" width="8.5" height="8" rx="1.2"/><rect class="bright" x="20.5" y="26.5" width="8.5" height="8" rx="1.2"/><rect class="main" x="15.8" y="17.6" width="8.5" height="8" rx="1.2"/>`),
    hrm: svg(`
      <circle class="tint" cx="10" cy="15" r="4"/><circle class="tint" cx="30" cy="15" r="4"/>
      <path class="line" d="M11.5 18.8a4 4 0 1 1 1.2-6.7M4 30v-1.5a6.5 6.5 0 0 1 5-6.3M28.5 18.8a4 4 0 1 0-1.2-6.7M36 30v-1.5a6.5 6.5 0 0 0-5-6.3"/>
      <circle class="main" cx="20" cy="14" r="5.5"/><path class="main" d="M10.5 33.5a9.5 9.5 0 0 1 19 0 1.5 1.5 0 0 1-1.5 1.5H12a1.5 1.5 0 0 1-1.5-1.5z"/>`),

    /* ---------- The two panels ---------- */

    forms: svg(`${SHEET}<path class="line" d="M14.5 18H21M14.5 24h4"/>
      <path class="main halo" d="M33.8 19.8a3 3 0 0 1 0 4.2L24 33.8l-5.3 1.3L20 29.8l9.8-10a2.9 2.9 0 0 1 4 0z"/>`),
    reports: svg(`${SHEET}<path class="line" d="M14.5 12.5h5"/>
      <rect class="main" x="14" y="23" width="3.4" height="7" rx="1"/><rect class="main" x="18.8" y="19.5" width="3.4" height="10.5" rx="1"/><rect class="bright" x="23.6" y="16.5" width="3.4" height="13.5" rx="1"/>`),

    /* ---------- Entry forms ---------- */

    received: tray('in'),
    expenses: tray('out'),
    form: svg(`${SHEET}<path class="line" d="M14.5 18h11M14.5 23.5h11M14.5 29h6"/>`),

    /* ---------- Reports: the period on a calendar (workspace.js fills in today's), or what they list ---------- */

    year: calendar('<text class="period period--year" x="20" y="29.6" data-period="year"></text>'),
    month: calendar('<text class="period period--month" x="20" y="29.8" data-period="month"></text>'),
    day: calendar('<text class="period period--day" x="20" y="31.2" data-period="day"></text>'),
    range: calendar('<path class="line bright-line" d="M13.5 26h13"/><circle class="main" cx="12.5" cy="26" r="3.6"/><circle class="main" cx="27.5" cy="26" r="3.6"/>'),
    inout: svg(`
      <rect class="tint" x="6" y="5" width="28" height="30" rx="4.5"/>
      <path class="main" d="M6 9.5A4.5 4.5 0 0 1 10.5 5H13v30h-2.5A4.5 4.5 0 0 1 6 30.5z"/>
      <rect class="line" x="6" y="5" width="28" height="30" rx="4.5"/>${arrow(19, 'down', 'in')}${arrow(27.5, 'up', 'out')}`),
    in: svg(`
      <path class="tint" d="M8.5 8A3 3 0 0 1 11.5 5h17a3 3 0 0 1 3 3v27l-3.9-2.8-3.8 2.8-3.8-2.8-3.8 2.8-3.8-2.8L8.5 35z"/>
      <path class="line" d="M8.5 8A3 3 0 0 1 11.5 5h17a3 3 0 0 1 3 3v27l-3.9-2.8-3.8 2.8-3.8-2.8-3.8 2.8-3.8-2.8L8.5 35z"/>
      <circle class="in-fill" cx="20" cy="15" r="6.2"/><text class="taka taka--small" x="20" y="18.5">৳</text><path class="line" d="M14 26h12"/>`),
    list: svg(`${SHEET}<path class="line" d="M14.5 18h11M14.5 23.5h11M14.5 29h6"/>`),
  };
})();

document.querySelectorAll('[data-icon]').forEach((place) => { place.innerHTML = Icons[place.dataset.icon]; });
