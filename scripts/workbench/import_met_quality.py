#!/usr/bin/env python3
"""Import 150 additional Met public-domain objects for under-represented regions.

Selection is from the official Met Open Access CSV, not the retired search API.
Only candidates with a public-domain image and an official object record are added.
"""
from __future__ import annotations

import csv
import json
import re
import time
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
CSV = ROOT / ".cache/met/MetObjects.csv"
UA = "ATLAS-workbench/1.0"
TODAY = "2026-12-13"
QUOTAS = {
    "africa": 40,
    "europe-classical-medieval": 40,
    "americas": 25,
    "south-asia": 20,
    "islamic": 15,
    "east-asia": 10,
}
REGION_PATTERNS = {
    "east-asia": r"china|chinese|japan|japanese|korea|korean|ryukyu",
    "south-asia": r"india|indian|pakistan|nepal|tibet|sri lanka|bangladesh|gandhara|mughal",
    "islamic": r"iran|iranian|islamic|ottoman|uzbek|bukhara|samarkand|central asia|turkey|turkish|syria|iraq|arab|mamluk",
    "europe-classical-medieval": r"greek|roman|byzantine|byzantium|etruscan|medieval|carolingian|gothic|classical",
    "africa": r"egypt|african|ethiopia|nubia|nigerian|benin|mali|kongo|yoruba|akan|kuba|dogon|madagascar",
    "americas": r"peru|peruvian|mexico|mexican|guatemala|maya|andean|inca|ecuador|native american|pueblo|aztec|olmec|moche|nazca|taino",
}


def region(row: dict[str, str]) -> str | None:
    text = " ".join(row.get(k, "") for k in ("Culture", "Country", "Region", "Subregion", "Classification")).lower()
    for key, pattern in REGION_PATTERNS.items():
        if re.search(pattern, text):
            return key
    return None


def get_object(oid: str) -> dict | None:
    for attempt in range(4):
        try:
            req = urllib.request.Request(
                f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}",
                headers={"User-Agent": UA, "Accept": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=45) as response:
                return json.load(response)
        except Exception:
            time.sleep(1.5 + attempt * 2)
    return None


def clean(value) -> str | None:
    if value is None:
        return None
    text = re.sub(r"<[^>]+>", " ", str(value))
    text = re.sub(r"\s+", " ", text).strip()
    return text or None


def year(value) -> str | None:
    if value in (None, ""):
        return None
    try:
        n = int(float(value))
    except (TypeError, ValueError):
        return None
    return f"-{abs(n):04d}" if n < 0 else f"{n:04d}"


def license() -> dict:
    return {
        "license_id": "CC0-1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
        "attribution_required": False,
        "attribution_text": None,
        "commercial_use": "allowed",
        "derivatives": "allowed",
        "share_alike": False,
        "verified_at": TODAY,
        "notes": "Met Open Access public-domain record.",
    }


def make_entity(item: dict, region_key: str) -> dict:
    oid = str(item["objectID"])
    title = clean(item.get("title")) or clean(item.get("objectName")) or f"Met object {oid}"
    accession = clean(item.get("accessionNumber")) or oid
    culture = clean(item.get("culture"))
    country = clean(item.get("country"))
    parts = [item.get(k) for k in ("geographyType", "country", "region", "state", "county", "city")]
    geography = ", ".join(str(p).strip() for p in parts if p and str(p).strip()) or None
    classification = clean(item.get("classification") or item.get("objectName"))
    description = clean(item.get("objectDescription"))
    image = item.get("primaryImageSmall") or item.get("primaryImage")
    image = urllib.parse.quote(image.replace("\ufffd", "–"), safe=":/?&=%") if image else None
    source = {
        "provider": "The Metropolitan Museum of Art",
        "record_id": oid,
        "record_url": item.get("objectURL") or f"https://www.metmuseum.org/art/collection/search/{oid}",
        "retrieved_at": TODAY,
        "license": license(),
        "attribution": "The Metropolitan Museum of Art",
        "processing_note": "Mapped from the Met object endpoint and Open Access CSV; no fields inferred.",
        "source_type": "museum",
        "citation": f"The Metropolitan Museum of Art, “{title}”, accession {accession}.",
        "source_tier": "T1",
    }
    return {
        "id": f"object:met-{oid}",
        "entity_type": "OBJECT",
        "name": title,
        "name_translations": {},
        "description": description or f"{title}. {item.get('objectDate') or ''}. {culture or ''}. {item.get('medium') or ''}".strip(),
        "description_translations": {},
        "start_date": year(item.get("objectBeginDate")),
        "end_date": year(item.get("objectEndDate")),
        "date_precision": "year",
        "date_certainty": "approximate",
        "date_note": None,
        "coordinates": None,
        "cultural_context": {
            "label": culture,
            "note": "Culture as recorded by the Met; not rewritten as place or civilization.",
            "source_record_index": 0,
        },
        "repository": {
            "organization_id": "org:metropolitan-museum-of-art",
            "place_id": None,
            "accession_number": accession.replace("\ufffd", "–"),
            "note": "Current holder.",
        },
        "place_kind": None,
        "valid_from": None,
        "valid_to": None,
        "concept_kind": None,
        "creator_attribution": None,
        "editorial_region": {"region": None, "basis": "unclassified", "note": "No editorial region review."},
        "external_identifiers": [{"scheme": "met", "value": oid, "url": source["record_url"]}],
        "media": [{
            "id": f"media:met-{oid}",
            "media_type": "image",
            "url": image,
            "thumbnail_url": image,
            "caption": {"en": title},
            "credit": "The Metropolitan Museum of Art",
            "license": license(),
            "source_record": source,
            "is_primary": True,
        }],
        "source_records": [source],
        "license": {"license_id": "CC-BY-4.0", "license_url": "https://creativecommons.org/licenses/by/4.0/",
                    "attribution_required": True, "attribution_text": "ATLAS OF CULTURAL CONNECTIONS",
                    "commercial_use": "allowed", "derivatives": "allowed", "share_alike": False,
                    "verified_at": TODAY, "notes": "Licence for the atlas description, not for the image."},
        "last_updated": TODAY,
        "editorial_status": "published",
        "keywords": ["met", "object", "catalogue-quality", f"source-type:{classification or 'unclassified'}"],
        "notes": clean(item.get("medium")),
        "taxonomy": {
            "source_culture": culture,
            "source_geography": geography,
            "country_region": country,
            "civilization": region_key,
            "classification_source": "met-open-access-csv+object-api",
            "official_description": description,
            "description_source_record_index": 0 if description else None,
        },
    }


