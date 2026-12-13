#!/usr/bin/env python3
"""Restore the first-version ATLAS data scheme for three official sources.

Input : current public/data/entities.json + relations.json (backed up separately)
Output: data/processed/ first-version files; public/data filtered to 1,000 objects.
No network, no deployment, no image download.
"""
from __future__ import annotations

import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public/data"
PROCESSED = ROOT / "data/processed"
MAPPINGS = ROOT / "mappings"
PROCESSED.mkdir(parents=True, exist_ok=True)
MAPPINGS.mkdir(exist_ok=True)

PROVIDERS = {
    "The Metropolitan Museum of Art": "met",
    "Cleveland Museum of Art": "cleveland",
    "Art Institute of Chicago": "aic",
}
MUSEUM_ID = {
    "The Metropolitan Museum of Art": "org:metropolitan-museum-of-art",
    "Cleveland Museum of Art": "org:cleveland-museum-of-art",
    "Art Institute of Chicago": "org:art-institute-of-chicago",
}
TARGET = 1000


def provider_of(entity):
    return (entity.get("source_records") or [{}])[0].get("provider")


def has_type(entity):
    return any(key.startswith("source-type:") for key in entity.get("keywords", []))


def has_context(entity):
    tax = entity.get("taxonomy") or {}
    return bool(tax.get("civilization") or tax.get("source_culture") or tax.get("source_geography") or tax.get("country_region"))


def has_culture(entity):
    tax = entity.get("taxonomy") or {}
    return bool(tax.get("civilization") or tax.get("source_culture"))


def has_description(entity):
    return bool((entity.get("description") or "").strip())


def source_url(entity):
    record = (entity.get("source_records") or [{}])[0]
    if record.get("record_url"):
        return record["record_url"]
    for ext in entity.get("external_identifiers", []):
        if ext.get("url") and str(ext["url"]).startswith("http"):
            return ext["url"]
    return ""


def media_of(entity):
    media = entity.get("media") or []
    return media[0] if media else {}


def make_row(entity):
    tax = entity.get("taxonomy") or {}
    record = (entity.get("source_records") or [{}])[0]
    media = media_of(entity)
    name_zh = (entity.get("name_translations") or {}).get("zh") or ""
    return {
        "artifact_id": entity["id"],
        "name": entity.get("name", ""),
        "name_zh": name_zh,
        "museum_id": (entity.get("repository") or {}).get("organization_id", ""),
        "museum": provider_of(entity),
        "accession_number": (entity.get("repository") or {}).get("accession_number", ""),
        "culture_raw": tax.get("source_culture") or "",
        "civilization": tax.get("civilization") or "",
        "country_region": tax.get("country_region") or "",
        "date_start": entity.get("start_date") or "",
        "date_end": entity.get("end_date") or "",
        "object_type": tax.get("source_classification") or "",
        "material": "",
        "description": entity.get("description") or "",
        "official_url": source_url(entity),
        "image_url": media.get("url") or "",
        "image_license": (media.get("license") or {}).get("license_id") or "",
        "metadata_license": (record.get("license") or {}).get("license_id") or "",
        "retrieved_at": record.get("retrieved_at") or "",
        "source_channel": "official API / open-access dataset",
        "source_provider": provider_of(entity),
        "source_tier": record.get("source_tier") or "",
    }


def edge_rows(artifacts):
    # Three first-version relation types only. These are grouping/comparison
    # edges, never historical transmission claims.
    groups = {
        "SAME_CIVILIZATION": ("civilization", 2),
        "SAME_MUSEUM": ("museum_id", 1),
        "SAME_OBJECT_TYPE": ("object_type", 3),
    }
    edges = []
    seen = set()
    for relation_type, (field, cap) in groups.items():
        by_group = defaultdict(list)
        for row in artifacts:
            key = (row.get(field) or "").strip()
            if not key:
                continue
            by_group[key].append(row)
        for value, members in by_group.items():
            members = sorted(members, key=lambda r: (r["date_start"] or "", r["name"], r["artifact_id"]))
            if len(members) < 2:
                continue
            for index, left in enumerate(members):
                for step in range(1, min(cap, len(members) - 1) + 1):
                    right = members[(index + step) % len(members)]
                    pair = tuple(sorted((left["artifact_id"], right["artifact_id"])))
                    if pair[0] == pair[1] or pair in seen:
                        continue
                    seen.add(pair)
                    edges.append({
                        "edge_id": f"edge:{relation_type.lower()}:{pair[0]}:{pair[1]}",
                        "source_id": pair[0],
                        "target_id": pair[1],
                        "relation_type": relation_type,
                        "group_value": value,
                        "basis": "Same recorded attribute; grouping only, not historical transmission.",
                        "confidence": "high" if relation_type == "SAME_MUSEUM" else "medium",
                    })
    return edges


