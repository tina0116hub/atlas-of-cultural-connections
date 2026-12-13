#!/usr/bin/env python3
"""Attach official AIC/Cleveland source fields and descriptions."""
from __future__ import annotations

import json
import re
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENT = DATA / "entities/entities.json"
UA = "ATLAS-workbench/1.0"


def get(url: str) -> dict[str, Any] | None:
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=40) as response:
                return json.load(response)
        except Exception:
            time.sleep(1 + attempt)
    return None


def clean(value: Any) -> str | None:
    if value is None:
        return None
    text = re.sub(r"<[^>]+>", " ", str(value))
    text = re.sub(r"\s+", " ", text).strip()
    return text or None


def fetch(entity: dict) -> tuple[dict, dict | None, str | None, str | None]:
    provider = entity["source_records"][0]["provider"]
    record_id = entity["source_records"][0]["record_id"]
    if provider == "Cleveland Museum of Art":
        item = get(f"https://openaccess-api.clevelandart.org/api/artworks/{record_id}")
        data = (item or {}).get("data") or {}
        culture = (data.get("culture") or [])
        return (
            entity,
            data,
            clean(culture[0]) if culture else None,
            clean(data.get("tombstone") or data.get("description")),
        )
    if provider == "Art Institute of Chicago":
        item = get(
            f"https://api.artic.edu/api/v1/artworks/{record_id}"
            "?fields=place_of_origin,description,classification_title,type,department_title,medium_display"
        )
        data = (item or {}).get("data") or {}
        return entity, data, clean(data.get("place_of_origin")), clean(data.get("description"))
    return entity, None, None, None


def main() -> None:
    doc = json.loads(ENT.read_text(encoding="utf-8"))
    targets = [
        e
        for e in doc["items"]
        if e.get("entity_type") in {"OBJECT", "WORK"}
        and (e.get("source_records") or [{}])[0].get("provider")
        in {"Cleveland Museum of Art", "Art Institute of Chicago"}
    ]
    ok = 0
    fail = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(fetch, e) for e in targets]
        for future in as_completed(futures):
            try:
                entity, data, source_place, description = future.result()
            except Exception as error:  # noqa: BLE001
                fail.append((str(error),))
                continue
            if data is None:
                fail.append((entity["id"],))
                continue
            provider = entity["source_records"][0]["provider"]
            culture = clean((data.get("culture") or [None])[0]) if isinstance(data.get("culture"), list) else None
            country = (
                clean(data.get("place_of_origin"))
                if provider == "Art Institute of Chicago"
                else None
            )
            classification = (
                clean(data.get("classification_title") or data.get("type") or data.get("department_title"))
                if provider == "Art Institute of Chicago"
                else clean(data.get("type"))
            )
            if classification:
                keywords = [k for k in entity.get("keywords", []) if not k.startswith("source-type:")]
                keywords.append(f"source-type:{classification}")
                entity["keywords"] = keywords
            entity["taxonomy"] = {
                "source_culture": culture,
                "source_geography": source_place,
                "country_region": country,
                "civilization": None,
                "classification_source": (
                    "cleveland-api" if provider == "Cleveland Museum of Art" else "aic-api"
                ),
                "official_description": description,
                "description_source_record_index": 0 if description else None,
            }
            if provider == "Art Institute of Chicago":
                entity["repository"]["accession_number"] = clean(data.get("main_reference_number")) or entity["repository"].get("accession_number")
            ok += 1
    ENT.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("targets", len(targets), "ok", ok, "fail", len(fail))
    print("fail samples", fail[:8])


if __name__ == "__main__":
    main()
