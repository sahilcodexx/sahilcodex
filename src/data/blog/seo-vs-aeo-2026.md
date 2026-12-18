---
title: 'SEO vs AEO in 2026'
description: 'SEO vs AEO through a real Next.js portfolio audit: canonical URLs, sitemaps, JSON-LD, AI search crawlers, and what I expect in 2027.'
image: '/blogimage/google-ai-mode-search.webp'
compactTitle: true
tags: ['SEO', 'AEO', 'Next.js', 'Web Development']
date: '2026-12-18'
isPublished: true
---

# SEO vs AEO in 2026

I wanted my portfolio to show up when someone searched for my work. Then I started thinking about the other version of that question: what happens when someone asks an AI assistant who SahilCodex is, instead of opening my website? That sent me back through my own Next.js code. The interesting part was how much of the work was still ordinary web development.

This post covers what SEO and AEO mean, the problems we found in my portfolio, and the code behind the fixes. The 2027 section is my outlook, not a list of things that have already happened.

One thing upfront: the implementation has been tested. I do not have measured traffic growth or AI citation results to attach to it yet.

*Cover image: Google, from [A closer look inside AI Mode](https://blog.google/products-and-platforms/products/search/ai-mode-development/), June 2025. The interface shown is a product illustration from that announcement; current interfaces can differ.*

## 1. SEO, AEO, and GEO: What Actually Changes?

**SEO** means search engine optimization. **AEO** means answer engine optimization. **GEO** means generative engine optimization. People use the last two terms when talking about visibility in generated answers.

For a developer, the useful distinction is between a page being found and information from that page being used to answer a question. Those outcomes overlap, but they are not interchangeable.

| Term | What I use it to describe | What I would check |
| --- | --- | --- |
| SEO | Helping people discover the right page through search | Indexed URLs, queries, clicks, selected canonical |
| AEO | Making a page useful as a source for a direct answer | Whether an answer cites it and gets its facts right |
| GEO | Visibility within generative search experiences | Which pages are referenced, and for which questions |
| Agentic search | A system navigating or taking actions for someone | Whether links and controls work without guessing |

These are working distinctions, not separate standards you install. An answer can also appear inside a conventional search engine.

Google describes its AI search features as using its search systems to retrieve relevant pages. Its guidance treats this work as part of SEO. That does not establish how every other assistant chooses sources. [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

My starting point was simple: make the existing portfolio easier to find, read, and verify before adding anything new.

## 2. An AI Answer and a Model's Memory Are Different Things

A model answering from its existing training and an assistant searching the web are different situations. Updating a page gives a search-enabled system something current to retrieve. It does not make every model immediately remember the update.

Google's Chrome example shows an answer beside a source webpage. It is a useful illustration of the distinction between an answer and the page someone can open to inspect the details.

![Google's AI Mode in Chrome product example showing an answer beside a coffee-maker webpage.](/blogimage/google-ai-mode-chrome.webp)

*Image: Google, from [A new way to explore the web with AI Mode in Chrome](https://blog.google/products-and-platforms/products/search/ai-mode-chrome/), April 2026. This is Google's product example, not an AI search result about my portfolio.*

For my site, I want an answer about a project to have a specific page to reference. A homepage saying I use React is less useful for that question than a project page showing the implementation, source link, and my contribution.

I also want to know when an answer is wrong. A confident description of work I never did is not a useful outcome, even if my name appears in it.

### Search Crawling Is Separate from Training

OpenAI documents separate controls for `OAI-SearchBot`, used for search, and `GPTBot`, used for content that may be used in model training. Allowing one does not require allowing the other. Neither permission promises a recommendation. [OpenAI crawler documentation](https://developers.openai.com/api/docs/bots)

That distinction matters before copying a robots configuration from an AEO checklist.

## 3. Start with the HTML You Actually Serve

My portfolio already had metadata and a sitemap. Finding those files was not enough. We needed to inspect what they produced.

The audit found component pages inheriting the homepage canonical URL, public pages missing from the sitemap, and modification dates coming from build time. We also found an article renderer removing an opening paragraph.

None of those problems needed a new content platform.

If you are building a similar app, my [App Router article](/blogs/approuter) covers the route structure. Here, the important part is checking each route as its own document.

### Give Each Page Its Own Canonical

A canonical identifies the preferred URL for a document. In my case, several component pages had their own content but inherited the homepage canonical from the root layout.

Here is a reduced example of the route-level metadata pattern. The title and description come from existing content, not a second set of SEO copy:

```tsx
// app/blogs/[slug]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMarkdownContent } from '@/lib/markdown';
import { siteUrl } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getMarkdownContent('blog', slug);
  if (!post) notFound();

  const url = `${siteUrl}/blogs/${slug}`;
  const image = post.meta.image || '/og-image.webp';

  return {
    title: post.meta.title,
    description: post.meta.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      title: post.meta.title,
      description: post.meta.description,
      url,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.meta.title,
      description: post.meta.description,
      images: [image],
    },
  };
}
```

The root layout supplies `metadataBase` and a title template. The real route also includes publication and author fields. This example only shows the parts relevant to the URL and sharing data. [Next.js metadata reference](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)

### Do Not Use Build Time as a Revision Date

The old sitemap assigned `new Date()` to static pages. Some project dates were also inferred from a timeline string. That described the build process rather than an actual content revision.

For entries without a known revision date, we now leave `lastModified` out:

```ts
const modified = post.meta.dateModified;
const lastModified =
  typeof modified === 'string' && !Number.isNaN(Date.parse(modified))
    ? new Date(modified)
    : undefined;

urls.push({
  url: `${siteUrl}/blogs/${slug}`,
  lastModified,
});
```

This is the date-handling part, not the entire sitemap generator. The full implementation reads Markdown slugs and includes the public static routes.

Google says sitemap modification dates should reflect significant updates and be accurate. It also ignores `priority` and `changefreq`. I would rather omit an unknown date than make every page look newly edited. [Google's sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

### Use Links for Navigation

The About page lacked an ordinary inbound navigation link. Work was available through command-palette actions. We added both to the existing navigation array, which already renders Next.js links.

```tsx
import Link from 'next/link';

const pages = [
  { name: 'About', href: '/about' },
  { name: 'Work', href: '/work' },
];

export function ProfileLinks() {
  return (
    <nav>
      {pages.map((page) => (
        <Link key={page.href} href={page.href}>
          {page.name}
        </Link>
      ))}
    </nav>
  );
}
```

This is an isolated example; the portfolio uses its existing navbar, not an additional navigation block. It produces anchors with destinations instead of depending entirely on a JavaScript action.

## 4. Describe the Same Person Everywhere

My site uses Sahil Singh as my name and SahilCodex as an online identity. Those should not look like two unrelated authors.

We already had the relevant profiles in the About page. The site-wide Person record was missing some of those connections. We aligned the existing information and gave article authors and project creators the same `@id`.

Here is the shape of that relationship:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://sahilcodex.vercel.app/#person",
      "name": "Sahil Singh",
      "alternateName": ["SahilCodex", "Sahil Codex"],
      "url": "https://sahilcodex.vercel.app",
      "sameAs": [
        "https://github.com/sahilcodexx",
        "https://x.com/sahilcodex",
        "https://www.linkedin.com/in/sahil-singh-tech/"
      ]
    },
    {
      "@type": "WebSite",
      "url": "https://sahilcodex.vercel.app",
      "publisher": {
        "@id": "https://sahilcodex.vercel.app/#person"
      }
    }
  ]
}
```

This is a shortened example, not an extra graph to paste beside the existing one. Reuse the identifier inside an article's `author` record rather than inventing a new identity for every route.

Structured data describes relationships. It is not proof of expertise by itself, and it cannot replace the visible project evidence. [Google's structured-data introduction](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)

### Check That JSON-LD Exists in the Initial HTML

One check was too weak: it parsed whatever JSON-LD it found, without requiring the site-wide Person and WebSite records to exist.

A stronger check found those records passing through Next.js's script-loading payload rather than appearing as ordinary JSON-LD script elements in the initial HTML. We switched those uses to native `script` elements and verified the records directly.

```tsx
// Inside the relevant server page or layout.
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${siteUrl}/#person`,
  name: 'Sahil Singh',
  url: siteUrl,
};

<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify(person).replace(/</g, '\\u003c'),
  }}
