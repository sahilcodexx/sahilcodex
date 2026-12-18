import type { MetadataRoute } from 'next';
import { getMarkdownSlugs, getMarkdownContent } from '@/lib/markdown';
import { siteUrl } from '@/lib/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ['', '/about', '/blogs', '/projects', '/bookmarks', '/contact',
    '/gear', '/resume', '/work', '/components',
    '/components/ai-image-card', '/components/detailed-button',
    '/components/loader-animation', '/components/mac-dock', '/components/mac-keyboard',
    '/components/password', '/components/search-bar', '/components/spotify',
    '/components/text-toolbar'];
  const urls: MetadataRoute.Sitemap = routes.map((route) => ({ url: `${siteUrl}${route}` }));
  for (const folder of ['blog', 'projects']) {
    for (const slug of await getMarkdownSlugs(folder)) {
      const post = await getMarkdownContent(folder, slug);
      if (!post || post.meta.isPublished === false) continue;
      // Publication dates and project timelines are not modification dates.
      const modified = post.meta.dateModified;
      const lastModified = typeof modified === 'string' && !Number.isNaN(Date.parse(modified))
        ? new Date(modified) : undefined;
      urls.push({ url: `${siteUrl}/${folder === 'blog' ? 'blogs' : folder}/${slug}`, lastModified });
    }
  }
  return urls;
}
