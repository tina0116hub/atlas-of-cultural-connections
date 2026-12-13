#!/usr/bin/env python3
"""Create 220 px WebP derivatives for every artifact and remove 420 px copies."""
from __future__ import annotations

import io
import json
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENTITY_FILE = DATA / "entities/entities.json"
THUMBS = DATA / "thumbs"
DETAIL = DATA / "artifacts"
THUMBS.mkdir(parents=True, exist_ok=True)
UA = "ATLAS-workbench/1.0 (educational digital humanities project)"
MAX = 220


def slug(entity_id: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]+", "-", entity_id).strip("-")


def placeholder(name: str, path: Path) -> None:
    image = Image.new("RGB", (MAX, MAX), "#0b171b")
    draw = ImageDraw.Draw(image)
    draw.ellipse((34, 34, MAX - 34, MAX - 34), outline="#8f7956", width=2)
    font = ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", 22)
    draw.text((MAX / 2, MAX / 2), "ATLAS", font=font, anchor="mm", fill="#c6a165")
    image.save(path, "WEBP", quality=80, method=6)


def derive(entity: dict) -> tuple[str, str, str | None]:
    artifact_id = entity["id"]
    path = THUMBS / f"{slug(artifact_id)}.webp"
    if path.exists():
        return "ok", artifact_id, None
    source = THUMBS / f"{slug(artifact_id)}.jpg"
    local_detail = DETAIL / f"{slug(artifact_id)}.jpg"
    image: Image.Image | None = None
    try:
        if local_detail.exists():
            image = Image.open(local_detail).convert("RGB")
        elif source.exists():
            image = Image.open(source).convert("RGB")
        else:
            media = entity.get("media") or []
            media = next((m for m in media if m.get("is_primary")), media[0] if media else None)
            url = (media or {}).get("thumbnail_url") or (media or {}).get("url")
            if not url:
                placeholder(entity.get("name", ""), path)
                return "placeholder", artifact_id, "no image URL"
            if "artic.edu/iiif/2/" in url:
                url = url.replace("/330,", "/400,").replace("/843,", "/400,")
            headers = {"User-Agent": UA, "Accept": "image/*"}
            if "artic.edu" in url:
                headers["Referer"] = "https://www.artic.edu/"
            request = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(request, timeout=50) as response:
                payload = response.read()
            image = Image.open(io.BytesIO(payload)).convert("RGB")
        image = ImageOps.contain(image, (MAX, MAX), Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", (MAX, MAX), "#0b171b")
        canvas.paste(image, ((MAX - image.width) // 2, (MAX - image.height) // 2))
        canvas.save(path, "WEBP", quality=80, method=6)
        return "ok", artifact_id, None
    except Exception as error:  # noqa: BLE001
        placeholder(entity.get("name", ""), path)
        return "placeholder", artifact_id, type(error).__name__


def main() -> None:
    entities = json.loads(ENTITY_FILE.read_text(encoding="utf-8"))["items"]
    artifacts = [e for e in entities if e.get("entity_type") in {"OBJECT", "WORK"}]
    results = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(derive, entity) for entity in artifacts]
        for future in as_completed(futures):
            results.append(future.result())

    ok = [r for r in results if r[0] == "ok"]
    placeholders = [r for r in results if r[0] == "placeholder"]
    sizes = [p.stat().st_size for p in THUMBS.glob("*.webp")]
    widths = set()
    heights = set()
    for p in THUMBS.glob("*.webp"):
        with Image.open(p) as image:
            widths.add(image.width)
            heights.add(image.height)
    sample = next(iter(THUMBS.glob("*.webp")))
    with Image.open(sample) as image:
        print("sample", sample.name, image.size, image.format)

    # Remove old 420 px and 96 px JPEG derivatives only after all WebPs exist.
    for folder in (DETAIL,):
        if folder.exists():
            for old in folder.glob("*.jpg"):
                old.unlink()
    for old in THUMBS.glob("*.jpg"):
        old.unlink()

    report = {
        "artifacts": len(artifacts),
        "images": len(list(THUMBS.glob("*.webp"))),
        "real_images": len(ok),
        "placeholders": len(placeholders),
        "placeholder_samples": placeholders[:10],
        "dimensions": {"widths": sorted(widths), "heights": sorted(heights)},
        "files": len(sizes),
        "average_bytes": round(sum(sizes) / len(sizes)) if sizes else 0,
        "total_bytes": sum(sizes),
        "total_mb": round(sum(sizes) / 1024 / 1024, 2),
    }
    (ROOT / ".cache" / "image-audit.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
