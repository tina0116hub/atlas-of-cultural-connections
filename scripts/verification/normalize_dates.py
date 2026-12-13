import csv, json, re
from pathlib import Path

def fmt(value):
    s = str(value or '').strip()
    if not s:
        return ''
    m = re.fullmatch(r'-?\d+', s)
    if not m:
        return s
    n = int(s)
    if n < 0:
        return '-' + str(abs(n)).zfill(4)
    return str(n).zfill(4)

rows = list(csv.DictReader(open('data/processed/artifacts.csv', encoding='utf-8-sig')))
for row in rows:
    row['date_start'] = fmt(row['date_start'])
    row['date_end'] = fmt(row['date_end'])
with open('data/processed/artifacts.csv', 'w', newline='', encoding='utf-8-sig') as stream:
    w = csv.DictWriter(stream, fieldnames=list(rows[0]))
    w.writeheader(); w.writerows(rows)
Path('data/processed/artifacts.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

# Keep field evidence consistent with the normalized temporal strings.
p = Path('data/verification/field_evidence.csv')
ev = list(csv.DictReader(p.open(encoding='utf-8-sig')))
by_id = {r['artifact_id']: r for r in rows}
for e in ev:
    if e['field_name'] in {'date_start', 'date_end'} and e['artifact_id'] in by_id:
        e['field_value'] = by_id[e['artifact_id']][e['field_name']]
        e['raw_value'] = e['field_value']
with p.open('w', newline='', encoding='utf-8-sig') as stream:
    w = csv.DictWriter(stream, fieldnames=list(ev[0]))
    w.writeheader(); w.writerows(ev)

# Sync dates into public entities.
p = Path('public/data/entities/entities.json')
entities = json.loads(p.read_text(encoding='utf-8'))['items']
for entity in entities:
    row = by_id.get(entity.get('id'))
    if row:
        entity['start_date'] = row['date_start']
        entity['end_date'] = row['date_end']
p.write_text(json.dumps({'schema_version': '1.2.0', 'generated_at': '2026-12-13', 'items': entities}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('normalized dates')
