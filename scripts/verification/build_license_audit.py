from pathlib import Path
import csv

rows = []
for source_id, zh, en, meta, image, local, public, attr, special, status, evidence, count in [
    ("met", "大都会艺术博物馆", "The Metropolitan Museum of Art",
     "Open Access / CC0 for selected public-domain records",
     "CC0 when isPublicDomain=true",
     "permitted for selected CC0 records",
     "permitted for selected CC0 records",
     "not required for CC0",
     "check each object's isPublicDomain flag",
     "record-level verified; no separate legal opinion",
     "https://www.metmuseum.org/hubs/open-access", 250),
    ("cleveland", "克利夫兰艺术博物馆", "Cleveland Museum of Art",
     "Open Access / CC0",
     "CC0 when share_license_status=CC0",
     "permitted for selected CC0 records",
     "permitted for selected CC0 records",
     "not required for CC0",
     "check each object's share_license_status",
     "record-level verified; no separate legal opinion",
     "https://www.clevelandart.org/open-access-api", 442),
    ("aic", "芝加哥艺术博物馆", "Art Institute of Chicago",
     "AIC API terms; selected public-domain metadata",
     "public-domain flag per object; CC0 where marked",
     "only where the object is public domain",
     "only where the object is public domain",
     "confirm AIC terms before publication",
     "AIC terms and image rights not fully legal-reviewed",
     "record-level verified; legal review pending",
     "https://api.artic.edu/docs/", 308),
]:
    rows.append({
        "source_id": source_id, "museum_zh": zh, "museum_en": en,
        "api_or_dataset": {
            "met": "https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}",
            "cleveland": "https://openaccess-api.clevelandart.org/api/artworks/{id}",
            "aic": "https://api.artic.edu/api/v1/artworks/{id}",
        }[source_id],
        "metadata_license": meta, "image_license": image,
        "local_download_permission": local, "public_display_permission": public,
        "attribution_required": attr, "special_restrictions": special,
        "verification_status": status, "evidence_url": evidence, "records_selected": count,
    })
for path in ["data/processed/source_manifest.csv", "source_manifest.csv"]:
    with open(path, "w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
print("wrote source manifests")
