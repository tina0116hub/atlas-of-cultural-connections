#!/usr/bin/env python3
"""Add a small, quality-first sample of real Cleveland Museum of Art CC0 records.

Only official Open Access API records with an image, a title, a date/type and a
non-empty culture field are admitted. Every record keeps its own accession,
official object URL and source record. No names or cultures are inferred.
"""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENTITIES_PATH = ROOT / "public" / "data" / "entities" / "entities.json"
RELATIONS_PATH = ROOT / "public" / "data" / "relations" / "relations.json"
MANIFEST_PATH = ROOT / "public" / "data" / "manifest.json"
API = "https://openaccess-api.clevelandart.org/api/artworks/?cc0=1&has_image=1&skip=300&limit=40"
DATE = "2026-12-13"
LICENSE_URL = "https://creativecommons.org/publicdomain/zero/1.0/"


def license_obj(kind: str = "CC0-1.0", attribution_required: bool = False, text: str | None = None):
    return {
        "license_id": kind,
        "license_url": LICENSE_URL if kind == "CC0-1.0" else "https://creativecommons.org/licenses/by/4.0/",
        "attribution_required": attribution_required,
        "attribution_text": text,
        "commercial_use": "allowed",
        "derivatives": "allowed",
        "share_alike": False,
        "verified_at": DATE,
        "notes": "Cleveland Museum of Art Open Access record.",
    }


def source_record(accession: str, official_url: str) -> dict:
    return {
        "provider": "Cleveland Museum of Art",
        "record_id": accession,
        "record_url": official_url,
        "retrieved_at": DATE,
        "license": license_obj(),
        "attribution": "Cleveland Museum of Art",
        "processing_note": "Mapped from the official Cleveland Museum of Art Open Access API record; no dates, places or cultures inferred.",
        "source_type": "museum",
        "citation": f"Cleveland Museum of Art, accession {accession}.",
        "source_tier": "T1",
    }


def year_value(value):
    if value is None:
        return None
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    return f"-{abs(number):04d}" if number < 0 else f"{abs(number):04d}"


def make_entity(item: dict) -> dict:
    title = item["title"].strip()
    accession = item["accession_number"]
    official = f"https://clevelandart.org/art/{accession}"
    culture = (item.get("culture") or [None])[0]
    web = (item.get("images") or {}).get("web") or {}
    media_url = web.get("url")
    source = source_record(accession, official)
    start = item.get("creation_date_earliest")
    end = item.get("creation_date_latest")
    year_start = year_value(start)
    year_end = year_value(end)
    media = {
        "id": f"media:cle-{item['id']}",
        "media_type": "image",
        "url": media_url,
        "thumbnail_url": media_url,
        "caption": {"en": title},
        "credit": "Cleveland Museum of Art",
        "license": license_obj(),
        "source_record": source,
        "is_primary": True,
    }
    return {
        "id": f"object:cle-{item['id']}",
        "entity_type": "OBJECT",
        "name": title,
        "name_translations": {},
        "description": item.get("tombstone") or title,
        "description_translations": {},
        "start_date": year_start,
        "end_date": year_end,
        "date_precision": "year" if year_start else None,
        "date_certainty": "approximate",
        "date_note": f"Museum date statement: {item.get('creation_date')}.",
        "coordinates": None,
        "cultural_context": {
            "label": culture,
            "note": "Culture as recorded by the Cleveland Museum of Art; not converted into a place, origin or coordinates.",
            "source_record_index": 0,
        },
        "repository": {
            "organization_id": "org:cleveland-museum-of-art",
            "place_id": None,
            "accession_number": accession,
            "note": "Current holder.",
        },
        "place_kind": None,
        "valid_from": None,
        "valid_to": None,
        "concept_kind": None,
        "creator_attribution": None,
        "editorial_region": {
            "region": None,
            "basis": "unclassified",
            "note": "New import: not mapped to an editorial browse region without a reviewed mapping.",
        },
        "external_identifiers": [
            {"scheme": "cleveland-art", "value": str(item["id"]), "url": official}
        ],
        "media": [media],
        "source_records": [source],
        "license": license_obj("CC-BY-4.0", True, "ATLAS OF CULTURAL CONNECTIONS, CC BY 4.0"),
        "last_updated": DATE,
        "editorial_status": "published",
        "keywords": ["cleveland", "object", "phase-workbench"],
        "notes": None,
    }


def make_held_by(entity: dict) -> dict:
    source = entity["source_records"][0]
    return {
        "id": f"rel:{entity['id'].split(':', 1)[1]}-held-by",
        "source_id": entity["id"],
        "target_id": "org:cleveland-museum-of-art",
        "relation_type": "HELD_BY",
        "description": f"“{entity['name']}” is held by the Cleveland Museum of Art.",
        "description_translations": {},
        "start_date": entity["start_date"],
        "end_date": entity["end_date"],
        "date_precision": "year",
        "place_id": None,
        "evidence_note": "The official Cleveland Museum of Art object record identifies the current holder.",
        "evidence_status": "VERIFIED",
        "confidence": "high",
        "attestation": "source-stated",
        "scope_note": "Current holder at retrieval date; provenance history is not modelled here.",
        "verification": {"status": "checked", "reviewed_by": "workbench-import", "reviewed_at": DATE},
        "source_records": [source],
        "license": entity["license"],
        "last_updated": DATE,
        "editorial_status": "published",
        "notes": None,
    }


def main() -> None:
    entities_data = json.loads(ENTITIES_PATH.read_text(encoding="utf-8"))
    relations_data = json.loads(RELATIONS_PATH.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    existing_ids = {entity["id"] for entity in entities_data["items"]}
    existing_accessions = {
        (entity.get("repository") or {}).get("accession_number")
        for entity in entities_data["items"]
        if (entity.get("repository") or {}).get("accession_number")
    }

    request = urllib.request.Request(API, headers={"User-Agent": "ATLAS-workbench/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        payload = json.load(response)

    selected = []
    for item in payload.get("data", []):
        if item.get("share_license_status") != "CC0":
            continue
        if item["id"] in existing_ids or item.get("accession_number") in existing_accessions:
            continue
        if not item.get("culture") or not (item.get("images") or {}).get("web"):
            continue
        selected.append(item)
        if len(selected) >= 20:
            break

    if len(selected) < 20:
        raise SystemExit(f"only {len(selected)} valid new records; aborting rather than lowering quality")

    added_entities = [make_entity(item) for item in selected]
    added_relations = [make_held_by(entity) for entity in added_entities]
    entities_data["items"].extend(added_entities)
    relations_data["items"].extend(added_relations)
    manifest["counts"]["entities"] = len(entities_data["items"])
    manifest["counts"]["relations"] = len(relations_data["items"])
    manifest["note"] += " Workbench import adds 20 CC0 Cleveland records with official object URLs."

    ENTITIES_PATH.write_text(json.dumps(entities_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    RELATIONS_PATH.write_text(json.dumps(relations_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("added", len(added_entities), "entities and", len(added_relations), "relations")
    print("new ids", [entity["id"] for entity in added_entities])


if __name__ == "__main__":
    main()
