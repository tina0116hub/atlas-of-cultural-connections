from pathlib import Path
import csv

p = Path('data/verification/field_evidence.csv')
rows = list(csv.DictReader(p.open(encoding='utf-8-sig')))
raw_fields = {
    'met': {
        'name': 'title', 'accession_number': 'accessionNumber', 'museum': 'source provider',
        'official_url': 'objectURL', 'image_url': 'primaryImageSmall',
        'date_start': 'objectBeginDate', 'date_end': 'objectEndDate',
        'culture_raw': 'culture', 'country_region': 'country/region', 'material': 'medium',
        'image_license': 'isPublicDomain', 'civilization': 'no official field', 'function': 'no official field',
    },
    'cle': {
        'name': 'title', 'accession_number': 'accession_number', 'museum': 'source provider',
        'official_url': 'url', 'image_url': 'images.web.url',
        'date_start': 'creation_date_earliest', 'date_end': 'creation_date_latest',
        'culture_raw': 'culture', 'country_region': 'no official field', 'material': 'technique',
        'image_license': 'share_license_status', 'civilization': 'no official field', 'function': 'no official field',
    },
    'aic': {
        'name': 'title', 'accession_number': 'main_reference_number', 'museum': 'source provider',
        'official_url': 'constructed /artworks/{id}', 'image_url': 'image_id + IIIF',
        'date_start': 'date_start', 'date_end': 'date_end',
        'culture_raw': 'culture', 'country_region': 'place_of_origin', 'material': 'medium_display',
        'image_license': 'is_public_domain', 'civilization': 'no official field', 'function': 'no official field',
    },
}
for row in rows:
    prefix = 'met' if 'met-' in row['artifact_id'] else 'cle' if 'cle-' in row['artifact_id'] else 'aic'
    field = row['field_name']
    row['raw_field'] = raw_fields[prefix].get(field, '')
    row['raw_value'] = row['field_value']
    row['raw_basis'] = f"Official API JSON field: {row['raw_field']}; object page: {row.get('official_object_url', '')}"
with p.open('w', newline='', encoding='utf-8-sig') as stream:
    writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
print('updated evidence columns', len(rows))
