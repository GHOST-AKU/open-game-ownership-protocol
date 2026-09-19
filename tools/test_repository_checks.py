import unittest
from pathlib import Path

if __package__:
    from .check_docs import commerce_arithmetic_errors
    from .release_manifest import source_metadata
else:
    from check_docs import commerce_arithmetic_errors
    from release_manifest import source_metadata


ROOT = Path(__file__).resolve().parents[1]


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
    def test_release_metadata_comes_from_whitepaper_front_matter(self):
        source = (ROOT / "whitepaper" / "open-game-ownership-protocol-whitepaper.md").read_text(encoding="utf-8")
        metadata = source_metadata()
        self.assertIn(f'date: "{metadata["editorial_date"]}"', source)
        self.assertIn(f'version: "{metadata["display_version"]}"', source)


if __name__ == "__main__":
    unittest.main()
