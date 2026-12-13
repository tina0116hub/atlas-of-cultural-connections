#!/usr/bin/env python3
"""Assign traceable core regions from source fields; never from free country names alone."""
from __future__ import annotations
import json, re
from collections import Counter
from pathlib import Path

DATA = Path('public/data')
ENT = DATA / 'entities/entities.json'
doc = json.loads(ENT.read_text(encoding='utf-8'))

CORE = {
    'east-asia': [
        r'\bchina\b', r'\bchinese\b', r'\bjapan\b', r'\bjapanese\b', r'\bkorea\b', r'\bkorean\b',
        r'\bryukyu\b', r'\bainu\b',
    ],
    'south-asia': [
        r'\bindia\b', r'\bindian\b', r'\bpakistan', r'\bnepal', r'\btibet', r'\bsri lanka',
        r'\bbangladesh', r'\bgandhara', r'\bmughal\b',
    ],
    'islamic': [
        r'\biran\b', r'\biranian\b', r'\bislamic\b', r'\bottoman\b', r'\buzbek', r'\bbukhara',
        r'\bsamarkand', r'\bcentral asia', r'\bturkey\b', r'\bturkish\b', r'\bsyria', r'\biraq',
        r'\barab\b', r'\bmamluk\b',
    ],
    'europe-classical-medieval': [
        r'\bgreek\b', r'\broman\b', r'\bbyzantine\b', r'\bbyzantium\b', r'\betruscan\b',
        r'\bmedieval\b', r'\bcarolingian\b', r'\bgothic\b', r'\bclassical\b',
    ],
    'africa': [
        r'\begypt', r'\bafrican\b', r'\bethiopia', r'\bnubia', r'\bnigerian\b', r'\bbenin\b',
        r'\bmali\b', r'\bkongo\b', r'\byoruba\b', r'\bakan\b', r'\bkuba\b', r'\bdogon\b',
        r'\bmadagascar\b',
    ],
    'americas': [
        r'\bperu', r'\bperuvian\b', r'\bmexico\b', r'\bmexican\b', r'\bguatemala', r'\bmaya\b',
        r'\bandean\b', r'\binca\b', r'\becuador', r'\bnative american\b', r'\bpueblo\b',
        r'\baztec\b', r'\bolmec\b', r'\bmoche\b', r'\bnazca\b', r'\btaino\b',
    ],
}

def core(*values: str | None) -> str | None:
    text = ' '.join(v.lower() for v in values if v)
    for key, patterns in CORE.items():
        if any(re.search(p, text) for p in patterns):
            return key
    return None

for entity in doc['items']:
    if entity.get('entity_type') not in {'OBJECT', 'WORK'}:
        continue
    taxonomy = entity.get('taxonomy')
    if not taxonomy:
        label = (entity.get('cultural_context') or {}).get('label')
        taxonomy = {
            'source_culture': label,
            'source_geography': None,
            'country_region': None,
            'civilization': None,
            'classification_source': 'legacy-import',
            'official_description': None,
            'description_source_record_index': None,
        }
        entity['taxonomy'] = taxonomy
    # Cleveland's previous refresh placed culture in source_geography; repair it.
    provider = (entity.get('source_records') or [{}])[0].get('provider')
    if provider == 'Cleveland Museum of Art':
        taxonomy['source_geography'] = None
    # AIC place-of-origin is a country/place, not a civilization field. Keep it
    # as country_region and leave civilization unknown rather than inventing one.
    if provider == 'Art Institute of Chicago' and not taxonomy.get('source_culture'):
        taxonomy['civilization'] = None
    else:
        taxonomy['civilization'] = core(taxonomy.get('source_culture'), taxonomy.get('source_geography'))

ENT.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
arts = [e for e in doc['items'] if e.get('entity_type') in {'OBJECT', 'WORK'}]
print('artifacts', len(arts), 'taxonomy', sum(1 for e in arts if e.get('taxonomy')))
print('core', Counter((e.get('taxonomy') or {}).get('civilization') for e in arts).most_common())
print('core known', sum(1 for e in arts if (e.get('taxonomy') or {}).get('civilization')))
print('descriptions', sum(1 for e in arts if (e.get('taxonomy') or {}).get('official_description')))
print('country', sum(1 for e in arts if (e.get('taxonomy') or {}).get('country_region')))