/>
```

The escaping prevents a literal HTML opening character from being embedded in the script payload. This is an implementation example: update the existing graph rather than adding another Person script just to copy the snippet. [Next.js JSON-LD guide](https://nextjs.org/docs/app/guides/json-ld)

## 5. Do Not Lose Your Own Writing in the Renderer

The LazyVim article had a complete opening paragraph in its Markdown source. The rendered page did not.

The renderer removed the first H1, then skipped blank lines and deleted the next nonempty line. That line happened to contain the whole introduction.

```diff
 if (headingIndex !== -1) {
   lines.splice(headingIndex, 1);
-  while (headingIndex < lines.length) {
-    if (lines[headingIndex].trim() === '') {
-      lines.splice(headingIndex, 1);
-    } else {
-      lines.splice(headingIndex, 1);
-      break;
-    }
-  }
 }
```

Keeping the title once was intentional. Removing the paragraph was not. We left the Markdown alone and fixed the renderer. Then we compared the complete opening paragraph with the text inside the rendered `p` element.

That was a more useful improvement than rewriting the introduction to sound optimized. You can read the restored text in the [LazyVim article](/blogs/lazyvim).

## 6. Crawling Permissions Are Only One Part of Access

The portfolio currently allows public crawling through this policy:

```text
User-Agent: *
Allow: /

