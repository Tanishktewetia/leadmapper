# LeadMapper

Turn an Excel or CSV lead list into a clean table in the browser, then reach each lead with one click on WhatsApp or a phone call. Files never leave the browser: there is no server upload and no database.

**Live demo:** [leadmapper.vercel.app](https://leadmapper.vercel.app)

## Why

Small sales and outreach teams often get leads as spreadsheets. LeadMapper makes that sheet usable on a phone or laptop straight away: open the file, pick a lead, message them.

## Features

- **Opens `.xlsx`, `.xls` and `.csv`** files, parsed client-side with SheetJS.
- **Detects the phone column automatically** and normalizes the numbers.
- **One-click WhatsApp** with a pre-filled custom message, and **one-click calls** (`tel:` links).
- **Download as CSV** to export the cleaned sheet.
- **Private by design.** Everything runs in the browser and nothing is sent to a server.

## Tech stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · SheetJS (`xlsx`)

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
