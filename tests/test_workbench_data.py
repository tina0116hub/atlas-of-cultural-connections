"""Workbench data integrity checks.

These tests are deliberately independent of the React UI: they protect the
published JSON layer, the artifact identifiers, image derivatives and the raw
relation endpoints that the graph consumes.
"""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data"


def load(name: str) -> dict:
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def image_slug(entity_id: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]+", "-", entity_id).strip("-")


class WorkbenchDataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.entities = load("entities/entities.json")["items"]
        cls.relations = load("relations/relations.json")["items"]
        cls.manifest = load("manifest.json")
        cls.artifacts = [
            entity
            for entity in cls.entities
            if entity.get("entity_type") in {"OBJECT", "WORK"}
        ]

    def test_counts_match_manifest(self) -> None:
        self.assertEqual(self.manifest["counts"]["entities"], len(self.entities))
        self.assertEqual(self.manifest["counts"]["relations"], len(self.relations))
        self.assertEqual(len(self.artifacts), 246)

    def test_entity_ids_unique(self) -> None:
        counts = Counter(entity["id"] for entity in self.entities)
        self.assertEqual([key for key, value in counts.items() if value > 1], [])

    def test_artifact_accessions_unique_within_museum(self) -> None:
        seen: dict[tuple[str, str], str] = {}
        for artifact in self.artifacts:
            repository = artifact.get("repository") or {}
            organization = repository.get("organization_id")
            accession = repository.get("accession_number")
            if not organization or not accession:
                continue
            key = (organization, accession)
            if key in seen:
                self.fail(f"duplicate accession {key}: {seen[key]} and {artifact['id']}")
            seen[key] = artifact["id"]

    def test_raw_relation_endpoints_exist(self) -> None:
        ids = {entity["id"] for entity in self.entities}
        bad = [
            relation["id"]
            for relation in self.relations
            if relation["source_id"] not in ids or relation["target_id"] not in ids
        ]
        self.assertEqual(bad, [])

    def test_all_artifacts_have_local_image_derivatives(self) -> None:
        for artifact in self.artifacts:
            slug = image_slug(artifact["id"])
            self.assertTrue(
                (DATA / "thumbs" / f"{slug}.jpg").exists(),
                f"missing thumbnail for {artifact['id']}",
            )
            self.assertTrue(
                (DATA / "artifacts" / f"{slug}.jpg").exists(),
                f"missing detail image for {artifact['id']}",
            )

    def test_no_empty_artifact_names_or_media_urls(self) -> None:
        for artifact in self.artifacts:
            self.assertTrue(artifact["name"].strip())
            primary = [
                media
                for media in artifact.get("media", [])
                if media.get("is_primary")
            ]
            self.assertTrue(primary or artifact.get("media"), artifact["id"])

    def test_new_cleveland_records_are_sourced(self) -> None:
        new = [
            entity
            for entity in self.artifacts
            if "phase-workbench" in (entity.get("keywords") or [])
        ]
        self.assertEqual(len(new), 20)
        for entity in new:
            self.assertEqual(entity["repository"]["organization_id"], "org:cleveland-museum-of-art")
            self.assertTrue(entity["source_records"])
            self.assertTrue(entity["source_records"][0]["record_url"].startswith("https://"))
            self.assertTrue(entity["media"])

    def test_no_duplicate_artifact_source_record_pairs(self) -> None:
        keys = defaultdict(list)
        for artifact in self.artifacts:
            for source in artifact.get("source_records", []):
                keys[(source.get("provider"), source.get("record_id"))].append(artifact["id"])
        duplicates = {
            key: ids
            for key, ids in keys.items()
            if len(set(ids)) > 1
        }
        self.assertEqual(duplicates, {})


if __name__ == "__main__":
    unittest.main()
