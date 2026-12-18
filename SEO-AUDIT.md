What this repo does: This is a Next.js 16.3.2 App Router portfolio with server-rendered pages, client-side interactive components, ten Markdown projects, four Markdown articles, and nine component documentation pages. Appwrite stores contact messages; a server API supplies Spotify data. The assumed load is a public personal portfolio with occasional contact submissions, not a large publishing platform.

The inspection covered the route tree, metadata exports, root layout, Markdown loading and frontmatter, listing/detail rendering, navigation, image components, public asset inventory, API/integration flows, package/build/deployment configuration, and repository documentation. No test suite existed. Visible copy, Markdown files, styles, layouts, animations, and interaction logic were preserved.

## Must fix — addressed

1. **Component pages inherited the homepage canonical and social fields.**
   - **What this is:** Metadata identifies which URL represents each document.
   - **Problem:** Seven component pages lacked their own canonical; several inherited the homepage Twitter fields or lost Open Graph images through nested metadata replacement. Spotify documentation lacked page-specific social metadata.
   - **Fix:** Added route-specific canonicals and complete social fields using the existing titles, descriptions, and sharing image.
   - **If we skip it:** Search engines receive conflicting canonical signals, and shared links can describe the homepage instead of the component.

2. **The sitemap omitted eleven public pages and invented modification dates.** (`app/sitemap.ts`)
   - **What this is:** The sitemap lists the public canonical documents.
   - **Problem:** About, the components index, and nine documentation routes were missing. Every static page used build time as its modification time; project timelines were parsed as dates, with build-time fallbacks.
   - **Fix:** Included all 33 public pages. Dynamic project/article URLs come from Markdown. Only an explicit valid `dateModified` supplies lastmod; unknown dates are omitted. Explicitly unpublished entries are excluded.
   - **If we skip it:** Discovery is incomplete and Google sees unreliable update signals.

## Should fix — addressed

3. **Structured data contained unsupported assumptions and unsafe serialization.**
   - **What this is:** JSON-LD describes the site's people, documents, and projects in machine-readable form.
   - **Problem:** Every project was labelled a web software application, including a planned Linux tool and Android app. Article publication dates were also asserted as modification dates. Raw JSON serialization did not escape HTML opening characters.
   - **Fix:** Used CreativeWork for project records; retained existing Person, WebSite, AboutPage, and BlogPosting data. Added WebPage and BreadcrumbList records to detail pages. Removed assumed modification dates and escaped `<` during serialization.
   - **If we skip it:** Crawlers receive inaccurate project classifications; future embedded HTML-like data could terminate a script element.

4. **Featured detail images advertised no responsive source size.** (`src/components/projects/ZoomableImage.tsx`)
   - **What this is:** Next Image selects an image resource based on the rendered width.
   - **Problem:** Fill images defaulted to a full viewport assumption, despite a constrained content column.
   - **Fix:** Added a responsive sizes hint. Geometry, priority, zoom, and animation behavior are unchanged.
   - **If we skip it:** Wide-screen visitors can download unnecessarily large image resources.

## Should fix — manual decisions / outside the content-preserving changes

5. **The existing blog renderer deletes an opening paragraph.** (`app/blogs/[slug]/page.tsx`)
   - **What this is:** Rendering strips the first Markdown H1 and the next nonempty line.
   - **Problem:** For LazyVim this removes the author's opening paragraph, rather than merely deduplicating a heading.
   - **Fix:** Review that transformation with the author before restoring text. Left untouched because restoring it changes current visible content.
   - **If we skip it:** The source article's introduction remains absent from rendered HTML.

6. **About and work have weak internal discovery.** (`src/components/common/Navbar.tsx`, `src/components/common/CommandMany.tsx`)
   - **What this is:** Normal HTML links let crawlers follow routes.
   - **Problem:** About has no ordinary inbound navigation link; Work is exposed through command-palette actions rather than the main navigation. Projects, blogs, and component pages do have HTML link discovery.
   - **Fix:** Add author-approved visible links in a future UI change. Both routes are now in the sitemap.
   - **If we skip it:** Those pages depend more heavily on sitemap discovery and receive weaker internal link signals.

