"""Standard-library static validation. Run: python tests/validate.py"""
from html.parser import HTMLParser
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[1]

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.errors = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            if a['id'] in self.ids: self.errors.append('Duplicate ID: '+a['id'])
            self.ids.add(a['id'])
        for key in ('src', 'href'):
            if a.get(key): self.links.append(a[key])
        if tag == 'img' and 'alt' not in a: self.errors.append('Image missing alt')
        if tag == 'button' and 'type' not in a: self.errors.append('Button missing type')
page = Page()
page.feed((ROOT/'index.html').read_text(encoding='utf-8'))
for ref in page.links:
    if ref.startswith('#'):
        if ref[1:] not in page.ids: page.errors.append('Missing section: '+ref)
    elif not re.match(r'^(?:https?:|data:|mailto:|tel:)', ref):
        if not (ROOT/ref).is_file(): page.errors.append('Missing file: '+ref)
for css in (ROOT/'css').glob('*.css'):
    for url in re.findall(r"""url\(['"]?([^)'"]+)['"]?\)""",css.read_text(encoding='utf-8')):
        if not url.startswith(('data:', 'http:', 'https:')) and not (css.parent/url).is_file():
            page.errors.append('Missing CSS asset: '+url)
js=(ROOT/'js/app.js').read_text(encoding='utf-8')
for id_ in re.findall(r"\$\('#([\w-]+)'\)",js):
    if id_ not in page.ids: page.errors.append('Missing JS target: '+id_)
for id_ in re.findall(r"\{id:'([\w-]+)'",js):
    for suffix in ('.webp','-thumb.webp'):
        if not (ROOT/'assets/images'/(id_+suffix)).is_file(): page.errors.append('Missing gallery asset: '+id_+suffix)
if not (ROOT/'assets/video/cosmic-motion.mp4').is_file(): page.errors.append('Missing film')
if page.errors:
    raise SystemExit('\n'.join(page.errors))
print('PASS: HTML identifiers, section links, local assets, image alt attributes and JavaScript references.')
