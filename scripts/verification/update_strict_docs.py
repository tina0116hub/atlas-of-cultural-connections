from pathlib import Path
import csv, json
from openpyxl import load_workbook

# Expanded source manifest with licence distinctions.
rows = []
for sid, zh, en, meta, image, local, public, attr, special, status, evidence, count in [
    ("met", "大都会艺术博物馆", "The Metropolitan Museum of Art",
     "Open Access; official record", "Public Domain (The Met Open Access)",
     "permitted for selected Public Domain images", "permitted for selected Public Domain images",
     "not required", "per-object public-domain flag", "record-level verified; no separate legal opinion",
     "https://www.metmuseum.org/hubs/open-access", 145),
    ("cleveland", "克利夫兰艺术博物馆", "Cleveland Museum of Art",
     "Open Access; official record", "CC0-1.0",
     "not retained in this strict pass", "not retained in this strict pass",
     "not applicable", "no record passed all core fields", "0 retained; missing official geography",
     "https://www.clevelandart.org/open-access-api", 0),
    ("aic", "芝加哥艺术博物馆", "Art Institute of Chicago",
     "AIC API terms; official record", "Public Domain (AIC)",
     "not retained in this strict pass", "not retained in this strict pass",
     "not applicable", "no record passed all core fields", "0 retained; missing official culture",
     "https://api.artic.edu/docs/", 0),
]:
    rows.append({
        "source_id": sid, "museum_zh": zh, "museum_en": en,
        "api_or_dataset": {"met": "https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}",
                           "cleveland": "https://openaccess-api.clevelandart.org/api/artworks/{id}",
                           "aic": "https://api.artic.edu/api/v1/artworks/{id}"}[sid],
        "metadata_license": meta, "image_license": image,
        "local_download_permission": local, "public_display_permission": public,
        "attribution_required": attr, "special_restrictions": special,
        "verification_status": status, "evidence_url": evidence, "records_selected": count,
    })
for path in [Point := Path('data/processed/source_manifest.csv'), Path('source_manifest.csv')]:
    with path.open('w', newline='', encoding='utf-8-sig') as stream:
        w = csv.DictWriter(stream, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)

# License report.
Path('data/processed/LICENSE_VERIFICATION.md').write_text("""# Three-source licence verification

Date: 2026-12-14. Record-level verification, not a legal opinion.

| Source | Records retained | Metadata | Image | Local download | Public display | Attribution | Special restriction | Verification |
|---|---:|---|---|---|---|---|---|---|
| The Metropolitan Museum of Art | 145 | Open Access; official record | Public Domain (The Met Open Access) | Permitted for selected public-domain images | Permitted for selected public-domain images | Not required | Per-object public-domain flag | Record-level checked |
| Cleveland Museum of Art | 0 | Open Access | CC0-1.0 | Not retained | Not retained | Not applicable | 0 records passed all core fields; missing official geography | Excluded from formal directory |
| Art Institute of Chicago | 0 | AIC API terms | Public Domain (AIC) | Not retained | Not retained | Not applicable | 0 records passed all core fields; missing official culture | Excluded from formal directory |

- The retained 145 are Met records only.
- Image licence names are the official basis, not a blanket CC0 relabel.
- Every retained image URL was GET-checked for a 256-byte range; no image was saved.
- There is no claim that all museum images are CC0.
""", encoding='utf-8')

# README count replacements.
for path in [Path('README.md'), Path('data/processed/README.md')]:
    t = path.read_text(encoding='utf-8')
    t = t.replace('**1,000 effective artifacts**', '**145 fully verified artifacts**')
    t = t.replace('1,000-artifact network', '145-artifact network')
    t = t.replace('1,000 effective, deduplicated artifacts', '145 fully verified artifacts')
    t = t.replace('1,000 selected objects', '145 fully verified objects')
    t = t.replace('**1,000**', '**145**')
    t = t.replace('1,000 件', '145 件')
    path.write_text(t, encoding='utf-8')

# Data dictionary scope.
p = Path('data/processed/data_dictionary.xlsx')
wb = load_workbook(p)
ws = wb['scope']
for row in ws.iter_rows(min_row=2):
    if row[0].value == 'target':
        row[1].value = '145 fully verified artifacts (strict core-field filter; not padded to 1000)'
    if row[0].value == 'sources':
        row[1].value = 'The Met: 145 retained; Cleveland: 0; AIC: 0 (strict core fields)'
for r in range(1, ws.max_row + 1):
    if ws.cell(r, 1).value == 'relations':
        ws.cell(r, 2).value = 'SAME_CIVILIZATION; SAME_MUSEUM; SAME_OBJECT_TYPE'
    if ws.cell(r, 1).value == 'deployment':
        ws.cell(r, 2).value = 'none'
wb.save(p)
wb.save('data_dictionary.xlsx')
print('license/source/readme/dictionary updated')
