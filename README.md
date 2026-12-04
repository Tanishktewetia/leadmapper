<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="LeadMapper: turn a lead sheet into a list you can call. Rows from a messy spreadsheet become a clean call list with WhatsApp and call buttons.">

<br>

<a href="https://leadmapper.vercel.app"><img src="https://img.shields.io/badge/live-leadmapper.vercel.app-3FC495?style=flat-square&labelColor=15171C" alt="Live app"></a>
<img src="https://img.shields.io/badge/Next.js-14-F5F4EF?style=flat-square&logo=nextdotjs&logoColor=white&labelColor=15171C" alt="Next.js 14">
<img src="https://img.shields.io/badge/TypeScript-strict-7AA7FF?style=flat-square&logo=typescript&logoColor=white&labelColor=15171C" alt="TypeScript">
<img src="https://img.shields.io/badge/Tailwind_CSS-3-5EEAD4?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=15171C" alt="Tailwind CSS">
<img src="https://img.shields.io/badge/uploads-none-6EE7B7?style=flat-square&labelColor=15171C" alt="No uploads">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-E8A14B?style=flat-square&labelColor=15171C" alt="MIT License"></a>

<a href="https://leadmapper.vercel.app"><img src="https://img.shields.io/badge/Open_LeadMapper-Use_it_free-0B7A57?style=for-the-badge&logo=googlesheets&logoColor=white" alt="Open LeadMapper"></a>
<a href="https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FTanishktewetia%2Fleadmapper"><img src="https://img.shields.io/badge/Deploy_your_own-Vercel-15171C?style=for-the-badge&logo=vercel&logoColor=white" alt="Deploy your own copy on Vercel"></a>

<sub><a href="https://leadmapper.vercel.app">Live app</a> · <a href="#%EF%B8%8F-screenshots">Screenshots</a> · <a href="#%EF%B8%8F-architecture">Architecture</a> · <a href="#-run-it-locally">Run locally</a> · <a href="https://github.com/Tanishktewetia/leadmapper/issues">Report a bug</a></sub>

<br>

<img src="docs/screenshots/demo.webp" width="94%" alt="Animated demo: opening the sample leads, writing a message with {{First name}} and {{Company}}, contacting leads by WhatsApp and call, expanding a lead, filtering leads with no valid number, and searching">

</div>

Sales and outreach leads usually arrive as a spreadsheet: names in one column, phone numbers typed every possible way in another. **LeadMapper turns that sheet into a call list.** Open the file and every lead gets a cleaned-up number, a **WhatsApp** button with your message already written, and a **Call** button. Leads tick themselves off as you contact them, and you can export the list with its status when you're done.

The file is read **in your browser**. Nothing is uploaded, and there's no server, database or account.

<img src="docs/assets/divider.svg" width="100%" alt="">

## ✨ Highlights

<table>
<tr>
<td width="33%" valign="top">

### 📂 Opens real-world sheets
`.xlsx`, `.xls`, `.ods` and `.csv`. It finds the header row even under a title line, skips blank rows and empty tabs, and lets you pick the tab.

</td>
<td width="33%" valign="top">

### 📞 Fixes phone numbers
Adds your country code, drops a leading `0` or `00`, reads Excel's `9.18E+11`, and handles two numbers in one cell. Anything unusable is flagged, not guessed.

</td>
<td width="33%" valign="top">

### 💬 One message, personalised
Write it once with `{{First name}}`, `{{Company}}` or any column. Each lead gets its own version, and you can still edit one lead's message by hand.

</td>
</tr>
<tr>
<td valign="top">

### ✅ Tracks who you've reached
WhatsApp and Call mark a lead as contacted, with how and when. Filter by **To contact**, **Contacted** or **No valid number**, and search every column.

</td>
<td valign="top">

### 💾 Keeps your place
Progress is saved in your browser, so you can close the tab and continue later. **Export CSV** adds the clean number, status, time and message.

</td>
<td valign="top">

