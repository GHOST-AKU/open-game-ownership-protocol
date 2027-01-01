import unittest
import re
from unittest.mock import patch
from contextlib import redirect_stdout
from io import StringIO
import copy
import hashlib
from pathlib import Path

if __package__:
    from .check_docs import commerce_arithmetic_errors
    from .release_manifest import source_metadata
    from . import release_manifest
else:
    from check_docs import commerce_arithmetic_errors
    from release_manifest import source_metadata
    import release_manifest


ROOT = Path(__file__).resolve().parents[1]


class ProtocolVersionChecks(unittest.TestCase):
    def test_public_edition(self):
        core = (ROOT / "specification/core.md").read_text(encoding="utf-8")
        version = re.search(r"^版本：`(v[0-9]+[.][0-9]+(?:[.][0-9]+)?)`", core, re.M).group(1)
        for name in ("core", "commerce", "marketplace", "naming"):
            spec = (ROOT / "specification" / (name + ".md")).read_text(encoding="utf-8")
            self.assertIn(f"版本：`{version}`", spec)
            self.assertIn(f"Version: `{version}`", spec)
        for name in ("README.md", "README.en.md", "DOCUMENTATION_MAP.md",
                     "whitepaper/ogop-independent-game-ownership.md",
                     "whitepaper/ogop-independent-game-ownership.en.md"):
            self.assertIn(f"OGOP {version}", (ROOT / name).read_text(encoding="utf-8"), name)


class CommerceArithmeticChecks(unittest.TestCase):
    def test_current_commerce_tables_and_plan_are_consistent(self):
        commerce = (ROOT / "specification" / "commerce.md").read_text(encoding="utf-8")
        plan = (ROOT / "implementation" / "commerce-marketplace-plan.md").read_text(encoding="utf-8")
        self.assertEqual([], commerce_arithmetic_errors(commerce, plan))

    def test_wrong_smallest_unit_result_is_rejected(self):
        commerce = (ROOT / "specification" / "commerce.md").read_text(encoding="utf-8")
        plan = (ROOT / "implementation" / "commerce-marketplace-plan.md").read_text(encoding="utf-8")
        commerce = commerce.replace(
            "| 1 | 100 | 1000 | 200 | 5000 | 0 | 2 | 0 | 0 |",
            "| 1 | 100 | 1000 | 200 | 5000 | 0 | 2 | 0 | 1 |",
        )
        errors = commerce_arithmetic_errors(commerce, plan)
        self.assertTrue(any("S=1" in error for error in errors), errors)

    def test_cf01_drift_is_rejected(self):
        commerce = (ROOT / "specification" / "commerce.md").read_text(encoding="utf-8")
        plan = (ROOT / "implementation" / "commerce-marketplace-plan.md").read_text(encoding="utf-8")
        plan = plan.replace("8／2／2／0", "8／2／2／1")
        errors = commerce_arithmetic_errors(commerce, plan)
        self.assertTrue(any("CF-01" in error for error in errors), errors)


class ReleaseManifestChecks(unittest.TestCase):
    def test_release_metadata_comes_from_report_front_matter(self):
        source = (ROOT / "research/comprehensive-report" / "ogop-research-report.md").read_text(encoding="utf-8")
        metadata = source_metadata()
        self.assertIn(f'date: "{metadata["editorial_date"]}"', source)
        self.assertIn(f'version: "{metadata["display_version"]}"', source)


class FrozenPublicationChecks(unittest.TestCase):
    def setUp(self):
        # A synthetic frozen release stays useful after the real next rebuild.
        published = {path: ("published: " + path).encode() for path in release_manifest.INPUTS}
        input_hashes = {path: hashlib.sha256(value).hexdigest() for path, value in published.items()}
        output_hashes = {path: hashlib.sha256(path.encode()).hexdigest() for path in release_manifest.OUTPUTS}
        self.manifest = {
            "source_commit": "fixture-source",
            "verification_scope": "frozen-snapshot",
            "inputs_sha256": input_hashes,
            "outputs_sha256": output_hashes,
        }
        current = dict(input_hashes, **output_hashes)
        current[release_manifest.STEM + ".md"] = hashlib.sha256(b"new editorial draft").hexdigest()
        def committed(*args):
            self.assertEqual("show", args[0])
            commit, path = args[1].split(":", 1)
            self.assertEqual("fixture-source", commit)
            return published[path]
        for patcher in [patch.object(release_manifest, "git", side_effect=committed),
                        patch.object(release_manifest, "digest", side_effect=current.__getitem__)]:
            patcher.start()
            self.addCleanup(patcher.stop)

    def verify(self, data=None, strict=False):
        with redirect_stdout(StringIO()) as output:
            release_manifest.verify_manifest(data or self.manifest, current_inputs=strict)
        return output.getvalue()

    def test_frozen_snapshot_explicitly_reports_current_input_drift(self):
        message = self.verify()
        self.assertIn("frozen publication", message)
        self.assertIn("current editorial/build inputs differ", message)
        self.assertIn("does not verify a build of the current working tree", message)

    def test_current_inputs_mode_rejects_stale_artifacts(self):
        with self.assertRaisesRegex(ValueError, "Build input drift"):
            self.verify(strict=True)

    def test_legacy_manifest_still_requires_current_inputs(self):
        data = copy.deepcopy(self.manifest)
        del data["verification_scope"]
        with self.assertRaisesRegex(ValueError, "Build input drift"):
            self.verify(data)

    def test_altered_output_is_rejected(self):
        original = release_manifest.digest
        def altered(path):
            return "0" * 64 if path.endswith(".pdf") else original(path)
        with patch.object(release_manifest, "digest", side_effect=altered):
            with self.assertRaisesRegex(ValueError, "Artifact drift"):
                self.verify()

    def test_wrong_source_hash_is_rejected(self):
        data = copy.deepcopy(self.manifest)
        data["inputs_sha256"][release_manifest.STEM + ".md"] = "0" * 64
        with self.assertRaisesRegex(ValueError, "Uncommitted or altered build input"):
            self.verify(data)

    def test_omitted_output_is_rejected(self):
        data = copy.deepcopy(self.manifest)
        del data["outputs_sha256"][release_manifest.STEM + ".pdf"]
        with self.assertRaisesRegex(ValueError, "Incomplete artifact inventory"):
            self.verify(data)


if __name__ == "__main__":
    unittest.main()
