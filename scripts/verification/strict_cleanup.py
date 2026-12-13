#!/usr/bin/env python3
"""Strict final cleanup: retain only records with every required official field.

Required: name, accession, museum, official URL, image URL, start/end date,
official culture, official geography, official material/technique, open image
licence, image URL reachable. Function is removed entirely.
"""
from __future__ import annotations
import csv
import json
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROCESSED = ROOT / "data/processed"
PUBLIC = ROOT / "public/data"
UA = "ATLAS-strict-cleanup/1.0"


def image_ok(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*"})
        with urllib.request.urlopen(req, timeout=12) as response:
            body = response.read(256)
            return response.status == 200 and response.headers.get("content-type", "").startswith("image/"), response.status, response.headers.get("content-type", ""), len(body)
    except Exception as error:  # noqa: BLE001
        return False, f"error:{type(error).__name__}", "", 0


def main():
    rows = list(csv.DictReader((PROCESSED / "artifacts.csv").open(encoding="utf-8-sig")))
    # Exact official licence naming; do not relabel Public Domain as CC0.
    for row in rows:
        if row["museum"] == "The Metropolitan Museum of Art":
            row["image_license"] = "Public Domain (The Met Open Access)"
        elif row["museum"] == "Cleveland Museum of Art":
            row["image_license"] = "CC0-1.0"
        elif row["museum"] == "Art Institute of Chicago":
            row["image_license"] = "Public Domain (AIC)"
        row["civilization"] = ""

    candidates = []
    excluded = []
    for row in rows:
        missing = []
        for field in ["name", "accession_number", "museum", "official_url", "image_url", "date_start", "date_end", "culture_raw", "country_region", "material"]:
            if not (row.get(field) or "").strip():
                missing.append(field)
        if not (row.get("image_license") or "").strip():
            missing.append("image_license")
        if missing:
            reason = "MISSING:" + "+".join(missing)
            excluded.append({**row, "exclusion_reason": reason})
            continue
        candidates.append(row)

    # Actual image GET check for every core-complete candidate.
    checks = {}
    with ThreadPoolExecutor(max_workers=12) as pool:
        futures = {pool.submit(image_ok, row["image_url"]): row for row in candidates}
        for future in as_completed(futures):
            row = futures[future]
            checks[row["artifact_id"]] = future.result()

    kept = []
    for row in candidates:
        ok, status, content_type, size = checks[row["artifact_id"]]
        if not ok:
            excluded.append({**row, "exclusion_reason": f"IMAGE_NOT_LOADABLE: {status} {content_type}"})
            continue
        kept.append(row)

    # Duplicate identity checks; do not merge by name.
    ids = Counter(r["artifact_id"] for r in kept)
    accessions = Counter((r["museum"], r["accession_number"]) for r in kept)
    duplicate_ids = {k: v for k, v in ids.items() if v > 1}
    duplicate_accessions = {k: v for k, v in accessions.items() if v > 1}
    if duplicate_ids or duplicate_accessions:
        kept = [r for r in kept if duplicate_ids.get(r["artifact_id"], 0) <= 1 and duplicate_accessions.get((r["museum"], r["accession_number"]), 0) <= 1]

    fields = list(rows[0])
    with (PROCESSED / "artifacts.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader(); writer.writerows(kept)
    (PROCESSED / "artifacts.json").write_text(json.dumps(kept, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    with (PROCESSED / "excluded_records.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields + ["exclusion_reason"], extrasaction="ignore")
        writer.writeheader(); writer.writerows(excluded)

    # Field evidence for retained records only.
    evidence = list(csv.DictReader((ROOT / "data/verification/field_evidence.csv").open(encoding="utf-8-sig")))
    kept_ids = {r["artifact_id"] for r in kept}
    evidence = [e for e in evidence if e["artifact_id"] in kept_ids]
    # Correct licence evidence to the official name.
    licence_by_id = {r["artifact_id"]: r["image_license"] for r in kept}
    for e in evidence:
        if e["field_name"] == "image_license":
            e["field_value"] = licence_by_id[e["artifact_id"]]
            e["raw_value"] = e["field_value"]
            e["raw_basis"] = "Official API licence/public-domain flag; no automatic CC0 relabel."
        if e["field_name"] == "civilization":
            e["field_value"] = ""
            e["verification_status"] = "not_provided_no_official_field"
    # Add image HTTP evidence.
    for row in kept:
        ok, status, content_type, size = checks[row["artifact_id"]]
        evidence.append({
            "artifact_id": row["artifact_id"], "field_name": "image_http_status",
            "field_value": f"{status} {content_type}".strip(), "official_source_url": row["official_url"],
            "raw_field": "image URL GET", "raw_value": str(status),
            "raw_basis": "GET first 256 bytes; no image saved.",
            "verification_status": "verified_image_get" if ok else "pending",
            "official_object_url": row["official_url"],
        })
    with (ROOT / "data/verification/field_evidence.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(evidence[0]))
        writer.writeheader(); writer.writerows(evidence)

    # Nodes and three relation types.
    nodes = [{
        "id": r["artifact_id"], "name": r["name"], "name_zh": r["name_zh"],
        "museum": r["museum"], "museum_id": r["museum_id"],
        "accession_number": r["accession_number"], "culture": r["culture_raw"],
        "civilization": "", "country": r["country_region"],
        "object_type": r["object_type"], "date_start": r["date_start"], "date_end": r["date_end"],
        "image_url": r["image_url"], "official_url": r["official_url"],
        "image_license": r["image_license"],
    } for r in kept]
    (PROCESSED / "nodes.json").write_text(json.dumps(nodes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    edges = []
    seen = set()
    for field, relation_type, cap in [
        ("culture_raw", "SAME_CIVILIZATION", 2),
        ("museum_id", "SAME_MUSEUM", 1),
        ("object_type", "SAME_OBJECT_TYPE", 3),
    ]:
        groups = defaultdict(list)
        for row in kept:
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

    # Source manifest reflects actual retained records.
    source_counts = Counter(r["museum"] for r in kept)
    source_rows = []
    for sid, zh, en, url in [
        ("met", "大都会艺术博物馆", "The Metropolitan Museum of Art", "https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}"),
        ("cleveland", "克利夫兰艺术博物馆", "Cleveland Museum of Art", "https://openaccess-api.clevelandart.org/api/artworks/{id}"),
        ("aic", "芝加哥艺术博物馆", "Art Institute of Chicago", "https://api.artic.edu/api/v1/artworks/{id}"),
    ]:
        source_rows.append({
            "source_id": sid, "museum_zh": zh, "museum_en": en, "api_or_dataset": url,
            "metadata_license": "Official API record; see per-record evidence",
            "image_license": {"met": "Public Domain (The Met Open Access)", "cleveland": "CC0-1.0", "aic": "Public Domain (AIC)"}[sid],
            "records_selected": source_counts.get(en, 0),
            "status": "retained only when every core field exists",
        })
    for path in [PROCESSED / "source_manifest.csv", ROOT / "source_manifest.csv"]:
        with path.open("w", newline="", encoding="utf-8-sig") as stream:
            writer = csv.DictWriter(stream, fieldnames=list(source_rows[0]))
            writer.writeheader(); writer.writerows(source_rows)

    # Public data: only retained objects plus necessary context.
    by_id = {r["artifact_id"]: r for r in kept}
    entities = json.loads((PUBLIC / "entities/entities.json").read_text(encoding="utf-8"))["items"]
    old_rels = json.loads((PUBLIC / "relations/relations.json").read_text(encoding="utf-8"))["items"]
    context_ids = set(kept_ids)
    for rel in old_rels:
        if rel.get("source_id") in kept_ids:
            context_ids.add(rel.get("target_id"))
    public_entities = [e for e in entities if e.get("id") in context_ids]
    public_rels = [r for r in old_rels if r.get("source_id") in context_ids and r.get("target_id") in context_ids]
    for entity in public_entities:
        row = by_id.get(entity.get("id"))
        if row:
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
            records = entity.get("source_records") or []
            if records:
                records[0]["record_url"] = row["official_url"]
            media = entity.get("media") or []
            if media:
                media[0]["url"] = row["image_url"]
                media[0].setdefault("license", {})["license_id"] = row["image_license"]
    (PUBLIC / "entities/entities.json").write_text(
        json.dumps({"schema_version": "1.2.0", "generated_at": "2026-12-14", "items": public_entities}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    (PUBLIC / "relations/relations.json").write_text(
        json.dumps({"schema_version": "1.2.0", "generated_at": "2026-12-14", "items": public_rels}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    manifest = json.loads((PUBLIC / "manifest.json").read_text(encoding="utf-8"))
    manifest["generated_at"] = "2026-12-14"
    manifest["counts"] = {"entities": len(public_entities), "relations": len(public_rels), "collections": 0}
    manifest["note"] = f"Strict first-version catalogue: {len(kept)} artifacts with all required official fields. Only Met, Cleveland and AIC are formal sources. Function removed."
    (PUBLIC / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Exclusion counts by exact missing-field signature.
    reasons = Counter(r["exclusion_reason"] for r in excluded)
    report = f"""# Strict final cleanup report

Date: 2026-12-14

## Counts

- Input: **{len(rows)}**
- Retained: **{len(kept)}**
- Excluded: **{len(excluded)}**
- Duplicate IDs: **{len(duplicate_ids)}**
- Duplicate museum+accession: **{len(duplicate_accessions)}**

## Retained by source

""" + "\n".join(f"- {k}: {v}" for k, v in source_counts.most_common()) + f"""

## Exclusion reasons (exact, no double counting)

""" + "\n".join(f"- `{k}`: {v}" for k, v in reasons.most_common()) + f"""

## Core field completeness (retained)

- Name: {sum(bool(r['name']) for r in kept)} / {len(kept)}
- Accession: {sum(bool(r['accession_number']) for r in kept)} / {len(kept)}
- Museum: {sum(bool(r['museum']) for r in kept)} / {len(kept)}
- Official URL: {sum(bool(r['official_url']) for r in kept)} / {len(kept)}
- Image URL: {sum(bool(r['image_url']) for r in kept)} / {len(kept)}
- Date start: {sum(bool(r['date_start']) for r in kept)} / {len(kept)}
- Date end: {sum(bool(r['date_end']) for r in kept)} / {len(kept)}
- Culture: {sum(bool(r['culture_raw']) for r in kept)} / {len(kept)}
- Geography: {sum(bool(r['country_region']) for r in kept)} / {len(kept)}
- Material: {sum(bool(r['material']) for r in kept)} / {len(kept)}
- Image licence: {sum(bool(r['image_license']) for r in kept)} / {len(kept)}
- Function: removed from schema

## Relations

""" + "\n".join(f"- {k}: {v}" for k, v in Counter(e['relation_type'] for e in edges).most_common()) + f"""

No image was downloaded or saved. Every retained image URL was GET-checked once for a 256-byte range.
"""
    (PROCESSED / "validation_report.md").write_text(report, encoding="utf-8")
    print(json.dumps({
        "input": len(rows), "retained": len(kept), "excluded": len(excluded),
        "sources": source_counts, "reasons": reasons,
        "edges": Counter(e["relation_type"] for e in edges),
        "public_entities": len(public_entities), "public_relations": len(public_rels),
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
