from __future__ import annotations
import json
from pathlib import Path

DATA = Path('public/data')
path = DATA / 'entities/entities.json'
doc = json.loads(path.read_text(encoding='utf-8'))
KNOWN = {
    'China', 'India', 'Iran', 'Japan', 'Korea', 'Egypt', 'Peru', 'Tibet', 'Turkey',
    'Uzbekistan', 'Syria', 'Iraq', 'Greece', 'Italy', 'France', 'England',
    'United Kingdom', 'Germany', 'Mexico', 'Thailand', 'Cambodia', 'Indonesia',
    'Nepal', 'Pakistan', 'Afghanistan', 'Russia', 'Spain', 'Portugal', 'Belgium',
    'Switzerland', 'Austria', 'Poland', 'United States', 'Guatemala', 'Bolivia',
    'Honduras', 'New Zealand', 'Aotearoa New Zealand', 'Papua New Guinea', 'Nigeria',
    'Ghana', 'Sudan', 'Israel', 'Yemen', 'Australia', 'Hungary', 'Philippines',
}
for entity in doc['items']:
    if entity.get('entity_type') not in {'OBJECT', 'WORK'}:
        continue
    taxonomy = entity.get('taxonomy') or {}
    provider = (entity.get('source_records') or [{}])[0].get('provider')
    country = taxonomy.get('country_region')
    if country:
        country = country.replace('present-day ', '').strip()
        if country not in KNOWN:
            # AIC place-of-origin often names a city/region. Keep it in
            # source_geography, but do not promote it to a country filter value.
            country = None
    taxonomy['country_region'] = country
    entity['taxonomy'] = taxonomy
path.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('country values cleaned')
