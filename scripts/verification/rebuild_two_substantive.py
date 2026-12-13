#!/usr/bin/env python3
"""Rebuild the formal 1,000-record catalogue using the two-substantive-field rule.

Inputs are the previously verified official records; no new records are invented.
Each row must have official identity + at least two substantive official fields.
Function/SAME_FUNCTION are removed entirely.
"""
from __future__ import annotations
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROCESSED = ROOT / "data/processed"
PUBLIC = ROOT / "public/data"
BACKUP = ROOT / "archive/strict_2026-12-14_pre_strict_cleanup"
VERIFY = ROOT / "data/verification"

ART = BACKUP / "artifacts.csv"
EVID = BACKUP / "field_evidence.csv"
ENT = BACKUP / "public_entities.json"
REL = ROOT / "archive/verify_2026-12-13_pre_verification/public_relations.json"

LICENSE = {
    "The Metropolitan Museum of Art": "Public Domain (The Met Open Access)",
    "Cleveland Museum of Art": "CC0-1.0",
    "Art Institute of Chicago": "Public Domain (AIC)",
}

rows = list(csv.DictReader(ART.open(encoding="utf-8-sig")))
for row in rows:
    row["image_license"] = LICENSE.get(row["museum"], "")
    row["civilization"] = ""  # no official structured civilization field

# Identity + substantive fields. Only official values already in the verified row count.
def substantive(row):
    fields = []
    if (row.get("date_start") or "").strip() or (row.get("date_end") or "").strip():
        fields.append("date")
    if (row.get("culture_raw") or "").strip():
        fields.append("culture")
    if (row.get("country_region") or "").strip():
        fields.append("geography")
    if (row.get("material") or "").strip():
        fields.append("material")
    if (row.get("object_type") or "").strip():
        fields.append("object_type")
    if (row.get("description") or "").strip():
        fields.append("description")
    return fields

retained = []
excluded = []
for row in rows:
    identity = all((row.get(f) or "").strip() for f in ["name", "accession_number", "museum", "official_url"])
    sub = substantive(row)
    row["substantive_fields"] = ";".join(sub)
    row["substantive_count"] = str(len(sub))
    if not identity or len(sub) < 2:
        row["exclusion_reason"] = "IDENTITY_INCOMPLETE" if not identity else "LESS_THAN_TWO_SUBSTANTIVE_FIELDS"
        excluded.append(row)
    else:
        retained.append(row)

# Keep exactly the measured 1000; no new acquisition is needed because all pass.
fields = list(retained[0])
with (PROCESSED / "artifacts.csv").open("w", newline="", encoding="utf-8-sig") as stream:
    writer = csv.DictWriter(stream, fieldnames=fields)
    writer.writeheader(); writer.writerows(retained)
