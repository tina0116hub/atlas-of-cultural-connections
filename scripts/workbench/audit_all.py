#!/usr/bin/env python3
"""Full 1,196-record audit with explicit source/data/program distinctions."""
from __future__ import annotations

import csv
import json
import re
import time
import urllib.request
import urllib.error
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
OUT = ROOT / "docs" / "audit"
OUT.mkdir(parents=True, exist_ok=True)
ENT = json.loads((DATA / "entities/entities.json").read_text(encoding="utf-8"))["items"]
ARTS = [e for e in ENT if e.get("entity_type") in {"OBJECT", "WORK"}]
REL = json.loads((DATA / "relations/relations.json").read_text(encoding="utf-8"))["items"]
UA = "ATLAS-workbench/1.0"


def slug(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]+", "-", value).strip("-")


def source(entity: dict) -> dict:
    return (entity.get("source_records") or [{}])[0]


def head_status(url: str) -> tuple[str, int | None, str | None]:
    if not url:
        return "missing", None, "no URL"
    last = None
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=15) as response:
                return "ok", response.status, None
        except urllib.error.HTTPError as error:
            if error.code in (401, 403, 405, 429):
                return "blocked", error.code, f"HTTP {error.code}"
            return "invalid", error.code, f"HTTP {error.code}"
        except Exception as error:  # noqa: BLE001
            last = error
        time.sleep(0.5)
    return "unverified", None, type(last).__name__ if last else "unknown"


def image_status(entity: dict) -> tuple[str, str, bool]:
    path = DATA / "thumbs" / f"{slug(entity['id'])}.webp"
    if not path.exists():
        return "missing", "", False
    try:
        with Image.open(path) as image:
            colors = image.convert("RGB").getcolors(maxcolors=100000)
            count = len(colors) if colors else 999999
        return ("real_local", str(path.relative_to(ROOT)), count >= 60)
    except Exception:
        return "invalid_local", "", False


def type_value(entity: dict) -> str:
    for keyword in entity.get("keywords") or []:
        if keyword.startswith("source-type:"):
            return keyword.split(":", 1)[1]
    return ""


def main() -> None:
    # URL checks are done once per unique URL.
    urls = sorted({(source(e).get("record_url") or "") for e in ARTS})
    statuses: dict[str, tuple[str, int | None, str | None]] = {}
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = {pool.submit(head_status, url): url for url in urls if url}
        for future in as_completed(futures):
            url = futures[future]
            statuses[url] = future.result()
    for url in urls:
        statuses.setdefault(url, ("missing", None, "no URL"))

    rows = []
    duplicate_keys = Counter()
    for entity in ARTS:
        src = source(entity)
        taxonomy = entity.get("taxonomy") or {}
        image_state, local_thumb, real = image_status(entity)
        desc = taxonomy.get("official_description")
        url = src.get("record_url") or ""
        url_state, code, url_note = statuses.get(url, ("missing", None, "no URL"))
        duplicate_key = (
            (entity.get("repository") or {}).get("organization_id"),
            (entity.get("repository") or {}).get("accession_number"),
        )
        duplicate_keys[duplicate_key] += 1
        has_context = bool(
            taxonomy.get("civilization")
            or taxonomy.get("source_culture")
            or taxonomy.get("source_geography")
            or taxonomy.get("country_region")
        )
        country_only_aic = bool(
            (entity.get("repository") or {}).get("organization_id") == "org:art-institute-of-chicago"
            and taxonomy.get("country_region")
            and taxonomy.get("official_description")
        )
        quality = bool(
            has_context
            and entity.get("media")
            and src.get("record_url")
            and type_value(entity)
            and (entity.get("repository") or {}).get("accession_number")
            and real
            and (taxonomy.get("civilization") or country_only_aic)
        )
        reason = ""
        if not quality:
            if not real:
                reason = "image missing or invalid"
            elif not type_value(entity):
                reason = "official classification missing"
            elif not taxonomy.get("civilization") and not country_only_aic:
                reason = "no reliable core-region or described country-only record"
            elif not src.get("record_url"):
                reason = "source URL missing"
            elif not (entity.get("repository") or {}).get("accession_number"):
                reason = "accession missing"
            else:
                reason = "quality gate" 
        rows.append({
            "id": entity["id"],
            "name": entity["name"],
            "museum": (entity.get("repository") or {}).get("organization_id") or "",
            "accession": (entity.get("repository") or {}).get("accession_number") or "",
            "source_provider": src.get("provider") or "",
            "source_record_id": src.get("record_id") or "",
            "source_url": url,
            "source_url_status": url_state,
            "source_url_http": code or "",
            "source_url_note": url_note or "",
            "source_classification": type_value(entity),
            "date_start": entity.get("start_date") or "",
            "date_end": entity.get("end_date") or "",
            "material": entity.get("notes") or "",
            "source_culture": taxonomy.get("source_culture") or "",
            "source_geography": taxonomy.get("source_geography") or "",
            "country_region": taxonomy.get("country_region") or "",
            "civilization": taxonomy.get("civilization") or "",
            "classification_source": taxonomy.get("classification_source") or "",
            "function": "",
            "image_url": (entity.get("media") or [{}])[0].get("url") or "",
            "local_thumb": local_thumb,
            "image_status": image_state,
            "image_real": "yes" if real else "no",
            "official_description": desc or "",
            "description_status": "official" if desc else "absent",
            "quality_display": "yes" if quality else "no",
            "quality_reason": reason,
            "duplicate_accession_group_size": duplicate_keys[duplicate_key],
        })

    fieldnames = list(rows[0])
    with (OUT / "ATLAS_full_audit.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    summary = {
        "artifacts": len(ARTS),
        "entities": len(ENT),
        "raw_relations": len(REL),
        "quality_display": sum(1 for row in rows if row["quality_display"] == "yes"),
        "images": Counter(row["image_status"] for row in rows),
        "image_real": sum(1 for row in rows if row["image_real"] == "yes"),
        "descriptions": Counter(row["description_status"] for row in rows),
        "source_urls": Counter(row["source_url_status"] for row in rows),
        "source_classification_missing": sum(1 for row in rows if not row["source_classification"]),
        "date_missing": sum(1 for row in rows if not row["date_start"]),
        "material_missing": sum(1 for row in rows if not row["material"]),
        "source_culture_missing": sum(1 for row in rows if not row["source_culture"]),
        "source_geography_missing": sum(1 for row in rows if not row["source_geography"]),
        "country_missing": sum(1 for row in rows if not row["country_region"]),
        "civilization_missing": sum(1 for row in rows if not row["civilization"]),
        "duplicate_accession_groups": sum(1 for key, count in duplicate_keys.items() if key[1] and count > 1),
        "museums": Counter(row["museum"] for row in rows),
        "civilizations": Counter(row["civilization"] for row in rows),
        "country_regions": Counter(row["country_region"] for row in rows if row["country_region"]),
    }
    (OUT / "ATLAS_full_audit_summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
