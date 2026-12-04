from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

PUBLIC = PROJECT_ROOT / "public" / "data"


class MultiSourceTestCase(unittest.TestCase):
    """The first non-Met batch must stay separate, traceable and non-destructive."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.entities = json.loads((PUBLIC / "entities" / "entities.json").read_text(encoding="utf-8"))["items"]
        cls.relations = json.loads((PUBLIC / "relations" / "relations.json").read_text(encoding="utf-8"))["items"]
        cls.manifest = json.loads((PUBLIC / "manifest.json").read_text(encoding="utf-8"))
        cls.providers = {
            source["provider"]
            for entity in cls.entities
            for source in entity["source_records"]
        }

    def test_at_least_three_sources(self) -> None:
        self.assertGreaterEqual(len(self.providers), 3)
        self.assertIn("The Metropolitan Museum of Art", self.providers)
        self.assertIn("Cleveland Museum of Art", self.providers)
        self.assertIn("Rijksmuseum", self.providers)

    def test_met_core_preserved(self) -> None:
        met = [entity for entity in self.entities if any(
            source["provider"] == "The Metropolitan Museum of Art" for source in entity["source_records"]
        )]
        self.assertEqual(len(met), 215)

    def test_first_batch_has_at_least_40_entities(self) -> None:
        non_met = [entity for entity in self.entities if not any(
            source["provider"] == "The Metropolitan Museum of Art" for source in entity["source_records"]
        )]
        self.assertGreaterEqual(len(non_met), 40)
        self.assertGreaterEqual(len({entity["entity_type"] for entity in non_met}), 2)

    def test_at_least_four_regions(self) -> None:
        regions = {entity["editorial_region"]["region"] for entity in self.entities if entity.get("editorial_region")}
        self.assertGreaterEqual(len(regions), 4)

    def test_every_new_relation_has_source_and_attestation(self) -> None:
        non_met_relations = [relation for relation in self.relations if relation["id"].startswith(("rel:cle-", "rel:rijks-"))]
        self.assertGreaterEqual(len(non_met_relations), 20)
        for relation in non_met_relations:
            self.assertTrue(relation["source_records"])
            self.assertEqual(relation["attestation"], "source-stated")
            self.assertEqual(relation["verification"]["reviewed_by"], "automated-qa:phase03-import")

    def test_no_duplicate_provider_accession(self) -> None:
        keys = [
            f"{entity['source_records'][0]['provider']}|{entity['repository']['accession_number']}"
            for entity in self.entities
            if entity.get("repository") and entity["repository"].get("accession_number")
        ]
        self.assertEqual(len(keys), len(set(keys)))

    def test_manifest_matches_files(self) -> None:
        self.assertEqual(self.manifest["counts"]["entities"], len(self.entities))
        self.assertEqual(self.manifest["counts"]["relations"], len(self.relations))
        self.assertEqual(self.manifest["schema_version"], "1.2.0")

    def test_no_cross_culture_relation_was_manufactured(self) -> None:
        """The first batch must not claim trade/influence from shared metadata."""
        allowed = {"CREATED", "HELD_BY", "SOURCE_RECORDED_COUNTRY"}
        self.assertTrue({relation["relation_type"] for relation in self.relations} <= allowed)


if __name__ == "__main__":
    unittest.main()
