# SEO and AI search maintenance record

## Current status — read this first

Repository: `/home/sahilcodex/Documents/portfolio/sahilcodex`. Public origin: `https://sahilcodex.vercel.app`.

The original audit below is historical. Its open introduction, navigation, and TypeScript findings were resolved in the approved follow-up. All four TypeScript errors are fixed. LazyVim's opening paragraph renders verbatim; About and Work are linked by the existing navigation. Markdown sources, visual design, animation, and interaction logic must remain preserved. Restore original author text only when authorized; do not write new marketing copy.

Already pushed to main:
- `93d0358`: sitemap, structured data, responsive image sizes, initial audit and validator.
- `8a5a2a6`: canonical and social metadata.
- `7c8ba55`: article introduction restoration, About/Work navigation, four TypeScript fixes.

The implementation and article revision history is recorded below. The owner has requested committing and pushing the latest revision. Check Git and Vercel deployment status before reporting which changes are live.

## Blog metadata and Neovim cross-link — December 23, 2026

Per owner approval, updated `app/blogs/page.tsx` metadata (`title`, `description`, Open Graph, and Twitter) to reflect existing Neovim and LazyVim coverage alongside React, Next.js, and frontend architecture. Added one forward link at the end of `src/data/blog/lazyvim.md` pointing to `/blogs/debugging-lazyvim-config` so the two Neovim articles link both ways; `lazyvim.md`'s existing text and opening paragraph remain untouched.

Executed and passed: `pnpm build` (40/40 static pages), `pnpm lint`, `pnpm exec tsc --noEmit --incremental false`, `SEO_TEST_BASE_URL=http://localhost:3137 python3 scripts/check-seo.py` (35/35 sitemap URLs), `git diff --check`, `/blogs` metadata checks (`title`, `description`, `og:title`, `twitter:title` include Neovim/LazyVim), and bidirectional links between `/blogs/lazyvim` and `/blogs/debugging-lazyvim-config`. The owner subsequently requested committing and pushing all pending changes to `main`; deployment status must be verified separately.

## Debugging a Real LazyVim Config article — December 23, 2026

Added a new technical article at `/blogs/debugging-lazyvim-config` (`src/data/blog/debugging-lazyvim-config.md`) and matching `src/config/blog/BlogCardData.tsx` entry without editing any existing Markdown source (including `src/data/blog/lazyvim.md`). Followed the owner's request for a stronger cover image and the default blog UI: omitted `compactTitle` so the H1 uses the default `text-3xl md:max-w-md` classes, removed the inline cover caption from the opening, and placed full image/artwork attribution in References.

