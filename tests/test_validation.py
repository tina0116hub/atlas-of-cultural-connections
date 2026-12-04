from __future__ import annotations

import copy
import json
import sys
import unittest
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from scripts.validation.validate_data import (
    Report,
    check_schema_versions,
    validate_data_dir,
    validate_dataset,
    validate_manifest,
)

FIXTURE_PATH = PROJECT_ROOT / "tests" / "fixtures" / "atlas_fixture.json"


class ValidationTestCase(unittest.TestCase):
    """Rules that keep the atlas honest, expressed as executable tests."""

    def setUp(self) -> None:
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        self.entities: list[dict[str, Any]] = copy.deepcopy(payload["entities"])
        self.relations: list[dict[str, Any]] = copy.deepcopy(payload["relations"])
        self.collections: list[dict[str, Any]] = copy.deepcopy(payload["collections"])

    def validate(self) -> Report:
        return validate_dataset(self.entities, self.relations, self.collections)

    def error_codes(self, report: Report) -> set[str]:
        return {issue.code for issue in report.errors}

    # -- baseline ---------------------------------------------------------

    def test_fixture_is_valid(self) -> None:
        report = self.validate()
        self.assertTrue(report.ok, [issue.render() for issue in report.errors])
        self.assertEqual(report.warnings, [], [issue.render() for issue in report.warnings])
        self.assertEqual(report.stats, {"entities": 2, "relations": 1, "collections": 0})

    # -- structure --------------------------------------------------------

    def test_missing_required_field_is_an_error(self) -> None:
        del self.entities[0]["license"]
        report = self.validate()
        self.assertIn("FIELD_MISSING", self.error_codes(report))

    def test_unknown_field_is_a_warning_only(self) -> None:
        self.entities[0]["mystery_field"] = "surprise"
        report = self.validate()
        self.assertTrue(report.ok)
        self.assertIn("FIELD_UNKNOWN", {issue.code for issue in report.warnings})

    def test_entity_id_must_match_entity_type(self) -> None:
        self.entities[0]["id"] = "place:fixture-alpha"
        report = self.validate()
        self.assertIn("ENTITY_ID_PREFIX", self.error_codes(report))

    def test_duplicate_entity_id_is_rejected(self) -> None:
        self.entities.append(copy.deepcopy(self.entities[0]))
        report = self.validate()
        self.assertIn("ENTITY_ID_DUPLICATE", self.error_codes(report))

    def test_end_date_before_start_date_is_rejected(self) -> None:
        self.entities[0]["start_date"] = "1970"
        self.entities[0]["end_date"] = "1900"
        report = self.validate()
        self.assertIn("FIELD_DATE_ORDER", self.error_codes(report))

    def test_coordinates_must_be_within_range(self) -> None:
        self.entities[1]["coordinates"]["latitude"] = 120
        report = self.validate()
        self.assertIn("GEO_LATITUDE", self.error_codes(report))

    # -- licensing --------------------------------------------------------

    def test_published_record_needs_a_resolved_licence(self) -> None:
        self.entities[0]["license"]["license_id"] = "UNKNOWN"
        report = self.validate()
        self.assertIn("LICENSE_UNRESOLVED", self.error_codes(report))

    def test_published_record_needs_a_source(self) -> None:
        self.entities[0]["source_records"] = []
        report = self.validate()
        self.assertIn("ENTITY_UNSOURCED", self.error_codes(report))

    def test_source_record_keeps_provenance_fields(self) -> None:
        self.entities[0]["source_records"][0]["record_id"] = ""
        report = self.validate()
        self.assertIn("SOURCE_IDENTITY", self.error_codes(report))

    # -- evidence grades --------------------------------------------------

    def test_verified_relation_without_source_is_rejected(self) -> None:
        self.relations[0]["source_records"] = []
        report = self.validate()
        codes = self.error_codes(report)
        self.assertIn("EVIDENCE_SOURCES", codes)
        self.assertIn("RELATION_UNSOURCED", codes)

    def test_inferred_relation_requires_note_and_confidence(self) -> None:
        self.relations[0]["evidence_status"] = "INFERRED"
        self.relations[0]["evidence_note"] = None
        self.relations[0]["confidence"] = None
        report = self.validate()
        codes = self.error_codes(report)
        self.assertIn("EVIDENCE_NOTE_REQUIRED", codes)
        self.assertIn("EVIDENCE_CONFIDENCE_REQUIRED", codes)

    def test_inferred_relation_with_reasoning_is_accepted(self) -> None:
        self.relations[0]["evidence_status"] = "INFERRED"
        self.relations[0]["confidence"] = "medium"
        self.relations[0]["evidence_note"] = "Inferred from a later catalogue entry; no direct source."
        report = self.validate()
        self.assertTrue(report.ok, [issue.render() for issue in report.errors])

    def test_disputed_relation_needs_two_sources(self) -> None:
        self.relations[0]["evidence_status"] = "DISPUTED"
        self.relations[0]["confidence"] = "medium"
        report = self.validate()
        self.assertIn("EVIDENCE_SOURCES", self.error_codes(report))

    def test_verification_cannot_be_claimed_without_sources(self) -> None:
        """The one rule that must never regress: no sources, no 'verified'."""
        self.relations[0]["evidence_status"] = "VERIFIED"
        self.relations[0]["source_records"] = []
        report = self.validate()
        self.assertFalse(report.ok)

    # -- referential integrity -------------------------------------------

    def test_relation_endpoint_must_exist(self) -> None:
        self.relations[0]["target_id"] = "place:missing"
        report = self.validate()
        self.assertIn("RELATION_ENDPOINT", self.error_codes(report))

    def test_place_id_must_reference_a_place(self) -> None:
        self.relations[0]["place_id"] = "person:fixture-alpha"
        report = self.validate()
        self.assertIn("RELATION_PLACE", self.error_codes(report))

    def test_relation_cannot_be_a_self_loop(self) -> None:
        self.relations[0]["target_id"] = self.relations[0]["source_id"]
        report = self.validate()
        self.assertIn("RELATION_SELF_LOOP", self.error_codes(report))


