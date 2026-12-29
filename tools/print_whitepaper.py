"""Create the tagged distribution PDF from Pandoc HTML. No page rasterization."""
import io
import json
from pathlib import Path

from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject

BUILD = Path(__file__).resolve().parents[1] / 'tmp' / 'publication'


def contents(reader):
    # Child outlines are nested lists. Only chapters appear on the contents page.
    return [(item.title, reader.get_destination_page_number(item) + 1)
            for item in reader.outline if not isinstance(item, list)]


def print_pdf():
    with sync_playwright() as engine:
        browser = engine.chromium.launch(channel='chrome', headless=True)
        page = browser.new_page()
        # Intercept a single synthetic origin so local fonts load under normal CORS rules.
        base = 'https://publication.invalid/'
        assets = {base + 'print.html': BUILD / 'print.html',
                  base + 'brand/ogop-cover-logo.png': BUILD.parents[1] / 'brand/ogop-cover-logo.png'}
        for weight in ('Regular', 'Bold'):
            name = f'fonts/SourceHanSansCN-{weight}.ttf'
            assets[base + name] = BUILD / name
        page.route('**/*', lambda route: route.fulfill(path=assets[route.request.url])
                   if route.request.url in assets else route.abort())
        page.goto(base + 'print.html')
        author = page.locator('meta[name="author"]').get_attribute('content')
        subject = page.locator('meta[name="subject"]').get_attribute('content')
        if not author or author != page.locator('header .author').text_content():
            raise ValueError('PDF author metadata and cover credit differ')
        page.emulate_media(media='print')
        page.evaluate("""async () => {
          const start = [...document.querySelectorAll('main strong')].find(el => el.textContent === 'English abstract.');
          for (let p = start.closest('p'); p && p.localName === 'p'; p = p.nextElementSibling)
            p.lang = 'en';
          await Promise.all([...document.images].map(image => image.decode()));
          await Promise.all([...document.fonts].map(font => font.load()));
          await document.fonts.ready;
          if ([...document.fonts].some(font => font.status !== 'loaded'))
            throw Error('Source Han fonts unavailable');
        }""")
        options = dict(prefer_css_page_size=True, print_background=True,
                       tagged=True, outline=True)
        toc = contents(PdfReader(io.BytesIO(page.pdf(**options))))
        labels = page.locator("nav a").all_text_contents()
        headings = page.locator("main h1, main h2, main h3").all_text_contents()
        tables = page.locator("main table").count()
        if not toc or len(toc) != len(labels) or labels != page.locator('main h1').all_text_contents():
            raise ValueError('Outline differs from contents')
        page.locator('nav a').evaluate_all(
            '(links, pages) => links.forEach((a, i) => a.dataset.page = pages[i])',
            [number for _, number in toc])
        reader = PdfReader(io.BytesIO(page.pdf(**options)))
        version = browser.version
        browser.close()

    if contents(reader) != toc or toc[0][1] != 3:
        raise ValueError(f'Contents pagination changed: {contents(reader)}')
    root = reader.root_object
    if (root.get('/Lang') != 'zh-CN' or not root['/MarkInfo']['/Marked']
            or not root['/StructTreeRoot']['/K']):
        raise ValueError('Missing tagged PDF structures or language')
    def roles(node):
        if hasattr(node, 'get_object'):
            node = node.get_object()
        if isinstance(node, list):
            for item in node:
                yield from roles(item)
        elif isinstance(node, dict):
            yield node.get('/S')
            yield from roles(node.get('/K'))

    tags = list(roles(root['/StructTreeRoot']))
    if (tags.count('/H1') != len(labels) or tags.count('/Table') != tables
            or not {'/P', '/Link', '/L', '/TH', '/TD', '/Figure'}.issubset(tags)):
        raise ValueError('Incomplete PDF tag tree')
    # Chromium can duplicate text runs in bookmarks at page breaks.
    # Keep the native linked destinations, but use the exact Pandoc titles.

    def fix_titles(items):
        for item in items:
            if isinstance(item, list):
                fix_titles(item)
            else:
                item.node[NameObject('/Title')] = TextStringObject(headings.pop(0))

    fix_titles(reader.outline)
    if headings:
        raise ValueError('Missing bookmarks')
    writer = PdfWriter(clone_from=reader)
    writer.add_metadata({'/Author': author, '/Subject': subject})
    writer.write(BUILD / 'tagged.pdf')
    (BUILD / 'print.json').write_text(json.dumps({
        'chrome': version, 'pages': len(reader.pages), 'chapters': len(toc),
        'language': root['/Lang'], 'contents_page': 2, 'tables': tables,
        'heading_tags': {key: tags.count(key) for key in ('/H1', '/H2', '/H3')}
    }), encoding='utf-8')


if __name__ == '__main__':
    print_pdf()