Assets added:
- `public/blogimage/lazyvim-under-the-hood.png` (1200×630 PNG, 153 KB): dark grid cover composited at 2× from the official [Neovim mark](https://commons.wikimedia.org/wiki/File:Neovim-mark.svg) (Jason Long, CC BY 3.0) and [LazyVim icon](https://www.lazyvim.org/img/icon-dark.svg). Replaced the earlier `snacks.nvim` preview cover per owner feedback.
- `public/blogimage/lazyvim-dashboard-readme.png` (896×620 PNG, 23 KB): unchanged inline screenshot from `https://user-images.githubusercontent.com/292349/211285846-0b7bb3bf-0462-4029-b64c-4ee1d037fc1c.png` (`LazyVim/LazyVim` README), explicitly labeled as an upstream capture.
- `public/blogimage/kanagawa-nvim-preview.png` (4800×3360 PNG, 2.1 MB): unchanged inline preview from `https://user-images.githubusercontent.com/36300441/222913073-22b95f11-8c08-4b2b-867c-19072c921de1.png` (`rebelot/kanagawa.nvim` README), explicitly labeled as an upstream preview.
- `public/blog-assets/lazyvim-audit.lua` (80 lines): read-only Neovim audit script inspecting resolved `lazy.core.config.plugins`, eager colorschemes, `lazy = false` merged triggers, and `$VIMRUNTIME/plugin` mismatches.
- `public/blog-assets/lazyvim-audit-output.json` (44 lines): exact JSON output captured read-only from the owner's `~/.config/nvim` (Neovim `0.13.0+v0.13.0`, LazyVim `16.0.1`). The article's inline JSON excerpt matches every shown key identically, omitting only `loaded_plugins` for readability.

All technical claims, plugin-spec comparisons, and matched 20-trial interleaved headless `--startuptime` results (`checker = { enabled = true, notify = false }` across all three variants) were reproduced read-only without modifying `~/.config/nvim`. Interactive TUI startup, LSP attach latency, and cold-cache distributions are explicitly noted as unmeasured.

Executed and passed: `pnpm build` (40/40 static pages), `pnpm lint`, `pnpm exec tsc --noEmit --incremental false`, `SEO_TEST_BASE_URL=http://localhost:3134 python3 scripts/check-seo.py` (35/35 sitemap URLs, canonicals, metadata, JSON-LD, robots, 404s, redirects), byte comparison of all 5 served assets, Next.js `/_next/image` HTTP 200 for all 3 images, inbound links from `/` and `/blogs`, single H1 with default `text-3xl md:max-w-md` classes, 4 styled tables, exact inline JSON subset match, `BlogPosting` metadata (`datePublished: 2026-12-23`, `/#person` author/publisher), `lua` `loadfile` syntax check, and visual inspection of headless Brave screenshots for `/blogs/debugging-lazyvim-config` (desktop 1280×1000, mobile 375×812) and `/blogs` (1280×900). The owner subsequently requested committing and pushing these changes to `main`; deployment status must be verified separately.

## Final verification and commit preparation — December 20, 2026

Owner requested all pending changes be committed in four to five commits and pushed to main. This supersedes the earlier local-only status notes for filtering and Arowhisper. The final changes are prepared as four commits: project filtering, Arowhisper case study/image/data, card-image fit, and this maintenance record. Deployment remains a separate unverified step.

Fixed the cropped Arowhisper card screenshot using object-contain inside the existing h-52 slot, selected only for `/projects/arowhisper.png`. Other card images retain object-cover/object-top. Original screenshot and detail-page presentation remain unchanged.

Final production build, ESLint, standalone TypeScript, whitespace checks, and all 34 SEO routes passed. Production port 3132 browser checks passed for the loaded Arowhisper image with computed object-fit contain, unchanged cover fit on Aro Music, technology/status/search combinations, Back/Forward, reset/order, empty/unknown values, live-beta development status, URL parameter/hash preservation, keyboard menu, and 320px/375px layouts. The planning filter now correctly returns no projects because Linux Dictation is completed. No desktop Arowhisper hardware tests or deployment verification were performed.

## Arowhisper project image — December 20, 2026 (local, not pushed)

Owner supplied `/home/sahilcodex/Downloads/arowisperimg`, inspected as a 4132×2452 PNG screenshot of Arowhisper's speech-model dashboard. Copied unchanged to `public/projects/arowhisper.png`; no crop, conversion, or generated replacement. Added the image to the project's existing Markdown frontmatter and static card entry, with actual source dimensions and contextual alt text in the static entry. Renamed the project title to Arowhisper to match the actual application; retained `/projects/linux-dictation` and the case-study body. Existing homepage, projects listing, detail-page image/zoom, social metadata, and structured data reuse these fields; no UI component or styling changes.

Executed and passed: `pnpm build`, `pnpm lint`, `pnpm exec tsc --noEmit --incremental false`, all 34 routes via `SEO_TEST_BASE_URL=http://localhost:3131 python3 scripts/check-seo.py`, and `git diff --check`. Targeted HTTP/HTML checks verified the copied and served PNG matches the original byte for byte, image markup on homepage/list/detail, Arowhisper H1 and Open Graph title, social/CreativeWork image URLs, and HTTP 200 from Next image optimization. No fresh browser visual/zoom test was run. No commit, push, or deployment performed.

## Linux Dictation implementation case study — December 20, 2026 (local, not pushed)

The owner explicitly requested a detailed update of the Linux Dictation project using the completed application code. Inspected `/home/sahilcodex/Documents/arowhisper`: Cargo dependencies, README, shared speech state/worker, capture/resampling/VAD, destination selection/paste, settings defaults, cleanup dispatch/fallback, history, packaging documentation, and the local AppImage artifact. This is a source-grounded documentation update, not a fresh runtime verification of the desktop application.

Updated `src/data/projects/linux-dictation.md` to identify Arowhisper, document the workflow and module boundaries, microphone handling, local CPU recognition, streaming differences, model management, Niri/X11 paste, manual-copy fallback on other Wayland compositors, cleanup choices, privacy, history, packaging, and validation limits. Preserved the original problem statement and `/projects/linux-dictation` route. Development status is completed per the owner's report; `isLive` remains false. Removed the unsupported Upcoming timeline, added the actual documentation revision date, and did not invent release dates or benchmarks.

Synced only the Linux entry in `src/config/projects/ProjectCardData.tsx`. Homepage/project-list data mapping now falls back to the existing static status label for non-planning entries; Linux is the only static entry with one, so it displays Completed instead of incorrectly falling back to Building or Live. No styling, card component, layout, dependency, or filter behavior changes were made for this update. Previous uncommitted filter work is retained.

The configured GitHub remote returned HTTP 404 to an unauthenticated public request, so no public repository or download link was added. The local AppImage is documented as a testing artifact; no current-code artifact equivalence or public distribution claim is made. Desktop hardware tests and the Arowhisper Rust test suite were not run for this portfolio documentation change.

Related project/article links were investigated but not implemented. Figart ↔ React state management and Bookmrk ↔ App Router are reasonable topic connections, not claims that the introductory articles document those projects' exact implementations. No strong current article matches Arowhisper's native audio/compositor implementation. Any future related-content block should use explicit curated slugs and ordinary server-rendered anchors, reuse existing typography, and avoid automatic keyword matching or edits to article bodies. The older SEO/AEO article's planned Linux Dictation example describes its earlier state; that article was left unchanged during this project-only update.

Executed: `pnpm build`, `pnpm lint`, `pnpm exec tsc --noEmit --incremental false`, `SEO_TEST_BASE_URL=http://localhost:3130 python3 scripts/check-seo.py`, targeted HTML/sitemap checks, and `git diff --check` all passed. The SEO validator covered all 34 URLs, metadata, canonicals, JSON-LD, robots, sitemap, 404s, and redirects. Targeted checks verified all detailed sections in visible HTML, one H1, the Completed label and Arowhisper subheading on homepage/project cards, normal project/About/Work anchors, the genuine 2026-12-20 sitemap revision, no unverified repository link, and no edits to other Markdown sources. HTTP checks against a filtered URL verify server HTML, not a fresh browser interaction run. Changes are local and uncommitted; no deployment is claimed.

## Project filtering — December 20, 2026 (local, not pushed)

Owner approved technology and development-status filtering on `/projects`, combined with the existing text search, shareable selections, result count, reset, and empty state. Changes are limited to `app/projects/page.tsx` and `src/components/projects/ProjectList.tsx`, plus this maintenance record. Project Markdown, cards, descriptions, badges, order, and live-availability flags are unchanged.

The server now passes the existing raw development status separately from live availability. Aro Music therefore remains in the In development filter even though its beta is live. Technologies come from project data; status labels map completed / in-progress / planning to Completed / In development / Upcoming. One selection per filter; filters combine with search using AND. Unknown technology/status values safely fall back to All and can be cleared.

URL keys are `tech`, `status`, and `q`. Select/reset operations use native history pushState; typing uses replaceState to avoid a history entry per keystroke. Next.js useSearchParams reflects URL state and Back/Forward. The component uses the existing Radix dropdown radio UI and original quiet Button styling. A Suspense fallback renders the complete project list for static initial HTML, then URL selections apply during hydration. No dependencies were added.

SEO: existing `/projects` metadata and canonical are retained for filtered URLs; no query combinations were added to the sitemap. HTTP checks verified exactly one canonical pointing to `/projects` and initial HTML anchors to all ten projects on unfiltered and three filtered URLs. Existing global ScrollToTop strips hashes on initial page loads; this behavior was preserved. Filter updates retain unrelated query parameters and any hash present after hydration.

Executed checks: production build, ESLint, standalone TypeScript, whitespace checks, and all 34 sitemap/metadata routes passed. Browser checks passed for technology/status AND filtering, search combined with filters, direct URLs, Back/Forward, reset restoring original order, no-match/reset, planning status, live-beta/in-development distinction, unknown values, tracking-parameter/hash preservation during updates, keyboard menu opening/Escape, and no horizontal overflow at 320px/375px. Light and dark screenshots were inspected. Final production verification used port 3126. Changes remain uncommitted and undeployed.

## Reproducible value pass — December 19, 2026

The owner requested substantially more original value beyond common SEO advice. Expanded the article to about 4,600 words including code, cut generic metadata boilerplate, and added a runnable controlled experiment rather than invented AI-search results.

Added `public/blog-assets/seo-audit-probe.py` (standard library only) and `public/blog-assets/seo-audit-fixture-results.json`. Four synthetic HTML fixtures isolate a healthy control, script-payload-only paragraph, wrong canonical, and missing Person graph. All four pass a deliberately weak presence-only policy; the three deliberately broken fixtures fail the corresponding contract checks. These are actual deterministic local outputs, explicitly not real search-engine measurements, a universal error rate, or evidence of AI citation improvement. The article links to the downloadable source and saved output, explains limitations, and gives commands to reproduce the fixtures and inspect a deployed or local page.

Also added a claim/status review grounded in the existing Linux Dictation project (planning, no live demo, model choice unevaluated), hypothetical supported/unsupported answer examples clearly labelled as such, explicit metric denominators, treatment of errored runs and undefined ratios, correlated samples, versioned evaluation rubrics, and causal limits. No project content was edited. The proposed cross-platform AI citation study remains unrun.

Executed: production build, lint, standalone TypeScript, all 34 sitemap/metadata checks, Python and JSON fenced-example parsing, exact fixture-output reproduction, successful probe against the local production article, byte comparison of served downloads against local assets, one H1, styled table markup, source/result links, and whitespace checks. All passed. Other article Markdown files remain unchanged. Source images, button styling, and existing page layout were retained. The owner subsequently requested this pass be committed and pushed; deployment status must be verified separately.

## Article depth revision — December 19, 2026

The owner reported that readers found the new article too basic. Revised only the SEO/AEO article and its matching card description, retaining the route, title, sourced images, original publication date, and presentation. Added a genuine `dateModified: 2026-12-19` for this substantial revision.

Replaced the glossary-heavy opening with a failure model separating discovery, access, extraction, relevance, identity, and claim support. Replaced broad predictions with a proposed evaluation protocol: intent buckets, recorded conditions, repeated samples, held-out questions, citation support review, and limits on causal conclusions. Added a public-page HTML diagnostic that excludes script/style/template payloads, and concrete planned-versus-shipped project examples. Vendor-specific retrieval descriptions are attributed; the proposed pipeline and evaluation are explicitly the author's debugging model, not undisclosed platform facts. No ranking weights, traffic gains, experiment outcomes, or citation improvements were fabricated.

Validation: production build, ESLint, standalone TypeScript, all 34 sitemap URLs, and diff whitespace checks passed. Executed the embedded Python example against the local production article and tested that its parser excludes script/style/template contents. Verified unchanged publication date, updated revision date in BlogPosting, and no changes to other article Markdown files. Sources checked: Google AI search, JavaScript SEO and snippet guidance; OpenAI crawler documentation. The proposed citation experiment has not been run. The owner subsequently requested these revisions be committed and pushed; deployment status must be verified separately.

## SEO vs AEO article — December 18, 2026

The owner explicitly authorized drafting a new detailed article after reviewing the earlier SEO-vs-AEO topic, and then requested sourced Google images, a smaller title, and reuse of the existing Markdown table UI. This authorization applies to the new article; preserve the old articles' text and Markdown sources.

Local article: `/blogs/seo-vs-aeo-2026`, titled **SEO vs AEO in 2026**. About 2,600 words including code examples. It follows the four existing articles' personal opening / practical sections / code / pitfalls / resources approach. It describes only audit work actually performed, distinguishes crawler access from indexing and citations, and labels the 2027 outlook as prediction. No traffic or AI-citation gains are claimed. The owner reviewed the presentation and explicitly requested all pending work be committed and pushed. Vercel deployment status must be checked separately after the push.

Files added:
- `src/data/blog/seo-vs-aeo-2026.md`: new article, with existing frontmatter conventions, source citations, internal links, and a real creation date of 2026-12-18.
- `public/blogimage/google-ai-mode-search.webp`: cover, 1200×675, downloaded unchanged from Google's original product image.
- `public/blogimage/google-ai-mode-chrome.webp`: inline product example, 1200×676, downloaded unchanged from Google's original product image.

Files updated for the article:
- `src/config/blog/BlogCardData.tsx`: matching entry for the existing command palette and article navigation. The homepage and listing already read Markdown automatically.
- `app/blogs/[slug]/page.tsx`: optional `compactTitle` frontmatter flag. The new article opts into 24px mobile / 28px desktop title text and full title width. Other articles retain their existing title styling.
- `src/components/blog/BlogComponent.tsx`: directly reuses the existing `ProjectComponents.table`, `thead`, `th`, and `td` handlers, including the horizontal-scroll wrapper, borders, and spacing. No separate table design or extra dependency. Existing code, list, image, and heading renderers remain in use. This intentionally improves table presentation in older blogs without editing their content.
- `scripts/check-seo.py`: compares sitemap URLs with the public source routes and Markdown posts instead of requiring exactly 33 URLs. The current expected total is 34. It still rejects duplicates and checks metadata and identity records on every sitemap page.

Image provenance (educational/editorial product examples; Google attribution and original announcement links appear in the article):
- Cover source page: https://blog.google/products-and-platforms/products/search/ai-mode-development/ (June 2025).
- Cover asset: https://storage.googleapis.com/gweb-uniblog-publish-prod/images/MeetAIMode_Inline.width-1200.format-webp.webp
- Inline source page: https://blog.google/products-and-platforms/products/search/ai-mode-chrome/ (April 2026).
- Inline asset: https://storage.googleapis.com/gweb-uniblog-publish-prod/images/AI_Mode_in_Chrome_-_Blog_header.width-1200.format-webp.webp
- Usage guidance consulted: https://about.google/brand-resource-center/guidance/ and https://partnermarketinghub.withgoogle.com/brands/google/branding-guidelines/how-to-show-googles-brand/ . These are Google product images, not public-domain stock assets; retain attribution and accurate context. They do not show results about this portfolio or imply Google's endorsement.
- Initial original explanatory illustrations and their generator were removed at the owner's request; do not restore them.

Executed verification on the final article/table implementation:
- `pnpm build`, `pnpm lint`, and `pnpm exec tsc --noEmit --incremental false`: PASS.
- Production server on port 3122 and `SEO_TEST_BASE_URL=http://localhost:3122 python scripts/check-seo.py`: PASS, all 34 URLs.
- Targeted HTML checks: PASS for one H1, exact opening paragraph, publication date, author identity, cover-image metadata, both image HTTP responses, and inbound links from homepage and blogs listing.
- Browser checks: PASS for both existing table-handler mappings and scroll wrappers, both sourced images loading in view, image zoom and Escape close, mobile layout, new title sizes (24px mobile / 28px desktop), and unchanged 30px title size on LazyVim.
- SHA-256 comparison: all 14 pre-existing Markdown files unchanged.
- `git diff --check`: PASS.

The new article uses existing canonical, Open Graph/Twitter, BlogPosting, WebPage, and breadcrumb implementations; no duplicate SEO layer was added. Search Console, actual indexing, crawler logs, AI citation results, and field performance remain manual checks after deployment. A raw desktop scrollWidth difference was also reproduced on the existing LazyVim article; global HTML/body overflow clipping already exists and was not changed for this article.

## AI search implementation and checks

Changes:
- `app/layout.tsx`: added existing SahilCodex aliases, X, and LinkedIn URLs to the site-wide Person graph. These facts already existed on About and visible profile links; no identity claims were invented.
- `app/blogs/[slug]/page.tsx` and `app/projects/[slug]/page.tsx`: connected authors and the article publisher to the existing `/#person` identifier.
- `app/layout.tsx` and `app/about/page.tsx`: replaced the JSON-LD use of Next Script with native script elements. An initial stronger HTML check found that the former only exposed this data through the Next.js script-loading payload. Native application/ld+json elements now exist in server HTML, as recommended by the installed Next.js JSON-LD guide. The theme initialization script stays unchanged.
- `scripts/check-seo.py`: now requires Person and WebSite records on all 33 pages, the existing aliases and profile URLs, and shared IDs on author/publisher records. The earlier script only parsed whatever JSON-LD it found; it did not require the root graph to be present.
- `AGENTS.md`: added a pointer to this maintenance record and the author's preservation constraints.

Executed on the final implementation:
- `pnpm build`: PASS.
- `pnpm lint`: PASS.
- `pnpm exec tsc --noEmit --incremental false`: PASS.
- `pnpm exec next start -p 3104` then `SEO_TEST_BASE_URL=http://localhost:3104 python scripts/check-seo.py`: PASS for all 33 pages, the identity graph, robots, sitemap, metadata, redirects, and 404s.
- `git diff -- src/data`: empty; no article or project Markdown modifications.
- `git diff --check`: PASS.

Live deployment sampling before these latest changes: `/`, `/about`, `/robots.txt`, and `/sitemap.xml` returned 200 for browser, Googlebot, and OAI-SearchBot user-agent headers (12 requests). No X-Robots-Tag or Vercel challenge header was observed. The wildcard robots policy allows crawling. These are requests from our environment with those headers, not verified crawler IPs; they do not establish actual crawling, indexing, AI citations, or every firewall rule. No robots policy or training preference was changed.

## Maintenance rules for future agents

1. Read this file and `AGENTS.md`, inspect the current Git diff, and read relevant installed `node_modules/next/dist/docs` before editing. Do not duplicate existing metadata, robots, sitemap, or identity graphs.
2. Preserve all visible copy, Markdown sources, style classes, layouts, animations, and interactions. Metadata must use facts already present. Ask before proposed content/UI changes unless already authorized.
3. Keep the canonical origin consistent through `src/lib/seo.ts`. Keep sitemap routes aligned with public pages. Use genuine explicit revision dates or omit lastmod; never use build time or project timeline as a modification date.
4. Keep Person identifiers consistent at `${siteUrl}/#person`. Use safe JSON-LD serialization and native script elements for structured data in initial HTML. Verify graph presence, not just JSON parsing.
5. Run build, lint, standalone TypeScript, and the SEO validator against a newly started final production build. Record commands, actual results, limitations, and deployment status here for every SEO/AEO change.
6. Do not add bot-specific allow rules when the wildcard already permits access. Search crawler access and model-training permission are separate decisions. Do not add hidden AI instructions, unsupported identity claims, or files presented as guaranteed ranking mechanisms.

## Manual next steps and measurement

- After deployment, rerun the validator against production: `SEO_TEST_BASE_URL=https://sahilcodex.vercel.app python scripts/check-seo.py`. Verify Vercel deployment status after pushing this change set.
- Search Console: verify ownership, submit sitemap.xml, inspect representative URLs, and review Google's selected canonical/indexing status. These account-level checks have not been performed.
- Profile/repository owners: link GitHub, LinkedIn, project READMEs, and real demo websites back to the portfolio or appropriate case study. Existing outward links were inspected; external profiles/READMEs were not edited and reciprocal links were not verified.
- Future author-written project additions can explain personal contribution, real decisions, limitations, source links, and reproducible results. No new portfolio copy was generated or added.
- Review mobile Core Web Vitals with real measurements before further performance changes. No real-user performance measurements were collected.
- For AI answer monitoring, record the date, service/model, whether web search was enabled, exact query, cited URLs, factual errors, and referrals where available. Start with “Who is SahilCodex?”, “What projects has SahilCodex built?”, and “What technologies does Sahil Singh use?”. No assistant citation/ranking baseline has been collected. Individual answers vary and are not a reliable ranking score.
- Actual crawler IP/firewall checks require hosting logs or authenticated settings; user-agent sampling alone is insufficient. No verified crawler logs or Vercel security settings were accessed.

Sources consulted:
- [OpenAI crawlers](https://developers.openai.com/api/docs/bots): OAI-SearchBot is for search; GPTBot training controls are separate. Access does not guarantee inclusion.
- [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): useful original information and accessible technical structure support AI search. No ranking or citation guarantees are made.
- Installed Next.js guide: `node_modules/next/dist/docs/01-app/02-guides/json-ld.md`.

## Historical initial audit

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
