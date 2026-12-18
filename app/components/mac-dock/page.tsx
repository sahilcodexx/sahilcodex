import { siteUrl } from '@/lib/seo';
import type { Metadata } from 'next';
import MacDockDocPage from '@/components/components/MacDockDocPage';

export const metadata: Metadata = {
  twitter: { card: 'summary_large_image', title: 'Mac Dock — Interactive macOS Dock UI Component | Sahil', description: 'Interactive macOS style Dock component with spring icon scaling and hardware-accelerated live window preview popups on hover.', images: ['/og-image.webp'], creator: '@sahilcodex' },
  alternates: { canonical: `${siteUrl}/components/mac-dock` },
  title: 'Mac Dock — Interactive macOS Dock UI Component | Sahil',
  description:
    'Interactive macOS style Dock component with spring icon scaling and hardware-accelerated live window preview popups on hover.',
  openGraph: {
    images: [{ url: '/og-image.webp', width: 1200, height: 630, alt: 'Mac Dock — Interactive macOS Dock UI Component | Sahil' }],
    url: `${siteUrl}/components/mac-dock`,
    type: 'website',
    title: 'Mac Dock Component — Sahil',
    description:
      'Interactive macOS style Dock component with spring icon scaling and hardware-accelerated live window preview popups on hover.',
  },
};

export default function Page() {
  return <MacDockDocPage />;
}
