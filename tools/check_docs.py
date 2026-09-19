"""Repository documentation checks; no network calls or protocol implementation."""
import argparse
import json
import re
import subprocess
import unicodedata
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASELINE = 'c5327ab07b969f57ca8661cd7830d1644396cd84'
WP = 'whitepaper/open-game-ownership-protocol-whitepaper.md'

def git_source(path, baseline):
    return subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{baseline}:{path}']).decode('utf-8')

def body_size(source):
    # Chinese text: count non-whitespace source characters, not word splitting.
    source = re.sub(r'\A---\n.*?\n---\n', '', source, flags=re.S)
    source = source.split('# 附录 ')[0]
    source = re.sub(r'\[([^\]]+)\]\([^\)]+\)', r'\1', source)
    source = re.sub(r'\[@[^\]]+\]', '', source)
    return len(re.sub(r'\s', '', source))

def walk(value):
    if isinstance(value, dict):
        yield value
        for child in value.values():
            yield from walk(child)
    elif isinstance(value, list):
        for child in value:
            yield from walk(child)

def inline_text(value):
    if isinstance(value, list):
        return ''.join(inline_text(x) for x in value)
    if isinstance(value, dict):
        kind, content = value.get('t'), value.get('c')
        if kind in ['Str']: return content
        if kind in ['Space', 'SoftBreak', 'LineBreak']: return ' '
        if kind in ['Code', 'Math']: return content[-1]
        if kind in ['Link', 'Image']: return inline_text(content[1])
        return inline_text(content)
    return ''

def slug(text):
    return ''.join(c for c in text.lower() if c in '-_' or not unicodedata.category(c).startswith(('P','S'))).replace(' ', '-')

