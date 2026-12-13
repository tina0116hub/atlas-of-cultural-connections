#!/usr/bin/env python3
"""Apply verified official values to artifacts, nodes/edges and public data.

The 1,000 records already passed identity/licence checks in verify_records.py.
This script removes the unverified editorial `civilization` value, rebuilds the
three allowed relation types from official `culture_raw`/museum/type, and syncs
the public JSON. It does not download images or deploy.
"""
from __future__ import annotations
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROCESSED = ROOT / "data/processed"
PUBLIC = ROOT / "public/data"

rows = list(csv.DictReader((PROCESSED / "artifacts.csv").open(encoding="utf-8-sig")))
for row in rows:
    # `civilization` was an editorial core-region value, not an official field.
    row["civilization"] = ""
with (PROCESSED / "artifacts.csv").open("w", newline="", encoding="utf-8-sig") as stream:
    writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
(PROCESSED / "artifacts.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Add explicit evidence rows for fields with no official structured source.
evidence = list(csv.DictReader((ROOT / "data/verification/field_evidence.csv").open(encoding="utf-8-sig")))
existing = {(e["artifact_id"], e["field_name"]) for e in evidence}
for row in rows:
    for field, status in [("civilization", "not_provided_no_official_field"), ("function", "not_provided_no_official_field")]:
        if (row["artifact_id"], field) not in existing:
            evidence.append({
                "artifact_id": row["artifact_id"], "field_name": field, "field_value": "",
                "official_source_url": row["official_url"],
                "raw_basis": "No official structured field; left blank.",
                "verification_status": status, "official_object_url": row["official_url"],
            })
with (ROOT / "data/verification/field_evidence.csv").open("w", newline="", encoding="utf-8-sig") as stream:
    writer = csv.DictWriter(stream, fieldnames=list(evidence[0]))
    writer.writeheader()
    writer.writerows(evidence)

nodes = [{
    "id": r["artifact_id"], "name": r["name"], "name_zh": r["name_zh"],
    "museum": r["museum"], "museum_id": r["museum_id"],
    "accession_number": r["accession_number"], "culture": r["culture_raw"],
    "civilization": "", "country": r["country_region"],
    "object_type": r["object_type"], "date_start": r["date_start"], "date_end": r["date_end"],
    "image_url": r["image_url"], "official_url": r["official_url"],
} for r in rows]
(PROCESSED / "nodes.json").write_text(json.dumps(nodes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Only three common-attribute relations; exact official value groups, not inferred.
edges = []
seen = set()
for field, relation_type, cap in [
    ("culture_raw", "SAME_CIVILIZATION", 2),
    ("museum_id", "SAME_MUSEUM", 1),
    ("object_type", "SAME_OBJECT_TYPE", 3),
]:
    groups = defaultdict(list)
    for row in rows:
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

# Sync verified fields into the public entities by ID.
by_id = {r["artifact_id"]: r for r in rows}
entities = json.loads((PUBLIC / "entities/entities.json").read_text(encoding="utf-8"))["items"]
for entity in entities:
    row = by_id.get(entity.get("id"))
    if not row:
        continue
    entity["name"] = row["name"]
    entity["description"] = row["description"]
    entity["start_date"] = row["date_start"]
    entity["end_date"] = row["date_end"]
    repo = entity.setdefault("repository", {})
    repo["accession_number"] = row["accession_number"]
    tax = entity.setdefault("taxonomy", {})
    tax["source_culture"] = row["culture_raw"]
    tax["source_geography"] = row["country_region"]
    tax["country_region"] = row["country_region"]
    tax["source_classification"] = row["object_type"]
    tax["civilization"] = ""
    tax["official_description"] = row["description"]
    records = entity.get("source_records") or []
    if records:
        records[0]["record_url"] = row["official_url"]
    media = entity.get("media") or []
    if media:
        media[0]["url"] = row["image_url"]
        if row["image_license"]:
            media[0].setdefault("license", {})["license_id"] = row["image_license"]
(PUBLIC / "entities/entities.json").write_text(
    json.dumps({"schema_version": "1.2.0", "generated_at": "2026-12-13", "items": entities}, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

# Report the relation counts.
counts = Counter(e["relation_type"] for e in edges)
report = (PROCESSED / "validation_report.md").read_text(encoding="utf-8")
report += f"""

## Rebuilt relations (after verification)

- SAME_CIVILIZATION: {counts.get('SAME_CIVILIZATION', 0)}
- SAME_MUSEUM: {counts.get('SAME_MUSEUM', 0)}
- SAME_OBJECT_TYPE: {counts.get('SAME_OBJECT_TYPE', 0)}
- SAME_FUNCTION: 0 (disabled)
- Total edges: {len(edges)}

`civilization` is blank because no official structured civilization field exists;
`culture_raw` is retained as the official source label. SAME_CIVILIZATION uses only
exact official `culture_raw` groups.
"""
(PROCESSED / "validation_report.md").write_text(report, encoding="utf-8")
print(json.dumps({"artifacts": len(rows), "nodes": len(nodes), "edges": len(edges), "relation_counts": counts}, ensure_ascii=False, indent=2))