### 🔒 Private by design
Your spreadsheet never leaves your device. The spreadsheet library only loads when you open a file, so the page itself stays light.

</td>
</tr>
</table>

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🖼️ Screenshots

<p align="center"><img src="docs/screenshots/02-workspace.png" width="100%" alt="The workspace: setup panel on the left, progress at the top, and the lead list with WhatsApp and Call buttons. Four leads are marked as contacted."></p>
<p align="center"><sub><b>The workspace.</b> Setup on the left, progress on top, every lead one tap away.</sub></p>

<table>
<tr>
<td width="50%"><img src="docs/screenshots/01-landing.png" alt="Start page with a drop zone for the lead file and a preview of the call list"><p align="center"><sub><b>Start page.</b> Drop a file or try the sample leads</sub></p></td>
<td width="50%"><img src="docs/screenshots/03-lead-details.png" alt="An expanded lead showing every field and the personalised WhatsApp message"><p align="center"><sub><b>Lead details</b> with the personalised message</sub></p></td>
</tr>
<tr>
<td colspan="2"><img src="docs/screenshots/05-no-valid-number.png" alt="The No valid number filter showing a lead whose phone cell says call later and a lead with no number"><p align="center"><sub><b>Nothing slips through.</b> Leads without a usable number get their own filter</sub></p></td>
</tr>
</table>

### Setup and phone

<p align="center">
  <img src="docs/screenshots/04-setup.png" height="560" alt="Setup panel: phone and name columns, default country code, message template with field chips and a live preview, and row numbering">
  &nbsp;
  <img src="docs/screenshots/06-mobile-landing.png" height="560" alt="LeadMapper start page on a phone">
  &nbsp;
  <img src="docs/screenshots/07-mobile-workspace.png" height="560" alt="LeadMapper call list on a phone, with contacted leads ticked off">
</p>
<p align="center"><sub><b>Setup panel</b> with a live message preview · <b>Start page</b> and <b>call list</b> on a phone</sub></p>

<sub>Screenshots use the built-in sample leads. Their numbers are in the fictional 555-01xx range, so trying the buttons never reaches a real person.</sub>

<img src="docs/assets/divider.svg" width="100%" alt="">

## 📞 Phone numbers, fixed for you

Spreadsheets hold phone numbers in every format imaginable. WhatsApp and phone links need one exact format, so LeadMapper rewrites each number before you tap it:

<p align="center"><img src="docs/assets/phone-cleanup.svg" width="100%" alt="Messy phone cells become WhatsApp-ready numbers: 98100 23456 gets +91, 098100-23456 loses its leading zero, 9.18100E+11 is read in full, the first of two numbers is used, and call later is flagged as No valid number"></p>

The default country code is yours to set (it starts at **+91**). Numbers that already start with `+`, or that are longer than 10 digits, are assumed to include a country code and are left alone.

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🏗️ Architecture

<p align="center"><img src="docs/assets/architecture.svg" width="100%" alt="Architecture: inside the browser, a lead file is read by lib/sheet.ts with SheetJS, columns and phone numbers are worked out by lib/detect.ts and lib/phone.ts, and the React workspace shows the call list. Each lead opens a wa.me WhatsApp link or a tel: call link, the list can be exported as CSV, and progress is saved in localStorage. There is no server, database or account."></p>

LeadMapper is a single static Next.js page. All the logic is plain TypeScript in `lib/`, kept apart from the React components in `components/`.

### Working a lead, step by step

```mermaid
sequenceDiagram
    autonumber
    actor You
    participant LM as 🧭 LeadMapper (your browser)
    participant LS as 💾 localStorage
    participant WA as 💬 WhatsApp
    You->>LM: Drop march-leads.xlsx
    Note over LM: SheetJS reads the file locally<br/>header row, phone and name columns detected
    LM->>LS: Save the list and your settings
    You->>LM: Write "Hi {{First name}}, …"
    You->>LM: Click WhatsApp on Asha Verma
    LM->>LM: Fill the template → "Hi Asha, …"
    LM->>WA: Open wa.me/15550100101?text=Hi%20Asha…
    LM->>LS: Asha contacted · WhatsApp · 10:42
    You->>LM: Export CSV
    LM-->>You: march-leads-leads.csv with number, status, time and message
```

