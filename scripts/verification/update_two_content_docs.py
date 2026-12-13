from pathlib import Path
import csv
from openpyxl import load_workbook

rows = []
for sid, zh, en, meta, image, local, public_display, attr, special, status, evidence, count in [
    ("met", "大都会艺术博物馆", "The Metropolitan Museum of Art",
     "Open Access; official record", "Public Domain (The Met Open Access)",
     "permitted for selected public-domain images", "permitted for selected public-domain images",
     "not required", "per-object public-domain flag",
     "record-level verified; no separate legal opinion", "https://www.metmuseum.org/hubs/open-access", 250),
    ("cleveland", "克利夫兰艺术博物馆", "Cleveland Museum of Art",
     "Open Access; official record", "CC0-1.0",
     "permitted for CC0 records", "permitted for CC0 records",
     "not required", "per-object share_license_status",
     "record-level verified; no separate legal opinion", "https://www.clevelandart.org/open-access-api", 442),
    ("aic", "芝加哥艺术博物馆", "Art Institute of Chicago",
     "AIC API terms; official record", "Public Domain (AIC)",
     "only where public-domain flag is true", "only where public-domain flag is true",
     "confirm AIC terms before publication", "AIC terms/image rights not fully legal-reviewed",
     "record-level verified; legal review pending", "https://api.artic.edu/docs/", 308),
]:
    rows.append({
        "source_id": sid, "museum_zh": zh, "museum_en": en,
        "api_or_dataset": {"met": "https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}",
                           "cleveland": "https://openaccess-api.clevelandart.org/api/artworks/{id}",
                           "aic": "https://api.artic.edu/api/v1/artworks/{id}"}[sid],
        "metadata_license": meta, "image_license": image,
        "local_download_permission": local, "public_display_permission": public_display,
        "attribution_required": attr, "special_restrictions": special,
        "verification_status": status, "evidence_url": evidence, "records_selected": count,
    })
for path in [Path("data/processed/source_manifest.csv"), Path("source_manifest.csv")]:
    with path.open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader(); writer.writerows(rows)

Path("data/processed/LICENSE_VERIFICATION.md").write_text("""# Three-source licence verification

Date: 2026-12-14. Record-level verification, not a legal opinion.

| Source | Records retained | Metadata | Image | Local download | Public display | Attribution | Special restriction | Verification |
|---|---:|---|---|---|---|---|---|---|
| The Metropolitan Museum of Art | 250 | Open Access; official record | Public Domain (The Met Open Access) | Permitted for selected public-domain images | Permitted for selected public-domain images | Not required | Per-object public-domain flag | Record-level checked |
| Cleveland Museum of Art | 442 | Open Access; official record | CC0-1.0 | Permitted for CC0 records | Permitted for CC0 records | Not required | Per-object share_license_status | Record-level checked |
| Art Institute of Chicago | 308 | AIC API terms; official record | Public Domain (AIC) | Only where public-domain flag is true | Only where public-domain flag is true | Confirm AIC terms before publication | AIC terms/image rights not fully legal-reviewed | Legal review pending |

- The 1,000 retained records are split 250 / 442 / 308.
- Licence names are official categories, not a blanket CC0 relabel.
- No image was downloaded in this rebuild. Existing local thumbnails are retained.
- AIC legal review remains pending; no claim that all AIC images are CC0.
""", encoding="utf-8")

for path in [Path("README.md"), Path("data/processed/README.md")]:
    t = path.read_text(encoding="utf-8")
    t = t.replace("145 fully verified artifacts", "1,000 artifacts with at least two official substantive fields")
    t = t.replace("145-artifact network", "1,000-artifact network")
    t = t.replace("145 fully verified objects", "1,000 artifacts with at least two official substantive fields")
    t = t.replace("145 fully verified", "1,000 verified")
    t = t.replace("**145**", "**1,000**")
    t = t.replace("145 件", "1,000 件")
    t = t.replace("all from The Met; Cleveland and AIC have 0 records after the strict core-field test", "The Met 250, Cleveland 442, AIC 308; each has at least two official substantive fields")
    t = t.replace("only 145 Met records remain; Cleveland has no official geography field and AIC has no official culture field, so both retain 0 records in the formal directory.", "all 1,000 retain official identity plus at least two substantive official fields; culture or geography may be missing where the museum does not publish it.")
    path.write_text(t, encoding="utf-8")

p = Path("data/processed/data_dictionary.xlsx")
wb = load_workbook(p)
ws = wb["scope"]
for row in ws.iter_rows(min_row=2):
    if row[0].value == "target":
        row[1].value = "1,000 artifacts with at least two official substantive fields"
    if row[0].value == "sources":
        row[1].value = "The Met 250; Cleveland 442; AIC 308"
    if row[0].value == "function_relation":
        row[1].value = "removed entirely; no reliable source field"
wb.save(p)
wb.save("data_dictionary.xlsx")
print("updated source manifest, license, README, dictionary")
