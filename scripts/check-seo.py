import os, re, urllib.request, urllib.error, xml.etree.ElementTree as ET, json
from html.parser import HTMLParser
from pathlib import Path
class Page(HTMLParser):
 def __init__(self):
  super().__init__(); self.meta={}; self.canonical=[]; self.scripts=[]; self.active=False; self.buf=''; self.links=[]; self.alts=[]
 def handle_starttag(self,t,a):
  a=dict(a)
  if t=='meta': self.meta[a.get('name',a.get('property'))]=a.get('content','')
  if t=='link' and a.get('rel')=='canonical': self.canonical.append(a.get('href'))
  if t=='script' and a.get('type')=='application/ld+json': self.active=True; self.buf=''
  if t=='a': self.links.append(a.get('href',''))
  if t=='img' and 'alt' not in a: self.alts.append(a.get('src'))
 def handle_data(self,d):
  if self.active:self.buf+=d
 def handle_endtag(self,t):
  if t=='script' and self.active: self.scripts.append(json.loads(self.buf));self.active=False
base=os.environ.get('SEO_TEST_BASE_URL', 'http://localhost:3100').rstrip('/')
def get(p):return urllib.request.urlopen(base+p)
robots=get('/robots.txt').read().decode(); assert 'Allow: /' in robots and 'Sitemap: https://sahilcodex.vercel.app/sitemap.xml' in robots
xml=get('/sitemap.xml').read(); tree=ET.fromstring(xml); ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[e.text for e in tree.findall('s:url/s:loc',ns)]
assert len(urls)==len(set(urls)), 'Duplicate sitemap URLs'
# Derive expected routes from source so adding a post cannot bypass coverage.
expected_paths=set()
for page in Path('app').rglob('page.tsx'):
 parts=page.relative_to('app').parts[:-1]
 if not any('[' in part for part in parts):
  expected_paths.add('/'+'/'.join(parts) if parts else '')
for folder, route in [('blog', 'blogs'), ('projects', 'projects')]:
 for post in Path('src/data', folder).glob('*.md'):
  if not re.search(r'^isPublished:\s*false\s*$', post.read_text(), re.M):
   expected_paths.add(f'/{route}/{post.stem}')
assert set(urls)=={f'https://sahilcodex.vercel.app{path}' for path in expected_paths}, 'Sitemap does not match public source routes'
results=[]
for url in urls:
 path=url.removeprefix('https://sahilcodex.vercel.app') or '/'
 r=get(path); p=Page();p.feed(r.read().decode()); assert r.status==200
 assert p.canonical==[url], (path,p.canonical)
 for key in ['description','og:title','og:description','og:url','og:image','twitter:title','twitter:description','twitter:image']: assert p.meta.get(key),(path,key)
 assert 'noindex' not in p.meta.get('robots',''); assert not p.alts,(path,p.alts)
 graph=[node for doc in p.scripts for node in doc.get('@graph', [doc])]
 person=next(node for node in graph if node.get('@type')=='Person')
 assert person['@id']=='https://sahilcodex.vercel.app/#person'
 assert 'SahilCodex' in person['alternateName']
 for profile in ['https://github.com/sahilcodexx', 'https://x.com/sahilcodex', 'https://www.linkedin.com/in/sahil-singh-tech/']:
  assert profile in person['sameAs'], (path, profile)
 assert any(node.get('@type')=='WebSite' for node in graph), path
 for node in graph:
  for field in ['author', 'publisher']:
   entity=node.get(field)
   if isinstance(entity, dict) and entity.get('@type')=='Person':
    assert entity.get('@id')==person['@id'], (path, field)
 results.append({'path':path,'status':r.status,'jsonLdBlocks':len(p.scripts)})
for path in ['/does-not-exist','/blogs/does-not-exist','/projects/does-not-exist']:
 try:get(path);raise AssertionError(path)
 except urllib.error.HTTPError as e: assert e.code==404
assert get('/projects/').geturl()==base+'/projects'
assert get('/projects/imageeditorai').geturl()==base+'/projects/figart'
print(f'PASS: {len(urls)} URLs, metadata, canonicals, indexability, image alt presence, parseable JSON-LD; robots, sitemap, 404s and redirects.')
