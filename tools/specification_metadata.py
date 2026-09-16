"""Strict source metadata and specification-set snapshot; no third-party parser."""
import hashlib
import json
import re
import subprocess
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATE = '2026-09-16'
SNAPSHOT_ID = 'ogop-specification-set-working-draft-' + DATE
COMPONENTS = ['specification/core-v0.2.md', 'specification/mvp-transfer-profile-v0.1.md',
              'specification/commerce-adapter-v0.1.md', 'specification/marketplace-profile-v0.1.md',
              'NAMING.md', 'specification/core-next-requirements.md']
SUPPORTING = {
    'specification/README.md':'informative/operational reader entry',
    'DOCUMENTATION_MAP.md':'informative/operational authority map',
    'specification/document-lifecycle.md':'informative/operational maintenance',
    'specification/mvp-scope.md':'implementation/MVP scope',
    'specification/conformance/requirements-traceability.md':'validation/planned index',
    'specification/conformance/commerce-marketplace-plan.md':'validation/planned scenarios',
    'specification/conformance/README.md':'validation/semantic model documentation',
    'specification/conformance/REPORT.md':'validation/executed semantic model evidence',
    'specification/conformance/vectors.json':'validation/explicit semantic expectations',
    'specification/conformance/model_python.py':'validation/semantic model code',
    'specification/conformance/model_javascript.mjs':'validation/semantic model code',
    'specification/conformance/build_vectors.py':'validation/fixture generator',
    'specification/conformance/run_conformance.py':'validation/semantic runner',
    'specification/validation/commerce-arithmetic.json':'validation/arithmetic-only regression',
    'specification/p0-review.md':'historical/review',
    'specification/review-edition.md':'historical/review',
    'specification/publication/review-introduction.md':'historical/review',
    'specification/publication/review-manifest.json':'historical/publication provenance',
    'DECISIONS.md':'historical/decision trail',
}
REQUIRED = {'document_id','component','version','status','date','maintainer','supersedes',
            'dependencies','role','classification','conformance_target'}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def metadata(source):
    match = re.match(r'\A---\n(.*?)\n---\n', source, re.S)
    if not match:
        raise ValueError('Missing ogop front matter')
    data = json.loads(match[1])
    if set(data) != {'ogop'} or not isinstance(data['ogop'], dict):
        raise ValueError('Expected ogop metadata object')
    return data['ogop'], source[match.end():]


def validate(items):
    ids = {}
    for item in items:
        if set(item) != REQUIRED:
            raise ValueError('Metadata schema keys differ: ' + str(set(item)^REQUIRED))
        for key in REQUIRED-{'supersedes','dependencies','conformance_target'}:
            if not isinstance(item[key],str) or not item[key].strip():
                raise ValueError('Expected nonempty metadata string: '+key)
        if not re.fullmatch(r'OGOP-(?:SPEC|PROFILE)-[A-Z-]+-\d{4}',item['document_id']):
            raise ValueError('Invalid document ID')
        if not re.fullmatch(r'\d+\.\d+(?:-draft\.\d+)?',item['version']):
            raise ValueError('Invalid component version')
        date.fromisoformat(item['date'])
        if item['status'] not in {'Draft','Review','Last Call','Final'}:
            raise ValueError('Unknown maturity')
        if item['role'] not in {'normative','candidate-normative','proposed-informative'}:
            raise ValueError('Unknown role')
        if item['status']=='Final' and (item['role']!='normative' or 'draft' in item['version']):
            raise ValueError('Final metadata conflicts with draft/role')
        if item['role']=='proposed-informative':
            if item['conformance_target'] is not None or item['classification']!='proposed next-version requirements':
                raise ValueError('Proposed requirements cannot claim current conformance')
        elif not isinstance(item['conformance_target'],str) or not item['conformance_target'] or item['classification']!='normative/candidate specification':
            raise ValueError('Normative scope missing')
        if not isinstance(item['supersedes'],list) or any(not isinstance(x,str) or x==item['version'] for x in item['supersedes']):
            raise ValueError('Invalid supersedes list')
        if not isinstance(item['dependencies'],list):
            raise ValueError('Dependencies must be a list')
        if item['document_id'] in ids:
            raise ValueError('Duplicate document ID')
        ids[item['document_id']] = item
    for item in items:
        seen = set()
        for dep in item['dependencies']:
            if set(dep)!={'document_id','version','scope'} or not isinstance(dep['scope'],str) or not dep['scope']:
                raise ValueError('Invalid dependency')
            did = dep['document_id']
            if did not in ids or ids[did]['version'] != dep['version']:
                raise ValueError('Unresolved or stale dependency')
            if did in seen or did == item['document_id']:
                raise ValueError('Duplicate/self dependency')
            seen.add(did)


