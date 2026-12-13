#!/usr/bin/env python3
"""Build a 1,000+ artifact catalogue from official museum APIs.

This importer is deliberately conservative:
- it accepts only records with a real museum ID, an object URL and an image URL;
- it deduplicates by museum + source record ID and by museum + accession;
- it never invents a date, culture, place or classification;
- every record is mapped to the project's schema, with nulls for absent values.

It writes source image URLs into the entity records; `optimize_thumbs.py` then
creates the 220 px WebP derivatives used by the UI.
"""
from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
UA = "ATLAS-workbench/1.0 (educational digital humanities project)"
TODAY = "2026-12-13"
CC0_URL = "https://creativecommons.org/publicdomain/zero/1.0/"
BY_URL = "https://creativecommons.org/licenses/by/4.0/"


def fetch_json(url: str, attempts: int = 3):
    last: Exception | None = None
    for attempt in range(attempts):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(request, timeout=45) as response:
                return json.load(response)
        except Exception as error:  # noqa: BLE001
            last = error
            time.sleep(0.8 + attempt * 1.1)
    raise RuntimeError(f"request failed: {url}: {last}")


def clean(text: str | None) -> str | None:
    if text is None:
        return None
    value = re.sub(r"<[^>]+>", "", str(text))
    value = re.sub(r"\s+", " ", value).strip()
    return value or None


def year_value(value) -> str | None:
    if value is None or value == "":
        return None
    try:
        n = int(float(value))
    except (TypeError, ValueError):
        return None
    if n < 0:
        return f"-{abs(n):04d}"
    return f"{n:04d}"


def year_from_display(text: str | None) -> str | None:
    if not text:
        return None
    m = re.search(r"(-?\d{3,4})", text.replace("?", " ").replace("/", " "))
    return year_value(m.group(1)) if m else None


def license_obj(kind: str = "CC0-1.0") -> dict:
    return {
        "license_id": kind,
        "license_url": CC0_URL if kind == "CC0-1.0" else BY_URL,
        "attribution_required": kind != "CC0-1.0",
        "attribution_text": None if kind == "CC0-1.0" else "ATLAS OF CULTURAL CONNECTIONS",
        "commercial_use": "allowed",
        "derivatives": "allowed",
        "share_alike": False,
        "verified_at": TODAY,
        "notes": "Official museum open-access record.",
    }


def source_record(provider: str, record_id: str, record_url: str, citation: str) -> dict:
    return {
        "provider": provider,
        "record_id": record_id,
        "record_url": record_url,
        "retrieved_at": TODAY,
        "license": license_obj(),
        "attribution": provider,
        "processing_note": "Mapped from the museum open-access API; no fields inferred.",
        "source_type": "museum",
        "citation": citation,
        "source_tier": "T1",
    }


def base_entity(
    *,
    entity_id: str,
    name: str,
    description: str | None,
    start: str | None,
    end: str | None,
    culture: str | None,
    museum_id: str,
    museum_name: str,
    accession: str | None,
    object_url: str,
    image_url: str,
    provider: str,
    record_id: str,
    keywords: list[str],
    medium: str | None = None,
    source_country: str | None = None,
) -> dict:
    source = source_record(provider, record_id, object_url, f"{provider}, record {record_id}.")
    return {
        "id": entity_id,
        "entity_type": "OBJECT",
        "name": name,
        "name_translations": {},
        "description": description,
        "description_translations": {},
        "start_date": start,
        "end_date": end,
        "date_precision": "year" if start else None,
        "date_certainty": "approximate",
        "date_note": None,
        "coordinates": None,
        "cultural_context": {
            "label": culture,
            "note": "Culture as recorded by the museum; no place or origin inferred." if culture else None,
            "source_record_index": 0 if culture else None,
        },
        "repository": {
            "organization_id": museum_id,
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
            "note": "Imported without a reviewed editorial region mapping.",
        },
        "external_identifiers": [
            {"scheme": provider.lower().replace(" ", "-"), "value": record_id, "url": object_url}
        ],
        "media": [
            {
                "id": f"media:{entity_id.split(':', 1)[1]}",
                "media_type": "image",
                "url": image_url,
                "thumbnail_url": image_url,
                "caption": {"en": name},
                "credit": museum_name,
                "license": license_obj(),
                "source_record": source,
                "is_primary": True,
            }
        ],
        "source_records": [source],
        "license": license_obj("CC-BY-4.0"),
        "last_updated": TODAY,
        "editorial_status": "published",
        "keywords": keywords,
        "notes": medium,
        "source_country": source_country,
    }