Sitemap: https://sahilcodex.vercel.app/sitemap.xml
```

It does not need a second allow rule for every bot when the wildcard already allows access. Blocking crawling is also different from excluding a URL from an index; robots.txt is not a privacy mechanism. [Google's robots.txt guide](https://developers.google.com/search/docs/crawling-indexing/robots/intro)

We sampled the homepage, About page, robots.txt, and sitemap with browser, Googlebot, and OAI-SearchBot user-agent headers. All twelve requests returned 200, with no challenge header observed.

That is a limited test. Sending a crawler's user-agent string does not turn our request into a verified request from that crawler. Firewall rules can also depend on IP address or other signals. Hosting logs and actual crawler traffic would be the next check.

## 7. What I Can Verify Right Now

Before adding this article, the production-build checks covered 33 public content URLs. This post adds one more.

| Check | What passed | What it does not establish |
| --- | --- | --- |
| Public routes | Successful HTTP responses for sitemap URLs | That Google indexed every route |
| Metadata | Canonical, description, and sharing fields | That a search engine will use our exact snippet |
| Structured data | Required identity records present and parseable | A rich result or an AI citation |
| Error routes | Unknown pages return 404 | Every possible deployment configuration |
| Navigation | Important destinations have ordinary links | That an assistant will choose to visit them |
| Content | LazyVim introduction matches its source | A change in rankings or traffic |

These checks are repeatable locally:

```bash
pnpm build
pnpm lint
pnpm exec tsc --noEmit --incremental false

# In one terminal:
pnpm exec next start -p 3100

# In another terminal:
SEO_TEST_BASE_URL=http://localhost:3100 python scripts/check-seo.py
```

The validation script is part of this repository, not a built-in Next.js command. It fetches sitemap URLs and checks the HTML. A successful build alone would not tell me that the right canonical was rendered.

## 8. How I Would Measure AEO Without Making Up a Score

I want to track a few repeatable questions:

- Who is SahilCodex?
- What projects has SahilCodex built?
- What technologies does Sahil Singh use?

For each check, I would record the service, model if available, date, whether web search was enabled, exact question, cited URLs, and factual mistakes. I would also look at search queries, indexing status, and referrals where they are available.

A single answer is a sample. It is not a stable ranking position or evidence that everyone will receive the same result.

I have not collected that baseline yet. Until I do, claiming that the audit improved AI recommendations would be guessing.

## 9. What I Expect in 2027

This section is my prediction, not a report of future product behavior.

### Project Evidence Will Be More Useful Than More Profile Copy

My bet is that a working demo, a repository, and an explanation of an actual implementation decision will remain useful sources. I would spend time documenting a real bug or tradeoff before adding another paragraph about being passionate about technology.

That is also the direction I want for my [project pages](/projects): show enough work that someone can inspect it.

### Accuracy Will Matter Beyond the Click

For a portfolio, I care whether the answer gets my role and contribution right. A citation that sends someone to the correct project matters more to me than an impressive-looking mention attached to the wrong facts.

I expect that to become a bigger part of how I review the site. I cannot predict how any particular assistant will measure it.

### Maintenance Will Outlast the Checklist

Profiles change, demos stop working, and old examples need review. A sitemap or Person graph can become stale too. I expect keeping those connections accurate to be more useful than chasing each new optimization acronym.

## Common Mistakes I Would Avoid

- **Treating schema as a recommendation switch.** Describe what exists. Do not add awards, ratings, or experience you cannot support.
- **Adding content only to look active.** Publish when there is something useful to explain. Google's guidance favors original, helpful work over publishing volume for its own sake. [People-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- **Making every date look fresh.** A deployment is not automatically a revision to every article.
- **Trusting a file without inspecting its output.** A metadata export can be present while a child route still inherits the wrong URL.
- **Turning observations into growth claims.** A passing crawler check and an increase in traffic are different measurements.

## My Take

I still see SEO as the foundation. AEO gives me another way to ask whether the site explains my work clearly enough to be used as a source.

For this portfolio, the useful work was specific: correct the canonicals, complete the sitemap, connect the existing identity information, restore the missing writing, and test the HTML. The next step is measuring what happens after deployment, then writing more about things I have actually built.

## Resources

- [Google: Optimizing for generative AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [OpenAI: Search and training crawlers](https://developers.openai.com/api/docs/bots)
- [Google: Building a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: Robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Google: Structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
- [Next.js: Metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Next.js: JSON-LD](https://nextjs.org/docs/app/guides/json-ld)

*Technical checks and references reviewed on December 18, 2026. Product images are credited to Google and linked to their original announcements. They do not show this portfolio's search performance.*