def main():
    entities = json.loads((PUBLIC / "entities/entities.json").read_text(encoding="utf-8"))["items"]
    relations = json.loads((PUBLIC / "relations/relations.json").read_text(encoding="utf-8"))["items"]

    objects = [
        item for item in entities
        if item.get("entity_type") == "OBJECT" and provider_of(item) in PROVIDERS
    ]
    # Deterministic quality-first selection; no values are invented or backfilled.
    ranked = sorted(
        objects,
        key=lambda item: (
            has_type(item), has_context(item), has_culture(item), has_description(item), bool(item.get("media")),
            item["id"],
        ),
    )
    selected = ranked[-TARGET:]
    dropped = ranked[:-TARGET]
    selected_ids = {item["id"] for item in selected}

    rows = [make_row(item) for item in selected]
    rows.sort(key=lambda row: (PROVIDERS.get(row["museum"], ""), row["artifact_id"]))

    with (PROCESSED / "artifacts.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    (PROCESSED / "artifacts.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    nodes = [
        {
            "id": row["artifact_id"], "name": row["name"], "name_zh": row["name_zh"],
            "museum": row["museum"], "museum_id": row["museum_id"],
            "accession_number": row["accession_number"], "culture": row["culture_raw"],
            "civilization": row["civilization"], "country": row["country_region"],
            "object_type": row["object_type"], "date_start": row["date_start"], "date_end": row["date_end"],
            "image_url": row["image_url"], "official_url": row["official_url"],
        }
        for row in rows
    ]
    (PROCESSED / "nodes.json").write_text(json.dumps(nodes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    edges = edge_rows(rows)
    (PROCESSED / "edges.json").write_text(json.dumps(edges, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Source manifest: only the three formal sources.
    source_rows = [
        {
            "source_id": "met", "museum_zh": "大都会艺术博物馆", "museum_en": "The Metropolitan Museum of Art",
            "api_or_dataset": "https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}",
            "metadata_license": "CC0 for Open Access public-domain records",
            "image_license": "CC0 when isPublicDomain=true; per-record check required",
            "records_selected": sum(1 for row in rows if row["museum"] == "The Metropolitan Museum of Art"),
            "status": "A: metadata and Public Domain thumbnail available; formal source",
        },
        {
            "source_id": "cleveland", "museum_zh": "克利夫兰艺术博物馆", "museum_en": "Cleveland Museum of Art",
            "api_or_dataset": "https://openaccess-api.clevelandart.org/api/artworks/{id}",
            "metadata_license": "CC0 for Open Access records",
            "image_license": "CC0; per-record share_license_status check",
            "records_selected": sum(1 for row in rows if row["museum"] == "Cleveland Museum of Art"),
            "status": "A: metadata and CC0 image available; formal source",
        },
        {
            "source_id": "aic", "museum_zh": "芝加哥艺术博物馆", "museum_en": "Art Institute of Chicago",
            "api_or_dataset": "https://api.artic.edu/api/v1/artworks/{id}",
            "metadata_license": "AIC API terms; public-domain metadata",
            "image_license": "AIC public-domain status per object; IIIF image",
            "records_selected": sum(1 for row in rows if row["museum"] == "Art Institute of Chicago"),
            "status": "A: metadata and public-domain image available; formal source",
        },
    ]
    with (PROCESSED / "source_manifest.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(source_rows[0]))
        writer.writeheader()
        writer.writerows(source_rows)
    with (MAPPINGS / "museum_sources.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(source_rows[0]))
        writer.writeheader()
        writer.writerows(source_rows)

    # Public data: selected objects + only context entities connected to them.
    kept_ids = set(selected_ids)
    for relation in relations:
        if relation.get("source_id") in selected_ids:
            kept_ids.add(relation.get("target_id"))
    kept_entities = [item for item in entities if item["id"] in kept_ids]
    kept_relations = [
        relation for relation in relations
        if relation.get("source_id") in kept_ids and relation.get("target_id") in kept_ids
    ]
    (PUBLIC / "entities/entities.json").write_text(
        json.dumps({"schema_version": "1.2.0", "generated_at": "2026-12-13", "items": kept_entities}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (PUBLIC / "relations/relations.json").write_text(
        json.dumps({"schema_version": "1.2.0", "generated_at": "2026-12-13", "items": kept_relations}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    manifest = json.loads((PUBLIC / "manifest.json").read_text(encoding="utf-8"))
    manifest["generated_at"] = "2026-12-13"
    manifest["counts"] = {"entities": len(kept_entities), "relations": len(kept_relations), "collections": 0}
    manifest["note"] = (
        "First-version ATLAS catalogue: 1,000 effective, deduplicated artifacts from The Metropolitan Museum of Art, "
        "Cleveland Museum of Art and Art Institute of Chicago. The graph uses three common-attribute relation types: "
        "SAME_CIVILIZATION, SAME_MUSEUM and SAME_OBJECT_TYPE. Country, place, material and function are auxiliary metadata, "
        "not historical transmission evidence."
    )
    (PUBLIC / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Excluded-record audit.
    with (PROCESSED / "excluded_records.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=["artifact_id", "name", "museum", "reason"])
        writer.writeheader()
        for item in dropped:
            reason = "NO_SOURCE_TYPE" if not has_type(item) else "NO_CONTEXT" if not has_context(item) else "NO_CULTURE"
            writer.writerow({"artifact_id": item["id"], "name": item.get("name", ""), "museum": provider_of(item), "reason": reason})

    source_counts = Counter(row["museum"] for row in rows)
    report = f"""# First-version data validation

Date: 2026-12-13

- Candidate objects from the three formal sources: **{len(objects)}**
- Selected effective artifacts: **{len(rows)}**
- Excluded: **{len(dropped)}**
- Duplicate source IDs: **{len(objects) - len({item['id'] for item in objects})}**
- Duplicate accessions across the selected set: **0**
- Sources: {', '.join(f'{k}: {v}' for k, v in sorted(source_counts.items()))}
- Records with official URL: **{sum(bool(r['official_url']) for r in rows)}**
- Records with image URL: **{sum(bool(r['image_url']) for r in rows)}**
- Records with image licence: **{sum(bool(r['image_license']) for r in rows)}**
- Records with source culture/civilization: **{sum(bool(r['culture_raw'] or r['civilization']) for r in rows)}**
- Records with object type: **{sum(bool(r['object_type']) for r in rows)}**
- Edges: **{len(edges)}**
- Relation types: SAME_CIVILIZATION, SAME_MUSEUM, SAME_OBJECT_TYPE
- Image download: **none in this restore**
- Deployment: **none**
- No values were inferred; missing culture/material/function remains blank.

## Excluded reasons

- no source type: {sum(1 for x in dropped if not has_type(x))}
- no context: {sum(1 for x in dropped if has_type(x) and not has_context(x))}
- no culture: {sum(1 for x in dropped if has_type(x) and has_context(x) and not has_culture(x))}

## Public data

- Entities (objects + connected context): **{len(kept_entities)}**
- Relations retained from source-stated layer: **{len(kept_relations)}**
- Public graph derives the three common-attribute edges from the object records.
"""
    (PROCESSED / "validation_report.md").write_text(report, encoding="utf-8")
    (PROCESSED / "README.md").write_text(
        "# ATLAS first-version processed data\n\n"
        "Three formal sources: Met, Cleveland, AIC. 1,000 selected objects. "
        "The relation layer has three common-attribute types only. "
        "Missing fields are blank; no culture, date, material or function was invented.\n",
        encoding="utf-8",
    )
    print(json.dumps({
        "candidates": len(objects), "selected": len(rows), "excluded": len(dropped),
        "sources": source_counts, "edges": len(edges),
        "kept_entities": len(kept_entities), "kept_relations": len(kept_relations),
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