def commerce_arithmetic_errors(commerce, plan):
    errors=[]
    match=re.search(r'<!-- arithmetic:smallest-unit -->(.*?)<!-- /arithmetic:smallest-unit -->',commerce,re.S)
    if not match:
        return ['Commerce smallest-unit arithmetic table markers are missing']
    rows=[]
    for line in match.group(1).splitlines():
        if not line.startswith('|') or re.match(r'^\|[-| ]+\|$',line):
            continue
        cells=[cell.strip() for cell in line.strip('|').split('|')]
        if cells and cells[0].isdigit():
            try:
                rows.append(tuple(int(cell) for cell in cells))
            except ValueError:
                errors.append('Commerce smallest-unit table contains a non-integer value: '+line)
    expected=[
        (80,100,1000,200,5000,8,2,40,8),
        (20,100,1000,200,5000,2,2,10,2),
        (5,100,1000,200,5000,0,2,2,2),
        (1,100,1000,200,5000,0,2,0,0),
    ]
    if len(rows)!=len(expected):
        errors.append(f'Commerce smallest-unit table has {len(rows)} data rows; expected {len(expected)}')
    for index,row in enumerate(rows[:len(expected)]):
        sale,basis,r,f,cap,p,l,k,d=row
        calculated=(sale*r//10000,basis*f//10000,sale*cap//10000)
        calculated_d=min(calculated[2],max(calculated[0],calculated[1]))
        if (p,l,k,d)!=(*calculated,calculated_d) or row!=expected[index]:
            errors.append(f'Commerce smallest-unit arithmetic mismatch for S={sale}: {row}')
    cf01=next((line for line in plan.splitlines() if line.startswith('| CF-01 |')), '')
    if not all(value in cf01 for value in ['B=100','S=80／20／5／1','D=8／2／2／0']):
        errors.append('CF-01 no longer matches the Commerce smallest-unit examples')
    cf03=next((line for line in plan.splitlines() if line.startswith('| CF-03 |')), '')
    if 'S=一个最小单位' not in cf03 or 'D=0' not in cf03:
        errors.append('CF-03 no longer preserves the one-smallest-unit D=0 boundary')
    return errors

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--pandoc',default='pandoc')
    ap.add_argument('--baseline',default=BASELINE)
    ap.add_argument('--allow-pending-artifacts',action='store_true')
    args=ap.parse_args()
    files=sorted(p for p in ROOT.rglob('*.md') if not any(x in {'.git','tmp','.codex','.agents'} for x in p.relative_to(ROOT).parts))
    errors=[]; docs={}; links=0; citations=set()
    for path in files:
        content=path.read_text(encoding='utf-8')
        proc=subprocess.run([args.pandoc,str(path),'-f','markdown','-t','json'],capture_output=True,text=True,encoding='utf-8')
        if proc.returncode or proc.stderr.strip():
            errors.append(f'{path.relative_to(ROOT)}: Pandoc: {proc.stderr}')
            continue
        ast=json.loads(proc.stdout); anchors=set(); used={}
        for node in walk(ast):
            if node.get('t') == 'Header':
                _, attr, inlines=node['c']
                name=slug(inline_text(inlines)); count=used.get(name,0);used[name]=count+1
                anchors.add(name+('-'+str(count) if count else ''))
                # Explicit IDs are accepted by Pandoc publishing.
                if re.search(r'\{#'+re.escape(attr[0])+r'[ }]',content): anchors.add(attr[0])
            if node.get('t') == 'Cite':
                citations.update(c['citationId'] for c in node['c'][0])
        docs[path.resolve()]=(ast,anchors)
        fence=None
        for lineno,line in enumerate(content.splitlines(),1):
            match=re.match(r'^\s*(`{3,}|~{3,})',line)
            if match:
                mark=match[1]
                if fence and mark[0]==fence[0] and len(mark)>=len(fence): fence=None
                elif fence is None: fence=mark
        if fence: errors.append(f'{path.relative_to(ROOT)}: unclosed code fence')
    pending={'whitepaper/release-manifest.json'} if args.allow_pending_artifacts else set()
    external=set()
    for path,(ast,anchors) in docs.items():
        for node in walk(ast):
            if node.get('t') not in ['Link','Image']: continue
            target=node['c'][2][0]
            url=urlsplit(target)
            if url.scheme or url.netloc:
                if url.scheme in ['http','https']:external.add(target)
                continue
            links+=1
            dest=(path.parent/unquote(url.path)).resolve() if url.path else path
            if not dest.is_relative_to(ROOT):
                errors.append(f'{path.relative_to(ROOT)}: outside repository: {target}');continue
            rel=dest.relative_to(ROOT).as_posix()
            if not dest.exists() and rel not in pending:
                errors.append(f'{path.relative_to(ROOT)}: missing target: {target}')
            elif url.fragment and dest.suffix=='.md' and dest in docs:
                if unquote(url.fragment) not in docs[dest][1]:
                    errors.append(f'{path.relative_to(ROOT)}: missing heading: {target}')
    keys=set(re.findall(r'@\w+\s*\{\s*([^,]+),',(ROOT/'whitepaper/references.bib').read_text(encoding='utf-8')))
    for key in citations-keys:errors.append('Unresolved citation: '+key)
    old=git_source(WP,args.baseline).replace('\r\n','\n');new=(ROOT/WP).read_text(encoding='utf-8')
    before,after=body_size(old),body_size(new)
    reduction=(1-after/before)*100
    if not 25<=reduction<=35: errors.append(f'Body reduction outside 25–35%: {reduction:.2f}%')
    inventory=(ROOT/'whitepaper/documentation-inventory.md').read_text(encoding='utf-8')
    headings=re.findall(r'^#{1,2} (.+)$',old,re.M)
    for heading in headings:
        if f'| {heading} |' not in inventory:errors.append('Missing inventory row: '+heading)
    commerce=(ROOT/'specification/commerce.md').read_text(encoding='utf-8')
    plan=(ROOT/'implementation/commerce-marketplace-plan.md').read_text(encoding='utf-8')
    errors.extend(commerce_arithmetic_errors(commerce,plan))
    # Specification and validation history is reviewed through Git. This
    # checker validates the current Markdown tree without freezing old paths.
    result={'markdown_files':len(files),'local_links_and_images':links,'unique_external_urls_not_network_checked':len(external),
            'citation_keys':len(citations),'baseline_body_characters':before,'edited_body_characters':after,
            'reduction_percent':round(reduction,2),'inventory_headings':len(headings),'errors':errors}
    print(json.dumps(result,ensure_ascii=False,indent=2))
    raise SystemExit(bool(errors))

if __name__=='__main__':main()
