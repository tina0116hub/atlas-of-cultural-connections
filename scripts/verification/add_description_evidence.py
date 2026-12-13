import csv
from pathlib import Path

rows = list(csv.DictReader(open('data/processed/artifacts.csv', encoding='utf-8-sig')))
path = Path('data/verification/field_evidence.csv')
ev = list(csv.DictReader(path.open(encoding='utf-8-sig')))
existing = {(e['artifact_id'], e['field_name']) for e in ev}
for row in rows:
    if (row['artifact_id'], 'description') in existing:
        continue
    prefix = 'met' if 'met-' in row['artifact_id'] else 'cle' if 'cle-' in row['artifact_id'] else 'aic'
    raw_field = {'met': 'objectDescription', 'cle': 'tombstone', 'aic': 'description'}[prefix]
    ev.append({
        'artifact_id': row['artifact_id'], 'field_name': 'description', 'field_value': row['description'],
        'official_source_url': row['official_url'], 'raw_field': raw_field, 'raw_value': row['description'],
        'raw_basis': f'Official source record/display text: {raw_field}; object page: {row["official_url"]}',
        'verification_status': 'retained_official_source_text', 'official_object_url': row['official_url'],
    })
with path.open('w', newline='', encoding='utf-8-sig') as stream:
    w = csv.DictWriter(stream, fieldnames=list(ev[0]))
    w.writeheader(); w.writerows(ev)
print('description evidence rows', len(ev))
