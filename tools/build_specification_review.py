"""Build/verify a source-pinned review PDF; no protocol implementation."""
import argparse
import hashlib
import json
import platform
import subprocess
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = [
    'specification/publication/review-introduction.md',
    'specification/core-v0.2.md',
    'specification/core-next-requirements.md',
    'specification/commerce-adapter-v0.1.md',
    'specification/marketplace-profile-v0.1.md',
    'specification/conformance/requirements-traceability.md',
]
INPUTS = DOCS + ['tools/build_specification_review.py',
                'tools/specification-review.tex', 'tools/specification-layout.lua']
OUT = ROOT / 'specification/publication'
STEM = 'ogop-specification-review'
MANIFEST = OUT / 'review-manifest.json'

def run(args, **kwargs):
    return subprocess.check_output(args, cwd=ROOT, **kwargs)

def sha(data): return hashlib.sha256(data).hexdigest()
def hashes(): return {p: sha((ROOT/p).read_bytes()) for p in INPUTS}
def source_check(commit, expected, current=True):
    if current and expected != hashes(): raise ValueError('Build inputs differ from manifest/snapshot')
    for path, digest in expected.items():
        if sha(run(['git','show',f'{commit}:{path}'])) != digest:
            raise ValueError('Uncommitted or mismatched input: '+path)

def walk(value):
    if isinstance(value,dict):
        yield value
        for child in value.values(): yield from walk(child)
    elif isinstance(value,list):
        for child in value: yield from walk(child)

def assemble(pandoc, commit):
    combined=None
    for index, path in enumerate(DOCS):
        ast=json.loads(run([pandoc,str(ROOT/path),'-f','markdown','-t','json']))
        prefix=f'part-{index}-'
        for node in walk(ast['blocks']):
            if node.get('t')=='Header':
                node['c'][1][0]=prefix+node['c'][1][0]
            if node.get('t') in ['Link','Image']:
                target=node['c'][2][0]; url=urlsplit(target)
                if url.scheme or url.netloc: continue
                dest=((ROOT/path).parent/unquote(url.path)).resolve() if url.path else ROOT/path
                relative=dest.relative_to(ROOT).as_posix()
                # All repository references resolve to the exact source edition,
                # including GitHub-style Chinese heading anchors.
                node['c'][2][0]=(f'https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/{commit}/'
                                  +quote(relative,safe='/')
                                  +('?' +url.query if url.query else '')
                                  +('#'+quote(unquote(url.fragment),safe='-_.~') if url.fragment else ''))
        if combined is None:
            combined=ast
        else: combined['blocks'].extend(ast['blocks'])
    combined['meta']={'source-commit':{'t':'MetaString','c':commit}}
    return combined

def pdf_check(path, commit):
    from pypdf import PdfReader
    reader=PdfReader(path)
    text='\n'.join(page.extract_text() or '' for page in reader.pages)
    for value in [commit,'0.2-draft.1','0.1-draft.3','0.1-draft.4','CF-17','未冻结']:
        if value not in text: raise ValueError('Missing PDF content: '+value)
    uris=[]
    for page in reader.pages:
        for item in page.get('/Annots',[]):
            action=item.get_object().get('/A',{})
            if action.get('/URI'): uris.append(str(action['/URI']))
    for uri in uris:
        if not urlsplit(uri).scheme: raise ValueError('Relative PDF URI: '+uri)
        if '/open-game-ownership-protocol/blob/' in uri and '/blob/'+commit+'/' not in uri:
            raise ValueError('Unpinned repository link: '+uri)
    if not reader.outline: raise ValueError('Missing PDF bookmarks')
    return {'pages':len(reader.pages),'uri_annotations':len(uris),'bookmarks_present':True}

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('mode',choices=['build','verify'])
    ap.add_argument('--pandoc',default='pandoc')
    ap.add_argument('--tectonic',default='tectonic')
    ap.add_argument('--preview',action='store_true')
    args=ap.parse_args()
    if args.mode=='verify':
        data=json.loads(MANIFEST.read_text(encoding='utf-8'))
        source_check(data['source_commit'],data['inputs'],current=False)
        for path,digest in data['outputs'].items():
            if sha((ROOT/path).read_bytes())!=digest: raise ValueError('Artifact hash mismatch: '+path)
        result=pdf_check(OUT/(STEM+'.pdf'),data['source_commit'])
        print(json.dumps({'verified':True,**result},ensure_ascii=False));return
    commit=run(['git','rev-parse','HEAD']).decode().strip()
    snapshot=hashes()
    if not args.preview: source_check(commit,snapshot)
    work=ROOT/'tmp/specification-review'
    work.mkdir(parents=True,exist_ok=True)
    ast=assemble(args.pandoc,commit)
    if args.preview: ast['meta']['preview']={'t':'MetaBool','c':True}
    ast_path=work/'combined.json'
    ast_path.write_text(json.dumps(ast,ensure_ascii=False),encoding='utf-8',newline='\n')
    tex=work/(STEM+'.tex')
    run([args.pandoc,str(ast_path),'-f','json','-t','latex','-s','--toc',
         '--no-highlight','--template',str(ROOT/'tools/specification-review.tex'),
         '--lua-filter',str(ROOT/'tools/specification-layout.lua'),'-o',str(tex)])
    tex.write_text(tex.read_text(encoding='utf-8'),encoding='utf-8',newline='\n')
    subprocess.run([args.tectonic,'--keep-logs','--outdir',str(work),str(tex)],cwd=ROOT,check=True)
    log=(work/(STEM+'.log')).read_text(encoding='utf-8',errors='replace')
    if 'Missing character:' in log or 'Overfull \\hbox' in log or 'Overfull \\vbox' in log:
        raise ValueError('PDF has missing glyphs or overflowing layout; inspect the TeX log')
    pdf=work/(STEM+'.pdf');checks=pdf_check(pdf,commit)
    if args.preview:
        print(json.dumps({'preview':str(pdf),**checks},ensure_ascii=False));return
    source_check(commit,snapshot)
    outputs={}
    for suffix in ['.tex','.pdf']:
        data=(work/(STEM+suffix)).read_bytes()
        target=OUT/(STEM+suffix);target.write_bytes(data)
        outputs[target.relative_to(ROOT).as_posix()]=sha(data)
    data={'kind':'specification-review-not-frozen','source_commit':commit,
          'inputs':snapshot,'outputs':outputs,'checks':checks,
          'toolchain':{'python':platform.python_version(),'platform':platform.platform(),
                       'pandoc':run([args.pandoc,'--version']).decode().splitlines()[0],
                       'tectonic':run([args.tectonic,'--version']).decode().strip()},
          'fonts':['Times New Roman','Arial','Consolas','SimSun','Microsoft YaHei'],
          'visual_review':'Recorded separately in specification/review-edition.md'}
    MANIFEST.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
    print(json.dumps({'manifest':str(MANIFEST),**checks},ensure_ascii=False))

if __name__=='__main__': main()
