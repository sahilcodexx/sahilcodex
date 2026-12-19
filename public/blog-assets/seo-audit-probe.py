"""Small initial-HTML probe plus deliberately broken audit fixtures.
Python standard library only. Not a browser, index checker, or AI crawler emulator.
"""
import argparse
import json
from html.parser import HTMLParser
from urllib.request import urlopen


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0
        self.in_json = False
        self.buffer = ''
        self.text = []
        self.canonicals = []
        self.graph = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in {'script', 'style', 'template'}:
            if tag == 'script' and not self.skip:
                self.in_json = attrs.get('type') == 'application/ld+json'
                self.buffer = ''
            self.skip += 1
        if tag == 'link' and not self.skip and attrs.get('rel') == 'canonical':
            self.canonicals.append(attrs.get('href'))

    def handle_endtag(self, tag):
        if tag == 'script' and self.in_json:
            try:
                data = json.loads(self.buffer)
                if isinstance(data, dict):
                    self.graph.extend(data.get('@graph', [data]))
            except (ValueError, TypeError):
                pass
            self.in_json = False
        if tag in {'script', 'style', 'template'}:
            self.skip = max(0, self.skip - 1)

    def handle_data(self, data):
        if self.in_json:
            self.buffer += data
        if not self.skip:
            self.text.append(data)


def inspect(html, status, canonical, excerpt, person_id):
    doc = Document()
    doc.feed(html)
    text = ' '.join(' '.join(doc.text).split())
    checks = {
        'http_200': status == 200,
        'canonical_matches': doc.canonicals == [canonical],
        'excerpt_in_text': ' '.join(excerpt.split()) in text,
        'person_present': any(isinstance(n, dict) and n.get('@type') == 'Person'
                              and n.get('@id') == person_id for n in doc.graph),
    }
    return {'checks': checks, 'pass': all(checks.values())}


def self_test():
    url = 'https://example.com/blogs/example'
    person_id = 'https://example.com/#person'
    excerpt = 'This paragraph must be available in article text.'
    person = {'@type': 'Person', '@id': person_id}
    website = {'@type': 'WebSite', 'url': 'https://example.com'}
    def page(canonical, body, graph):
        return (f'<link rel="canonical" href="{canonical}">' + body +
                '<script type="application/ld+json">' + json.dumps({'@graph': graph}) + '</script>')
    fixtures = {
        'healthy': page(url, f'<p>{excerpt}</p>', [person, website]),
        'payload_only': page(url, '<script>' + json.dumps({'text': excerpt}) + '</script>', [person, website]),
        'wrong_canonical': page('https://example.com', f'<p>{excerpt}</p>', [person, website]),
        'identity_missing': page(url, f'<p>{excerpt}</p>', [website]),
    }
    results = []
    for name, html in fixtures.items():
        doc = Document()
        doc.feed(html)
        # Deliberately weak policy: presence instead of correctness or extraction.
        weak = bool(excerpt in html and doc.canonicals and doc.graph)
        strict = inspect(html, 200, url, excerpt, person_id)
        assert weak
        assert strict['pass'] == (name == 'healthy')
        results.append({'fixture': name, 'weak_pass': weak, **strict})
    return {'scope': 'four synthetic fixtures; not a crawler benchmark', 'results': results}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', nargs='?')
    parser.add_argument('--self-test', action='store_true')
    parser.add_argument('--canonical')
    parser.add_argument('--excerpt')
    parser.add_argument('--person-id')
    args = parser.parse_args()
    if args.self_test:
        print(json.dumps(self_test(), indent=2))
        return
    if not all([args.url, args.canonical, args.excerpt, args.person_id]):
        parser.error('URL, --canonical, --excerpt and --person-id are required')
    with urlopen(args.url, timeout=20) as response:
        result = inspect(response.read().decode('utf-8'), response.status,
                         args.canonical, args.excerpt, args.person_id)
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result['pass'] else 1)


if __name__ == '__main__':
    main()
