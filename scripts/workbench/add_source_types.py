#!/usr/bin/env python3
"""Attach official museum type/classification tags to artifacts.

The tag lives in `keywords` as `source-type:<value>` so the published schema is
not extended with an undocumented field. The UI prefers this official value over
name-based inference.
"""
from __future__ import annotations

import json
import re
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENT = DATA / "entities/entities.json"
UA = "ATLAS-workbench/1.0"


def get_json(url: str):
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as response:
                return json.load(response)
        except Exception:
            time.sleep(0.5 + attempt)
    return None


def official_type(entity: dict) -> str | None:
    provider = (entity.get("source_records") or [{}])[0].get("provider", "")
    record_url = (entity.get("source_records") or [{}])[0].get("record_url", "")
    if provider == "Cleveland Museum of Art":
        match = re.search(r"/artworks/(\d+)", record_url) or re.search(r"object:cle-(\d+)", entity.get("id", ""))
        if not match:
            return None
        data = get_json(f"https://openaccess-api.clevelandart.org/api/artworks/{match.group(1)}")
        item = (data or {}).get("data") or {}
        return item.get("type") or item.get("collection") or None
    if provider == "Art Institute of Chicago":
        match = re.search(r"/artworks/(\d+)", record_url)
        if not match:
            return None
        data = get_json(
            f"https://api.artic.edu/api/v1/artworks/{match.group(1)}"
            "?fields=classification_title,type,department_title"
        )
        item = (data or {}).get("data") or {}
        return (
            item.get("classification_title")
            or item.get("type")
            or item.get("department_title")
            or None
        )
    return None


def main() -> None:
    doc = json.loads(ENT.read_text(encoding="utf-8"))
    artifacts = [e for e in doc["items"] if e.get("entity_type") in {"OBJECT", "WORK"}]
    targets = [
        e
        for e in artifacts
        if (e.get("source_records") or [{}])[0].get("provider")
        in {"Cleveland Museum of Art", "Art Institute of Chicago"}
    ]
    results = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = {pool.submit(official_type, e): e for e in targets}
        for future in as_completed(futures):
            entity = futures[future]
            try:
                value = future.result()
            except Exception as error:  # noqa: BLE001
                results.append(("fail", entity["id"], type(error).__name__))
                continue
            if not value:
                results.append(("missing", entity["id"], None))
                continue
            keywords = [k for k in entity.get("keywords", []) if not k.startswith("source-type:")]
            keywords.append(f"source-type:{value}")
            entity["keywords"] = keywords
            results.append(("ok", entity["id"], value))
    ENT.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    from collections import Counter
    print("targets", len(targets))
    print(Counter(r[0] for r in results))
    print("types", Counter(r[2] for r in results if r[0] == "ok").most_common(20))
    for row in results:
        if row[1] == "object:cle-122345":
            print("cottage", row)


if __name__ == "__main__":
    main()
