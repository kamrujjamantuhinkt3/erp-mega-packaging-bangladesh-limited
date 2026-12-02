/* Accounts Department: the Google Sheet (or Google Form) behind each button.

   To change one, paste the new link between the quotes. If one is left empty, its
   button says "Not linked yet".

   Anyone can read this file, so a link on its own keeps nobody out. What does is the
   spreadsheet's sharing: Share → General access → Restricted, with only the Google
   accounts of the people in the Accounts Department. All of these are tabs of one
   spreadsheet, and Google shares a spreadsheet as a whole: whoever can open one tab
   can open them all. Keep every other department in a spreadsheet of its own. */
const ACCOUNTS_LINKS = {
  // Entry forms

  // Received Entry Form
  receivedEntry: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1215025171#gid=1215025171',
  // Expenses Entry Form
  expensesEntry: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=813812829#gid=813812829',

  // Reports

  // Annual Statement of Accounts
  annualStatement: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1039146327#gid=1039146327',
  // Monthly Statement of Accounts
  monthlyStatement: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1089305453#gid=1089305453',
  // Daily Statement of Accounts
  dailyStatement: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1180281075#gid=1180281075',
  // Date-wise Statement of Receipts & Expenses
  dateWiseStatement: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1967448760#gid=1967448760',
  // Daily Transaction Register
  transactionRegister: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=1426796071#gid=1426796071',
  // Daily Money Receipt Register
  moneyReceiptRegister: 'https://docs.google.com/spreadsheets/d/1YZEsm54oqeZsm-NPj6JjFx_H3V-dttXRINyGzIC5Imc/edit?gid=350260691#gid=350260691',
};
