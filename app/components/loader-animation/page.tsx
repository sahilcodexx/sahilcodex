import { siteUrl } from '@/lib/seo';
import type { Metadata } from 'next';
import LoaderDocPage from '@/components/components/LoaderDocPage';

export const metadata: Metadata = {
  twitter: { card: 'summary_large_image', title: 'Page Loader Animation - UI Components | Sahil', description: 'Smooth multilingual greeting text loader built with Motion. Features smooth text transitions.', images: ['/og-image.webp'], creator: '@sahilcodex' },
  alternates: { canonical: `${siteUrl}/components/loader-animation` },
  title: 'Page Loader Animation - UI Components | Sahil',
  description:
    'Smooth multilingual greeting text loader built with Motion. Features smooth text transitions.',
  openGraph: {
    images: [{ url: '/og-image.webp', width: 1200, height: 630, alt: 'Page Loader Animation - UI Components | Sahil' }],
    url: `${siteUrl}/components/loader-animation`,
    type: 'website',
    title: 'Page Loader Animation - UI Components | Sahil',
    description:
      'Smooth multilingual greeting text loader built with Motion. Features smooth text transitions.',
  },
};

export default function Page() {
  return <LoaderDocPage />;
}
