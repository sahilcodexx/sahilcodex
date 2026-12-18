import type { Metadata } from "next";
import GearsPage from "@/components/gear/Gear";

import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  title: "Gears & Development Setup",
  description: "A detailed breakdown of hardware, desk setup, software, developer tools, and extensions used by Sahil Singh.",
  alternates: {
    canonical: `${siteUrl}/gear`,
  },
  openGraph: {
    title: "Gears & Development Setup — Sahil Singh",
    description: "A detailed breakdown of hardware, desk setup, software, developer tools, and extensions used by Sahil Singh.",
    url: `${siteUrl}/gear`,
    type: "website",
    images: [
      {
        url: `${siteUrl}/og-image.webp`,
        width: 1200,
        height: 630,
        alt: "Sahil Singh | Gear & Software Setup",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gears & Development Setup — Sahil Singh",
    description: "A detailed breakdown of hardware, desk setup, software, developer tools, and extensions used by Sahil Singh.",
    images: [`${siteUrl}/og-image.webp`],
    creator: "@sahilcodex",
  },
};

export default function GearPage() {
  return <GearsPage />;
}
