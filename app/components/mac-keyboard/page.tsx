import type { Metadata } from "next";
import MacKeyboardDocPage from "@/components/components/MacKeyboardDocPage";

import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  twitter: { card: 'summary_large_image', title: 'Mac Keyboard — Interactive UI Component Docs', description: 'Interactive Mac keyboard replica with real-time keystroke tracking, authentic layout geometry, sound effects, and installation docs.', images: ['/og-image.webp'], creator: '@sahilcodex' },
  title: "Mac Keyboard — Interactive UI Component Docs",
  description: "Interactive Mac keyboard replica with real-time keystroke tracking, authentic layout geometry, sound effects, and installation docs.",
  alternates: {
    canonical: `${siteUrl}/components/mac-keyboard`,
  },
  openGraph: {
    images: [{ url: '/og-image.webp', width: 1200, height: 630, alt: 'Mac Keyboard — Interactive UI Component Docs' }],
    title: "Mac Keyboard Component — Sahil Singh",
    description: "Interactive Mac keyboard replica with real-time keystroke tracking, authentic layout geometry, sound effects, and installation docs.",
    url: `${siteUrl}/components/mac-keyboard`,
    type: "website",
  },
};

export default function Page() {
  return <MacKeyboardDocPage />;
}
