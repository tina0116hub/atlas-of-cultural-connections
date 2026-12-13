from __future__ import annotations
import json
from pathlib import Path

DATA = Path('public/data')
entities = json.loads((DATA / 'entities/entities.json').read_text(encoding='utf-8'))
relations = json.loads((DATA / 'relations/relations.json').read_text(encoding='utf-8'))
manifest = json.loads((DATA / 'manifest.json').read_text(encoding='utf-8'))
aic = [
    e for e in entities['items']
    if e['entity_type'] == 'OBJECT'
    and 'catalogue-open-data' in (e.get('keywords') or [])
    and (e.get('repository') or {}).get('organization_id') == 'org:art-institute-of-chicago'
]
keep = {e['id'] for e in aic[:400]}
remove = {e['id'] for e in aic[400:]}
if remove:
    entities['items'] = [e for e in entities['items'] if e['id'] not in remove]
    relations['items'] = [r for r in relations['items'] if r['source_id'] not in remove and r['target_id'] not in remove]
manifest['counts']['entities'] = len(entities['items'])
manifest['counts']['relations'] = len(relations['items'])
(DATA / 'entities/entities.json').write_text(json.dumps(entities, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(DATA / 'relations/relations.json').write_text(json.dumps(relations, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(DATA / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('removed', len(remove), 'aic kept', len(keep), 'entities', len(entities['items']), 'relations', len(relations['items']))