class SchemaV11TestCase(unittest.TestCase):
    """Rules introduced by schema 1.1: kinds, tiers, review and domain/range."""

    def setUp(self) -> None:
        payload = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        self.entities: list[dict[str, Any]] = copy.deepcopy(payload["entities"])
        self.relations: list[dict[str, Any]] = copy.deepcopy(payload["relations"])
        self.collections: list[dict[str, Any]] = copy.deepcopy(payload["collections"])

    def validate(self) -> Report:
        return validate_dataset(self.entities, self.relations, self.collections)

    def error_codes(self, report: Report) -> set[str]:
        return {issue.code for issue in report.errors}

    def warning_codes(self, report: Report) -> set[str]:
        return {issue.code for issue in report.warnings}

    def add_object(self) -> str:
        obj = copy.deepcopy(self.entities[0])
        obj["id"] = "object:fixture-thing"
        obj["entity_type"] = "OBJECT"
        obj["place_kind"] = None
        obj["concept_kind"] = None
        obj["repository"] = None
        self.entities.append(obj)
        return obj["id"]

    def add_organization(self) -> str:
        org = copy.deepcopy(self.entities[0])
        org["id"] = "org:fixture-institute"
        org["entity_type"] = "ORGANIZATION"
        org["place_kind"] = None
        org["concept_kind"] = None
        org["repository"] = None
        self.entities.append(org)
        return org["id"]

    def add_inferred_relation(self, relation_type: str, source_id: str) -> None:
        rel = copy.deepcopy(self.relations[0])
        rel["id"] = f"rel:fixture-{relation_type.lower().replace('_', '-')}"
        rel["source_id"] = source_id
        rel["relation_type"] = relation_type
        rel["evidence_status"] = "INFERRED"
        rel["confidence"] = "low"
        rel["evidence_note"] = "Synthetic inference for the validator test suite."
        self.relations.append(rel)

    # -- kinds -------------------------------------------------------------

    def test_place_requires_place_kind(self) -> None:
        self.entities[1]["place_kind"] = None
        report = self.validate()
        self.assertIn("PLACE_KIND_REQUIRED", self.error_codes(report))

    def test_concept_requires_concept_kind(self) -> None:
        concept = copy.deepcopy(self.entities[0])
        concept["id"] = "concept:fixture-alpha"
        concept["entity_type"] = "CONCEPT"
        concept["concept_kind"] = None
        self.entities.append(concept)
        report = self.validate()
        self.assertIn("CONCEPT_KIND_REQUIRED", self.error_codes(report))

    def test_repository_is_rejected_on_a_person(self) -> None:
        self.entities[0]["repository"] = {
            "organization_id": None,
            "place_id": None,
            "accession_number": "FIX-1",
            "note": None,
        }
        report = self.validate()
        self.assertIn("REPOSITORY_DOMAIN", self.error_codes(report))

    def test_cultural_context_index_must_exist(self) -> None:
        self.entities[1]["cultural_context"]["source_record_index"] = 9
        report = self.validate()
        self.assertIn("CULTURE_SOURCE", self.error_codes(report))

    def test_place_validity_window_must_be_ordered(self) -> None:
        self.entities[1]["valid_from"] = "2000"
        self.entities[1]["valid_to"] = "1800"
        report = self.validate()
        self.assertIn("FIELD_DATE_ORDER", self.error_codes(report))

    # -- evidence tiers ----------------------------------------------------

    def test_verified_rejects_a_reference_work_only(self) -> None:
        self.relations[0]["source_records"][0]["source_tier"] = "T3"
        report = self.validate()
        self.assertIn("EVIDENCE_TIER", self.error_codes(report))

    def test_verified_rejects_an_aggregator_only(self) -> None:
        self.relations[0]["source_records"][0]["source_tier"] = "T4"
        report = self.validate()
        self.assertIn("EVIDENCE_TIER", self.error_codes(report))

    def test_source_record_requires_a_tier(self) -> None:
        del self.relations[0]["source_records"][0]["source_tier"]
        report = self.validate()
        self.assertIn("FIELD_MISSING", self.error_codes(report))

    # -- relation semantics ------------------------------------------------

    def test_born_in_rejects_an_object(self) -> None:
        object_id = self.add_object()
        self.add_inferred_relation("BORN_IN", object_id)
        report = self.validate()
        self.assertIn("RELATION_DOMAIN", self.error_codes(report))

    def test_affiliated_with_rejects_a_place_target(self) -> None:
        self.relations[0]["relation_type"] = "AFFILIATED_WITH"
        self.relations[0]["target_id"] = "place:fixture-port"
        report = self.validate()
        self.assertIn("RELATION_RANGE", self.error_codes(report))

    def test_associated_with_warns_when_a_specific_type_exists(self) -> None:
        object_id = self.add_object()
        self.add_inferred_relation("ASSOCIATED_WITH", object_id)
        report = self.validate()
        self.assertIn("ASSOCIATED_WITH_SPECIFIC", self.warning_codes(report))

    def test_originates_in_accepts_an_object(self) -> None:
        object_id = self.add_object()
        self.add_inferred_relation("ORIGINATES_IN", object_id)
        report = self.validate()
        self.assertTrue(report.ok, [issue.render() for issue in report.errors])

    def test_affiliated_with_accepts_an_organization(self) -> None:
        organization_id = self.add_organization()
        self.relations[0]["relation_type"] = "AFFILIATED_WITH"
        self.relations[0]["target_id"] = organization_id
        report = self.validate()
        self.assertTrue(report.ok, [issue.render() for issue in report.errors])

    # -- review state ------------------------------------------------------

    def test_published_relation_must_be_reviewed(self) -> None:
        self.relations[0]["verification"]["status"] = "unreviewed"
        report = self.validate()
        self.assertIn("VERIFICATION_REQUIRED", self.error_codes(report))

    def test_verification_status_must_be_known(self) -> None:
        self.relations[0]["verification"]["status"] = "probably-fine"
        report = self.validate()
        self.assertIn("FIELD_ENUM", self.error_codes(report))

    # -- schema versions ---------------------------------------------------

    def test_schema_version_mismatch_is_an_error(self) -> None:
        report = check_schema_versions({"schema_version": "1.1.0"}, {"entities": "1.0.0"})
        self.assertIn("MANIFEST_SCHEMA_MISMATCH", {issue.code for issue in report.errors})

    def test_stale_manifest_schema_is_a_warning(self) -> None:
        report = check_schema_versions({"schema_version": "1.0.0"}, {"entities": "1.0.0"})
        self.assertTrue(report.ok)
        self.assertIn("SCHEMA_VERSION_STALE", {issue.code for issue in report.warnings})


