import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const sans = Instrument_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-sans' })
const display = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', variable: '--font-display' })
const mono = JetBrains_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-mono' })

const SITE_URL = 'https://leadmapper.vercel.app'
const DESCRIPTION =
  'Open an Excel or CSV lead list and work through it: every lead gets a WhatsApp and call button, phone numbers are fixed automatically, and you can tick leads off as you go. Runs entirely in your browser.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'LeadMapper – Turn a lead spreadsheet into a call list',
    template: '%s | LeadMapper',
  },
  description: DESCRIPTION,
  applicationName: 'LeadMapper',
  keywords: ['lead list', 'excel to whatsapp', 'csv leads', 'call list', 'whatsapp outreach', 'lead management'],
  alternates: { canonical: '/' },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'LeadMapper',
    title: 'LeadMapper – Turn a lead spreadsheet into a call list',
    description: DESCRIPTION,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LeadMapper – Turn a lead spreadsheet into a call list',
    description: DESCRIPTION,
  },
  appleWebApp: { capable: true, title: 'LeadMapper', statusBarStyle: 'default' },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F5F4EF',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'LeadMapper',
  url: SITE_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any',
  description: DESCRIPTION,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <noscript>
          <div style={{ padding: 16, textAlign: 'center', background: '#FBEFDF' }}>
            LeadMapper needs JavaScript to read your spreadsheet.
          </div>
        </noscript>
        {children}
      </body>
    </html>
  )
}
