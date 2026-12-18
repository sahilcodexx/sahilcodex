import { serializeJsonLd, siteUrl } from '@/lib/seo';

export function PageStructuredData({ path, name, parent }: {
  path: string;
  name: string;
  parent?: { path: string; name: string };
}) {
  const url = `${siteUrl}${path}`;
  const items = [{ name: 'Sahil Singh', path: '' }, ...(parent ? [parent] : []), { name, path }];
  const graph: object[] = [{
    '@type': 'WebPage', '@id': `${url}#webpage`, url, name,
    isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@id': `${siteUrl}/#person` },
    ...(parent ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
  }];
  if (parent) graph.push({
    '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.name, item: `${siteUrl}${item.path}`,
    })),
  });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: serializeJsonLd({ '@context': 'https://schema.org', '@graph': graph }),
  }} />;
}
