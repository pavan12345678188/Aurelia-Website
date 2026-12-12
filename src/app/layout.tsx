import type { Metadata } from 'next';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/plus-jakarta-sans/300.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import './globals.css';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import { AIConsultantDrawer } from '@/components/ai/AIConsultantDrawer';
import { ClientMountGuard } from '@/components/layout/ClientMountGuard';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'AURELIA | Luxury 3D Fine Jewellery — Where Artistry Meets Innovation',
    template: '%s | AURELIA Luxury Jewellery',
  },
  description:
    'Discover exceptional craftsmanship through an immersive 3D world of luxury jewellery. Explore interactive GLB diamond necklaces, ring configurator, and private AI styling.',
  openGraph: {
    type: 'website',
    siteName: 'AURELIA',
    title: 'AURELIA | Beyond Jewellery. An Expression of Eternity.',
    description:
      'Interactive 3D luxury jewellery atelier featuring real-time PBR metal and gemstone rendering, custom ring design, and virtual try-on.',
    url: siteUrl,
  },
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /* 
      ✅ FIX: Added data-scroll-behavior="smooth" 
      Tells Next.js Router how to optimize step transitions during history navigation loops.
    */
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.addEventListener('unhandledrejection', function(event) {
                if (event.reason && (event.reason.message === 'Failed to connect to MetaMask' || event.reason.stack?.includes('nkbihfbeogaeaoehlefnkodbefgpgknn'))) {
                  event.preventDefault();
                  event.stopPropagation();
                }
              }, true);
            `,
          }}
        />
      </head>
      <body 
        className="min-h-screen bg-obsidian text-ivory antialiased selection:bg-champagne/30 selection:text-ivory"
        suppressHydrationWarning={true}
      >
        <LenisProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ClientMountGuard>
            <CartDrawer />
            <AIConsultantDrawer />
          </ClientMountGuard>
        </LenisProvider>
      </body>
    </html>
  );
}
