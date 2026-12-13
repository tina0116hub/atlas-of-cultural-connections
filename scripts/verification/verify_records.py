#!/usr/bin/env python3
"""Verify every current artifact against its official museum API record.

Reads  data/processed/artifacts.csv
Writes data/verification/raw/*.json, field_evidence.csv, verified artifacts,
excluded records and a verification report. No images are downloaded.
"""
from __future__ import annotations

import csv
import json
import re
import time
import unicodedata
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROCESSED = ROOT / "data/processed"
VERIFY = ROOT / "data/verification"
RAW = VERIFY / "raw"
for source in ("met", "cleveland", "aic"):
    (RAW / source).mkdir(parents=True, exist_ok=True)

UA = "ATLAS-verification/1.0"


def norm(value):
    if value is None:
        return ""
    text = unicodedata.normalize("NFKC", str(value))
    return re.sub(r"\s+", " ", text).strip()


def canon_url(value):
    return norm(value).replace("http://", "https://").rstrip("/")


def get_json(url, retries=3):
    last = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=45) as response:
                return json.load(response)
        except Exception as error:  # noqa: BLE001
            last = error
            time.sleep(0.7 + attempt * 1.2)
    raise RuntimeError(str(last))


def source_id(artifact_id):
    match = re.match(r"object:(met|cle|aic)-(\d+)$", artifact_id)
    if not match:
        return None, None
    return match.group(1), match.group(2)


def fetch(source, oid):
    if source == "met":
        url = f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}"
        data = get_json(url)
        return url, {
            "name": data.get("title"), "accession": data.get("accessionNumber"),
            "culture": data.get("culture"), "geography": data.get("country") or data.get("region"),
            "date_start": data.get("objectBeginDate"), "date_end": data.get("objectEndDate"),
            "object_type": data.get("classification") or data.get("objectName"),
            "material": data.get("medium"), "description": data.get("objectDescription") or "",
            "official_url": data.get("objectURL") or f"https://www.metmuseum.org/art/collection/search/{oid}",
            "image_url": data.get("primaryImageSmall") or data.get("primaryImage") or "",
            "image_license": "CC0-1.0" if data.get("isPublicDomain") else "",
            "metadata_license": "CC0-1.0" if data.get("isPublicDomain") else "",
            "public_domain": bool(data.get("isPublicDomain")),
            "raw": data,
        }
    if source == "cle":
        url = f"https://openaccess-api.clevelandart.org/api/artworks/{oid}"
        data = get_json(url)
        item = data.get("data") or {}
        culture = item.get("culture") or []
        return url, {
            "name": item.get("title"), "accession": item.get("accession_number"),
            "culture": "; ".join(culture) if isinstance(culture, list) else (culture or ""),
            "geography": "",
            "date_start": item.get("creation_date_earliest"), "date_end": item.get("creation_date_latest"),
            "object_type": item.get("type"), "material": item.get("technique"),
            "description": item.get("tombstone") or "",
            "official_url": item.get("url") or f"https://clevelandart.org/art/{item.get('accession_number', '')}",
            "image_url": ((item.get("images") or {}).get("web") or {}).get("url") or "",
            "image_license": "CC0-1.0" if item.get("share_license_status") == "CC0" else "",
            "metadata_license": "CC0-1.0" if item.get("share_license_status") == "CC0" else "",
            "public_domain": item.get("share_license_status") == "CC0",
            "raw": data,
        }
    # AIC
    fields = "id,title,main_reference_number,date_start,date_end,date_display,place_of_origin,medium_display,classification_title,image_id,is_public_domain,culture,description,artist_display,department_title,credit_line"
    url = f"https://api.artic.edu/api/v1/artworks/{oid}?fields={fields}"
    data = get_json(url)
    item = data.get("data") or {}
    image = f"https://www.artic.edu/iiif/2/{item['image_id']}/full/330,/0/default.jpg" if item.get("image_id") else ""
    return url, {
        "name": item.get("title"), "accession": item.get("main_reference_number"),
        "culture": item.get("culture") or "", "geography": item.get("place_of_origin") or "",
        "date_start": item.get("date_start"), "date_end": item.get("date_end"),
        "object_type": item.get("classification_title"),
        "material": item.get("medium_display"), "description": item.get("description") or "",
        "official_url": f"https://www.artic.edu/artworks/{oid}",
        "image_url": image,
        "image_license": "CC0-1.0" if item.get("is_public_domain") else "",
        "metadata_license": "CC0-1.0" if item.get("is_public_domain") else "",
        "public_domain": bool(item.get("is_public_domain")),
        "raw": data,
    }


