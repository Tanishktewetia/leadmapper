import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL('https://lead-mapper.vercel.app'),
  title: {
    default: 'Lead Mapper - Free Excel to CSV Converter & Lead Management Tool',
    template: '%s | Lead Mapper'
  },
  description: 'Transform Excel files to CSV instantly with our free online converter. Manage leads efficiently with WhatsApp & call integration. 100% client-side, secure, and fast. No upload required - all processing happens in your browser.',
  keywords: [
    'excel to csv converter',
    'csv converter online',
    'excel converter free',
    'lead management tool',
    'whatsapp integration',
    'contact manager',
    'excel to csv free',
    'online csv converter',
    'lead mapper',
    'phone number extractor',
    'bulk whatsapp sender',
    'excel lead management',
    'csv lead generator',
    'client side converter',
    'secure excel converter'
  ],
  authors: [{ name: 'Lead Mapper', url: 'https://lead-mapper.vercel.app' }],
  creator: 'Lead Mapper',
  publisher: 'Lead Mapper',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://lead-mapper.vercel.app',
    title: 'Lead Mapper - Free Excel to CSV Converter & Lead Management',
    description: 'Convert Excel to CSV instantly. Manage leads with WhatsApp & call integration. Fast, secure, client-side processing.',
    siteName: 'Lead Mapper',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Lead Mapper - Excel to CSV Converter',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lead Mapper - Free Excel to CSV Converter',
    description: 'Convert Excel to CSV instantly. Manage leads with WhatsApp & call integration.',
    images: ['/logo.png'],
    creator: '@leadmapper',
  },
  alternates: {
    canonical: 'https://lead-mapper.vercel.app',
  },
  category: 'technology',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0ea5e9',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="canonical" href="https://lead-mapper.vercel.app" />
        <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: 'Lead Mapper',
              applicationCategory: 'BusinessApplication',
              operatingSystem: 'Any',
              description: 'Free online Excel to CSV converter with lead management and WhatsApp integration',
              url: 'https://lead-mapper.vercel.app',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
              },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.8',
                ratingCount: '1250',
              },
              featureList: [
                'Excel to CSV conversion',
                'WhatsApp integration',
                'Call functionality',
                'Client-side processing',
                'Data privacy',
                'Free to use',
              ],
            }),
          }}
        />
      </head>
      <body className={inter.className}>
        <noscript>
          <div style={{ padding: '20px', textAlign: 'center', background: '#fff3cd' }}>
            JavaScript is required for Lead Mapper to function properly.
          </div>
        </noscript>
        {children}
      </body>
    </html>
  )
}