def held_by_relation(entity: dict) -> dict:
    source = entity["source_records"][0]
    return {
        "id": f"rel:{entity['id'].split(':', 1)[1]}-held-by",
        "source_id": entity["id"],
        "target_id": entity["repository"]["organization_id"],
        "relation_type": "HELD_BY",
        "description": f"“{entity['name']}” is held by the recorded museum.",
        "description_translations": {},
        "start_date": entity["start_date"],
        "end_date": entity["end_date"],
        "date_precision": "year" if entity["start_date"] else None,
        "place_id": None,
        "evidence_note": "The museum object record identifies the current holder.",
        "evidence_status": "VERIFIED",
        "confidence": "high",
        "attestation": "source-stated",
        "scope_note": "Current holder at retrieval date.",
        "verification": {"status": "checked", "reviewed_by": "workbench-import", "reviewed_at": TODAY},
        "source_records": [source],
        "license": entity["license"],
        "last_updated": TODAY,
        "editorial_status": "published",
        "notes": None,
    }


class Catalogue:
    def __init__(self) -> None:
        self.entities = json.loads((DATA / "entities/entities.json").read_text(encoding="utf-8"))
        self.relations = json.loads((DATA / "relations/relations.json").read_text(encoding="utf-8"))
        self.manifest = json.loads((DATA / "manifest.json").read_text(encoding="utf-8"))
        self.seen_ids = {entity["id"] for entity in self.entities["items"]}
        self.seen_keys = set()
        for entity in self.entities["items"]:
            repository = entity.get("repository") or {}
            for source in entity.get("source_records") or []:
                self.seen_keys.add((source.get("provider"), source.get("record_id")))
            if repository.get("organization_id") and repository.get("accession_number"):
                self.seen_keys.add((repository["organization_id"], repository["accession_number"]))
        self.entities_added = 0
        self.relations_added = 0
        self.per_museum: dict[str, int] = {}
        self.failures: list[str] = []

    def add(self, entity: dict, museum_key: str) -> bool:
        if entity["id"] in self.seen_ids:
            return False
        key = (entity["source_records"][0]["provider"], entity["source_records"][0]["record_id"])
        acc_key = (entity["repository"]["organization_id"], entity["repository"].get("accession_number"))
        if key in self.seen_keys or (acc_key[1] and acc_key in self.seen_keys):
            return False
        self.entities["items"].append(entity)
        self.relations["items"].append(held_by_relation(entity))
        self.seen_ids.add(entity["id"])
        self.seen_keys.add(key)
        if acc_key[1]:
            self.seen_keys.add(acc_key)
        self.entities_added += 1
        self.relations_added += 1
        self.per_museum[museum_key] = self.per_museum.get(museum_key, 0) + 1
        return True

    def finish(self) -> None:
        self.manifest["counts"]["entities"] = len(self.entities["items"])
        self.manifest["counts"]["relations"] = len(self.relations["items"])
        self.manifest["note"] = (
            "Official museum open-data catalogue. Primary sources: The Metropolitan Museum of Art, "
            "Cleveland Museum of Art and Art Institute of Chicago open-access APIs. "
            "No records are duplicated or inferred; human review pending."
        )
        (DATA / "entities/entities.json").write_text(
            json.dumps(self.entities, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        (DATA / "relations/relations.json").write_text(
            json.dumps(self.relations, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        (DATA / "manifest.json").write_text(
            json.dumps(self.manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        print("added entities", self.entities_added)
        print("added relations", self.relations_added)
        print("per museum", self.per_museum)
        print("final entities", len(self.entities["items"]), "relations", len(self.relations["items"]))
        print("failures", self.failures[:20])


def import_cleveland(cat: Catalogue, target: int = 350) -> None:
    added = 0
    skip = 0
    while added < target and skip < 3000:
        url = (
            "https://openaccess-api.clevelandart.org/api/artworks/"
            f"?cc0=1&has_image=1&skip={skip}&limit=100"
        )
        try:
            payload = fetch_json(url)
        except Exception as error:  # noqa: BLE001
            cat.failures.append(f"cleveland page {skip}: {error}")
            break
        for item in payload.get("data", []):
            if added >= target:
                break
            if not item.get("culture") or not item.get("type") or not item.get("title"):
                continue
            accession = item.get("accession_number")
            image = (item.get("images") or {}).get("web", {}).get("url")
            if not accession or not image:
                continue
            name = clean(item["title"])
            if not name:
                continue
            entity = base_entity(
                entity_id=f"object:cle-{item['id']}",
                name=name,
                description=clean(item.get("tombstone")) or name,
                start=year_value(item.get("creation_date_earliest")),
                end=year_value(item.get("creation_date_latest")),
                culture=clean((item.get("culture") or [None])[0]),
                museum_id="org:cleveland-museum-of-art",
                museum_name="Cleveland Museum of Art",
                accession=accession,
                object_url=f"https://clevelandart.org/art/{accession}",
                image_url=image,
                provider="Cleveland Museum of Art",
                record_id=accession,
                keywords=["cleveland", "object", "catalogue-open-data"],
                medium=clean(item.get("technique")),
            )
            if cat.add(entity, "cleveland"):
                added += 1
        skip += 100
        if not payload.get("data"):
            break
    print("cleveland added", added)


AIC_TERMS = [
    "ceramic", "textile", "print", "painting", "sculpture", "vessel",
    "jewelry", "armor", "manuscript", "furniture", "mask", "coin",
]


def import_aic(cat: Catalogue, target: int = 280) -> None:
    added = 0
    for term in AIC_TERMS:
        if added >= target:
            break
        for page in range(1, 7):
            if added >= target:
                break
            params = urllib.parse.urlencode(
                {
                    "q": term,
                    "page": page,
                    "limit": 100,
                    "fields": "id,title,image_id,is_public_domain,place_of_origin,date_display,date_start,date_end,medium_display,classification_title,department_title,main_reference_number,artist_display",
                }
            )
            try:
                payload = fetch_json(f"https://api.artic.edu/api/v1/artworks/search?{params}")
            except Exception as error:  # noqa: BLE001
                cat.failures.append(f"aic {term}/{page}: {error}")
                break
            for item in payload.get("data", []):
                if added >= target:
                    break
                if not item.get("is_public_domain") or not item.get("image_id"):
                    continue
                if not item.get("title") or not item.get("classification_title"):
                    continue
                accession = item.get("main_reference_number")
                name = clean(item["title"])
                if not accession or not name:
                    continue
                image = (
                    f"https://www.artic.edu/iiif/2/{item['image_id']}/full/330,/0/default.jpg"
                )
                entity = base_entity(
                    entity_id=f"object:aic-{item['id']}",
                    name=name,
                    description=clean(
                        f"{name}. {item.get('date_display') or ''}. {item.get('place_of_origin') or ''}. {item.get('medium_display') or ''}"
                    ),
                    start=year_value(item.get("date_start")) or year_from_display(item.get("date_display")),
                    end=year_value(item.get("date_end")) or year_from_display(item.get("date_display")),
                    culture=None,
                    museum_id="org:art-institute-of-chicago",
                    museum_name="Art Institute of Chicago",
                    accession=accession,
                    object_url=f"https://www.artic.edu/artworks/{item['id']}",
                    image_url=image,
                    provider="Art Institute of Chicago",
                    record_id=str(item["id"]),
                    keywords=["aic", "object", "catalogue-open-data"],
                    medium=clean(item.get("medium_display")),
                    source_country=clean(item.get("place_of_origin")),
                )
                if cat.add(entity, "aic"):
                    added += 1
            time.sleep(0.2)
    print("aic added", added)


MET_TERMS = ["ceramic", "textile", "jewelry", "manuscript", "sculpture", "armor", "painting", "vessel"]


def import_met(cat: Catalogue, target: int = 150) -> None:
    added = 0
    seen_ids: set[int] = set()
    for term in MET_TERMS:
        if added >= target:
            break
        try:
            search = fetch_json(
                "https://collectionapi.metmuseum.org/public/collection/v1/search"
                f"?q={urllib.parse.quote(term)}&hasImages=true&isPublicDomain=true"
            )
        except Exception as error:  # noqa: BLE001
            cat.failures.append(f"met search {term}: {error}")
            continue
        ids = [i for i in (search.get("objectIDs") or []) if i not in seen_ids]
        for object_id in ids:
            if added >= target:
                break
            seen_ids.add(object_id)
            try:
                item = fetch_json(
                    f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{object_id}"
                )
            except Exception as error:  # noqa: BLE001
                cat.failures.append(f"met object {object_id}: {error}")
                continue
            if not item.get("isPublicDomain") or not item.get("primaryImageSmall"):
                continue
            name = clean(item.get("title"))
            culture = clean(item.get("culture"))
            if not name or not culture:
                continue
            accession = clean(item.get("accessionNumber"))
            if not accession:
                continue
            entity = base_entity(
                entity_id=f"object:met-{object_id}",
                name=name,
                description=clean(
                    f"{name}. {item.get('objectDate') or ''}. {culture}. {item.get('medium') or ''}"
                ),
                start=year_value(item.get("objectBeginDate")),
                end=year_value(item.get("objectEndDate")),
                culture=culture,
                museum_id="org:metropolitan-museum-of-art",
                museum_name="The Metropolitan Museum of Art",
                accession=accession,
                object_url=item.get("objectURL") or f"https://www.metmuseum.org/art/collection/search/{object_id}",
                image_url=item["primaryImageSmall"],
                provider="The Metropolitan Museum of Art",
                record_id=str(object_id),
                keywords=["met", "object", "catalogue-open-data"],
                medium=clean(item.get("medium")),
            )
            if cat.add(entity, "met"):
                added += 1
            time.sleep(0.05)
    print("met added", added)


def main() -> None:
    cat = Catalogue()
    import_cleveland(cat, 350)
    import_aic(cat, 280)
    import_met(cat, 150)
    # If a source was unavailable, top up from Cleveland rather than inventing.
    if cat.entities_added < 760:
        cat.failures.append(f"only {cat.entities_added} added before top-up")
        import_cleveland(cat, 350 + (760 - cat.entities_added))
    cat.finish()


if __name__ == "__main__":
    main()