7. **Existing TypeScript errors are hidden by build configuration.** (`next.config.mjs`)
   - **What this is:** `ignoreBuildErrors: true` allows deployment despite type failures.
   - **Problem:** Standalone checking reports a missing `color` prop in the 404 page, an unsupported `contributions` prop on the homepage, and unknown `node.props` access in both Markdown renderers.
   - **Fix:** Resolve those four existing errors before removing the bypass. Left outside this SEO change to preserve component behavior.
   - **If we skip it:** A successful production build does not guarantee the project passes static type checking.

## Files

Created:
- `src/lib/seo.ts`: shared normalized canonical origin and safe JSON-LD serializer.
- `src/components/common/PageStructuredData.tsx`: detail-page WebPage and breadcrumb data.
- `scripts/check-seo.py`: dependency-free checks against a running production server.
- `SEO-AUDIT.md`: this report.

Modified:
- `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`.
- Existing metadata-bearing page files in about, blogs, bookmarks, components, contact, gear, projects, resume, and work (including all nine component documentation pages and both Markdown detail route files).
- `src/components/projects/ZoomableImage.tsx`.

No packages were added. Existing descriptions, titles, verification token, Person identity, social profiles, and shared image were reused. Existing robots allow public crawling. Next.js default trailing-slash normalization and the permanent imageeditorai → figart redirect were retained.

## Verification

Executed:
- `pnpm install --frozen-lockfile` — installed the locked dependencies.
- `pnpm build` — passed on final implementation, 33 public content URLs generated.
- `pnpm lint` — passed.
- `pnpm exec tsc --noEmit` — four existing errors, described above.
- `pnpm exec next start -p 3100` and `python scripts/check-seo.py` — passed.
- `git diff --check` — passed.
- Direct HTTPS requests to live robots.txt and sitemap.xml — both 200 before deployment.

Production-server checks verified all 33 sitemap URLs return 200; unique matching canonicals; nonempty descriptions and Open Graph/Twitter fields; absence of noindex; image alt attribute presence; parseable JSON-LD; robots sitemap reference; 404 responses for unknown root/blog/project paths; trailing-slash normalization; and the legacy project redirect. These are local production-build checks, not a claim that the changes are deployed.

JSON-LD was parsed on every page; the new graph types, IDs, breadcrumb positions, and existing article fields were inspected. External Google Rich Results Test / Schema Markup Validator acceptance was not tested. Person, WebSite, WebPage, BreadcrumbList, and CreativeWork do not promise rich-result eligibility. Not every image needs descriptive alt: decorative empty alt is valid. Markdown heading wording and hierarchy were not changed; articles/projects and embedded demos can contain additional H1s.

## Deployment and Google Search Console

1. Deploy this branch to Vercel through your normal workflow. Keep NEXT_PUBLIC_SITE_URL unset for the current default, or set it to `https://sahilcodex.vercel.app` (never a preview deployment URL).
2. Verify the existing Google HTML verification token belongs to your Search Console property; it was preserved.
3. Submit `https://sahilcodex.vercel.app/sitemap.xml` in Search Console. Inspect the homepage, one project, one article, and a component URL with the live URL test; request indexing for important pages.
4. Review Pages indexing reports and Google's selected canonical after recrawling. Use Rich Results Test for a blog URL and Schema Markup Validator for the wider graph.
5. Measure mobile Core Web Vitals with PageSpeed Insights and Search Console after deployment. No measured LCP, CLS, or INP improvement is claimed. Search Console access and indexing decisions are controlled by Google.

Verdict: The verified local production build has a sound crawl/index metadata foundation. Deploy it, submit the complete sitemap, and review the preserved content/navigation findings separately.

Not checked: Search Console ownership/index coverage, real-user Core Web Vitals, authenticated Appwrite writes, credential-backed Spotify/GitHub behavior, exhaustive browser interaction/visual regression testing, or every line of reusable UI/demo source. No guarantee of indexing or ranking is implied.
