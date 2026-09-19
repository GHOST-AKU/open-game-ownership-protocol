"""Record exact build inputs and outputs; never bless stale release artifacts."""
import argparse
import hashlib
import json
import platform
import re
import subprocess
import sys
from pathlib import Path
import importlib.metadata

ROOT = Path(__file__).resolve().parents[1]
STEM = 'whitepaper/open-game-ownership-protocol-whitepaper'
INPUTS = [STEM + '.md', 'whitepaper/references.bib', 'whitepaper/ogop-numeric.csl',
          'whitepaper/pandoc-latex-template.tex', 'brand/ogop-cover-logo.png',
          'tools/whitepaper-tables.lua', 'tools/publication-links.lua',
          'tools/style_docx.py', 'tools/build_pdf.ps1', 'tools/build_docx.ps1',
          'tools/build_release.ps1', 'tools/release_manifest.py']
OUTPUTS = [STEM + suffix for suffix in ['.tex', '.pdf', '.docx']]
MANIFEST = ROOT / 'whitepaper/release-manifest.json'
PENDING = ROOT / 'tmp/release-inputs.json'

def digest(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()

def git(*args):
    return subprocess.check_output(['git', '-C', str(ROOT), *args])

def inputs():
    return {path: digest(path) for path in INPUTS}

def source_metadata():
    source=(ROOT/(STEM+'.md')).read_text(encoding='utf-8')
    values={}
    for key,field in [('date','editorial_date'),('version','display_version')]:
        match=re.search(r'^'+key+r':\s*"([^"]+)"\s*$',source,re.M)
        if not match:
            raise ValueError('Missing whitepaper front-matter field: '+key)
        values[field]=match.group(1)
    return values

def verify_source(commit, hashes):
    for path, value in hashes.items():
        committed = git('show', f'{commit}:{path}')
        if hashlib.sha256(committed).hexdigest() != value:
            raise ValueError(f'Uncommitted or altered build input: {path}')

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['prepare', 'finish', 'verify'])
    parser.add_argument('--commit')
    parser.add_argument('--pandoc', default='pandoc')
    parser.add_argument('--tectonic', default='tectonic')
    args = parser.parse_args()
    if args.mode == 'verify':
        data = json.loads(MANIFEST.read_text(encoding='utf-8'))
        assert inputs() == data['inputs_sha256'], 'Build input drift'
        verify_source(data['source_commit'], data['inputs_sha256'])
        for path, value in data['outputs_sha256'].items():
            assert digest(path) == value, f'Artifact drift: {path}'
        print('PASS: committed source, all build input hashes and artifact hashes match')
        return
    commit = git('rev-parse', '--verify', args.commit + '^{commit}').decode().strip()
    hashes = inputs()
    verify_source(commit, hashes)
    if args.mode == 'prepare':
        PENDING.parent.mkdir(exist_ok=True)
        PENDING.write_text(json.dumps({'commit': commit, 'hashes': hashes}), encoding='utf-8')
        print('PASS: release inputs match source commit ' + commit)
        return
    pending = json.loads(PENDING.read_text(encoding='utf-8'))
    assert pending == {'commit': commit, 'hashes': hashes}, 'Source changed during build'
    metadata=source_metadata()
    data = {
        'document': 'OGOP whitepaper', 'version': 'v0.3', 'status': 'review draft',
        'editorial_date': metadata['editorial_date'], 'source_commit': commit,
        'source_path': STEM + '.md',
        'source_url': f'https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/{commit}/{STEM}.md',
        'build_command': 'pwsh -File tools/build_release.ps1 -Pandoc <pandoc> -Python <python> -Tectonic <tectonic>',
        'check_command': 'python tools/release_manifest.py verify',
        'inputs_sha256': hashes,
        'outputs_sha256': {path: digest(path) for path in OUTPUTS},
        'tools': {name: subprocess.check_output([exe, '--version']).decode('utf-8').splitlines()[0]
                  for name, exe in [('pandoc', args.pandoc), ('tectonic', args.tectonic)]},
        'python': platform.python_version(), 'python_docx': importlib.metadata.version('python-docx'),
        'platform': platform.platform(),
        'fonts': ['Times New Roman', 'Arial', 'Consolas', 'SimSun', 'Microsoft YaHei'],
        'reproducibility': 'Same source and toolchain reproduce content; PDF/DOCX metadata and font/runtime versions can change output bytes. Hashes identify this build.',
        'visual_qa': 'Build and hash verification are not visual acceptance; record the latest visual review separately.'
    }
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('PASS: release manifest written')

if __name__ == '__main__':
    main()