class ManifestTestCase(unittest.TestCase):
    """The manifest drives every published count, so it is validated too.

    Manifest validation is deliberately file-system free, which keeps this test
    suite runnable on locked-down machines and usable from export scripts.
    """

    def setUp(self) -> None:
        self.counts = {"entities": 2, "relations": 1, "collections": 0}
        self.manifest: dict[str, Any] = {
            "atlas_version": "0.1.0",
            "schema_version": "1.0.0",
            "generated_at": None,
            "counts": dict(self.counts),
            "files": {
                "entities": "entities/entities.json",
                "relations": "relations/relations.json",
                "collections": "collections/collections.json",
                "geography": "geography/places.geojson",
            },
            "note": "Fixture manifest.",
        }

    def validate(self, *, exists: Any = None, counts: dict[str, int] | None = None) -> Report:
        return validate_manifest(
            self.manifest,
            counts or self.counts,
            exists or (lambda path: True),
        )

    def test_consistent_manifest_passes(self) -> None:
        report = self.validate()
        self.assertTrue(report.ok, [issue.render() for issue in report.errors])

    def test_count_mismatch_is_an_error(self) -> None:
        report = self.validate(counts={"entities": 5, "relations": 1, "collections": 0})
        self.assertIn("MANIFEST_COUNT_MISMATCH", {issue.code for issue in report.errors})

    def test_missing_dataset_file_is_an_error(self) -> None:
        report = self.validate(exists=lambda path: path != "entities/entities.json")
        self.assertIn("MANIFEST_FILE_MISSING", {issue.code for issue in report.errors})

    def test_generated_at_must_be_a_date_or_null(self) -> None:
        self.manifest["generated_at"] = "yesterday"
        report = self.validate()
        self.assertIn("FIELD_DATE", {issue.code for issue in report.errors})

    def test_non_object_manifest_is_rejected(self) -> None:
        self.manifest = []  # type: ignore[assignment]
        report = self.validate()
        self.assertIn("MANIFEST_STRUCTURE", {issue.code for issue in report.errors})


if __name__ == "__main__":
    unittest.main()