def components(root=ROOT):
    result = []
    for path in COMPONENTS:
        raw=(root/path).read_bytes()
        item, body = metadata(raw.decode('utf-8'))
        visible_version=re.search(r'版本：`?([0-9]+\.[0-9]+(?:-draft\.[0-9]+)?)',body)
        visible_id=re.search(r'(?:文档 ID：?|文档 ID )`(OGOP-[A-Z0-9-]+)`',body)
        if not visible_version or visible_version[1]!=item['version'] or not visible_id or visible_id[1]!=item['document_id']:
            raise ValueError('Visible document identity differs: '+path)
        result.append({**item,'path':path,'sha256':sha(raw)})
    validate([{k:v for k,v in item.items() if k in REQUIRED} for item in result])
    return result


def snapshot(commit, root=ROOT):
    if not re.fullmatch(r'[0-9a-f]{40}',commit):
        raise ValueError('Source must be a full Git commit')
    cases=json.loads((root/'specification/conformance/vectors.json').read_text(encoding='utf-8'))
    report=(root/'specification/conformance/REPORT.md').read_text(encoding='utf-8')
    if len(cases)!=107 or '状态：PASS' not in report or 'semantic model validation report' not in report:
        raise ValueError('Missing scoped Core validation evidence')
    evidence_paths=['specification/conformance/'+x for x in ['vectors.json','model_python.py','model_javascript.mjs','build_vectors.py','run_conformance.py']]+['specification/core-v0.2.md']
    for path in evidence_paths:
        if f'| {Path(path).name} | `{sha((root/path).read_bytes())}` |' not in report:
            raise ValueError('Stale Core validation report: '+path)
    plan=(root/'specification/conformance/commerce-marketplace-plan.md').read_text(encoding='utf-8')
    planned=sorted(set(re.findall(r'\b(?:CP|MP|CF)-\d{2}\b',plan)))
    if len(planned)!=43:
        raise ValueError('Planned Commerce/Marketplace inventory changed')
    from check_commerce_arithmetic import check
    arithmetic=check(root)
    return {'snapshot_id':SNAPSHOT_ID,'publication_date':DATE,'source_commit':commit,
            'snapshot_is_protocol_version':False,
            'authority':'Generated reading/distribution view; individual component sources and DOCUMENTATION_MAP.md remain authoritative.',
            'components':components(root),
            'supporting_material':[{ 'path':p,'classification':c,'sha256':sha((root/p).read_bytes())} for p,c in SUPPORTING.items()],
            'evidence':{'core_semantic_model_validation':{'status':'PASS','cases':107,'models':['Python','JavaScript'],
                        'report':'specification/conformance/REPORT.md','limits':'No real cryptography, proofs, contracts, deployment or cross-team interoperability'},
                        'commerce_arithmetic':{'status':'PASS',**arithmetic},
                        'commerce_marketplace':{'status':'PLANNED_NOT_EXECUTED','scenario_ids':planned}}}


def source_check(commit, expected, root=ROOT, current=True):
    for path,digest in expected.items():
        resolved=(root/path).resolve()
        if not resolved.is_relative_to(root.resolve()):
            raise ValueError('Source outside repository')
        if current and sha(resolved.read_bytes())!=digest:
            raise ValueError('Working source drift: '+path)
        stored=subprocess.check_output(['git','-C',str(root),'show',f'{commit}:{path}'])
        if sha(stored)!=digest:
            raise ValueError('Source commit drift: '+path)


if __name__=='__main__':
    print(json.dumps({'components':components()},ensure_ascii=False,indent=2))
