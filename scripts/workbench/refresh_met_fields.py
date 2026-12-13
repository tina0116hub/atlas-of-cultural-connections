#!/usr/bin/env python3
"""Refresh all Met records with raw Culture/Geography/Classification fields.

Uses only the object endpoint; the retired /search endpoint is not used.
"""
from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENT = DATA / "entities/entities.json"
UA = "ATLAS-workbench/1.0"


def get_object(oid: str) -> dict[str, Any]:
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(
                f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}",
                headers={"User-Agent": UA, "Accept": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=40) as response:
                return json.load(response)
        except Exception as error:  # noqa: BLE001
            last = error
            time.sleep(1 + attempt)
    raise RuntimeError(str(last))


def normalize_image(url: str | None) -> str | None:
    if not url:
        return None
    return urllib.parse.quote(url.replace("\ufffd", "–"), safe=":/?&=%")


def geography(item: dict[str, Any]) -> str | None:
    parts = [
        item.get("geographyType"),
        item.get("country"),
        item.get("region"),
        item.get("state"),
        item.get("county"),
        item.get("city"),
    ]
    values = [str(part).strip() for part in parts if part and str(part).strip()]
    return ", ".join(values) if values else None


def main() -> None:
    doc = json.loads(ENT.read_text(encoding="utf-8"))
    met = [
        e
        for e in doc["items"]
        if e.get("entity_type") in {"OBJECT", "WORK"}
        and (e.get("source_records") or [{}])[0].get("provider") == "The Metropolitan Museum of Art"
    ]
    results = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = {pool.submit(get_object, e["source_records"][0]["record_id"]): e for e in met}
        for future in as_completed(futures):
            entity = futures[future]
            try:
                item = future.result()
            except Exception as error:  # noqa: BLE001
                results.append((entity["id"], "fail", str(error)))
                continue
            culture = (item.get("culture") or "").strip() or None
            country = (item.get("country") or "").strip() or None
            geo = geography(item)
            classification = (item.get("classification") or "").strip() or None
            description = (item.get("objectDescription") or "").strip() or None
            entity["taxonomy"] = {
                "source_culture": culture,
                "source_geography": geo,
                "country_region": country,
                "civilization": None,
                "classification_source": "met-object-api",
                "official_description": description,
                "description_source_record_index": 0 if description else None,
            }
            if classification:
                keywords = [k for k in entity.get("keywords", []) if not k.startswith("source-type:")]
                keywords.append(f"source-type:{classification}")
                entity["keywords"] = keywords
            # Repair the replacement-character corruption in the Met accession.
            accession = (item.get("accessionNumber") or "").strip()
            if accession:
                entity["repository"]["accession_number"] = accession.replace("\ufffd", "–")
            media = (entity.get("media") or [{}])[0]
            image = normalize_image(item.get("primaryImageSmall") or item.get("primaryImage"))
            if image:
                media["url"] = image
                media["thumbnail_url"] = image
            results.append((entity["id"], "ok", description))
    ENT.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("met", len(met), "ok", sum(1 for r in results if r[1] == "ok"), "with desc", sum(1 for r in results if r[2]))
    print("sample", results[:5])
    print("failures", [r for r in results if r[1] != "ok"][:10])


if __name__ == "__main__":
    main()
