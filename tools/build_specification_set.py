"""Publish a component-versioned working draft; Markdown remains authoritative."""
import argparse
import json
import platform
import re
import subprocess
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

from build_specification_review import walk
from specification_metadata import ROOT, DATE, COMPONENTS, SUPPORTING, sha, snapshot, source_check

OUT = ROOT/'specification/publication'
STEM = 'ogop-technical-specification-set-working-draft-'+DATE
SNAPSHOT = ROOT/'specification/specification-set.json'
MANIFEST = OUT/'working-draft-manifest.json'
INTRO = 'specification/publication/working-draft-introduction.md'
INPUTS = list(dict.fromkeys([INTRO]+COMPONENTS+list(SUPPORTING)+[
    'tools/build_specification_set.py','tools/specification_metadata.py','tools/check_commerce_arithmetic.py',
    'tools/build_specification_review.py','tools/specification-layout.lua','tools/specification-set.tex']))
GENERATED = {'specification/specification-set.json': '../specification-set.json',
             'specification/publication/working-draft-manifest.json':'working-draft-manifest.json',
             'specification/publication/'+STEM+'.pdf':STEM+'.pdf',
             'specification/publication/'+STEM+'.tex':STEM+'.tex'}


def run(args):
    return subprocess.check_output(args,cwd=ROOT)


def hashes():
    return {p:sha((ROOT/p).read_bytes()) for p in INPUTS}


def assemble(pandoc, data):
    combined=None
    docs=[(INTRO,None)]+[(item['path'],item) for item in data['components']]
    for index,(path,item) in enumerate(docs):
        ast=json.loads(run([pandoc,str(ROOT/path),'-f','markdown','-t','json']))
        for node in walk(ast['blocks']):
            if node.get('t')=='Header': node['c'][1][0]=f'part-{index}-'+node['c'][1][0]
            if node.get('t') in {'Link','Image'}:
                url=urlsplit(node['c'][2][0])
                if url.scheme or url.netloc: continue
                dest=((ROOT/path).parent/unquote(url.path)).resolve() if url.path else ROOT/path
                relative=dest.relative_to(ROOT).as_posix()
                # Generated siblings do not exist in the source commit. Keep
                # those as explicit distribution attachments, never fake blob URLs.
                if relative in GENERATED:
                    node['c'][2][0]=GENERATED[relative]
                else:
                    node['c'][2][0]=(f'https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/{data["source_commit"]}/'
                                      +quote(relative,safe='/')+('?' +url.query if url.query else '')
                                      +('#'+quote(unquote(url.fragment),safe='-_.~') if url.fragment else ''))
        if item:
            proposed=item['role']=='proposed-informative'
            banner='拟议未来要求 / 非规范参考' if proposed else ('已生效规范 / Final' if item['status']=='Final' else '候选规范 / Working Draft')
            panel=f'''**{banner}**

| 组件身份 | 本册元数据 |
|---|---|
| 文档 ID | `{item['document_id']}` |
| 版本 / 成熟度 | {item['version']} / {item['status']} |
| 角色 | {item['role']} |
| 日期 / 维护者 | {item['date']} / {item['maintainer']} |
| 符合性范围 | {item['conformance_target'] or '无当前符合性要求；A/B/C 区分成熟度'} |
'''
            panel_ast=json.loads(subprocess.check_output([pandoc,'-f','markdown','-t','json'],input=panel.encode('utf-8'),cwd=ROOT))
            # Insert after the document title so the title's page break precedes the panel.
            ast['blocks'][1:1]=[{'t':'RawBlock','c':['latex','\\begingroup\\color{'+('proposal' if proposed else 'black')+'}']}]+panel_ast['blocks']+[{'t':'RawBlock','c':['latex','\\endgroup']}]
        if combined is None: combined=ast
        else: combined['blocks'].extend(ast['blocks'])
    def meta(value): return {'t':'MetaString','c':value}
    combined['meta']={'source-commit':meta(data['source_commit']),'publication-date':meta(DATE),
                      'components':{'t':'MetaList','c':[{'t':'MetaMap','c':{k:meta(item[k]) for k in ('component','version','status','role')}} for item in data['components']]}}
    return combined


def pdf_check(path, data):
    from pypdf import PdfReader
    reader=PdfReader(path); text='\n'.join(p.extract_text() or '' for p in reader.pages)
    normalized=re.sub(r'\s+','',text.translate(str.maketrans({'‐':'-','‑':'-'})))
    for value in [data['source_commit'],'Technical Specification Set','Working Draft',DATE]+[item[k] for item in data['components'] for k in ('document_id','version','status','role')]:
        if re.sub(r'\s+','',value) not in normalized: raise ValueError('Missing PDF identity: '+value)
    if not reader.outline: raise ValueError('Missing bookmarks')
    uris=[]; attachments=[]
    for page in reader.pages:
        for entry in page.get('/Annots',[]):
            action=entry.get_object().get('/A',{}); uri=str(action.get('/URI',''))
            if not uri: continue
            if not urlsplit(uri).scheme:
                if uri not in GENERATED.values(): raise ValueError('Unexpected relative PDF link: '+uri)
                attachments.append(uri)
            elif '/open-game-ownership-protocol/blob/' in uri:
                if '/blob/'+data['source_commit']+'/' not in uri: raise ValueError('Unpinned source link')
                tail=uri.split('/blob/'+data['source_commit']+'/',1)[1].split('#',1)[0].split('?',1)[0]
                run(['git','cat-file','-e',data['source_commit']+':'+unquote(tail)])
            uris.append(uri)
    return {'pages':len(reader.pages),'uri_annotations':len(uris),'bookmarks_present':True,
            'distribution_attachments':sorted(set(attachments))}


