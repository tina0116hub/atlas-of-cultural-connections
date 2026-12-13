import csv, json
from pathlib import Path

backup = {r['artifact_id']: r for r in csv.DictReader(open('archive/verify_2026-12-13_pre_verification/artifacts.csv', encoding='utf-8-sig'))}
rows = list(csv.DictReader(open('data/processed/artifacts.csv', encoding='utf-8-sig')))
for row in rows:
    if not (row.get('description') or '').strip():
        row['description'] = (backup.get(row['artifact_id'], {}).get('description') or '').strip()
with open('data/processed/artifacts.csv', 'w', newline='', encoding='utf-8-sig') as stream:
    w = csv.DictWriter(stream, fieldnames=list(rows[0]))
    w.writeheader()
    w.writerows(rows)
Path('data/processed/artifacts.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

by_id = {r['artifact_id']: r for r in rows}
p = Path('public/data/entities/entities.json')
entities = json.loads(p.read_text(encoding='utf-8'))['items']
for entity in entities:
    row = by_id.get(entity.get('id'))
    if row:
        entity['description'] = row['description']
p.write_text(json.dumps({'schema_version': '1.2.0', 'generated_at': '2026-12-13', 'items': entities}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('restored descriptions where official description was blank:', sum(1 for r in rows if r['description']))