<details>
<summary><b>Project structure</b></summary>

<br>

```
app/
  page.tsx          Opens files, holds the workspace state, saves progress
  layout.tsx        Fonts, metadata, structured data
  icon.svg          App icon
components/
  Landing.tsx       Start page: drop zone, sample leads, resume card
  WorkspaceView.tsx Progress, search, filters and the lead list
  LeadRow.tsx       One lead: WhatsApp / Call buttons, details, message
  Setup.tsx         Columns, country code, message template, numbering
lib/
  sheet.ts          Reads .xlsx/.xls/.ods/.csv with SheetJS (loaded on demand)
  detect.ts         Guesses the phone and name columns
  phone.ts          Cleans numbers, builds wa.me links
  template.ts       Fills {{First name}} and {{Column}} placeholders
  workspace.ts      Creates, saves and restores a workspace
  export.ts         CSV export with status columns
  sample.ts         Sample leads with fictional 555-01xx numbers
docs/               README screenshots and artwork
```

</details>

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🚀 Use it

1. Open **[leadmapper.vercel.app](https://leadmapper.vercel.app)** and drop your lead file on the page, or click **Try it with sample leads**.
2. Check **Setup**: the phone column, the default country code and your message. Click a field chip to insert `{{First name}}`, `{{Company}}` or any other column.
3. Work through the list with **WhatsApp** and **Call**. Use **To contact** to see who's left, and **Export CSV** when you're done.

### Message placeholders

| Placeholder | Becomes | Example |
| --- | --- | --- |
| `{{First name}}` | First word of the name column, tidied up | `RAHUL SHARMA` → `Rahul` |
| `{{Any column}}` | That column's value for the lead | `{{Company}}` → `Pillai Dental Care` |

Placeholders aren't case-sensitive. If a value is empty, the gap is closed up, so `Hi {{First name}},` never turns into `Hi ,`.

<img src="docs/assets/divider.svg" width="100%" alt="">

## 💻 Run it locally

You need **Node.js 18.17 or newer**.

```bash
git clone https://github.com/Tanishktewetia/leadmapper.git
cd leadmapper
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js rules) |

**Deploy:** import the repo on [Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FTanishktewetia%2Fleadmapper) with the default Next.js settings. No environment variables are needed.

### Tech stack

| | |
| --- | --- |
| **Framework** | Next.js 14 (App Router), React 18 |
| **Language** | TypeScript (strict) |
| **Styling** | Tailwind CSS 3, Bricolage Grotesque, Instrument Sans and JetBrains Mono via `next/font` |
| **Spreadsheets** | SheetJS (`xlsx`), loaded only when a file is opened |
| **Storage** | `localStorage`, in your browser only |

<img src="docs/assets/divider.svg" width="100%" alt="">

## 🔒 Privacy

- Your file is read with JavaScript **on your device**. It is never uploaded, and LeadMapper has no backend to upload it to.
- Progress (who you contacted, your messages and settings) is stored in your browser's `localStorage`. Use **Discard** on the start page to remove it.
- Pressing **WhatsApp** opens WhatsApp with that lead's number and message. Nothing is sent until you press send in WhatsApp.

## 🤝 Contributing

Bug reports and pull requests are welcome. Please [open an issue](https://github.com/Tanishktewetia/leadmapper/issues) with the steps to reproduce. If a file doesn't open correctly, describe its layout (columns, title rows, how numbers are written) rather than attaching real leads.

## License

LeadMapper is released under the [MIT License](LICENSE).

<br>

<p align="center"><img src="app/icon.svg" width="52" alt="LeadMapper logo"></p>
<p align="center"><sub>Made for people who still get their leads as spreadsheets.</sub></p>