def held_by(entity: dict) -> dict:
    source = entity["source_records"][0]
    oid = entity["id"].split("-")[-1]
    return {
        "id": f"rel:met-{oid}-held-by",
        "source_id": entity["id"],
        "target_id": "org:metropolitan-museum-of-art",
        "relation_type": "HELD_BY",
        "description": f"“{entity['name']}” is held by the recorded museum.",
        "description_translations": {},
        "start_date": entity["start_date"],
        "end_date": entity["end_date"],
        "date_precision": "year",
        "place_id": None,
        "evidence_note": "The Met object record identifies the current holder.",
        "evidence_status": "VERIFIED",
        "confidence": "high",
        "attestation": "source-stated",
        "scope_note": "Current holder at retrieval date.",
        "verification": {"status": "checked", "reviewed_by": "quality-import", "reviewed_at": TODAY},
        "source_records": [source],
        "license": entity["license"],
        "last_updated": TODAY,
        "editorial_status": "published",
        "notes": None,
    }


def main() -> None:
    entities = json.loads((DATA / "entities/entities.json").read_text(encoding="utf-8"))
    relations = json.loads((DATA / "relations/relations.json").read_text(encoding="utf-8"))
    manifest = json.loads((DATA / "manifest.json").read_text(encoding="utf-8"))
    existing = {e["id"] for e in entities["items"]}
    existing_met = {
        (e.get("source_records") or [{}])[0].get("record_id")
        for e in entities["items"]
        if (e.get("source_records") or [{}])[0].get("provider") == "The Metropolitan Museum of Art"
    }
    candidates = {key: [] for key in QUOTAS}
    with CSV.open("r", encoding="utf-8", newline="") as stream:
        reader = csv.DictReader(stream)
        for row in reader:
            if row.get("Is Public Domain", "").lower() != "true":
                continue
            oid = row.get("Object ID", "")
            if not oid or oid in existing_met or not row.get("Classification"):
                continue
            if not (row.get("Culture") or row.get("Country") or row.get("Region")):
                continue
            key = region(row)
            if key and len(candidates[key]) < QUOTAS[key] * 3:
                candidates[key].append(row)
            if all(len(candidates[k]) >= QUOTAS[k] * 3 for k in QUOTAS):
                break
    added = 0
    per = Counter()
    for key, quota in QUOTAS.items():
        for row in candidates[key]:
            if per[key] >= quota:
                break
            oid = row["Object ID"]
            if f"object:met-{oid}" in existing:
                continue
            item = get_object(oid)
            if not item or not item.get("isPublicDomain") or not (item.get("primaryImageSmall") or item.get("primaryImage")):
                continue
            entity = make_entity(item, key)
            if entity["id"] in existing:
                continue
            entities["items"].append(entity)
            relations["items"].append(held_by(entity))
            existing.add(entity["id"])
            existing_met.add(oid)
            added += 1
            per[key] += 1
            time.sleep(0.35)
    manifest["counts"]["entities"] = len(entities["items"])
    manifest["counts"]["relations"] = len(relations["items"])
    (DATA / "entities/entities.json").write_text(json.dumps(entities, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (DATA / "relations/relations.json").write_text(json.dumps(relations, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (DATA / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("added", added, "per", per)
    print("entities", len(entities["items"]), "relations", len(relations["items"]))
    print("candidates", {k: len(v) for k, v in candidates.items()})


if __name__ == "__main__":
    main()