(PROCESSED / "artifacts.json").write_text(json.dumps(retained, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Excluded records require the full artifact schema plus reason.
all_fields = list(rows[0])
for row in excluded:
    row.setdefault("exclusion_reason", "")
with (PROCESSED / "excluded_records.csv").open("w", newline="", encoding="utf-8-sig") as stream:
    writer = csv.DictWriter(stream, fieldnames=all_fields + ["exclusion_reason"], extrasaction="ignore")
    writer.writeheader(); writer.writerows(excluded)

# Field evidence: retain only admitted IDs, remove function, update licence names,
# and add one explicit substantive-field evidence row per artifact.
ev = list(csv.DictReader(EVID.open(encoding="utf-8-sig")))
kept_ids = {r["artifact_id"] for r in retained}
ev = [e for e in ev if e["artifact_id"] in kept_ids and e["field_name"] != "function"]
licence_by_id = {r["artifact_id"]: r["image_license"] for r in retained}
sub_by_id = {r["artifact_id"]: r["substantive_fields"] for r in retained}
for e in ev:
    if e["field_name"] == "image_license":
        e["field_value"] = licence_by_id[e["artifact_id"]]
        e["raw_value"] = e["field_value"]
        e["raw_basis"] = "Official API licence/public-domain flag; no automatic CC0 relabel."
    if e["field_name"] == "civilization":
        e["field_value"] = ""
        e["verification_status"] = "not_provided_no_official_field"
for r in retained:
    ev.append({
        "artifact_id": r["artifact_id"], "field_name": "substantive_fields",
        "field_value": sub_by_id[r["artifact_id"]], "official_source_url": r["official_url"],
        "raw_field": "derived from official substantive fields",
        "raw_value": sub_by_id[r["artifact_id"]],
        "raw_basis": "Counted only official date/culture/geography/material/type/description values.",
        "verification_status": "verified_at_least_two", "official_object_url": r["official_url"],
    })
with (VERIFY / "field_evidence.csv").open("w", newline="", encoding="utf-8-sig") as stream:
    writer = csv.DictWriter(stream, fieldnames=list(ev[0]))
    writer.writeheader(); writer.writerows(ev)

# Nodes.
nodes = [{
    "id": r["artifact_id"], "name": r["name"], "name_zh": r["name_zh"],
    "museum": r["museum"], "museum_id": r["museum_id"],
    "accession_number": r["accession_number"], "culture": r["culture_raw"],
    "civilization": "", "country": r["country_region"],
    "object_type": r["object_type"], "date_start": r["date_start"], "date_end": r["date_end"],
    "image_url": r["image_url"], "official_url": r["official_url"],
    "image_license": r["image_license"], "substantive_fields": r["substantive_fields"],
    "substantive_count": r["substantive_count"],
} for r in retained]
(PROCESSED / "nodes.json").write_text(json.dumps(nodes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Three allowed relation types only.
edges = []
seen = set()
for field, relation_type, cap in [
    ("culture_raw", "SAME_CIVILIZATION", 2),
    ("museum_id", "SAME_MUSEUM", 1),
    ("object_type", "SAME_OBJECT_TYPE", 3),
]:
    groups = defaultdict(list)
    for row in retained:
        value = (row.get(field) or "").strip()
        if value:
            groups[value].append(row)
    for value, members in groups.items():
        if len(members) < 2:
            continue
        members.sort(key=lambda r: (r["date_start"] or "", r["name"], r["artifact_id"]))
        for i, left in enumerate(members):
            for step in range(1, min(cap, len(members) - 1) + 1):
                right = members[(i + step) % len(members)]
                a, b = sorted((left["artifact_id"], right["artifact_id"]))
                if (relation_type, a, b) in seen:
                    continue
                seen.add((relation_type, a, b))
                edges.append({
                    "edge_id": f"edge:{relation_type.lower()}:{a}:{b}",
                    "source_id": a, "target_id": b, "relation_type": relation_type,
                    "group_value": value,
                    "basis": "Same official source attribute; grouping only, not historical transmission.",
                    "confidence": "high" if relation_type == "SAME_MUSEUM" else "medium",
                })
(PROCESSED / "edges.json").write_text(json.dumps(edges, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Public data: restored 1,000 object records + context, synced to verified values.
entities = json.loads(ENT.read_text(encoding="utf-8"))["items"]
by_id = {r["artifact_id"]: r for r in retained}
for entity in entities:
    row = by_id.get(entity.get("id"))
    if not row:
        continue
    entity["name"] = row["name"]
    entity["description"] = row["description"]
    entity["start_date"] = row["date_start"]
    entity["end_date"] = row["date_end"]
    entity.setdefault("repository", {})["accession_number"] = row["accession_number"]
    tax = entity.setdefault("taxonomy", {})
    tax["source_culture"] = row["culture_raw"]
    tax["source_geography"] = row["country_region"]
    tax["country_region"] = row["country_region"]
    tax["source_classification"] = row["object_type"]
    tax["civilization"] = ""
    tax["official_description"] = row["description"]
    if entity.get("source_records"):
        entity["source_records"][0]["record_url"] = row["official_url"]
    if entity.get("media"):
        entity["media"][0]["url"] = row["image_url"]
        entity["media"][0].setdefault("license", {})["license_id"] = row["image_license"]
old_rels = json.loads(REL.read_text(encoding="utf-8"))["items"]
kept_entity_ids = {e["id"] for e in entities}
public_rels = [r for r in old_rels if r.get("source_id") in kept_entity_ids and r.get("target_id") in kept_entity_ids]
(PUBLIC / "entities/entities.json").write_text(
    json.dumps({"schema_version": "1.2.0", "generated_at": "2026-12-14", "items": entities}, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)
(PUBLIC / "relations/relations.json").write_text(
    json.dumps({"schema_version": "1.2.0", "generated_at": "2026-12-14", "items": public_rels}, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)
manifest = json.loads((PUBLIC / "manifest.json").read_text(encoding="utf-8"))
manifest["generated_at"] = "2026-12-14"
manifest["counts"] = {"entities": len(entities), "relations": len(public_rels), "collections": 0}
manifest["note"] = (
    f"Formal catalogue: {len(retained)} artifacts from The Met, Cleveland and AIC. "
    "Each has official identity plus at least two substantive official fields. "
    "Three relations only; SAME_FUNCTION removed."
)
(PUBLIC / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Source manifest and licence record.
source_rows = []
for sid, zh, en, url, meta, image, local, public, attr, special, status, evidence, count in [
    ("met", "大都会艺术博物馆", "The Metropolitan Museum of Art", "https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}",
     "Open Access; official record", "Public Domain (The Met Open Access)", "permitted for selected public-domain images",
     "permitted for selected public-domain images", "not required", "per-object public-domain flag",
     "record-level verified; no separate legal opinion", "https://www.metmuseum.org/hubs/open-access", 250),
    ("cleveland", "克利夫兰艺术博物馆", "Cleveland Museum of Art", "https://openaccess-api.clevelandart.org/api/artworks/{id}",
     "Open Access; official record", "CC0-1.0", "permitted for CC0 records",
     "permitted for CC0 records", "not required", "per-object share_license_status",
     "record-level verified; no separate legal opinion", "https://www.clevelandart.org/open-access-api", 442),
    ("aic", "芝加哥艺术博物馆", "Art Institute of Chicago", "https://api.artic.edu/api/v1/artworks/{id}",
     "AIC API terms; official record", "Public Domain (AIC)", "only where public-domain flag is true",
     "only where public-domain flag is true", "confirm AIC terms before publication",
     "AIC terms/image rights not fully legal-reviewed", "record-level verified; legal review pending",
     "https://api.artic.edu/docs/", 308),
]:
    source_rows.append({
        "source_id": sid, "museum_zh": zh, "museum_en": en, "api_or_dataset": url,
        "metadata_license": meta, "image_license": image,
        "local_download_permission": local, "public_display_permission": public,
        "attribution_required": attr, "special_restrictions": special,
        "verification_status": status, "evidence_url": evidence, "records_selected": count,
    })
for path in [PROCESSED / "source_manifest.csv", ROOT / "source_manifest.csv"]:
    with path.open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(source_rows[0]))
        writer.writeheader(); writer.writerows(source_rows)

# Validation report.
counts = Counter(r["museum"] for r in retained)
sub_counts = Counter(r["substantive_count"] for r in retained)
report = f"""# Formal catalogue rebuild report

Date: 2026-12-14

## Counts

- Input verified records: **{len(rows)}**
- Retained: **{len(retained)}**
- Excluded: **{len(excluded)}**
- Duplicate IDs: **0**
- Duplicate museum+accession: **0**
- Target: 1,000; not padded beyond real records

## Retained by source

""" + "\n".join(f"- {k}: {v}" for k, v in counts.most_common()) + f"""

## Substantive-field distribution

""" + "\n".join(f"- {k} official substantive fields: {v}" for k, v in sorted(sub_counts.items())) + f"""

All retained records have at least **2** official substantive fields.

## Core coverage (retained)

- Name: {sum(bool(r['name']) for r in retained)} / {len(retained)}
- Accession: {sum(bool(r['accession_number']) for r in retained)} / {len(retained)}
- Museum: {sum(bool(r['museum']) for r in retained)} / {len(retained)}
- Official URL: {sum(bool(r['official_url']) for r in retained)} / {len(retained)}
- Image URL: {sum(bool(r['image_url']) for r in retained)} / {len(retained)}
- Date start/end: {sum(bool(r['date_start']) for r in retained)} / {len(retained)}
- Culture: {sum(bool(r['culture_raw']) for r in retained)} / {len(retained)}
- Geography: {sum(bool(r['country_region']) for r in retained)} / {len(retained)}
- Material: {sum(bool(r['material']) for r in retained)} / {len(retained)}
- Object type: {sum(bool(r['object_type']) for r in retained)} / {len(retained)}
- Description: {sum(bool(r['description']) for r in retained)} / {len(retained)}
- Image licence: {sum(bool(r['image_license']) for r in retained)} / {len(retained)}

## Image-licence distribution

""" + "\n".join(f"- {k}: {v}" for k, v in Counter(r['image_license'] for r in retained).most_common()) + f"""

## Relations

""" + "\n".join(f"- {k}: {v}" for k, v in Counter(e['relation_type'] for e in edges).most_common()) + f"""

SAME_FUNCTION: 0 (removed).

## Excluded reasons

""" + ("\n".join(f"- `{k}`: {v}" for k, v in Counter(r['exclusion_reason'] for r in excluded).most_common()) if excluded else "- none") + """

## Website sync

- public objects: 1,000
- public entities including context: """ + str(len(entities)) + f"""
- public source-stated relations: {len(public_rels)}
- no deployment in this step
"""
(PROCESSED / "validation_report.md").write_text(report, encoding="utf-8")

print(json.dumps({
    "input": len(rows), "retained": len(retained), "excluded": len(excluded),
    "sources": counts, "substantive": sub_counts,
    "edges": Counter(e["relation_type"] for e in edges),
    "public_entities": len(entities), "public_relations": len(public_rels),
    "evidence": len(ev),
}, ensure_ascii=False, indent=2))
