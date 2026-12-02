/* Accounts Department: the Google Sheet (or Google Form) behind each button.

   Paste each link between the quotes. While one is empty, its button says
   "Not linked yet".

   Anyone can read this file, so a link on its own keeps nobody out. In every Google
   Sheet choose Share → General access → Restricted, and add only the Google accounts
   of the people in the Accounts Department. */
const ACCOUNTS_LINKS = {
  // Entry forms
  receivedEntry: '',          // Received Entry Form
  expensesEntry: '',          // Expenses Entry Form

  // Reports
  annualStatement: '',        // Annual Statement of Accounts
  monthlyStatement: '',       // Monthly Statement of Accounts
  dailyStatement: '',         // Daily Statement of Accounts
  dateWiseStatement: '',      // Date-wise Statement of Receipts & Expenses
  transactionRegister: '',    // Daily Transaction Register
  moneyReceiptRegister: '',   // Daily Money Receipt Register
};
