/* Mega Packaging ERP: a department's page. Puts in its entry forms and its reports, from the
   department's own ...-links.js file, each opening its Google Sheet. The icons are in icons.js,
   the pictures in assets/pictures. */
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
  const PICTURES = `../assets/pictures/${document.documentElement.dataset.company}/`;
  const picture = (name) => `<img class="picture" src="${PICTURES}${name}.webp" data-film="${PICTURES}${name}.mp4" alt="">`;
  const OPEN = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 16.5 16.5 7.5M9 7.5h7.5V15"/></svg>';

  /* ---------- One button, one Google Sheet ---------- */

  function connect(button, { name, about = '', link = '' }) {
    button.querySelector('.name').textContent = name;
    button.querySelector('.about').textContent = about;
    const label = button.querySelector('.label');
    const address = String(link).trim();

    if (/^https:\/\//i.test(address)) {
      button.href = address;
      button.target = '_blank';
      button.rel = 'noopener noreferrer';
      label.insertAdjacentHTML('beforeend', '<span class="sr-only"> (Google Sheets, in a new tab)</span>');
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

  const MONEY = { received: 'form-card--in', expenses: 'form-card--out' };   // the two with a picture and a colour of their own

  for (const form of LINKS.forms) {
    const own = MONEY[form.drawing];
    $('forms').append(connect(make(`<a class="form-card ${own || 'form-card--plain'}"${own ? ' data-plays' : ''}>
      ${own ? picture(form.drawing) : ''}
      <span class="form-card__text">
        <span class="badge">${Icons[own ? form.drawing : 'form']}</span>
        <span class="name"></span><span class="about"></span>
        <span class="open"><span class="label">Open form</span>${OPEN}</span>
      </span>
    </a>`), form));
  }

  if (!LINKS.forms.length) {
    $('forms').append(make(`<div class="none"><span class="badge badge--large">${Icons.forms}</span><b>No entry forms yet</b></div>`));
  }

  /* ---------- Reports: pressing the cover opens the list ---------- */

  const desk = $('desk');
  const count = LINKS.reports.length;
  const cover = picture(desk.dataset.picture);

  if (count) {
    desk.append(make(`<button class="reports-cover" type="button" id="reportsToggle" aria-expanded="false" aria-controls="reportList" data-plays>
      ${cover}
      <span class="reports-cover__bar">
        <span class="reports-cover__text"><b>Reports</b><small>${count} ${count === 1 ? 'report' : 'reports'}</small></span>
        <span class="open"><span id="coverLabel">View list</span><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></span>
      </span>
    </button>`), make('<div class="reports-list" id="reportList"><ul></ul></div>'));

    LINKS.reports.forEach((report, i) => {
      const item = make(`<li style="--i:${i}"></li>`);
      item.append(connect(make(`<a class="report-card">
        <span class="badge">${Icons[report.leaf] || Icons.list}</span>
        <span class="report-card__text"><span class="name"></span><span class="about"></span></span>
        <span class="open"><span class="label">Open</span>${OPEN}</span>
      </a>`), report));
      desk.querySelector('ul').append(item);
    });

    $('reportsToggle').addEventListener('click', () => {
      const open = desk.classList.toggle('is-open');
      $('reportsToggle').setAttribute('aria-expanded', String(open));
      $('coverLabel').textContent = open ? 'Close list' : 'View list';
    });
  } else {
    desk.append(make(`<div class="reports-cover" data-plays>${cover}<span class="reports-cover__bar"><span class="reports-cover__text"><b>No reports yet</b></span></span></div>`));
  }

  if (!count && !LINKS.forms.length) $('lead').textContent = "This department's forms and reports are still to be added.";
})();
