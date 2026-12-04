# LeadMapper

Turn an Excel or CSV lead list into a clean table in the browser, then reach each lead with one click on WhatsApp or a phone call. Files never leave the browser: there is no server upload and no database.

**Live demo:** [leadmapper.vercel.app](https://leadmapper.vercel.app)

## Why

Small sales and outreach teams often get leads as spreadsheets. LeadMapper makes that sheet usable on a phone or laptop straight away: open the file, pick a lead, message them.

## Features

- **Opens `.xlsx`, `.xls`, `.ods` and `.csv` files**, parsed in the browser with SheetJS. Multi-tab workbooks get a sheet picker, and title rows above the headers are skipped.
- **Finds the phone and name columns** from the headers and the values, and you can change them.
- **Fixes phone numbers**: spaces, dashes, a leading `0` or `00`, missing country codes (you set the default), numbers Excel shows as `9.18E+11`, and cells with two numbers.
- **One-tap WhatsApp and call buttons** for every lead. Write one message template with fields like `{{First name}}` or `{{City}}`, and edit it for a single lead if you need to.
- **Tracks who you've contacted.** Leads are ticked off automatically when you message or call them. Filter by "To contact", "Contacted" or "No valid number", and search across every column.
- **Keeps your progress** in the browser, so closing the tab doesn't lose your place.
- **Export to CSV** with the cleaned number, status, contact time and message added.
- **Private by design.** Everything runs in the browser and nothing is sent to a server.

## Tech stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · SheetJS (`xlsx`)

The parsing and phone logic lives in `lib/`, the screens in `components/`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Deploy

The repo is ready for Vercel: import it, keep the default Next.js settings and deploy. No environment variables are needed.

## License

MIT
