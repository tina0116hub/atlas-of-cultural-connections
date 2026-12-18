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
        self.assertEqual(len(self.artifacts), 1000)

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

    def test_media_bearing_artifacts_have_local_image_derivatives(self) -> None:
        # AIC metadata-only records are an intentional current policy; every
        # artifact that actually publishes media must have its local derivative.
        media_artifacts = [artifact for artifact in self.artifacts if artifact.get("media")]
        self.assertEqual(len(media_artifacts), 692)
        for artifact in media_artifacts:
            slug = image_slug(artifact["id"])
            self.assertTrue(
                (DATA / "thumbs" / f"{slug}.webp").exists(),
                f"missing thumbnail for {artifact['id']}",
            )

    def test_no_empty_artifact_names_or_media_urls(self) -> None:
        for artifact in self.artifacts:
            self.assertTrue(artifact["name"].strip())
            primary = [
                media
                for media in artifact.get("media", [])
                if media.get("is_primary")
            ]
            is_aic = (
                (artifact.get("repository") or {}).get("organization_id")
                == "org:art-institute-of-chicago"
            )
            if is_aic:
                # Current AIC policy: retain metadata, withhold public media.
                self.assertEqual(artifact.get("media"), [], artifact["id"])
                self.assertTrue(artifact["source_records"], artifact["id"])
                self.assertTrue(
                    (artifact.get("taxonomy") or {}).get("source_classification"),
                    artifact["id"],
                )
            else:
                self.assertTrue(primary or artifact.get("media"), artifact["id"])

    def test_new_cleveland_records_are_sourced(self) -> None:
        new = [
            entity
            for entity in self.artifacts
            if "catalogue-open-data" in (entity.get("keywords") or []) and entity["repository"]["organization_id"] == "org:cleveland-museum-of-art"
        ]
        self.assertEqual(len(new), 400)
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

    def test_cottage_official_type_and_material(self) -> None:
        cottage = next(
            entity for entity in self.artifacts if entity["id"] == "object:cle-122345"
        )
        self.assertEqual(cottage["repository"]["accession_number"], "1942.641")
        self.assertIn("source-type:Painting", cottage["keywords"])
        self.assertEqual(cottage["notes"], "oil on canvas")
        self.assertEqual(cottage["cultural_context"]["label"], "Netherlands")

    def test_collar_source_fields_and_image(self) -> None:
        collar = next(
            entity for entity in self.artifacts if entity["id"] == "object:met-125390"
        )
        self.assertEqual(collar["repository"]["accession_number"], "C.I.40.56.1a–c")
        self.assertEqual(collar["taxonomy"]["source_culture"], "China")
        self.assertIn("source-type:Accessory-Neckwear", collar["keywords"])
        self.assertTrue(collar["media"][0]["url"].startswith("https://images.metmuseum.org/"))
        self.assertTrue((DATA / "thumbs" / "object-met-125390.webp").exists())

    def test_earring_source_fields_and_image(self) -> None:
        earring = next(
            entity for entity in self.artifacts if entity["id"] == "object:met-444693"
        )
        self.assertFalse(earring["taxonomy"]["source_culture"])
        self.assertIn("Uzbekistan", earring["taxonomy"]["source_geography"])
        self.assertEqual(earring["keywords"][-1], "source-type:Jewelry")
        self.assertTrue((DATA / "thumbs" / "object-met-444693.webp").exists())

    def test_quality_subset_is_within_agreed_range(self) -> None:
        # Final admission: 1,000 metadata-complete objects. The homepage now
        # loads all 1,000 regardless of image availability; 692 carry images.
        quality = []
        for entity in self.artifacts:
            taxonomy = entity.get("taxonomy") or {}
            source_type = any(
                keyword.startswith("source-type:") for keyword in entity.get("keywords", [])
            )
            is_aic = (
                entity["repository"]["organization_id"] == "org:art-institute-of-chicago"
            )
            if (
                source_type
                and entity["repository"].get("accession_number")
                and (entity.get("media") or is_aic)
                and taxonomy.get("source_geography") is not None
            ):
                quality.append(entity)
        self.assertEqual(len(quality), 1000)
        image_quality = [entity for entity in quality if entity.get("media")]
        self.assertGreaterEqual(len(image_quality), 500)
        self.assertLessEqual(len(image_quality), 800)

    def test_official_source_types_are_attached(self) -> None:
        tagged = [
            artifact
            for artifact in self.artifacts
            if any(keyword.startswith("source-type:") for keyword in artifact.get("keywords", []))
        ]
        self.assertGreaterEqual(len(tagged), 850)
        for artifact in tagged:
            self.assertTrue(
                any(
                    keyword.startswith("source-type:") and keyword.split(":", 1)[1].strip()
                    for keyword in artifact.get("keywords", [])
                ),
                artifact["id"],
            )


if __name__ == "__main__":
    unittest.main()
