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
STEM = 'research/comprehensive-report/ogop-research-report'
INPUTS = [STEM + '.md', 'research/comprehensive-report/references.bib', 'research/comprehensive-report/ogop-numeric.csl',
          'research/comprehensive-report/pandoc-latex-template.tex', 'research/comprehensive-report/pandoc-print.html',
          'tools/print_whitepaper.py', 'tools/publication_fonts.py', 'tools/translations/zh.yaml', 'brand/ogop-cover-logo.png',
          'tools/whitepaper-tables.lua', 'tools/publication-links.lua',
          'tools/style_docx.py', 'tools/build_pdf.ps1', 'tools/build_docx.ps1',
          'tools/build_release.ps1', 'tools/release_manifest.py']
OUTPUTS = [STEM + suffix for suffix in ['.tex', '.pdf', '.docx']]
MANIFEST = ROOT / 'research/comprehensive-report/release-manifest.json'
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
            raise ValueError('Missing report front-matter field: '+key)
        values[field]=match.group(1)
    return values

def verify_source(commit, hashes):
    for path, value in hashes.items():
        committed = git('show', f'{commit}:{path}')
        if hashlib.sha256(committed).hexdigest() != value:
            raise ValueError(f'Uncommitted or altered build input: {path}')

def verify_manifest(data, current_inputs=False):
    # A frozen publication is checked against its recorded source, never
    # silently relabelled as a build of the evolving editorial working tree.
    scope = data.get('verification_scope', 'current-inputs')
    if scope not in {'current-inputs', 'frozen-snapshot'}:
        raise ValueError('Unknown manifest verification scope: ' + scope)
    if set(data['inputs_sha256']) != set(INPUTS):
        raise ValueError('Incomplete build input inventory')
    if set(data['outputs_sha256']) != set(OUTPUTS):
        raise ValueError('Incomplete artifact inventory')
    verify_source(data['source_commit'], data['inputs_sha256'])
    for path, value in data['outputs_sha256'].items():
        if digest(path) != value:
            raise ValueError(f'Artifact drift: {path}')
    drift = [path for path, value in data['inputs_sha256'].items()
             if digest(path) != value]
    if drift and (current_inputs or scope == 'current-inputs'):
        raise ValueError('Build input drift: ' + ', '.join(drift))
    if scope == 'frozen-snapshot' and not current_inputs:
        print('PASS: frozen publication source and artifact hashes match; source ' + data['source_commit'])
        if drift:
            print('NOTICE: current editorial/build inputs differ from this snapshot: ' + ', '.join(drift))
        print('This does not verify a build of the current working tree.')
    else:
        print('PASS: committed source, all current build input hashes and artifact hashes match')

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['prepare', 'finish', 'verify'])
    parser.add_argument('--commit')
    parser.add_argument('--pandoc', default='pandoc')
    parser.add_argument('--tectonic', default='tectonic')
    parser.add_argument('--current-inputs', action='store_true',
                        help='Require working-tree inputs to match, even for a frozen snapshot')
    args = parser.parse_args()
    if args.mode == 'verify':
        data = json.loads(MANIFEST.read_text(encoding='utf-8'))
        verify_manifest(data, current_inputs=args.current_inputs)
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
    from publication_fonts import FONTS, URL, SHA256
    metadata=source_metadata()
    print_report = json.loads((FONTS.parent / 'print.json').read_text(encoding='utf-8'))
    data = {
        'document': 'OGOP comprehensive research report', 'version': '2026-12', 'status': 'research',
        'verification_scope': 'current-inputs',
        'editorial_date': metadata['editorial_date'], 'source_commit': commit,
        'source_path': STEM + '.md',
        'source_url': f'https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/{commit}/{STEM}.md',
        'build_command': 'pwsh -File tools/build_release.ps1 -Pandoc <pandoc> -Python <python> -Tectonic <tectonic>',
        'check_command': 'python tools/release_manifest.py verify',
        'inputs_sha256': hashes,
        'outputs_sha256': {path: digest(path) for path in OUTPUTS},
        'tools': {name: subprocess.check_output([exe, '--version']).decode('utf-8').splitlines()[0]
                  for name, exe in [('pandoc', args.pandoc), ('tectonic', args.tectonic)]},
        'python': platform.python_version(),
        'python_packages': {lib: importlib.metadata.version(lib) for lib in
                            ('python-docx', 'lxml', 'fonttools', 'playwright', 'pypdf')},
        'tagged_pdf': print_report,
        'platform': platform.platform(),
        'fonts': {'family': 'Source Han Sans CN VF', 'version': '2.005', 'url': URL,
                  'sha256': SHA256, 'subset_sha256': {
                      weight: digest(FONTS / f'SourceHanSansCN-{weight}.ttf')
                      for weight in ('Regular', 'Bold')}},
        'reproducibility': 'Same source and toolchain reproduce content; PDF/DOCX metadata and font/runtime versions can change output bytes. Hashes identify this build.',
    }
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print('PASS: release manifest written')

if __name__ == '__main__':
    main()
