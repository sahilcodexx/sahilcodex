import { siteUrl } from '@/lib/seo';
import type { Metadata } from 'next';
import SearchBarDocPage from '@/components/components/SearchBarDocPage';

export const metadata: Metadata = {
  twitter: { card: 'summary_large_image', title: 'Search Bar — Command-Palette Style Searchable Dropdown UI | Sahil', description: 'Animated UI component for a command-palette style searchable dropdown with keyboard navigation, live match highlighting, and click-outside dismissal. Built with Motion and Lucide icons.', images: ['/og-image.webp'], creator: '@sahilcodex' },
  alternates: { canonical: `${siteUrl}/components/search-bar` },
  title: 'Search Bar — Command-Palette Style Searchable Dropdown UI | Sahil',
  description:
    'Animated UI component for a command-palette style searchable dropdown with keyboard navigation, live match highlighting, and click-outside dismissal. Built with Motion and Lucide icons.',
  openGraph: {
    images: [{ url: '/og-image.webp', width: 1200, height: 630, alt: 'Search Bar — Command-Palette Style Searchable Dropdown UI | Sahil' }],
    url: `${siteUrl}/components/search-bar`,
    type: 'website',
    title: 'Search Bar Component — Sahil',
    description:
      'Animated UI component for a command-palette style searchable dropdown with keyboard navigation, live match highlighting, and click-outside dismissal.',
  },
};

export default function Page() {
  return <SearchBarDocPage />;
}