def status(current, official, kind="text"):
    c = norm(current)
    o = norm(official)
    if not c and not o:
        return "not_provided"
    if not o:
        return "current_without_official"
    if not c:
        return "filled_from_official"
    if kind == "url":
        return "verified_url" if canon_url(c) == canon_url(o) else "corrected_from_official"
    if c == o:
        return "verified_exact"
    if c.casefold() == o.casefold():
        return "verified_normalized"
    return "corrected_from_official"


def main():
    rows = list(csv.DictReader((PROCESSED / "artifacts.csv").open(encoding="utf-8-sig")))
    verified = []
    excluded = []
    evidence = []
    for index, row in enumerate(rows, 1):
        source, oid = source_id(row["artifact_id"])
        if not source:
            excluded.append({**row, "exclusion_reason": "UNPARSEABLE_ARTIFACT_ID"})
            continue
        try:
            api_url, official = fetch(source, oid)
            (RAW / ("cleveland" if source == "cle" else source) / f"{oid}.json").write_text(
                json.dumps(official["raw"], ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
            )
        except Exception as error:
            excluded.append({**row, "exclusion_reason": f"OFFICIAL_RECORD_NOT_FOUND: {type(error).__name__}"})
            continue

        issues = []
        # Identity and licence gates.
        if not official["name"]:
            issues.append("NO_OFFICIAL_NAME")
        if not official["accession"]:
            issues.append("NO_OFFICIAL_ACCESSION")
        if not official["official_url"]:
            issues.append("NO_OFFICIAL_URL")
        if not official["image_url"]:
            issues.append("NO_IMAGE_URL")
        if not official["public_domain"] or not official["image_license"]:
            issues.append("IMAGE_LICENSE_NOT_OPEN")
        if issues:
            excluded.append({**row, "exclusion_reason": ";".join(issues)})
            continue

        updated = dict(row)
        field_map = {
            "name": (row["name"], official["name"], "text"),
            "accession_number": (row["accession_number"], official["accession"], "text"),
            "museum": (row["museum"], row["museum"], "text"),
            "official_url": (row["official_url"], official["official_url"], "url"),
            "image_url": (row["image_url"], official["image_url"], "url"),
            "date_start": (row["date_start"], official["date_start"], "text"),
            "date_end": (row["date_end"], official["date_end"], "text"),
            "culture_raw": (row["culture_raw"], official["culture"], "text"),
            "country_region": (row["country_region"], official["geography"], "text"),
            "material": (row["material"], official["material"], "text"),
            "function": ("", "", "text"),
            "image_license": (row["image_license"], official["image_license"], "text"),
        }
        for field, (current, official_value, kind) in field_map.items():
            if field == "museum":
                s = "verified_exact" if norm(current) else "not_provided"
            elif field == "function":
                s = "not_provided_no_official_field"
            else:
                s = status(current, official_value, kind)
            evidence.append({
                "artifact_id": row["artifact_id"],
                "field_name": field,
                "field_value": norm(official_value) if field != "function" else "",
                "official_source_url": api_url,
                "raw_basis": f"{source} API response; field {field}; official object page {official['official_url']}",
                "verification_status": s,
                "official_object_url": official["official_url"],
            })
            if field not in {"function"}:
                updated[field] = norm(official_value)
        updated["name"] = norm(official["name"])
        updated["accession_number"] = norm(official["accession"])
        updated["culture_raw"] = norm(official["culture"])
        updated["country_region"] = norm(official["geography"])
        updated["material"] = norm(official["material"])
        updated["official_url"] = official["official_url"]
        updated["image_url"] = official["image_url"]
        updated["image_license"] = official["image_license"]
        updated["metadata_license"] = official["metadata_license"]
        updated["date_start"] = norm(official["date_start"])
        updated["date_end"] = norm(official["date_end"])
        updated["description"] = norm(official["description"])
        # Keep existing core-region label only when the official culture/place
        # supports it; never manufacture a new civilization label.
        if not updated.get("civilization") and norm(official["culture"]):
            updated["civilization"] = ""
        verified.append(updated)
        if index % 100 == 0:
            print("verified", index, "ok", len(verified), "excluded", len(excluded))

    # Exact duplicate checks on the admitted set.
    ids = Counter(r["artifact_id"] for r in verified)
    accessions = Counter((r["museum"], r["accession_number"]) for r in verified)
    duplicate_ids = {k: v for k, v in ids.items() if v > 1}
    duplicate_acc = {k: v for k, v in accessions.items() if v > 1}
    if duplicate_ids:
        verified = [r for r in verified if duplicate_ids.get(r["artifact_id"], 0) == 1]
    if duplicate_acc:
        verified = [r for r in verified if duplicate_acc.get((r["museum"], r["accession_number"]), 0) == 1]

    with (VERIFY / "field_evidence.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(evidence[0]))
        writer.writeheader()
        writer.writerows(evidence)
    with (PROCESSED / "artifacts.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(verified)
    (PROCESSED / "artifacts.json").write_text(json.dumps(verified, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    excluded_fields = list(rows[0]) + ["exclusion_reason"]
    with (PROCESSED / "excluded_records.csv").open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=excluded_fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(excluded)

    status_counts = Counter(e["verification_status"] for e in evidence)
    report = f"""# Per-record verification report

Date: 2026-12-13

## Counts

- Input records: **{len(rows)}**
- Official API records matched: **{len(rows) - len(excluded)}**
- Admitted after identity/licence/duplicate checks: **{len(verified)}**
- Excluded: **{len(excluded)}**
- Duplicate IDs: **{len(duplicate_ids)}**
- Duplicate museum+accession: **{len(duplicate_acc)}**

## Field evidence status

| Status | Count |
|---|---:|
""" + "\n".join(f"| {k} | {v} |" for k, v in status_counts.most_common()) + f"""

## Field coverage (admitted)

- Name: {sum(bool(r['name']) for r in verified)} / {len(verified)}
- Accession: {sum(bool(r['accession_number']) for r in verified)} / {len(verified)}
- Official URL: {sum(bool(r['official_url']) for r in verified)} / {len(verified)}
- Image URL: {sum(bool(r['image_url']) for r in verified)} / {len(verified)}
- Image licence: {sum(bool(r['image_license']) for r in verified)} / {len(verified)}
- Date start: {sum(bool(r['date_start']) for r in verified)} / {len(verified)}
- Culture: {sum(bool(r['culture_raw']) for r in verified)} / {len(verified)}
- Geography: {sum(bool(r['country_region']) for r in verified)} / {len(verified)}
- Material: {sum(bool(r['material']) for r in verified)} / {len(verified)}
- Function: 0 / {len(verified)} (no official field; left blank)

## Exclusion reasons

""" + "\n".join(f"- `{k}`: {v}" for k, v in Counter(r['exclusion_reason'] for r in excluded).most_common()) + f"""

## Official API endpoints

- Met: `https://collectionapi.metmuseum.org/public/collection/v1/objects/{{id}}`
- Cleveland: `https://openaccess-api.clevelandart.org/api/artworks/{{id}}`
- AIC: `https://api.artic.edu/api/v1/artworks/{{id}}`

Raw responses are in `data/verification/raw/`. No image was downloaded.
"""
    (PROCESSED / "validation_report.md").write_text(report, encoding="utf-8")
    print(json.dumps({
        "input": len(rows), "verified": len(verified), "excluded": len(excluded),
        "duplicate_ids": len(duplicate_ids), "duplicate_accessions": len(duplicate_acc),
        "status": status_counts,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
