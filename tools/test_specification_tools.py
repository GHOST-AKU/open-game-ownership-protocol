"""Negative regressions for arithmetic, metadata and publication provenance."""
import copy
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import check_commerce_arithmetic as arithmetic
import specification_metadata as metadata
import build_specification_set as publication


class ArithmeticTests(unittest.TestCase):
    def test_committed_examples(self):
        self.assertEqual(arithmetic.check()['source_example_rows'],9)

    def test_sale_domain(self):
        for S in (0,-1,1.0,True):
            with self.subTest(S=S), self.assertRaises(ValueError):
                arithmetic.allocation(S,100,1000,200,5000)
        for R,F,C in ((5001,200,5000),(1000,-1,5000),(1000,200,5001)):
            with self.assertRaises(ValueError): arithmetic.allocation(100,100,R,F,C)

    def test_cap_and_seller_remainder(self):
        for S in range(1,101):
            for B in (0,1,100,10**24):
                for R,F,C in ((0,0,0),(1000,200,5000),(333,1,777)):
                    D=arithmetic.allocation(S,B,R,F,C)[-1]
                    self.assertIs(type(D),int)
                    self.assertLessEqual(D,S*C//10000)
                    self.assertEqual((S-D)+D,S)

    def test_fractional_fixture_rejected(self):
        root=metadata.ROOT
        source=(root/'specification/commerce-adapter-v0.1.md').read_text(encoding='utf-8')
        plan=(root/'specification/conformance/commerce-marketplace-plan.md').read_text(encoding='utf-8')
        cases=json.loads((root/arithmetic.FIXTURE).read_text(encoding='utf-8'))['cases']
        cases[3]['D']=0.5
        with self.assertRaisesRegex(ValueError,'Fractional'):
            arithmetic.check_sources(source,plan,cases)

    def test_fractional_source_and_plan_rejected(self):
        root=metadata.ROOT
        source=(root/'specification/commerce-adapter-v0.1.md').read_text(encoding='utf-8')
        plan=(root/'specification/conformance/commerce-marketplace-plan.md').read_text(encoding='utf-8')
        cases=json.loads((root/arithmetic.FIXTURE).read_text(encoding='utf-8'))['cases']
        broken=source.replace('| 1 | 100 | 1000 | 200 | 5000 | 0 | 2 | 0 | 0 |','| 1 | 100 | 1000 | 200 | 5000 | 0 | 2 | 0 | 0.5 |')
        with self.assertRaises(ValueError): arithmetic.check_sources(broken,plan,cases)
        with self.assertRaises(ValueError): arithmetic.check_sources(source,plan.replace('D=8／2／2／0，','D=8／2／2／0.5，'),cases)


class MetadataTests(unittest.TestCase):
    def setUp(self):
        self.items=[{k:v for k,v in item.items() if k in metadata.REQUIRED} for item in metadata.components()]

    def test_valid_sources(self):
        metadata.validate(self.items)

    def test_missing_and_duplicate_metadata(self):
        with self.assertRaises(ValueError): metadata.metadata('# no front matter')
        with self.assertRaises(ValueError): metadata.validate(self.items+[self.items[0]])
        del self.items[0]['maintainer']
        with self.assertRaises(ValueError): metadata.validate(self.items)

    def test_stale_dependency(self):
        self.items[1]['dependencies'][0]['version']='99.0'
        with self.assertRaisesRegex(ValueError,'stale'): metadata.validate(self.items)

    def test_unknown_maturity_and_proposed_conformance(self):
        items=copy.deepcopy(self.items); items[0]['status']='Certified'
        with self.assertRaises(ValueError): metadata.validate(items)
        items=copy.deepcopy(self.items); items[-1]['conformance_target']='Current Core'
        with self.assertRaises(ValueError): metadata.validate(items)

    def test_source_and_commit_drift(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory); (root/'source.md').write_bytes(b'current')
            with self.assertRaisesRegex(ValueError,'Working source drift'):
                metadata.source_check('a'*40,{'source.md':metadata.sha(b'old')},root)
            with patch.object(metadata.subprocess,'check_output',return_value=b'old'):
                with self.assertRaisesRegex(ValueError,'Source commit drift'):
                    metadata.source_check('a'*40,{'source.md':metadata.sha(b'current')},root)

    def test_snapshot_source_and_missing_component(self):
        with self.assertRaises(ValueError): metadata.snapshot('main')
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaises(FileNotFoundError): metadata.components(Path(directory))

    def test_visible_version_cannot_hide_behind_changelog(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            for name in metadata.COMPONENTS:
                target=root/name; target.parent.mkdir(parents=True,exist_ok=True)
                source=(metadata.ROOT/name).read_text(encoding='utf-8')
                if name.endswith('commerce-adapter-v0.1.md'):
                    source=source.replace('版本：`0.1-draft.5`','版本：`0.1-draft.4`')
            with target.open('w',encoding='utf-8',newline='\n') as handle:
                handle.write(source)
            with self.assertRaisesRegex(ValueError,'Visible document identity'):
                metadata.components(root)

    def test_snapshot_and_artifact_tampering(self):
        # No PDF engine needed: verify must reject before trusting structural checks.
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory); snap=root/'snapshot.json'; manifest=root/'manifest.json'
            data={'source_commit':'a'*40,'snapshot_id':'test'}
            snap.write_text(json.dumps(data),encoding='utf-8')
            record={'source_commit':'a'*40,'snapshot_id':'test','inputs':{},'outputs':{}}
            manifest.write_text(json.dumps(record),encoding='utf-8')
            with patch.object(publication,'SNAPSHOT',snap),patch.object(publication,'MANIFEST',manifest),patch.object(publication,'ROOT',root),patch.object(publication,'hashes',return_value={}),patch.object(publication,'source_check'):
                with patch.object(publication,'snapshot',return_value={**data,'changed':True}):
                    with self.assertRaisesRegex(ValueError,'Snapshot'): publication.verify()
                with patch.object(publication,'snapshot',return_value=data):
                    with self.assertRaisesRegex(ValueError,'output inventory'): publication.verify()
                    record['outputs']={p:metadata.sha(b'expected') for p in publication.GENERATED if not p.endswith('working-draft-manifest.json')}
                    for p in record['outputs']:
                        file=root/p; file.parent.mkdir(parents=True,exist_ok=True); file.write_bytes(b'tampered')
                    manifest.write_text(json.dumps(record),encoding='utf-8')
                    with self.assertRaisesRegex(ValueError,'Artifact hash mismatch'): publication.verify()


if __name__=='__main__': unittest.main()
