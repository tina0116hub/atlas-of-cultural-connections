from __future__ import annotations

import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from scripts.validation.validate_data import validate_data_dir

DATA_DIR = PROJECT_ROOT / "public" / "data"


class PublicDatasetTestCase(unittest.TestCase):
    """The dataset that ships with the site must always be schema-valid.

    Phase 03 publishes the first reviewed pilot. "Non-empty" is not enough: the
    same validator that checks the synthetic fixture must check the real files.
    """

    def test_shipped_dataset_validates(self) -> None:
        report = validate_data_dir(DATA_DIR)
        self.assertTrue(report.ok, [issue.render() for issue in report.errors])

    def test_shipped_dataset_is_published(self) -> None:
        counts = validate_data_dir(DATA_DIR).stats
        self.assertGreaterEqual(counts["entities"], 150)
        self.assertGreaterEqual(counts["relations"], 200)


if __name__ == "__main__":
    unittest.main()
