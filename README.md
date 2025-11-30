# Lead Mapper - Excel to CSV Converter

A powerful Next.js application for converting Excel files to CSV and managing leads with WhatsApp and call integration.

## Features

- 📊 **Excel to CSV Conversion** - Upload and convert Excel files instantly (client-side only)
- 📱 **WhatsApp Integration** - Send messages directly to phone numbers in your data
- 📞 **Call Integration** - Quick dial functionality for phone numbers
- 💬 **Custom Messages** - Pre-fill WhatsApp messages for each lead
- 🎨 **Beautiful UI** - Responsive and professional design
- ⚡ **Fast & Secure** - All processing happens in your browser
- 🚀 **Vercel Ready** - Deploy instantly to Vercel

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Deployment

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=YOUR_REPO_URL)

Or use the Vercel CLI:

```bash
npm i -g vercel
vercel
```

## Usage

1. Click "Upload Excel File" to select an Excel file
2. The file will be converted to CSV and displayed in a table
3. For rows with phone numbers:
   - Enter a custom message in the text area
   - Click "WhatsApp" to open WhatsApp Web with the pre-filled message
   - Click "Call" to dial the number

## Technologies

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- XLSX (SheetJS)

## License

MIT
