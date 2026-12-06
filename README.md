

---

# ClubVault — Club Finance Manager

ClubVault is a financial management app for club treasurers. It uses Supabase Auth for sign-in and a Supabase database for transactions. Club details and budget targets are kept in the current browser's local storage.

---

## Getting Started

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## How It Works

### Login & Roles
Sign in with the email and password of an account created in Supabase Auth. ClubVault supports two roles:

- **Admin** — can view and manage transactions and configure club settings.
- **Viewer** — can view transactions and reports but cannot change financial records.

Roles are read from the account's trusted `app_metadata.role` claim. Assign `admin` or `viewer` in Supabase; do not put roles in user-editable metadata.

### Supabase Setup

1. Link this project to your Supabase project and apply the database migration:

   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

2. In Supabase **Authentication → Providers → Email**, enable email/password sign-in and disable public sign-ups. Create the admin and viewer accounts yourself.
3. In **Authentication → Users**, edit each account's **app metadata** to set `{"role":"admin"}` or `{"role":"viewer"}`. The role takes effect after that user signs in again.
4. Remove the previously deployed `verify-password` and `hash-password` Edge Functions from the Supabase project's Edge Functions page. The old shared passwords and stored password values are no longer supported; issue new individual account passwords.

---

### Dashboard
The first thing you see after logging in. Shows your club's current balance, total income, total expenses, and transaction count. A 6-month area chart tracks income vs expenses over time, and the five most recent transactions are listed for quick reference.

---

### Transactions
The complete record of all club money movement. Each transaction has a date, type (income or expense), category, and description. Admins can add, edit, and delete records. Viewers can search and browse but cannot make changes.

---

### Analytics
Visual breakdowns of the club's financial data — a monthly bar chart comparing income and expenses, a pie chart showing spending by category, and a budget progress tracker that highlights categories where spending is approaching or exceeding the set limit.

---

### Reports
Generate a formatted financial report for any period — this month, this quarter, this year, or all time. Click **Preview PDF** to see the full report inside the app before committing. Admins can download it as a PDF or export raw data as CSV. Viewers can preview and print.

---

### Accountability
A full chronological audit log of every transaction, each stamped with a unique ID. Also runs automatic health checks on the data — flagging missing descriptions, uncategorised entries, or a negative balance — so the records stay clean and trustworthy.

---

### Settings *(Admin only)*
Configure the club name, treasurer name, currency symbol, and fiscal year. Set monthly budget targets for each expense category. Each user can change their own account password here. The danger zone lets you wipe all transaction data if needed.

---

## Data & Privacy
Transactions are stored in the configured Supabase project and protected by database row-level security. Club details and budgets are stored in browser localStorage and do not sync between devices. Use **Export CSV** in Reports to back up transaction data.
