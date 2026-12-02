/* Mega Packaging, Accounts Department: its entry forms and its reports, each with the
   Google Sheet it opens.

   To change a link, paste the new one between the quotes. To add a form or a report,
   copy a line and change it. A button whose link is empty says "Not linked yet".

   Anyone can read this file, so a link on its own keeps nobody out. What does is the
   spreadsheet's sharing: Share → General access → Restricted, with only the Google
   accounts of the people in this department. All of these are tabs of one spreadsheet,
   and Google shares a spreadsheet as a whole: whoever can open one tab can open them
   all. Keep every other department and company in a spreadsheet of its own. */
const LINKS = {
  forms: [
    {
      name: 'Received Entry Form',
      about: 'Record every amount the company receives.',
      drawing: 'received',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1215025171#gid=1215025171',
    },
    {
      name: 'Expenses Entry Form',
      about: 'Record every amount the company spends.',
      drawing: 'expenses',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=813812829#gid=813812829',
    },
  ],

  reports: [
    {
      name: 'Annual Statement of Accounts',
      about: 'The whole year',
      leaf: 'year',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1039146327#gid=1039146327',
    },
    {
      name: 'Monthly Statement of Accounts',
      about: 'One month at a time',
      leaf: 'month',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1089305453#gid=1089305453',
    },
    {
      name: 'Daily Statement of Accounts',
      about: 'One day at a time',
      leaf: 'day',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1180281075#gid=1180281075',
    },
    {
      name: 'Date-wise Statement of Receipts & Expenses',
      about: 'Between any two dates',
      leaf: 'range',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1967448760#gid=1967448760',
    },
    {
      name: 'Daily Transaction Register',
      about: 'Every transaction of the day, in detail',
      leaf: 'inout',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1426796071#gid=1426796071',
    },
    {
      name: 'Daily Money Receipt Register',
      about: 'All money received in the day, in detail',
      leaf: 'in',
      link: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=350260691#gid=350260691',
    },
  ],
};
