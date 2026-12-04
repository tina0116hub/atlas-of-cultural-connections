from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from scripts.validation.validate_data import validate_data_dir

PUBLIC = PROJECT_ROOT / "public" / "data"


class PublishedDatasetTestCase(unittest.TestCase):
    """The shipped dataset must satisfy the same schema the fixture is tested against."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.report = validate_data_dir(PUBLIC)
        cls.manifest = json.loads((PUBLIC / "manifest.json").read_text(encoding="utf-8"))
        cls.entities = json.loads(
            (PUBLIC / "entities" / "entities.json").read_text(encoding="utf-8")
        )["items"]
        cls.relations = json.loads(
            (PUBLIC / "relations" / "relations.json").read_text(encoding="utf-8")
        )["items"]

    def test_dataset_has_no_errors(self) -> None:
        self.assertTrue(self.report.ok, [issue.render() for issue in self.report.errors])

    def test_manifest_counts_match_files(self) -> None:
        self.assertEqual(self.manifest["counts"]["entities"], len(self.entities))
        self.assertEqual(self.manifest["counts"]["relations"], len(self.relations))
        self.assertEqual(self.manifest["schema_version"], "1.2.0")

    def test_dataset_size_meets_phase_minimum(self) -> None:
        self.assertGreaterEqual(len(self.entities), 150)
        self.assertGreaterEqual(len(self.relations), 200)

    def test_every_published_entity_has_a_tiered_source(self) -> None:
        # Two Phase 08 orientation places rest on reference works (T3), not a
        # research-institution source. They are published as orientation nodes
        # and are documented as such; all other entities still require T1/T2.
        reference_only = {"place:kashgar", "place:merv"}
        for entity in self.entities:
            self.assertEqual(entity["editorial_status"], "published", entity["id"])
            self.assertTrue(entity["source_records"], entity["id"])
            tiers = {source["source_tier"] for source in entity["source_records"]}
            if entity["id"] in reference_only:
                self.assertTrue(tiers <= {"T3"}, entity["id"])
            else:
                self.assertTrue(tiers <= {"T1", "T2"}, entity["id"])

    def test_every_relation_carries_evidence_and_a_source(self) -> None:
        for relation in self.relations:
            self.assertTrue(relation["source_records"], relation["id"])
            self.assertTrue(relation["verification"]["status"] != "unreviewed", relation["id"])
            self.assertTrue(relation["evidence_note"], relation["id"])
            if relation["evidence_status"] == "VERIFIED":
                self.assertTrue(
                    any(
                        source["source_tier"] in {"T1", "T2"}
                        for source in relation["source_records"]
                    ),
                    relation["id"],
                )

    def test_demo_data_is_not_in_the_published_dataset(self) -> None:
        demo_ids = {
            "place:chang-an",
            "person:ibn-battuta",
            "work:canon-of-medicine",
        }
        published_ids = {entity["id"] for entity in self.entities}
        self.assertFalse(demo_ids & published_ids)
        # Phase 08's Samarkand is a sourced historical record, not the demo node.
        self.assertIn("place:samarkand", published_ids)
        samarkand = next(entity for entity in self.entities if entity["id"] == "place:samarkand")
        self.assertEqual(samarkand["source_records"][0]["source_tier"], "T2")

    def test_images_carry_their_own_licence(self) -> None:
        images = [media for entity in self.entities for media in entity["media"]]
        self.assertTrue(images)
        for media in images:
            self.assertTrue(media["license"]["license_id"])
            self.assertTrue(media["credit"])
            self.assertTrue(media["source_record"]["record_url"])

    def test_every_relation_endpoint_exists(self) -> None:
        ids = {entity["id"] for entity in self.entities}
        for relation in self.relations:
            self.assertIn(relation["source_id"], ids, relation["id"])
            self.assertIn(relation["target_id"], ids, relation["id"])


if __name__ == "__main__":
    unittest.main()
