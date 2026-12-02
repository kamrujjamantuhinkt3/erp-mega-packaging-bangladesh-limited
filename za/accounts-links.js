/* Z.A Enterprise, Accounts Department: its entry forms and its reports, each with the
   Google Sheet it opens.

   Paste each link between the quotes. A button whose link is empty says "Not linked yet".
   To add a form or a report, copy a line and change it.

   Anyone can read this file, so a link on its own keeps nobody out. What does is the
   spreadsheet's sharing: Share → General access → Restricted, with only the Google
   accounts of the people in this department. Use a spreadsheet of Z.A's own, not
   tabs of another company's: Google shares a spreadsheet as a whole. */
const LINKS = {
  forms: [
    { name: 'Received Entry Form', about: 'Record every amount the company receives.', drawing: 'received', link: '' },
    { name: 'Expenses Entry Form', about: 'Record every amount the company spends.', drawing: 'expenses', link: '' },
  ],

  reports: [
    { name: 'Annual Statement of Accounts', about: 'The whole year', leaf: 'year', link: '' },
    { name: 'Monthly Statement of Accounts', about: 'One month at a time', leaf: 'month', link: '' },
    { name: 'Daily Statement of Accounts', about: 'One day at a time', leaf: 'day', link: '' },
    { name: 'Date-wise Statement of Receipts & Expenses', about: 'Between any two dates', leaf: 'range', link: '' },
    { name: 'Daily Transaction Register', about: 'Every transaction of the day, in detail', leaf: 'inout', link: '' },
    { name: 'Daily Money Receipt Register', about: 'All money received in the day, in detail', leaf: 'in', link: '' },
  ],
};
