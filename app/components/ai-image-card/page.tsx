import { siteUrl } from '@/lib/seo';
import type { Metadata } from 'next';
import AiImageCardDocPage from '@/components/components/AiImageCardDocPage';

export const metadata: Metadata = {
  twitter: { card: 'summary_large_image', title: 'Image Generation Card — Animated UI Component | Sahil', description: 'Animated UI component that recreates the image generation state used in ChatGPT, DALL·E, and Midjourney — blinking grid build-up, blur-to-focus reveal, shine sweep, and a live generation timer. Built with Motion.', images: ['/og-image.webp'], creator: '@sahilcodex' },
  alternates: { canonical: `${siteUrl}/components/ai-image-card` },
  title: 'Image Generation Card — Animated UI Component | Sahil',
  description:
    'Animated UI component that recreates the image generation state used in ChatGPT, DALL·E, and Midjourney — blinking grid build-up, blur-to-focus reveal, shine sweep, and a live generation timer. Built with Motion.',
  openGraph: {
    images: [{ url: '/og-image.webp', width: 1200, height: 630, alt: 'Image Generation Card — Animated UI Component | Sahil' }],
    url: `${siteUrl}/components/ai-image-card`,
    type: 'website',
    title: 'Image Generation Card — Sahil',
    description:
      'Animated UI component that recreates the image generation state used in ChatGPT, DALL·E, and Midjourney — blinking grid build-up, blur-to-focus reveal, shine sweep, and a live generation timer.',
  },
};

export default function Page() {
  return <AiImageCardDocPage />;
}
