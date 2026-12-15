from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

PUBLIC = PROJECT_ROOT / "public" / "data"
SRC = PROJECT_ROOT / "src"


class RemediationTestCase(unittest.TestCase):
    """Regression tests for the pre-Phase-03 audit findings."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.entities = json.loads((PUBLIC / "entities" / "entities.json").read_text(encoding="utf-8"))["items"]
        cls.relations = json.loads((PUBLIC / "relations" / "relations.json").read_text(encoding="utf-8"))["items"]
        cls.manifest = json.loads((PUBLIC / "manifest.json").read_text(encoding="utf-8"))

    def test_no_organisation_is_modelled_as_a_person(self) -> None:
        persons = {entity["id"]: entity for entity in self.entities if entity["entity_type"] == "PERSON"}
        ids = {entity["id"] for entity in self.entities}
        # The final three-source catalogue retired the old Liberty/Union
        # context entities; they must not reappear as PERSON or ORG nodes.
        self.assertNotIn("person:liberty-and-co", persons)
        self.assertNotIn("person:union-porcelain-works", persons)
        self.assertNotIn("org:liberty-and-co", ids)
        self.assertNotIn("org:union-porcelain-works", ids)

    def test_anonymous_creators_are_attribution_not_person(self) -> None:
        ids = {entity["id"] for entity in self.entities if entity["entity_type"] == "PERSON"}
        for anonymous in (
            "person:chinese-painter",
            "person:maori-artist",
            "person:peruvian-artist",
            "person:mabuiag-island-artist",
        ):
            self.assertNotIn(anonymous, ids)
        attributed = [entity for entity in self.entities if entity.get("creator_attribution")]
        self.assertTrue(attributed)
        for entity in attributed:
            self.assertTrue(entity["creator_attribution"]["label"])
            self.assertEqual(entity["creator_attribution"]["source_record_index"], 0)

    def test_liberties_placeholder_end_date_is_gone(self) -> None:
        # Liberty is not part of the final 1,000-object catalogue; ensure the
        # old placeholder value has not leaked back into any remaining node.
        self.assertNotIn(
            "org:liberty-and-co",
            {entity["id"] for entity in self.entities},
        )
        for entity in self.entities:
            self.assertNotIn("2050", str(entity.get("end_date") or ""), entity["id"])
            self.assertNotIn("2050", str(entity.get("date_note") or ""), entity["id"])

    def test_goya_has_full_name(self) -> None:
        # No PERSON node remains in the final object-only catalogue. If a Goya
        # attribution/name is present, it must use the full name.
        self.assertNotIn("person:goya", {entity["id"] for entity in self.entities})
        goya = [
            entity
            for entity in self.entities
            if "goya" in (entity.get("name") or "").lower()
        ]
        for entity in goya:
            self.assertIn("Francisco de Goya y Lucientes", entity["name"])

    def test_recorded_country_is_not_called_origin(self) -> None:
        types = {relation["relation_type"] for relation in self.relations}
        self.assertIn("SOURCE_RECORDED_COUNTRY", types)
        self.assertNotIn("ORIGINATES_IN", types)
        for relation in self.relations:
            if relation["relation_type"] == "SOURCE_RECORDED_COUNTRY":
                self.assertIn("not a historical origin", relation["scope_note"])
                self.assertTrue(relation["attestation"] == "source-stated")

    def test_every_entity_has_editorial_region_and_attestation(self) -> None:
        for entity in self.entities:
            region = entity.get("editorial_region")
            self.assertIsNotNone(region, entity["id"])
            self.assertIn(region["basis"], {"museum-country", "culture-attribution", "manual", "unclassified"})
        for relation in self.relations:
            self.assertIn(relation["attestation"], {"source-stated", "independently-corroborated", "inferred"})
            self.assertIn(relation["verification"]["reviewed_by"], {"automated-qa:met-import", "automated-qa:phase03-import", "automated-qa:phase08-silk-road", "workbench-import", "quality-import"})

    def test_no_duplicate_accession(self) -> None:
        accessions = [
            entity["repository"]["accession_number"]
            for entity in self.entities
            if entity.get("repository") and entity["repository"].get("accession_number")
        ]
        self.assertEqual(len(accessions), len(set(accessions)))

    def test_status_copy_no_longer_claims_an_empty_dataset(self) -> None:
        forbidden = [
            "No records published yet",
            "public dataset is intentionally empty",
            "The graph is the one module with a working interaction prototype today",
        ]
        for path in SRC.rglob("*.tsx"):
            text = path.read_text(encoding="utf-8")
            for phrase in forbidden:
                self.assertNotIn(phrase, text, f"{path} still contains {phrase!r}")

    def test_manifest_matches_remediated_dataset(self) -> None:
        self.assertEqual(self.manifest["schema_version"], "1.2.0")
        self.assertEqual(self.manifest["counts"]["entities"], len(self.entities))
        self.assertEqual(self.manifest["counts"]["relations"], len(self.relations))


if __name__ == "__main__":
    unittest.main()
