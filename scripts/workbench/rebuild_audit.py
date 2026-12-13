#!/usr/bin/env python3
"""Rebuild the final audit table from current data and the existing URL checks."""
from __future__ import annotations

import csv
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
OUT = ROOT / "docs" / "audit"
OLD = OUT / "ATLAS_full_audit.csv"
ENT = json.loads((DATA / "entities/entities.json").read_text(encoding="utf-8"))["items"]
ARTS = [e for e in ENT if e.get("entity_type") in {"OBJECT", "WORK"}]
REL = json.loads((DATA / "relations/relations.json").read_text(encoding="utf-8"))["items"]
old = {row["id"]: row for row in csv.DictReader(OLD.open("r", encoding="utf-8-sig"))}


def slug(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]+", "-", value).strip("-")


def source(entity: dict) -> dict:
    return (entity.get("source_records") or [{}])[0]


def source_type(entity: dict) -> str:
    for keyword in entity.get("keywords") or []:
        if keyword.startswith("source-type:"):
            return keyword.split(":", 1)[1]
    return ""


def main() -> None:
    rows = []
    accession_counts = Counter()
    for entity in ARTS:
        accession = (entity.get("repository") or {}).get("accession_number") or ""
        accession_counts[accession] += 1
    for entity in ARTS:
        src = source(entity)
        taxonomy = entity.get("taxonomy") or {}
        image_path = DATA / "thumbs" / f"{slug(entity['id'])}.webp"
        old_row = old.get(entity["id"], {})
        image_real = image_path.exists()
        core = taxonomy.get("civilization")
        aic_place = bool(
            (entity.get("repository") or {}).get("organization_id") == "org:art-institute-of-chicago"
            and taxonomy.get("source_geography")
        )
        quality = bool(
            image_real
            and src.get("record_url")
            and source_type(entity)
            and accession
            and (core or aic_place)
        )
        if quality:
            reason = ""
        elif not image_real:
            reason = "missing local image"
        elif not source_type(entity):
            reason = "official classification missing"
        elif not core and not aic_place:
            reason = "no supported core region or AIC source geography"
        elif not src.get("record_url"):
            reason = "official URL missing"
        elif not accession:
            reason = "accession missing"
        else:
            reason = "main-display cap (800)"
        desc = taxonomy.get("official_description") or ""
        rows.append({
            "cohort": "new-quality-import" if "catalogue-quality" in (entity.get("keywords") or []) else "original-1046",
            "id": entity["id"],
            "name": entity["name"],
            "museum": (entity.get("repository") or {}).get("organization_id") or "",
            "accession": accession,
            "source_provider": src.get("provider") or "",
            "source_record_id": src.get("record_id") or "",
            "source_url": src.get("record_url") or "",
            "source_url_status": old_row.get("source_url_status", "unverified"),
            "source_url_http": old_row.get("source_url_http", ""),
            "source_url_note": old_row.get("source_url_note", ""),
            "source_classification": source_type(entity),
            "date_start": entity.get("start_date") or "",
            "date_end": entity.get("end_date") or "",
            "material": entity.get("notes") or "",
            "source_culture": taxonomy.get("source_culture") or "",
            "source_geography": taxonomy.get("source_geography") or "",
            "country_region": taxonomy.get("country_region") or "",
            "civilization": core or "",
            "classification_source": taxonomy.get("classification_source") or "",
            "function": "",
            "image_url": (entity.get("media") or [{}])[0].get("url") or "",
            "local_thumb": str(image_path.relative_to(ROOT)) if image_path.exists() else "",
            "image_status": "real_local" if image_real else "missing",
            "image_real": "yes" if image_real else "no",
            "official_description": desc,
            "description_status": "official" if desc else "absent",
            "quality_display": "yes" if quality else "no",
            "quality_reason": reason,
            "duplicate_accession_group_size": accession_counts[accession] if accession else 0,
        })
    with (OUT / "ATLAS_full_audit.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    quality_rows = [r for r in rows if r["quality_display"] == "yes"]
    summary = {
        "artifacts": len(rows),
        "entities": len(ENT),
        "raw_relations": len(REL),
        "quality_display": len(quality_rows),
        "excluded_archive": len(rows) - len(quality_rows),
        "images": Counter(r["image_status"] for r in rows),
        "image_real": sum(1 for r in rows if r["image_real"] == "yes"),
        "descriptions": Counter(r["description_status"] for r in rows),
        "quality_descriptions": Counter(r["description_status"] for r in quality_rows),
        "source_urls": Counter(r["source_url_status"] for r in rows),
        "source_classification_missing": sum(1 for r in rows if not r["source_classification"]),
        "date_missing": sum(1 for r in rows if not r["date_start"]),
        "material_missing": sum(1 for r in rows if not r["material"]),
        "source_culture_missing": sum(1 for r in rows if not r["source_culture"]),
        "source_geography_missing": sum(1 for r in rows if not r["source_geography"]),
        "country_missing": sum(1 for r in rows if not r["country_region"]),
        "civilization_missing": sum(1 for r in rows if not r["civilization"]),
        "duplicate_accession_groups": sum(1 for count in accession_counts.values() if count > 1),
        "museums": Counter(r["museum"] for r in rows),
        "quality_museums": Counter(r["museum"] for r in quality_rows),
        "civilizations": Counter(r["civilization"] or "unknown" for r in rows),
        "quality_civilizations": Counter(r["civilization"] or "unknown" for r in quality_rows),
        "quality_country_unknown": sum(1 for r in quality_rows if not r["country_region"]),
        "exclusion_reasons": Counter(r["quality_reason"] for r in rows if r["quality_reason"]),
    }
    (OUT / "ATLAS_full_audit_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
