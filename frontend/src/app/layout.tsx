import type { Metadata } from 'next';
import Script from 'next/script';
import localFont from 'next/font/local';
import './globals.css';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';
import { GoogleAnalytics } from '@/components/GoogleAnalytics';
import { brand } from '@/lib/brand';
import { serializeJsonLd } from '@/lib/seo';
import { GA_MEASUREMENT_ID } from '@/lib/analytics';
// Self-hosted variable fonts (latin subset) so the build never contacts Google Fonts.
const bodyFont = localFont({
  src: './fonts/ibm-plex-sans-latin-variable.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-body',
});
const displayFont = localFont({
  src: './fonts/space-grotesk-latin-variable.woff2',
  weight: '500 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-display',
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.baseUrl),
  title: {
    default: brand.defaultTitle,
    template: `%s | ${brand.displayName}`,
  },
  description: brand.defaultDescription,
  keywords: [
    'crypto wallet',
    'wallet research',
    'wallet comparison',
    'hardware wallet',
    'software wallet',
    'wallet analysis',
    'Rabby wallet',
    'Trezor',
    'Ledger',
    'EVM wallet',
    'Ethereum wallet',
    'Web3 wallet',
    'crypto security',
    'developer tools',
    'security audit',
    'blockchain wallet',
    'DeFi wallet',
    'educational research',
  ],
  authors: [{ name: 'Chimera DeFi' }],
  creator: 'Chimera DeFi',
  publisher: 'Chimera DeFi',
  applicationName: brand.displayName,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: `${brand.baseUrl}/`,
    siteName: brand.displayName,
    title: brand.defaultTitle,
    description: brand.defaultDescription,
    images: [
      {
        url: `${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`,
        width: 1200,
        height: 630,
        alt: `${brand.displayName} - Developer-Focused Crypto Wallet Research`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: brand.defaultTitle,
    description: brand.defaultDescription,
    creator: brand.twitterHandle,
    site: brand.twitterHandle,
    images: [`${brand.baseUrl}/og-image.png?${brand.ogImageVersion}`],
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Structured data for Organization and Website
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: brand.displayName,
    url: brand.baseUrl,
    logo: `${brand.baseUrl}/logo.svg`,
    description: 'Developer-focused crypto wallet research and comparison platform',
    sameAs: [
      brand.githubUrl,
      brand.twitterUrl,
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      email: brand.contactEmail,
      contactType: 'Customer Service',
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brand.displayName,
    url: brand.baseUrl,
    description: brand.defaultDescription,
  };

  // Minified theme init - runs before hydration to prevent FOUC
  const themeScript = '(function(){var t=localStorage.getItem("theme")||"dark";document.documentElement.classList.toggle("dark",t==="dark");})();';
  // GitHub Pages cannot send X-Frame-Options or CSP frame-ancestors (a meta CSP ignores it),
  // so break out of any frame instead.
  const frameBustScript = 'if(window.top!==window.self){try{window.top.location.replace(window.location.href)}catch(e){document.documentElement.style.display="none"}}';

  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} scroll-smooth dark`}
      suppressHydrationWarning
    >
      <head>
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://api.llama.fi https://api.rabby.io https://api.github.com; font-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'"
        />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <script dangerouslySetInnerHTML={{ __html: frameBustScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.google-analytics.com" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="alternate" type="application/rss+xml" title={`${brand.displayName} Articles`} href={`${brand.baseUrl}/feed.xml`} />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.svg" />
        <meta name="theme-color" content="#0f172a" media="(prefers-color-scheme: dark)" />
        <meta name="theme-color" content="#3b82f6" media="(prefers-color-scheme: light)" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content={brand.shortName} />
      </head>
      <body className="font-sans bg-background min-h-screen">
        <script
          id="organization-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema) }}
        />
        <script
          id="website-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema) }}
        />
        <Script
          strategy="lazyOnload"
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <Script id="ga-config" strategy="lazyOnload">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{page_path:window.location.pathname,anonymize_ip:true});try{var r=document.referrer||'',u=r?new URL(r):null,h=u?u.hostname:'direct',p=u?u.pathname:'',s=new URL(location.href).searchParams,src=s.get('utm_source')||h,med=s.get('utm_medium')||(r?'referral':'direct'),ai=['chat.openai.com','claude.ai','perplexity.ai','gemini.google.com','copilot.microsoft.com','bing.com'],isAi=ai.includes(h)||(h==='bing.com'&&p.startsWith('/chat'));gtag('event','referral_detected',{referrer_host:h,referrer_path:p,traffic_source:src,traffic_medium:med,is_ai_referrer:isAi});}catch(e){}`}
        </Script>
        <ThemeProvider defaultTheme="dark">
          <GoogleAnalytics />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to main content
          </a>
          <div className="min-h-screen flex flex-col">
            <Navigation />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-hidden">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
