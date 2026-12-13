#!/usr/bin/env python3
"""Repair local thumbnails that are placeholders or missing.

Only official image URLs already attached to the record are used. Downloading is
in-memory; only a 220 px WebP derivative is written.
"""
from __future__ import annotations

import io
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENT = DATA / "entities/entities.json"
UA = "ATLAS-workbench/1.0"
MAX = 220


def slug(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]+", "-", value).strip("-")


def normalize(url: str, provider: str) -> str:
    if provider == "Art Institute of Chicago":
        url = url.replace("/330,", "/400,").replace("/843,", "/400,")
    if "metmuseum.org" in url:
        url = url.replace("\ufffd", "–")
        url = urllib.parse.quote(url, safe=":/?&=%")
    elif " " in url:
        url = url.replace(" ", "%20")
    return url


def fetch(url: str) -> bytes:
    last = None
    for attempt in range(3):
        try:
            headers = {"User-Agent": UA, "Accept": "image/*"}
            if "artic.edu" in url:
                headers["Referer"] = "https://www.artic.edu/"
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=45) as response:
                return response.read()
        except Exception as error:  # noqa: BLE001
            last = error
            time.sleep(1.0 + attempt)
    raise RuntimeError(str(last))


def main() -> None:
    doc = json.loads(ENT.read_text(encoding="utf-8"))
    arts = [e for e in doc["items"] if e.get("entity_type") in {"OBJECT", "WORK"}]
    repaired = []
    failed = []
    for entity in arts:
        path = DATA / "thumbs" / f"{slug(entity['id'])}.webp"
        if path.exists() and path.stat().st_size >= 1800:
            continue
        provider = (entity.get("source_records") or [{}])[0].get("provider", "")
        media = (entity.get("media") or [{}])[0]
        url = media.get("thumbnail_url") or media.get("url") or ""
        if not url:
            failed.append((entity["id"], "no URL"))
            continue
        fixed_url = normalize(url, provider)
        try:
            payload = fetch(fixed_url)
            image = Image.open(io.BytesIO(payload)).convert("RGB")
            image = ImageOps.contain(image, (MAX, MAX), Image.Resampling.LANCZOS)
            canvas = Image.new("RGB", (MAX, MAX), "#0b171b")
            canvas.paste(image, ((MAX - image.width) // 2, (MAX - image.height) // 2))
            canvas.save(path, "WEBP", quality=82, method=6)
            media["url"] = fixed_url
            media["thumbnail_url"] = fixed_url
            repaired.append((entity["id"], provider, fixed_url, path.stat().st_size))
        except Exception as error:  # noqa: BLE001
            failed.append((entity["id"], f"{type(error).__name__}: {error}"))
    ENT.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("repaired", len(repaired))
    print("failed", len(failed))
    print("repaired samples", repaired[:10])
    print("failed records", failed)
    Path(ROOT / ".cache/image-repair-report.json").write_text(
        json.dumps({"repaired": repaired, "failed": failed}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
