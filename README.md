# CentreFlow – Student Enquiry & Centre Management System
A portfolio demo for tuition/coaching centres. **All data is fictional.**

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build -> dist/
npm test           # TypeScript type-check
```
## Features
Dashboard (all figures computed from data) · Enquiries (CRUD, search, filters, overdue follow-ups, convert to admission without duplicates) · Students (auto IDs like CF-2026-017, profile & history) · Fees (partial/full payments, auto balances, printable receipt – no payment gateway) · Attendance (date + batch, one record per student per day, % calculation) · Reports with CSV export · Reset Demo Data.

**v1.1 additions:** drag-and-drop enquiry pipeline board · follow-up logging (timestamped notes + next date) · WhatsApp/call shortcuts on enquiries · WhatsApp fee reminders · dashboard fees-by-course chart and low-attendance list · Settings page with JSON backup/restore.

## Data storage
Everything is stored in your browser's **localStorage**. It is **not shared between devices or browsers** and is lost if site data is cleared. Use *Reset demo data* in the sidebar to restore the sample set.

## Deploy to Cloudflare Pages
1. Push this folder to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Build command: `npm run build` · Output directory: `dist` · Node 18+.
4. `public/_redirects` already enables SPA routing so refreshes on `/students` etc. work.

## Known limitations
No real backend, login, or multi-user sync · receipts use the browser print dialog (allow pop-ups) · no automated UI tests (type-check and build only) · attendance can't be marked for future dates.
