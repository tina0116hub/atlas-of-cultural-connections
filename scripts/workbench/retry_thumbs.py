#!/usr/bin/env python3
"""Retry only the image derivatives that failed, with polite sequential requests."""
from __future__ import annotations

import io
import json
import re
import time
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENT = json.loads((DATA / "entities/entities.json").read_text(encoding="utf-8"))["items"]
AUDIT = json.loads((ROOT / ".cache/image-audit.json").read_text(encoding="utf-8"))
MAX = 220
UA = "ATLAS-workbench/1.0 (educational digital humanities project)"
BY_ID = {e["id"]: e for e in ENT}


def slug(value: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]+", "-", value).strip("-")


def placeholder(path: Path) -> None:
    image = Image.new("RGB", (MAX, MAX), "#0b171b")
    draw = ImageDraw.Draw(image)
    draw.ellipse((34, 34, MAX - 34, MAX - 34), outline="#8f7956", width=2)
    draw.text((MAX / 2, MAX / 2), "ATLAS", font=ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", 22), anchor="mm", fill="#c6a165")
    image.save(path, "WEBP", quality=80, method=6)


def retry(entity_id: str) -> tuple[str, str, str | None]:
    entity = BY_ID.get(entity_id)
    path = DATA / "thumbs" / f"{slug(entity_id)}.webp"
    if not entity:
        return "missing-entity", entity_id, None
    media = entity.get("media") or []
    media = next((m for m in media if m.get("is_primary")), media[0] if media else None)
    url = (media or {}).get("thumbnail_url") or (media or {}).get("url")
    if not url:
        placeholder(path)
        return "placeholder", entity_id, "no URL"
    if "artic.edu/iiif/2/" in url:
        url = url.replace("/330,", "/400,").replace("/843,", "/400,")
    last = None
    for attempt in range(3):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*"})
            with urllib.request.urlopen(request, timeout=50) as response:
                payload = response.read()
            image = Image.open(io.BytesIO(payload)).convert("RGB")
            image = ImageOps.contain(image, (MAX, MAX), Image.Resampling.LANCZOS)
            canvas = Image.new("RGB", (MAX, MAX), "#0b171b")
            canvas.paste(image, ((MAX - image.width) // 2, (MAX - image.height) // 2))
            canvas.save(path, "WEBP", quality=80, method=6)
            return "ok", entity_id, None
        except Exception as error:  # noqa: BLE001
            last = type(error).__name__
            time.sleep(1.2 + attempt * 1.8)
    placeholder(path)
    return "placeholder", entity_id, last


results = [retry(item[1]) for item in AUDIT.get("placeholder_samples", [])]
# The audit stored only the first 10 samples; retry every placeholder file by
# comparing the audit against the full artifact list.
processed = {item[1] for item in AUDIT.get("placeholder_samples", [])}
for entity in ENT:
    if entity.get("entity_type") not in {"OBJECT", "WORK"}:
        continue
    path = DATA / "thumbs" / f"{slug(entity['id'])}.webp"
    if path.exists() and path.stat().st_size <= 1500:
        results.append(retry(entity["id"]))

sizes = [p.stat().st_size for p in (DATA / "thumbs").glob("*.webp")]
print("retried", len(results), "ok", sum(1 for r in results if r[0] == "ok"), "placeholder", sum(1 for r in results if r[0] == "placeholder"))
for r in results:
    if r[0] != "ok":
        print(r)
print("files", len(sizes), "bytes", sum(sizes), "mb", round(sum(sizes) / 1024 / 1024, 2))