def verify():
    data=json.loads(SNAPSHOT.read_text(encoding='utf-8'))
    manifest=json.loads(MANIFEST.read_text(encoding='utf-8'))
    if snapshot(data['source_commit'])!=data: raise ValueError('Snapshot metadata/evidence drift')
    if manifest['source_commit']!=data['source_commit'] or manifest['snapshot_id']!=data['snapshot_id']:
        raise ValueError('Manifest provenance differs from snapshot')
    if manifest['inputs']!=hashes(): raise ValueError('Manifest input drift')
    source_check(data['source_commit'],manifest['inputs'])
    expected={p for p in GENERATED if not p.endswith('working-draft-manifest.json')}
    if set(manifest['outputs'])!=expected: raise ValueError('Manifest output inventory drift')
    for path,digest in manifest['outputs'].items():
        if sha((ROOT/path).read_bytes())!=digest: raise ValueError('Artifact hash mismatch: '+path)
    checks=pdf_check(OUT/(STEM+'.pdf'),data)
    if checks!=manifest['checks']: raise ValueError('PDF structural evidence drift')
    return checks


def main():
    ap=argparse.ArgumentParser(); ap.add_argument('mode',choices=['build','verify'])
    ap.add_argument('--pandoc',default='pandoc'); ap.add_argument('--tectonic',default='tectonic')
    ap.add_argument('--preview',action='store_true'); args=ap.parse_args()
    if args.mode=='verify':
        print(json.dumps({'verified':True,**verify()},ensure_ascii=False)); return
    commit=run(['git','rev-parse','HEAD']).decode().strip(); data=snapshot(commit); inputs=hashes()
    if not args.preview: source_check(commit,inputs)
    work=ROOT/'tmp/specification-set'; work.mkdir(parents=True,exist_ok=True)
    ast=assemble(args.pandoc,data)
    if args.preview: ast['meta']['preview']={'t':'MetaBool','c':True}
    ast_path=work/'combined.json'
    with ast_path.open('w',encoding='utf-8',newline='\n') as handle: handle.write(json.dumps(ast,ensure_ascii=False))
    tex=work/(STEM+'.tex')
    run([args.pandoc,str(ast_path),'-f','json','-t','latex','-s','--toc','--no-highlight',
         '--template',str(ROOT/'tools/specification-set.tex'),'--lua-filter',str(ROOT/'tools/specification-layout.lua'),'-o',str(tex)])
    tex_text=tex.read_text(encoding='utf-8')
    with tex.open('w',encoding='utf-8',newline='\n') as handle: handle.write(tex_text)
    subprocess.run([args.tectonic,'--keep-logs','--outdir',str(work),str(tex)],cwd=ROOT,check=True)
    log=(work/(STEM+'.log')).read_text(encoding='utf-8',errors='replace')
    if any(x in log for x in ('Missing character:','Overfull \\hbox','Overfull \\vbox')):
        raise ValueError('Missing glyph or overflowing PDF layout')
    # Preview has uncommitted links; full link provenance is checked after commit.
    if args.preview:
        print(json.dumps({'preview':str(work/(STEM+'.pdf'))},ensure_ascii=False)); return
    source_check(commit,inputs)
    checks=pdf_check(work/(STEM+'.pdf'),data)
    snapshot_bytes=(json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode('utf-8')
    outputs={'specification/specification-set.json':sha(snapshot_bytes)}
    SNAPSHOT.write_bytes(snapshot_bytes)
    for suffix in ('.pdf','.tex'):
        raw=(work/(STEM+suffix)).read_bytes(); target=OUT/(STEM+suffix); target.write_bytes(raw)
        outputs[target.relative_to(ROOT).as_posix()]=sha(raw)
    manifest={'snapshot_id':data['snapshot_id'],'source_commit':commit,'inputs':inputs,'outputs':outputs,'checks':checks,
              'toolchain':{'python':platform.python_version(),'pandoc':run([args.pandoc,'--version']).decode().splitlines()[0],
                           'tectonic':run([args.tectonic,'--version']).decode().strip(),'platform':platform.platform()},
              'fonts':['Times New Roman','Arial','Consolas','SimSun','Microsoft YaHei'],
              'reproducibility':'Content/structure reproducible with recorded inputs/toolchain; metadata/font/runtime differences can change bytes.',
                'visual_qa':'Not performed by explicit user instruction; structural/text/link checks only; no visual acceptance claimed.'}
    with MANIFEST.open('w',encoding='utf-8',newline='\n') as handle: handle.write(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'published':True,**verify()},ensure_ascii=False))


if __name__=='__main__': main()
