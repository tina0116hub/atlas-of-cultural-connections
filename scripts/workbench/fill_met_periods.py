from __future__ import annotations
import csv, json
from pathlib import Path

DATA = Path('public/data')
path = DATA / 'entities/entities.json'
doc = json.loads(path.read_text(encoding='utf-8'))
met_ids = {
    (e.get('source_records') or [{}])[0].get('record_id')
    for e in doc['items']
    if (e.get('source_records') or [{}])[0].get('provider') == 'The Metropolitan Museum of Art'
}
periods = {}
with Path('.cache/met/MetObjects.csv').open('r', encoding='utf-8', newline='') as stream:
    for row in csv.DictReader(stream):
        oid = row.get('Object ID', '')
        if oid not in met_ids:
            continue
        parts = [row.get('Period'), row.get('Dynasty'), row.get('Reign')]
        value = ', '.join(str(p).strip() for p in parts if p and str(p).strip()) or None
        periods[oid] = value
for entity in doc['items']:
    if entity.get('entity_type') not in {'OBJECT', 'WORK'}:
        continue
    taxonomy = entity.get('taxonomy')
    if not taxonomy:
        continue
    src = (entity.get('source_records') or [{}])[0]
    if src.get('provider') == 'The Metropolitan Museum of Art':
        taxonomy['source_period'] = periods.get(src.get('record_id'))
path.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('met ids', len(met_ids), 'periods', sum(1 for v in periods.values() if v))
