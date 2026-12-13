#!/usr/bin/env python3
"""Download official museum thumbnails and make same-origin artifacts.

Node images must be local: several museum CDNs do not send CORS headers, so a
canvas-backed Cytoscape graph cannot draw the remote originals. The full source
URL remains in the record; only a small derivative is stored here.
"""
from __future__ import annotations

import io
import json
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ENTITIES = ROOT / "public" / "data" / "entities" / "entities.json"
OUT_ART = ROOT / "public" / "data" / "artifacts"
OUT_THUMB = ROOT / "public" / "data" / "thumbs"
OUT_ART.mkdir(parents=True, exist_ok=True)
OUT_THUMB.mkdir(parents=True, exist_ok=True)
UA = "ATLAS-workbench/1.0 (educational digital humanities project)"


def slug(entity_id: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]+", "-", entity_id).strip("-")


def fetch(entity: dict) -> tuple[str, str]:
    media = entity.get("media") or []
    media = next((m for m in media if m.get("is_primary")), media[0] if media else None)
    if not media:
        return "no-media", entity["id"]
    url = media.get("thumbnail_url") or media.get("url")
    if not url:
        return "no-url", entity["id"]
    slug_id = slug(entity["id"])
    if (OUT_ART / f"{slug_id}.jpg").exists() and (OUT_THUMB / f"{slug_id}.jpg").exists():
        return "ok", entity["id"]
    request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*"})
    try:
        with urllib.request.urlopen(request, timeout=35) as response:
            payload = response.read()
        image = Image.open(io.BytesIO(payload)).convert("RGB")
        image.thumbnail((420, 420), Image.Resampling.LANCZOS)
        art = Image.new("RGB", (420, 420), "#0b171b")
        art.paste(image, ((420 - image.width) // 2, (420 - image.height) // 2))
        art.save(OUT_ART / f"{slug(entity['id'])}.jpg", quality=86, optimize=True)

        image.thumbnail((96, 96), Image.Resampling.LANCZOS)
        thumb = Image.new("RGB", (96, 96), "#0b171b")
        thumb.paste(image, ((96 - image.width) // 2, (96 - image.height) // 2))
        thumb.save(OUT_THUMB / f"{slug(entity['id'])}.jpg", quality=82, optimize=True)
        return "ok", entity["id"]
    except Exception as error:  # noqa: BLE001 - report per-record failures below
        return f"fail:{type(error).__name__}", entity["id"]


def main() -> None:
    data = json.loads(ENTITIES.read_text(encoding="utf-8"))
    artifacts = [
        entity
        for entity in data["items"]
        if entity.get("entity_type") in {"OBJECT", "WORK"} and entity.get("media")
    ]
    results = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = [pool.submit(fetch, entity) for entity in artifacts]
        for future in as_completed(futures):
            results.append(future.result())
    ok = sum(1 for status, _ in results if status == "ok")
    failed = [(status, entity_id) for status, entity_id in results if status != "ok"]
    print(f"downloaded {ok}/{len(artifacts)}")
    if failed:
        print("failed", len(failed))
        for status, entity_id in failed[:20]:
            print(status, entity_id)
    (ROOT / ".cache" / "thumbnail-manifest.json").write_text(
        json.dumps({"ok": ok, "total": len(artifacts), "failed": failed}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
