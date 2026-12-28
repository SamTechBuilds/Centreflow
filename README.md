# CentreFlow — Coaching Centre Management (demo)

A portfolio demo by [Sam Tech Builds](https://www.samtechbuilds.com/services/student-management-software/) for tuition and coaching centres. It covers enquiries, admissions, fees, attendance and reports. **All names and numbers are fictional.**

Live demo: https://centreflow.netlify.app/

## What's new in v2
- **Today**: a front-desk home screen. It shows the follow-up queue (overdue, due today, upcoming) with call, WhatsApp, log and admit buttons, plus today's attendance progress for each batch, fee reminders and low-attendance alerts.
- **A friendlier look**: indigo, teal and warm neutrals, rounded cards and the Plus Jakarta Sans font, bundled with the app. On phones, a bottom tab bar and card lists replace wide tables.
- **Enquiries**: the pipeline board now works on touch screens (there's a "Move" picker on each card). There are quick notes and +1/+3/+7 day shortcuts for follow-ups, a CSV export, and overdue enquiries are listed first.
- **Students**: a profile view with fee progress, attendance %, the last 14 sessions and a timeline. There's a guardian field, a batch filter and a CSV export.
- **Fees**: totals (billed, collected, outstanding, collection rate), status chips, Full and Half balance shortcuts, a recent-payments panel, and receipts that carry the centre's name and address.
- **Attendance**: batch chips, previous/next day buttons, live present/late/absent counts, large tap-friendly buttons, and a two-week **Register** grid.
- **Insights**: enquiries vs admissions, the admission funnel, monthly collections, collected vs due by course, lead-source conversion and batch health.
- **Reports**: a printable **Monthly summary** (Print/PDF and CSV), plus the existing detailed CSV reports.
- **Settings**: centre details, a **course & batch manager** (fees, duration, batches) and JSON backup/restore. Data saved by v1 is upgraded automatically.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build -> dist/
npm test           # type-check + 27 logic tests (scripts/test.ts)
```

## Data storage
Everything is stored in your browser's **localStorage** (`cf_db`). It is not shared between devices or browsers, and it's lost if site data is cleared. Use **Settings → Download backup** to keep a copy, and *Reset demo data* to restore the sample set.

## Deploy
This is a static Vite build: the build command is `npm run build` and the output directory is `dist`. `public/_redirects` enables SPA routing on Netlify and Cloudflare Pages.

## Known limitations
- No backend, login or multi-user sync.
- Receipts use the browser print dialog, so pop-ups must be allowed.
- Attendance can't be marked for future dates.
- WhatsApp links open wa.me with a pre-filled message. Nothing is sent automatically.
