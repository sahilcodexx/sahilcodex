---
title: 'SEO vs AEO in 2026'
description: 'SEO vs AEO beyond checklists: broken-page experiments, a downloadable HTML probe, claim-level citation review, and a practical measurement protocol.'
image: '/blogimage/google-ai-mode-search.webp'
compactTitle: true
tags: ['SEO', 'AEO', 'Next.js', 'Web Development']
date: '2026-12-18'
dateModified: '2026-12-19'
isPublished: true
---

# SEO vs AEO in 2026

I wanted my portfolio to show up when someone searched for my work. Then I started thinking about the other version of that question: what happens when someone asks an AI assistant who SahilCodex is, instead of opening my website? That sent me back through my own Next.js code. The interesting part was how much of the work was still ordinary web development.

The harder question is what happens after the page becomes accessible. A crawler can fetch my site and an assistant can still describe the wrong project, use an old source, or never mention the portfolio at all. Adding a sitemap does not explain any of those outcomes.

I want to separate the parts we can test in our own app from the decisions made by a search system we do not control. The audit and the controlled HTML experiment below have been run. The cross-platform citation evaluation is a proposed next experiment; I have not collected those results.

*Cover image: Google, from [A closer look inside AI Mode](https://blog.google/products-and-platforms/products/search/ai-mode-development/), June 2025. The interface shown is a product illustration from that announcement; current interfaces can differ.*

## 1. The Failure Happens Before the Citation

SEO means search engine optimization. AEO means answer engine optimization; GEO is another term used around generative search visibility. The terminology matters less to me than identifying where the page stopped being useful.

I use this sequence as a debugging model, not a description of every vendor's internal architecture:

```text
Discovered → fetched → usable content extracted
           → candidate source for a question
           → supports a claim → may receive a citation
```

Some systems fetch pages directly. Others rely on search indexes. A generated answer can combine several sources. There is no reason to assume a single universal pipeline or a public ranking formula.

| Failure | Concrete portfolio example | What I can investigate |
| --- | --- | --- |
| Discovery | A project exists but no ordinary page links to it | Inbound anchors and sitemap inclusion |
| Access | The URL works for me but receives a challenge elsewhere | Status, headers, hosting logs, verified crawler requests |
| Extraction | The introduction exists only inside a script payload | Visible text in initial HTML and rendered DOM |
| Relevance | A React question retrieves a general profile instead of the implementation | Whether the project page actually answers that question |
| Identity | A source describes a different developer with the same name | Profile links, handles, author references, consistent facts |
| Support | The answer says a planned tool is already available | Whether the cited page supports that exact claim |

A `200` response only answers part of the access question. A valid Person graph only describes identity. Neither is evidence that a particular system selected the page for a particular answer.

Google describes grounding through search and query fan-out: one question can produce several related searches. That makes a single keyword-position check incomplete for understanding an AI answer. This is documented Google behavior, not proof that another platform uses the same implementation. [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

For a question like “what has SahilCodex built with React?”, I would inspect whether the answer cites a project that actually uses React, rather than treating any mention of my name as success. A biography and a project case study serve different questions.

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

The bug was inheritance, not a missing title. A root-level canonical looked reasonable on the homepage, then became the wrong default for several unrelated documents.

The assertion I want is not “a canonical exists.” It is “this document has exactly one canonical, and it equals the preferred URL for this document.” Those are different tests:

```python
# A homepage canonical is valid HTML, but wrong for this article.
expected = 'https://sahilcodex.vercel.app/blogs/seo-vs-aeo-2026'
assert document.canonicals == [expected]
```

That assertion catches both an inherited homepage URL and duplicate canonical elements. It does not tell us which canonical Google eventually selects. That needs a separate observation in Search Console.

For this app, route metadata reads the title and description from the Markdown frontmatter. The root layout supplies the base URL and title template; each article supplies its own canonical and sharing fields. Inspect the emitted result rather than assuming the object merge produced what you intended. [Next.js metadata reference](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)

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

## 8. Test Extraction, Not Just Whether a String Exists

There is a trap in checking server HTML with `curl | grep`. A sentence can appear in Next.js's serialized data without appearing as readable article text. That is especially relevant when the thing being checked is the missing LazyVim introduction.

I would check three representations separately:

1. The Markdown source: what I wrote.
2. Text and structured data in the initial HTML: what a direct fetch exposes.
3. The hydrated DOM: what the browser eventually presents.

Google documents crawling, rendering, and indexing as separate phases for JavaScript pages. That does not mean every assistant executes the same JavaScript or waits for the same content. [Google's JavaScript SEO documentation](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)

Here is a small diagnostic for the second representation. It deliberately ignores script, style, and template contents instead of searching the entire response as a string:

```python
import json
import sys
import urllib.request
from html.parser import HTMLParser

class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hidden = 0
        self.text = []
        self.links = []
        self.canonicals = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {"script", "style", "template"}:
            self.hidden += 1
        if tag == "a" and not self.hidden:
            self.links.append(attrs.get("href", ""))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))

    def handle_endtag(self, tag):
        if tag in {"script", "style", "template"}:
            self.hidden = max(0, self.hidden - 1)

    def handle_data(self, data):
        if not self.hidden:
            self.text.append(data)

request = urllib.request.Request(sys.argv[1])
with urllib.request.urlopen(request, timeout=20) as response:
    status = response.status
    headers = response.headers
    html = response.read().decode("utf-8")

doc = Document()
doc.feed(html)
print(json.dumps({
    "status": status,
    "x_robots_tag": headers.get("X-Robots-Tag"),
    "canonicals": doc.canonicals,
    "links": doc.links,
    "text": " ".join(" ".join(doc.text).split()),
}, indent=2))
```

Save it as `inspect_page.py` and run it against the URL you want to inspect. The script reads public pages; it does not submit forms or execute page JavaScript.

It is not a browser visibility detector. CSS-hidden navigation may still be included, and it cannot establish indexing or citation eligibility. For an article, I would search the output for an exact paragraph, then compare it with the browser DOM and the source file. Inspect response headers as well as meta robots tags; this small script reports the header, while the repository's fuller validator checks the metadata.

The missing introduction and the JSON-LD delivery issue were useful because each had a testable before/after condition. “Make the site more AI-friendly” did not.

### A Small Experiment: Can the Audit Detect a Broken Page?

I made four small HTML fixtures to test that question. They are controlled examples, not a sample of search engines or a measurement of how often these failures occur on the web.

Every fixture returns the same simulated `200` status. Every fixture contains the target sentence somewhere in its HTML, a canonical link, and parseable JSON-LD. That makes them pass a deliberately weak presence-only check.

Then I checked three contracts: the sentence must exist outside script/style/template payloads, the canonical must match the expected article URL, and the expected Person identifier must exist in the graph.

| Fixture | What I deliberately changed | Presence-only check | Contract checks |
| --- | --- | --- | --- |
| Healthy control | Nothing | Pass | Pass |
| Payload-only paragraph | Moved the target sentence into a script | Pass | Fails text extraction |
| Wrong canonical | Pointed the article canonical at the homepage | Pass | Fails canonical equality |
| Missing identity | Kept valid WebSite JSON-LD but removed Person | Pass | Fails identity presence |

Those are actual outputs from the fixture run. All three intentionally broken cases passed the weak check; none passed the stronger one. The healthy control passed both. This demonstrates the chosen assertions, not a universal false-positive rate or an improvement in AI citations.

The useful part is that you can change the fixtures and try to break the test yourself. If you remove an assertion, which bad document starts passing again?

[Download the complete Python probe](/blog-assets/seo-audit-probe.py) and [inspect the saved fixture output](/blog-assets/seo-audit-fixture-results.json). It uses the standard library and includes the fixtures, parser, and command-line entry point.

```bash
python seo-audit-probe.py --self-test

python seo-audit-probe.py \
  https://sahilcodex.vercel.app/blogs/seo-vs-aeo-2026 \
  --canonical https://sahilcodex.vercel.app/blogs/seo-vs-aeo-2026 \
  --person-id 'https://sahilcodex.vercel.app/#person' \
  --excerpt 'I wanted my portfolio to show up when someone searched for my work.'
```

The second command inspects whichever version is deployed at that URL. A local build can be tested by replacing only the fetch URL with its localhost address; the expected canonical and identity still use the public origin.

Passing these checks is deliberately narrower than an SEO audit. The probe does not evaluate robots policies, meta robots, redirects, CSS visibility, external references, or indexing. It follows redirects through Python's HTTP client, so inspect the redirect chain separately when diagnosing URL variations. It also cannot prove that an author claim is true just because the expected Person ID is present.

That last limitation matters: a schema assertion checks our document contract, not somebody else's identity verification process.

## 9. A Citation Is Not Automatically Evidence

Suppose an assistant says that a project supports offline transcription and cites the portfolio. I would open the cited URL and ask whether the page actually supports that statement, and whether it describes a plan or a shipped feature.

Those are different errors:

- **Wrong identity:** the answer refers to another Sahil Singh.
- **Wrong project:** it attributes one project's functionality to another.
- **Wrong status:** it presents a planned feature as available today.
- **Unsupported claim:** the cited page does not establish the statement at all.
- **Stale claim:** the source was once accurate but no longer describes the current project.

The planned Linux dictation project is a useful boundary case. A mention is not helpful if the answer invents a release or sends someone to a demo that does not exist. I would rather receive an accurate answer about a plan than an enthusiastic recommendation built on the wrong status.

### Review the Claim, Its Status, and Its Source Separately

For the Linux dictation project, I would write down a reference record before evaluating answers:

```json
{
  "project": "Linux Dictation",
  "source": "/projects/linux-dictation",
  "status": "planning",
  "available_demo": false,
  "local_transcription": "planned",
  "model_choice": "not yet selected"
}
```

Those values come from the existing project page. The page says it is in planning and that model choice still needs evaluation. The record is not a new product spec or an assertion that the planned behavior already works.

Now compare two hypothetical answer claims:

| Hypothetical claim | How I would mark it | Why |
| --- | --- | --- |
| “SahilCodex is planning a local Linux dictation app.” | Supported | Preserves the current status |
| “Download SahilCodex's offline dictation app, powered by a selected model.” | Unsupported | Invents availability and a model decision |

Both answers could include the same correct URL. Counting the URL alone would hide the difference.

A record like this also makes maintenance explicit. If the app ships later, update the reference record and retain the old one with its observation date. Otherwise an evaluation can punish a correct new answer for disagreeing with an outdated answer key.

This changes what I want from a case study. Technologies alone are weak evidence for questions about behavior. A useful explanation connects a decision to the code, states the limitation, and points to a demo or repository where that claim can be inspected.

I would keep those facts close together in the article instead of relying on someone reading the homepage first. That is my editorial choice for making a passage understandable on its own, not a claim about a preferred chunk size or token count inside an undisclosed retrieval system.

A descriptive meta description does not replace that passage either. Google says snippets can come from page content and can vary with the query. [Google's snippet documentation](https://developers.google.com/search/docs/appearance/snippet)

## 10. The Experiment I Would Actually Run

Asking “Who is SahilCodex?” once mostly tests a branded lookup. It says little about discovery when someone does not already know my handle.

I would start with a small fixed query set, divided by intent:

| Bucket | Example question | What a useful answer would establish |
| --- | --- | --- |
| Branded | Who is SahilCodex? | Correct identity and portfolio URL |
| Project-specific | What is the status of SahilCodex's Linux dictation project? | Planned status without an invented release |
| Technical | How can a Next.js article lose its opening paragraph? | Relevant explanation, whether or not it cites my post |
| Comparative | Is AEO separate from SEO for a developer portfolio? | Supported distinctions rather than a product pitch |

These are proposed test prompts, not evidence that these queries have search volume or that my page deserves to appear for them.

### Keep the Conditions in the Record

For each run I would save the exact prompt, date, service, model label when exposed, search setting, language, region when known, answer text, citations, and the pages those citations resolve to. If the platform does not expose a setting, record it as unknown rather than guessing.

Use fresh conversations for repeated samples so earlier messages do not supply the answer. Run the same prompts on separate occasions. A model label and a prompt alone are not enough to make the experiment perfectly reproducible: the provider can change retrieval, indexes, and serving behavior.

This is a proposed record format, not a row of actual results:

```json
{
  "query_id": "project-status-01",
  "service": null,
  "model_label": null,
  "search_enabled": null,
  "checked_at": null,
  "answer_saved_at": null,
  "citation_urls": [],
  "identity_correct": null,
  "project_status_correct": null,
  "claim_support_notes": null
}
```

### Separate Coverage from Correctness

For a defined sample, I could report the fraction of answers that link to the portfolio. I would report the numerator and denominator alongside it. I would separately review factual correctness and whether each citation supports the associated claim.

That prevents a misleading result where mentions increase but answers become less accurate. An uncited answer might also be correct; correctness and attribution are separate observations.

I would not combine everything into a weighted “AEO score.” I have no validated reason to decide that a branded mention is worth twice as much as an accurately supported project citation.

### Count the Right Denominator

Suppose I get several answers to the same question. Before calculating anything, I would define what counts as a run and what counts as a supported citation:

```text
Portfolio citation coverage:
  completed answers with at least one portfolio citation
  / all completed answers in this query bucket

Reviewed citation support:
  supported claim–source pairs
  / all claim–source pairs actually reviewed

Correct project status:
  answers that correctly state the project's status
  / completed answers to the status question
```

These are operational definitions for this proposed experiment, not industry-standard metrics. I would keep errored or interrupted runs in the log and report their count separately instead of silently dropping inconvenient outcomes. If no answer completes or no citation is reviewed, the corresponding ratio is undefined, not zero.

There are two traps here. First, several citations attached to one answer do not create several independent answers. Second, repeating one prompt in one session does not give the same variety of evidence as testing different intents on separate days. I would show counts by query and date before presenting a pooled percentage.

If I change how I label “supported” halfway through, I need to re-review earlier observations or mark a new evaluation version. Otherwise the before/after comparison is partly measuring my changing rubric.

### Change One Thing, Then Be Careful About Causality

For an initial experiment, choose one intervention: for example, add a missing ordinary internal link. Record its deployment time, keep the query set fixed, and retain the same observation format before and after. Keep some questions out of the editing process as a check against writing only for the exact prompts being tested.

That still does not prove the link caused a later citation. Recrawling delays, new competing pages, model changes, and ordinary answer variation are all alternative explanations. This would be an observational portfolio experiment, not a randomized trial.

I have not collected this baseline yet. Until it exists, the honest result of the audit is a verified implementation, not an improvement in AI recommendations.

## 11. What That Means for 2027

My prediction is that the difficult part will be maintaining accurate evidence across the portfolio, repositories, and project websites. I do not have evidence for a coming universal AEO ranking factor or a date when assistants will replace search results.

The tradeoff I would make today is concrete: spend less time repeating a general bio, and more time documenting a real project decision with its limitations. Then test whether the pages are discoverable, whether the right passage is available, and whether an answer using it stays accurate.

If that does not improve anything measurable, I want the records to make that visible too.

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

- [Google: JavaScript crawling, rendering, and indexing](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google: Snippets and page content](https://developers.google.com/search/docs/appearance/snippet)

- [Google: Optimizing for generative AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [OpenAI: Search and training crawlers](https://developers.openai.com/api/docs/bots)
- [Google: Building a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: Robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Google: Structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
- [Next.js: Metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Next.js: JSON-LD](https://nextjs.org/docs/app/guides/json-ld)

*Published December 18, 2026; substantially revised December 19, 2026. Product images are credited to Google and linked to their original announcements. They do not show this portfolio's search performance.*
