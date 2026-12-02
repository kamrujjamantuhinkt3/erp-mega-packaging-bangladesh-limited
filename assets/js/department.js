/* Mega Packaging ERP: a department's page. Puts in its entry forms and its reports, from
   the department's own ...-links.js file, each opening its Google Sheet. */
(() => {
  'use strict';

  // auth.js is already sending anyone else away: nothing here is for them
  if (document.documentElement.classList.contains('is-checking')) return;

  const $ = (id) => document.getElementById(id);
  const make = (html) => {
    const holder = document.createElement('template');
    holder.innerHTML = html.trim();
    return holder.content.firstElementChild;
  };
  const GO = '<span class="go"><span class="go__label"></span><svg class="go__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5"/></svg></span>';

  document.body.prepend(make(Drawings.shadows));

  /* ---------- One button, one Google Sheet ---------- */

  function connect(button, { name, about = '', link = '' }, kind) {
    button.querySelector(`.${kind}__name`).textContent = name;
    button.querySelector(`.${kind}__desc`).textContent = about;
    const label = button.querySelector('.go__label');
    const address = String(link).trim();

    if (/^https:\/\//i.test(address)) {
      button.href = address;
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
      label.innerHTML = `Open${kind === 'entry' ? ' form' : ''}<span class="sr-only"> (Google Sheets, in a new tab)</span>`;
      return button;
    }

    if (address) console.warn(`The link for "${name}" should start with https://`);
    button.classList.add('is-pending');
    button.setAttribute('role', 'link');
    button.setAttribute('aria-disabled', 'true');
    button.tabIndex = 0;
    label.textContent = 'Not linked yet';
    const explain = () => document.dispatchEvent(new CustomEvent('say', { detail: `${name} isn't linked to its Google Sheet yet.` }));
    button.addEventListener('click', explain);
    button.addEventListener('keydown', (event) => { if (event.key === 'Enter') explain(); });
    return button;
  }

  /* ---------- Entry forms ---------- */

  const TONE = { received: 'entry--in', expenses: 'entry--out' };   // money in, money out

  for (const form of LINKS.forms) {
    const drawing = Drawings[form.drawing] ? Drawings[form.drawing]() : Drawings.form(form.name);
    $('forms').append(connect(make(`<a class="entry ${TONE[form.drawing] || ''}" data-plays>
      <span class="entry__text"><span class="entry__name"></span><span class="entry__desc"></span>${GO}</span>
      ${drawing}
    </a>`), form, 'entry'));
  }

  if (!LINKS.forms.length) {
    $('forms').append(make(`<div class="empty">${Drawings.blank()}<b>No entry forms yet</b></div>`));
  }

  /* ---------- Reports: the list behind the cover ---------- */

  // what each report covers, on a leaf of the desk calendar (workspace.js fills in the date)
  const LEAF = {
    year: '<b data-period="year"></b>',
    month: '<b data-period="month"></b>',
    day: '<b data-period="day"></b>',
    range: '<svg viewBox="0 0 24 24"><path d="M4 7v10M20 7v10M7 12h10M9.5 9.5 7 12l2.5 2.5M14.5 9.5 17 12l-2.5 2.5"/></svg>',
    inout: '<svg viewBox="0 0 24 24"><path class="in" d="M8 5v13M4.5 14.5 8 18l3.5-3.5"/><path class="out" d="M16 19V6M12.5 9.5 16 6l3.5 3.5"/></svg>',
    in: '<svg viewBox="0 0 24 24"><path class="in" d="M12 4v10.5M8 10.5l4 4 4-4"/><path d="M4.5 15v3a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-3"/></svg>',
    list: '<svg viewBox="0 0 24 24"><path d="M6 7h12M6 12h12M6 17h8"/></svg>',
  };

  const desk = $('desk');
  const art = Drawings[desk.dataset.drawing]();
  const count = LINKS.reports.length;

  if (count) {
    desk.append(make(`<button class="cover" type="button" id="reportsToggle" aria-expanded="false" aria-controls="reportList" data-plays>
      ${art}
      <span class="cover__bar">
        <span class="cover__text"><b>Reports</b><small>${count} ${count === 1 ? 'report' : 'reports'}</small></span>
        <span class="cover__action"><span id="coverLabel">View list</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6"/></svg></span>
      </span>
    </button>`), make('<div class="reports" id="reportList"><ul></ul></div>'));

    LINKS.reports.forEach((report, i) => {
      const item = make(`<li style="--i:${i}"></li>`);
      item.append(connect(make(`<a class="report">
        <span class="leaf" aria-hidden="true">${LEAF[report.leaf] || LEAF.list}</span>
        <span class="report__text"><span class="report__name"></span><span class="report__desc"></span></span>
        ${GO}
      </a>`), report, 'report'));
      desk.querySelector('ul').append(item);
    });

    $('reportsToggle').addEventListener('click', () => {
      const open = desk.classList.toggle('is-open');
      $('reportsToggle').setAttribute('aria-expanded', String(open));
      $('coverLabel').textContent = open ? 'Close list' : 'View list';
    });
  } else {
    desk.append(make(`<div class="cover" data-plays>${art}<span class="cover__bar"><span class="cover__text"><b>No reports yet</b></span></span></div>`));
  }

  if (!count && !LINKS.forms.length) $('lead').textContent = "This department's forms and reports are still to be added.";
})();
