/* Mega Packaging ERP: the drawings on the company and department pages.

   Each one takes the logo and name of the company whose page it is on, and its colours
   from workspace.css. How they move is in drawings.css. They never show figures that
   could be mistaken for the company's own: amounts are plain bars. */

/* The company this page belongs to (from <html data-company="...">). Its goods, cloth or
   cartons, are what the marketing, production and store drawings show. */
const COMPANY = {
  mega: { name: 'Mega Packaging Bangladesh Limited', short: 'Mega Packaging', logo: '../assets/images/mega-logo-badge.webp', goods: 'cartons' },
  afitex: { name: 'Afi Tex Industries Limited', short: 'Afi Tex Industries', logo: '../assets/images/afitex-logo.svg', goods: 'cloth' },
  za: { name: 'Z.A Enterprise', short: 'Z.A Enterprise', logo: '../assets/images/za-badge.webp', goods: 'cartons' },
}[document.documentElement.dataset.company];

const Drawings = (() => {
  'use strict';

  /* ---------- Pieces the drawings share ---------- */

  const svg = (viewBox, inside) => `<svg class="scene" viewBox="${viewBox}" aria-hidden="true" focusable="false">${inside}</svg>`;
  const logo = (x, y, size) => `<image href="${COMPANY.logo}" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  const bar = (x, y, width, className = 'slip-bar', height = 3.8) => `<rect class="${className}" x="${x}" y="${y}" width="${width}" height="${height}" rx="${height / 2}"/>`;
  const times = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // Soft shadows, put into the page once
  const shadows = `<svg class="svg-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    <filter id="shPaper" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0f1d40" flood-opacity=".13"/></filter>
    <filter id="shNote" x="-20%" y="-30%" width="140%" height="170%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#0f1d40" flood-opacity=".16"/></filter>
    <filter id="shTiny" x="-30%" y="-40%" width="160%" height="190%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.6" flood-color="#0f1d40" flood-opacity=".14"/></filter>
  </defs></svg>`;

  const TAKA = { 100: 'একশত টাকা', 500: 'পাঁচশত টাকা', 1000: 'এক হাজার টাকা' };
  const note = (value) => `<g class="nt nt--${value}">
    <rect class="nt-body" width="172" height="86" rx="6"/>
    <rect class="nt-frame" x="5.5" y="5.5" width="161" height="75" rx="3.5"/>
    <rect class="nt-thread" x="66" y="5.5" width="2.4" height="75"/>
    <g class="nt-rose"><circle cx="37" cy="43" r="23"/><circle cx="37" cy="43" r="16"/><circle cx="37" cy="43" r="9"/><path d="M14 43h46M37 20v46M21 27l32 32M53 27 21 59"/></g>
    <text class="nt-bank" x="78" y="21">BANGLADESH BANK</text>
    <text class="nt-bn" x="78" y="32">বাংলাদেশ ব্যাংক</text>
    <text class="nt-tk" x="78" y="64">৳</text>
    <text class="nt-val" x="162" y="63" text-anchor="end">${value}</text>
    <text class="nt-words" x="162" y="75" text-anchor="end">${TAKA[value]}</text>
  </g>`;

  const cloth = COMPANY.goods === 'cloth';

  const barcode = (x, y, className = '') => `<rect class="box-label ${className}" x="${x}" y="${y}" width="15" height="10" rx="1"/><path class="box-code" transform="translate(${x + 1.8} ${y + 2.6})" d="M0 0v5M1.1 0v5M3 0v5M5.6 0v5M6.7 0v5M8.6 0v5M9.7 0v5M10.8 0v5"/>`;

  // a carton, 44 wide and 32 high: its parts, and the whole of one, shut and taped
  const BOX = {
    front: '<rect class="box-front" width="44" height="32" rx="2"/>',
    top: '<path class="box-flap" d="M0 2a2 2 0 0 1 2-2h40a2 2 0 0 1 2 2v5H0z"/><rect class="box-tape" x="18.5" width="7" height="11"/>',
  };
  const carton = (x, y, { size = 1, print = barcode(25, 18) } = {}) => `<g transform="translate(${x} ${y}) scale(${size})">${BOX.front}${BOX.top}${print}</g>`;

  // a labelled line of a form: the label, what's written, and the dotted line under it
  const field = (label, y, x, from, to, length) => `<text class="slip-lbl" x="${x}" y="${y}">${label}</text>${bar(from, y - 3.8, length)}<path class="slip-line" d="M${from} ${y + 3.2}H${to}"/>`;

  const amount = (kind, x) => `<rect class="amount amount--${kind}" x="${x}" y="133" width="66" height="22" rx="4"/>
    <text class="amount-tk amount-tk--${kind}" x="${x + 7}" y="148.4">৳</text>
    <rect class="amount-bar amount-bar--${kind}" x="${x + 20}" y="141.8" width="38" height="4.6" rx="2.3"/>`;

  const stamp = (kind, word, x, y, halfWidth, turn) => `<g class="stamp stamp--${kind}" style="--r:${turn}deg"><g transform="translate(${x} ${y})">
    <rect x="${-halfWidth}" y="-13.5" width="${halfWidth * 2}" height="27" rx="4"/>
    <rect class="stamp-inner" x="${3 - halfWidth}" y="-10.5" width="${halfWidth * 2 - 6}" height="21" rx="2.5"/>
    <text y="4.2" text-anchor="middle">${word}</text>
  </g></g>`;

  /* ---------- Entry forms ---------- */

  // money in: the notes settle behind a money receipt, which is stamped RECEIVED
  const received = () => svg('0 -10 260 184', `
    <g class="cash cash--in" style="--d:.16s"><g transform="translate(52 7) rotate(-8) scale(.6)" filter="url(#shNote)">${note(500)}</g></g>
    <g class="cash cash--in" style="--d:0s"><g transform="translate(106 -5) rotate(5) scale(.6)" filter="url(#shNote)">${note(1000)}</g></g>
    <g transform="rotate(-2.5 112 108)">
      <rect class="slip" x="26" y="52" width="172" height="112" rx="6" filter="url(#shPaper)"/>
      <path class="slip-perf" d="M42 58v100"/>
      ${logo(50, 60, 17)}
      <text class="slip-title" x="72" y="69.4">MONEY RECEIPT</text>
      <text class="slip-sub" x="72" y="76.6">${COMPANY.name}</text>
      <text class="slip-lbl" x="163" y="69">NO.</text>${bar(173, 65.6, 17, 'slip-bar', 3.6)}
      <path class="slip-rule" d="M50 83.5h140"/>
      ${field('RECEIVED FROM', 95.4, 50, 103, 190, 74)}${field('THE SUM OF', 108.4, 50, 103, 190, 52)}${field('ON ACCOUNT OF', 121.4, 50, 103, 190, 62)}
      ${amount('in', 50)}
      <path class="slip-sign" d="M147 149c3-8 6-11 7-8s-3 9-2 9 5-9 7-8-1 7 1 6 4-5 6-4 1 4 3 3 5-4 9-5"/>
      <path class="slip-line slip-line--sign" d="M142 152.5h48"/>
    </g>
    ${stamp('in', 'RECEIVED', 181, 120, 41, -12)}`);

  // money out: the notes leave a payment voucher, which is stamped PAID
  const expenses = () => svg('0 -4 260 184', `
    <g class="cash cash--out" style="--d:.14s"><g transform="translate(116 12) rotate(4) scale(.6)" filter="url(#shNote)">${note(100)}</g></g>
    <g class="cash cash--out" style="--d:0s"><g transform="translate(153 21) rotate(17) scale(.6)" filter="url(#shNote)">${note(500)}</g></g>
    <g transform="rotate(2 112 108)">
      <rect class="slip" x="20" y="52" width="172" height="112" rx="6" filter="url(#shPaper)"/>
      <circle class="slip-hole" cx="31" cy="88" r="3.4"/><circle class="slip-hole" cx="31" cy="128" r="3.4"/>
      ${logo(44, 60, 17)}
      <text class="slip-title" x="66" y="69.4">PAYMENT VOUCHER</text>
      <text class="slip-sub" x="66" y="76.6">${COMPANY.name}</text>
      <path class="slip-rule" d="M44 83.5h140"/>
      ${field('PAID TO', 95.4, 44, 90, 184, 66)}${field('FOR', 108.4, 44, 90, 184, 82)}${field('APPROVED BY', 121.4, 44, 90, 184, 42)}
      ${amount('out', 44)}
      <path class="slip-sign" d="M139 149c1-7 4-11 6-10s-2 9-1 10 4-8 6-8 0 6 2 6 4-6 6-5 0 5 2 5 6-4 12-4"/>
      <path class="slip-line slip-line--sign" d="M134 152.5h50"/>
    </g>
    ${stamp('out', 'PAID', 186, 128, 29, 10)}`);

  // any other form: its own name on the sheet, filled in line by line
  const form = (title) => {
    const words = escape(title.toUpperCase());
    const fit = title.length > 17 ? ` textLength="126" lengthAdjust="spacingAndGlyphs"` : '';
    return svg('0 0 260 184', `
      <rect class="slip" x="38" y="26" width="178" height="134" rx="6" transform="rotate(3 127 93)" filter="url(#shPaper)"/>
      <g transform="rotate(-1.5 127 93)">
        <rect class="slip" x="34" y="24" width="178" height="134" rx="6" filter="url(#shPaper)"/>
        ${logo(46, 33, 18)}
        <text class="slip-title" x="70" y="43"${fit}>${words}</text>
        <text class="slip-sub" x="70" y="50.4">${COMPANY.name}</text>
        <path class="slip-rule" d="M46 58.5h154"/>
        ${[[96, 72], [72, 112], [112, 54], [60, 88], [88, 64]].map(([a, b], i) => `<g class="write" style="--d:${0.15 + i * 0.22}s">${bar(46, 68 + i * 15, 26)}${bar(82, 68 + i * 15, Math.min(a, 118), 'slip-bar slip-bar--ink')}</g><path class="slip-line" d="M82 ${75 + i * 15}h118"/>`).join('')}
        <path class="slip-sign" d="M157 147c3-8 6-11 7-8s-3 9-2 9 5-9 7-8-1 7 1 6 4-5 6-4 1 4 3 3 5-4 9-5"/>
      </g>`);
  };

  // where a department has no forms yet
  const blank = () => svg('0 0 200 140', `
    <rect class="blank" x="36" y="10" width="128" height="120" rx="8"/>
    <g class="blank-logo">${logo(50, 22, 26)}</g>
    <path class="blank-lines" d="M86 35h44M52 64h96M52 82h96M52 100h58"/>`);

  /* ---------- Accounts ---------- */

  // the statement is written up and totalled: one line above the total, two below
  const statement = () => {
    const rows = [[44, 26, 0, 22], [36, 0, 20, 18], [48, 22, 0, 24], [30, 0, 23, 19], [41, 30, 0, 26], [34, 0, 16, 23]];
    const key = (x, y, width = 13, className = '', delay = 0) => `<rect class="${className}"${delay ? ` style="--d:${delay}s"` : ''} x="${x}" y="${y}" width="${width}" height="13" rx="3.4"/>`;
    return svg('0 0 480 290', `
      <g transform="rotate(-58 84 176)"><rect class="pen-body" x="34" y="170" width="92" height="11" rx="5.5"/><rect class="pen-gold" x="92" y="170" width="5" height="11"/><rect class="pen-gold" x="44" y="166.6" width="30" height="3" rx="1.5"/><path class="pen-nib" d="M126 171.2l15 4.3-15 4.3z"/></g>
      <rect class="slip" x="140" y="26" width="204" height="248" rx="5" transform="rotate(5 242 150)" filter="url(#shPaper)"/>
      <rect class="slip" x="136" y="24" width="204" height="248" rx="5" transform="rotate(-3.5 238 148)" filter="url(#shPaper)"/>
      <rect class="slip" x="134" y="20" width="208" height="252" rx="5" filter="url(#shPaper)"/>
      ${logo(146, 31, 21)}
      <text class="st-title" x="173" y="41">STATEMENT OF ACCOUNTS</text>
      <text class="st-sub" x="173" y="49.6">${COMPANY.name}</text>
      <rect class="st-head" x="146" y="61" width="184" height="14" rx="2.5"/>
      <text class="st-col" x="151" y="70">DATE</text><text class="st-col" x="177" y="70">PARTICULARS</text>
      <text class="st-col" x="262" y="70" text-anchor="end">RECEIVED</text><text class="st-col" x="295" y="70" text-anchor="end">EXPENSES</text><text class="st-col" x="326" y="70" text-anchor="end">BALANCE</text>
      ${rows.map(([what, moneyIn, moneyOut, balance], i) => `<g class="write" style="--d:${0.1 + i * 0.15}s">${bar(151, 82 + i * 17, 15, 'slip-bar', 4)}${bar(177, 82 + i * 17, what, 'slip-bar', 4)}${moneyIn ? bar(262 - moneyIn, 82 + i * 17, moneyIn, 'st-in', 4) : bar(295 - moneyOut, 82 + i * 17, moneyOut, 'st-out', 4)}${bar(326 - balance, 82 + i * 17, balance, 'st-bal', 4)}${i < rows.length - 1 ? `<path class="slip-rule" d="M146 ${92 + i * 17}h184"/>` : ''}</g>`).join('')}
      <path class="st-total" pathLength="1" style="--d:1.15s" d="M228 180h102"/>
      <g class="write" style="--d:1.35s"><text class="st-sum" x="177" y="194.4">TOTAL</text>${bar(232, 189.4, 30, 'st-in st-in--sum', 5.4)}${bar(270, 189.4, 25, 'st-out st-out--sum', 5.4)}${bar(300, 189.4, 26, 'st-bal st-bal--sum', 5.4)}</g>
      <path class="st-total" pathLength="1" style="--d:1.6s" d="M228 203h102"/><path class="st-total" pathLength="1" style="--d:1.72s" d="M228 206.4h102"/>
      <path class="slip-line slip-line--sign" d="M146 250h50M280 250h50"/>
      <text class="st-sub" x="146" y="258">Prepared by</text><text class="st-sub" x="280" y="258">Checked by</text>
      <g transform="rotate(7 402 178)">
        <rect class="calc" x="362" y="112" width="82" height="126" rx="11" filter="url(#shPaper)"/>
        <rect class="calc-screen" x="371" y="122" width="64" height="23" rx="4"/>
        <text class="calc-tk" x="377" y="138.6">৳</text><rect class="calc-bar" x="398" y="131" width="31" height="5.4" rx="2.7"/>
        <g class="calc-keys">
          ${key(371, 154)}${key(388, 154, 13, 'calc-key', 0.15)}${key(405, 154)}${key(422, 154, 13, 'calc-op')}
          ${key(371, 171, 13, 'calc-key', 0.75)}${key(388, 171)}${key(405, 171, 13, 'calc-key', 0.45)}${key(422, 171, 13, 'calc-op')}
          ${key(371, 188)}${key(388, 188)}${key(405, 188)}${key(422, 188, 13, 'calc-op calc-key', 0.95)}
          ${key(371, 205, 30)}${key(405, 205)}${key(422, 205, 13, 'calc-eq calc-key', 1.25)}
        </g>
        <path class="calc-sign" d="M426 210h5M426 213.2h5"/>
      </g>`);
  };

  // Taka notes fan out, coins drop onto their stacks, the cash book is ticked
  const accounts = () => {
    const fan = (value, angle, delay) => `<g class="acc-note" style="--a:${angle}deg; --d:${delay}s"><g transform="translate(74 18) scale(.6)" filter="url(#shNote)">${note(value)}</g></g>`;
    const coin = (x, i, delay) => `<g class="acc-coin" style="--d:${delay}s"><path class="coin-edge" d="M${x - 16} ${129 - i * 6.4}v6.4a16 5 0 0 0 32 0v-6.4z"/><ellipse class="coin-face" cx="${x}" cy="${129 - i * 6.4}" rx="16" ry="5"/><ellipse class="coin-ring" cx="${x}" cy="${129 - i * 6.4}" rx="11.5" ry="3.3"/></g>`;
    const line = (y, what, money, delay) => `<g class="pop" style="--d:${delay}s"><circle class="tick" cx="221" cy="${y}" r="4"/><path class="tick-mark" d="M219.1 ${y + 0.1}l1.3 1.3 2.6-2.8"/></g>${bar(229, y - 1.8, what, 'slip-bar', 3.6)}${bar(291 - money, y - 1.8, money, 'st-bal', 3.6)}`;
    return svg('0 0 320 150', `
      ${fan(100, -15, 0)}${fan(500, 15, 0.14)}${fan(1000, 0, 0.28)}
      ${times(4, (i) => coin(44, i, 0.5 + i * 0.13))}${times(2, (i) => coin(84, i, 0.95 + i * 0.13))}${times(3, (i) => coin(124, i, 1.15 + i * 0.13))}
      <g transform="rotate(3 254 75)">
        <rect class="slip" x="208" y="14" width="92" height="122" rx="5" filter="url(#shPaper)"/>
        <text class="book-title" x="217" y="30">CASH BOOK</text><text class="slip-sub" x="217" y="37.5">${COMPANY.short}</text>
        <path class="slip-rule" d="M217 44h74"/>
        ${line(55, 26, 18, 0.5)}${line(69, 20, 22, 0.8)}${line(83, 30, 16, 1.1)}
        <path class="slip-rule slip-rule--sum" d="M217 94h74"/>
        <g class="write" style="--d:1.45s"><text class="st-sum" x="217" y="106">TOTAL</text>${bar(265, 101.4, 26, 'st-bal--sum', 5)}</g>
        <g transform="rotate(-24 262 122)"><rect class="pen-body" x="234" y="119.3" width="54" height="5.4" rx="2.7"/><rect class="pen-gold" x="262" y="119.3" width="3.4" height="5.4"/><path class="pen-nib" d="M288 119.9l7.6 2.1-7.6 2.1z"/></g>
      </g>`);
  };

  /* ---------- Commercial: dollars arrive; the letter of credit is filled in, signed, stamped ---------- */

  const commercial = () => {
    const dollar = (place, delay) => `<g class="com-usd" style="--d:${delay}s"><g transform="${place} scale(.78)" filter="url(#shTiny)">
      <rect class="usd-body" width="96" height="42" rx="3"/><rect class="usd-frame" x="3.5" y="3.5" width="89" height="35" rx="2"/>
      <circle class="usd-seal" cx="48" cy="22" r="11"/><text class="usd-sym" x="48" y="27.4" text-anchor="middle">$</text>
      <text class="usd-txt" x="48" y="9.4" text-anchor="middle">UNITED STATES OF AMERICA</text>
      <text class="usd-den" x="8" y="35.4">100</text><text class="usd-den" x="88" y="35.4" text-anchor="end">100</text></g></g>`;
    const row = (label, y, value, delay) => `<g class="write" style="--d:${delay}s"><text class="lc-lbl" x="156" y="${y}">${label}</text>${value}</g>`;
    return svg('0 0 320 150', `
      ${dollar('translate(24 68) rotate(-7 37.5 16.4)', 0)}${dollar('translate(40 92) rotate(5 37.5 16.4)', 0.1)}
      <g class="com-coin"><circle class="usd-coin" cx="64" cy="38" r="12"/><circle class="usd-coin-rim" cx="64" cy="38" r="9"/><text class="usd-coin-sym" x="64" y="42.2" text-anchor="middle">$</text></g>
      <rect class="slip" x="150" y="7" width="116" height="136" rx="5" filter="url(#shPaper)"/>
      <circle class="lc-emblem" cx="162" cy="20" r="7"/>
      <path class="lc-emblem-ico" transform="translate(162 20) scale(.7) translate(-168 -36)" d="M162 33.5l6-4 6 4zM163.8 35v5.6M168 35v5.6M172.2 35v5.6M162.5 41.8h11"/>
      <text class="lc-title" x="173" y="19.2">LETTER OF CREDIT</text><text class="slip-sub lc-sub" x="173" y="25.4">Irrevocable · At sight</text>
      <path class="slip-rule" d="M156 31h104"/>
      ${row('LC NO.', 41, bar(196, 37.6, 40), 0.2)}
      ${row('BENEFICIARY', 51, `<text class="lc-val" x="196" y="51">${COMPANY.short}</text>`, 0.3)}
      ${row('ISSUING BANK', 61, bar(196, 57.6, 48), 0.4)}
      <g class="write" style="--d:.5s"><rect class="lc-amount" x="156" y="67" width="104" height="22" rx="3.5"/><text class="lc-lbl" x="161" y="74.6">AMOUNT</text><text class="lc-usd" x="161" y="84.8">USD</text></g>
      <rect class="lc-amount-bar" x="183" y="79.2" width="62" height="5.2" rx="2.6"/>
      ${row('PORT', 99, bar(196, 95.6, 34), 0.62)}
      <path class="slip-line slip-line--sign" d="M204 126h54"/><text class="slip-sub lc-sub" x="204" y="132.6">Authorised signatory</text>
      <g transform="translate(-12 -84)">
        <path class="com-sign com-sign--name" pathLength="1" d="M217 206c2-6 5-13 8-15 3-2 3 4 1 9-1 3-3 6-3 7 1-3 5-11 8-12 2 0 1 6 0 9 1-3 3-6 5-6s1 5 2 6c1 1 3-3 5-5 2-1 2 3 3 4 2 1 4-4 6-5 2-1 1 4 3 4 2 0 4-3 6-4"/>
        <path class="com-sign com-sign--line" pathLength="1" d="M221 210c12 1 32 0 55-5"/>
      </g>
      <g class="com-stamp"><g transform="translate(157 104) scale(.88) translate(-156 -189)">
        <rect x="156" y="189" width="54" height="27" rx="3"/><rect class="com-stamp-in" x="158.5" y="191.5" width="49" height="22" rx="2"/>
        <text x="183" y="203.4" text-anchor="middle">APPROVED</text><text class="com-stamp-by" x="183" y="210.2" text-anchor="middle">BY THE BANK</text>
      </g></g>`);
  };

  /* ---------- Marketing: a post of the company's goods gathers likes and reach ---------- */

  const marketing = () => {
    const goods = cloth
      ? '<g class="folded"><path class="fold-1" d="M141 62h36a4.5 4.5 0 0 1 0 9h-36z"/><path class="fold-2" d="M177 52.5h-35a4.5 4.5 0 0 0 0 9h35z"/><path class="fold-3" d="M143 43h33a4.5 4.5 0 0 1 0 9h-33z"/><path class="fold-edge" d="M141 66.5h36M177 57h-35M143 47.5h33"/></g>'
      : `<clipPath id="mktMedia"><rect x="127" y="34" width="66" height="44" rx="5"/></clipPath><g clip-path="url(#mktMedia)">${[[134.8, 57.4], [160.4, 57.4], [147.6, 39.4]].map(([x, y], i) => `<g class="stacked" style="--d:${0.05 + i * 0.16}s">${carton(x, y, { size: 0.56, print: logo(13, 12, 18) })}</g>`).join('')}</g>`;
    const chip = (x, y, width, inside, delay) => `<g class="pop" style="--d:${delay}s" filter="url(#shTiny)"><rect class="chip" x="${x}" y="${y}" width="${width}" height="18" rx="9"/>${inside}</g>`;
    const heart = (delay, drift) => `<path class="mkt-float" style="--d:${delay}s; --fx:${drift}px" d="M132 87c-2-1.4-2.8-2.4-2.8-3.4a1.4 1.4 0 0 1 2.8-.6 1.4 1.4 0 0 1 2.8.6c0 1-.8 2-2.8 3.4z"/>`;
    return svg('0 0 320 150', `
      <rect class="mkt-phone" x="120" y="6" width="80" height="140" rx="14" filter="url(#shPaper)"/><rect class="mkt-notch" x="150" y="11.2" width="20" height="3.6" rx="1.8"/>
      ${logo(127, 19, 11)}<text class="mkt-name" x="141" y="24.2">${COMPANY.short}</text><text class="mkt-meta" x="141" y="29.6">Sponsored</text>
      <rect class="mkt-media" x="127" y="34" width="66" height="44" rx="5"/>
      ${goods}
      <g transform="translate(-31 -54.5)"><path class="mkt-like" d="M163 145c-3.6-2.5-5-4.3-5-6.1a2.4 2.4 0 0 1 5-1 2.4 2.4 0 0 1 5 1c0 1.8-1.4 3.6-5 6.1z"/><path class="mkt-ico" d="M177.6 143.6a4.4 4.4 0 1 0-1.6-1.5l-.6 2.6z"/><path class="mkt-ico" d="M188 142.5l9-5.5-3 9-2-3.4z"/></g>
      ${bar(127, 96, 28, 'slip-bar slip-bar--ink', 3)}${bar(127, 103, 50, 'slip-bar', 2.6)}${bar(127, 108, 38, 'slip-bar', 2.6)}
      <text class="mkt-meta" x="127" y="118.5">Reach</text>
      <g class="mkt-bars">${[5, 8, 7, 11, 14, 18, 22].map((height, i) => `<rect x="${128 + i * 9.4}" y="${140 - height}" width="6.6" height="${height}" rx="1.4" style="--d:${0.25 + i * 0.06}s"/>`).join('')}</g>
      ${heart(0.32, -7)}${heart(0.44, 6)}${heart(0.56, -2)}
      <circle class="mkt-dot pop" style="--d:1.1s" cx="197" cy="9" r="5"/>
      <g class="pop" style="--d:.45s"><circle class="mkt-thumb" cx="82" cy="40" r="12"/><g transform="translate(75.3 33.3) scale(.56)"><path class="mkt-white-line" d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></g></g>
      ${chip(38, 88, 58, `<path class="chip-ico" d="M46 99.5l7.6-4.6-2.5 7.6-1.7-2.9z"/>${bar(59, 95.2, 28)}`, 0.84)}
      <g class="pop" style="--d:.55s"><circle class="mkt-heart" cx="238" cy="30" r="12"/><path class="mkt-white" d="M238 35c-4-2.8-5.6-4.8-5.6-6.9a2.7 2.7 0 0 1 5.6-1.1 2.7 2.7 0 0 1 5.6 1.1c0 2.1-1.6 4.1-5.6 6.9z"/></g>
      ${chip(218, 58, 72, `<path class="chip-ico" d="M229.4 70.6a3.9 3.9 0 1 0-1.4-1.3l-.5 2.3z"/>${bar(239, 63.4, 40)}${bar(239, 69, 26, 'slip-bar', 2.6)}`, 0.72)}
      ${chip(218, 94, 62, `<path class="chip-up" d="M229 107v-7m-2.8 2.8L229 100l2.8 2.8"/>${bar(238, 101.2, 32, 'amount-bar--in')}`, 0.96)}`);
  };

  /* ---------- Production ---------- */

  // cloth: a loom weaves. The shuttle flies, the reed beats, the cloth rolls on
  const loom = () => {
    const cones = ['a', 'b', 'c', 'a', 'd', 'b', 'a', 'c'];
    const warp = (odd) => times(12, (i) => `M${78 + i * 14.6 + (odd ? 7.3 : 0)} 38V88`);
    return svg('0 0 320 150', `
      <defs><clipPath id="loomCloth"><rect x="72" y="88" width="176" height="39"/></clipPath><clipPath id="loomRoll"><rect x="66" y="125" width="188" height="16" rx="8"/></clipPath></defs>
      <path class="floor" d="M8 146h304"/>
      <g><rect class="crate" x="10" y="122" width="34" height="24" rx="2"/><path class="crate-line" d="M10 130h34M10 138h34"/>${[['a', 14], ['d', 24], ['b', 34]].map(([c, x]) => `<path class="cone cone--${c}" d="M${x} 122l1.8-13h4.4l1.8 13z"/>`).join('')}</g>
      <path class="warp" d="${warp(false)}"/><path class="warp warp--odd" d="${warp(true)}"/>
      <g class="heddle heddle--a"><rect x="68" y="50" width="184" height="4.6" rx="2.3"/></g>
      <g class="heddle heddle--b"><rect x="68" y="60" width="184" height="4.6" rx="2.3"/></g>
      <g class="reed"><path class="reed-dents" d="${times(44, (i) => `M${74 + i * 4} 77v7`)}"/><rect x="68" y="72" width="184" height="5" rx="2.5"/></g>
      <g clip-path="url(#loomCloth)">
        <rect class="cloth" x="72" y="88" width="176" height="39"/>
        <g class="cloth-weft">${times(5, (i) => `<rect x="72" y="${64 + i * 24}" width="176" height="9"/><path d="M72 ${79 + i * 24}h176"/>`)}</g>
        <g class="cloth-warp">${times(5, (i) => `<rect x="${80 + i * 36}" y="88" width="13" height="39"/><path d="M${101 + i * 36} 88v39"/>`)}</g>
      </g>
      <g clip-path="url(#loomRoll)"><rect class="roll-cloth" x="66" y="125" width="188" height="16"/><g class="roll-turn">${times(9, (i) => `<path d="M66 ${106 + i * 5}h188"/>`)}</g></g>
      <rect class="post" x="53" y="32" width="11" height="114" rx="3"/><rect class="post" x="256" y="32" width="11" height="114" rx="3"/>
      <rect class="post" x="61" y="127" width="6" height="12" rx="2"/><rect class="post" x="253" y="127" width="6" height="12" rx="2"/>
      <rect class="beam" x="47" y="28" width="226" height="9" rx="4"/>
      ${cones.map((c, i) => `<g class="cone cone--${c}"><path d="M${78 + i * 22.6} 28l2.3-17h6.4l2.3 17z"/><path class="cone-thread" d="M${79.6 + i * 22.6} 15.5h7.8M${79 + i * 22.6} 20h9M${78.6 + i * 22.6} 24.4h9.8"/></g>`).join('')}
      <g class="shuttle"><path d="M72 86.5l8-4.2h16l8 4.2-8 4.2H80z"/><rect x="81.5" y="84.8" width="13" height="3.4" rx="1.7"/></g>
      <rect class="post" x="262" y="62" width="27" height="38" rx="4"/><rect class="loom-screen" x="266.5" y="67" width="18" height="11" rx="2"/><path class="loom-wave" d="M269 73.5l3-3 2.5 4 3-5 2.5 4h2"/><circle class="led" cx="275.5" cy="88.5" r="3"/>
      <g><rect class="stand-roll stand-roll--a" x="290" y="112" width="13" height="34" rx="2"/><ellipse class="stand-top" cx="296.5" cy="112.5" rx="6.5" ry="2.6"/><rect class="stand-roll stand-roll--b" x="301" y="121" width="13" height="25" rx="2"/><ellipse class="stand-top" cx="307.5" cy="121.5" rx="6.5" ry="2.6"/></g>`);
  };

  // cartons: a packing line. Each carton is filled, sealed, then printed with the company's
  // mark. One play moves the line on by one carton, so it ends looking just as it began.
  const packing = () => {
    const box = (x, inside) => `<g transform="translate(${x} 85.8) scale(.82)">${inside}</g>`;
    const packs = (className) => [[4, -4.5, 11, 'a'], [16.4, -7.5, 11.4, 'b'], [29.2, -4, 11, 'c']].map(([x, y, width, colour], i) => `<rect class="pack pack--${colour} ${className}" style="--d:${1 + i * 0.14}s" x="${x}" y="${y}" width="${width}" height="14" rx="1.4"/>`).join('');
    const inside = '<path class="box-inside" d="M1.4 4v-7.4h41.2V4z"/>';
    const wings = '<path class="box-wing box-wing--l" d="M1 1L-6 -6.4"/><path class="box-wing box-wing--r" d="M43 1L50 -6.4"/>';
    const mark = logo(13, 12, 18);
    const machine = (x, front) => `<rect class="post" x="${x}" y="20" width="34" height="16" rx="2.5"/>${front}`;
    return svg('0 0 320 150', `
      <defs><clipPath id="packLine"><rect x="20" y="39.4" width="244" height="78.6"/></clipPath></defs>
      <path class="floor" d="M8 146h312"/>
      <rect class="post" x="59" y="14" width="5" height="98" rx="2"/><rect class="post" x="241" y="14" width="5" height="98" rx="2"/>
      <rect class="post" x="72" y="122" width="5" height="24" rx="1.5"/><rect class="post" x="154" y="122" width="5" height="24" rx="1.5"/><rect class="post" x="236" y="122" width="5" height="24" rx="1.5"/>
      <rect class="pk-frame" x="40" y="112" width="226" height="11" rx="3"/>
      ${times(8, (i) => `<g class="pk-roller"><circle cx="${60 + i * 25.2}" cy="118.4" r="3.2"/><path d="M${57.6 + i * 25.2} 118.4h4.8"/></g>`)}
      <g clip-path="url(#packLine)"><g class="pk-line">
        ${box(68, inside + packs('pk-pack') + BOX.front + wings)}
        ${box(136, `<g class="pk-open">${inside}${packs('')}</g>${BOX.front}<g class="pk-open">${wings}</g><g class="pk-shut">${BOX.top}</g>`)}
        ${box(204, `${BOX.front}${BOX.top}<g class="pk-mark">${mark}</g>`)}
        ${box(272, BOX.front + BOX.top + mark)}
        <path class="pk-belt" d="M-60 113.2H340"/>
      </g></g>
      <rect class="pk-rod pk-rod--seal" x="151" y="36" width="6" height="4"/><g class="pk-seal"><rect class="beam" x="135" y="39" width="38" height="8" rx="2"/><rect class="box-tape" x="150.5" y="45" width="7" height="3.4" rx="1"/></g>
      <rect class="pk-rod pk-rod--print" x="219" y="36" width="6" height="4"/><g class="pk-print"><rect class="beam" x="209" y="39" width="26" height="17" rx="2"/><path class="pk-vent" d="M214 45h16M214 50h16"/></g>
      <rect class="beam" x="53" y="13" width="199" height="7.4" rx="3"/>
      ${machine(69, `${times(3, (i) => `<rect class="loom-screen" x="${73 + i * 9.4}" y="24" width="7.2" height="8" rx="1"/><rect class="pack pack--${'abc'[i]}" x="${74.2 + i * 9.4}" y="27" width="4.8" height="5" rx=".6"/><rect class="beam" x="${72.4 + i * 9.8}" y="36" width="8" height="3.6" rx="1"/>`)}`)}
      ${machine(137, '<circle class="pk-tape" cx="154" cy="28" r="6.2"/><circle class="core" cx="154" cy="28" r="2.6"/>')}
      ${machine(205, logo(215.5, 21.5, 13))}
      <rect class="post" x="14" y="66" width="38" height="80" rx="4"/><path class="pk-flats" d="M19 62.6h28M19 59h28M19 55.4h28M19 51.8h28"/><rect class="loom-screen" x="20" y="73" width="26" height="13" rx="2"/><path class="loom-wave" d="M24 81l4-4 3.4 5 4-6.4 3.4 5.4h3"/><path class="pk-vent" d="M21 128h24M21 133h24M21 138h24"/>
      <rect class="post" x="250" y="70" width="27" height="76" rx="4"/><rect class="pk-slot" x="254.5" y="90" width="18" height="18" rx="2"/><path class="pk-vent" d="M256 128h15M256 133h15M256 138h15"/><circle class="led" cx="263.5" cy="80" r="3"/>
      <rect class="pallet" x="281" y="139.4" width="36" height="2.6"/><path class="pallet" d="M283 142h5v4h-5zM296.5 142h5v4h-5zM310 142h5v4h-5z"/>
      ${carton(281, 113.2, { size: 0.82, print: mark })}${carton(281, 87, { size: 0.82, print: mark })}`);
  };

  const production = () => (cloth ? loom() : packing());

  /* ---------- Store: the new goods are shelved and scanned into stock ---------- */

  const store = () => {
    const roll = (x, y, colour) => `<g class="cloth-roll cloth-roll--${colour}" transform="translate(${x} ${y})"><circle r="15"/><path d="M15 0v15H4"/><circle class="turn" r="11.2"/><circle class="turn" r="7.6"/><circle class="core" r="3.4"/></g>`;
    const drum = (x, colour) => `<g class="drum drum--${colour}" transform="translate(${x} 102)"><rect x=".6" width="20.8" height="32" rx="1"/>${[0, 9, 20.6, 29.8].map((y) => `<rect class="drum-rib" y="${y}" width="22" height="2.2" rx="1.1"/>`).join('')}<rect class="box-label" x="6" y="12.6" width="10" height="6.6" rx=".8"/><path class="drum-text" d="M7.8 14.8h6.4M7.8 17h4.2"/></g>`;
    const tote = '<g transform="translate(88 40)"><rect class="pack pack--b" x="5" y="-6" width="10" height="12" rx="1.4"/><rect class="pack pack--c" x="17" y="-4" width="10" height="12" rx="1.4"/><rect class="pack pack--a" x="29" y="-6.6" width="10" height="12" rx="1.4"/><path class="beam" d="M1 2h42l-2.6 24H3.6z"/><rect class="post" x="-1" y="0" width="46" height="4.4" rx="1.6"/><rect class="tote-grip" x="15" y="9.6" width="14" height="4" rx="2"/></g>';
    const printed = logo(4, 12, 17) + barcode(25, 18);
    const shelves = cloth
      ? `${roll(66, 25.4, 'c')}${roll(97, 25.4, 'b')}${roll(128, 25.4, 'e')}
      ${roll(50.5, 51, 'a')}${roll(81.5, 51, 'd')}${roll(112.5, 51, 'a')}${roll(143.5, 51, 'f')}`
      : `${carton(43, 13.8, { size: 0.63, print: logo(13, 12, 18) })}${carton(36, 34, { print: printed })}${tote}`;
    const below = cloth
      ? carton(40, 102) + carton(92, 102) + carton(144, 102)
      : carton(36, 102, { print: printed }) + drum(90, 'a') + drum(115, 'b') + carton(146, 102, { print: printed });
    const at = cloth ? 169 : 171;      // where the new label is, for the scanner
    const arriving = (cloth ? roll(176, 51, 'b') : carton(146, 34, { print: logo(4, 12, 17) })) + barcode(at, 52, 'box-label--new');
    return svg('0 0 320 150', `
      <path class="floor" d="M6 142h308"/>
      ${shelves}
      <rect class="post" x="26" y="8" width="5" height="134" rx="2"/><rect class="post" x="196" y="8" width="5" height="134" rx="2"/>
      <rect class="beam" x="22" y="66" width="183" height="5" rx="2"/><rect class="beam" x="22" y="134" width="183" height="5" rx="2"/>
      ${below}
      <g class="sto-new">${arriving}</g>
      <path class="sto-beam" d="M238 50.5L186 52.6V61.4L238 56.5Z"/><path class="sto-laser" d="M${at - 1} 57h17"/>
      <path class="gun" transform="translate(-78 -96)" d="M316 146a6 6 0 0 1 6-6h26a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-5l-3 32a3 3 0 0 1-3 2.7h-4a3 3 0 0 1-3-3.2l2.4-31.5H322a6 6 0 0 1-6-6z"/><path class="gun-window" d="M238.5 50v8"/>
      <g class="pop" style="--d:1.9s" filter="url(#shTiny)"><rect class="chip" x="236" y="10" width="62" height="20" rx="10"/><circle class="tick" cx="247" cy="20" r="6"/><path class="tick-mark" d="M244.3 20.2l1.9 1.9 3.6-3.9"/><text class="chip-txt" x="257" y="22.4">In stock</text></g>`);
  };

  return { shadows, received, expenses, form, blank, statement, accounts, commercial, marketing, production, store };
})();
