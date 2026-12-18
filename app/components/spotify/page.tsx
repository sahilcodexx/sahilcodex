import type { Metadata } from "next";
import SpotifyDocPage from "@/components/components/SpotifyDocPage";

import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: "Spotify Live Player — Component Documentation",
  description: "Live Spotify currently playing widget with audio spectrum animations, song metadata, and CLI installation docs.",
  openGraph: {
    title: 'Spotify Live Player — Component Documentation',
    description: 'Live Spotify currently playing widget with audio spectrum animations, song metadata, and CLI installation docs.',
    url: `${siteUrl}/components/spotify`, type: 'website',
    images: ['/og-image.webp'],
  },
  twitter: {
    card: 'summary_large_image', title: 'Spotify Live Player — Component Documentation',
    description: 'Live Spotify currently playing widget with audio spectrum animations, song metadata, and CLI installation docs.',
    images: ['/og-image.webp'], creator: '@sahilcodex',
  },
  alternates: {
    canonical: `${siteUrl}/components/spotify`,
  },
};

export default function Page() {
  return <SpotifyDocPage />;
}
