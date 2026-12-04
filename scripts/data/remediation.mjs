/**
 * Schema 1.2 remediation for the Met pilot.
 *
 * Fixes the findings from the pre-Phase-03 audit without discarding records:
 *  - organisations stay organisations, anonymous makers move to creator_attribution
 *  - Goya's full name is restored; the 2050 placeholder end date is removed
 *  - ORIGINATES_IN becomes SOURCE_RECORDED_COUNTRY (modern country label)
 *  - every entity gets an editorial_region (never a place or origin)
 *  - every relation gets an attestation (source-stated) and automated review marker
 *
 * Pure function: used by build.mjs and by the migration script.
 */

const ORG_IDS = {
  'person:liberty-and-co': {
    id: 'org:liberty-and-co',
    name: 'Liberty & Co.',
    note: 'London department store recorded by the museum as the maker.',
  },
  'person:union-porcelain-works': {
    id: 'org:union-porcelain-works',
    name: 'Union Porcelain Works',
    note: 'American porcelain manufacturer recorded by the museum as the maker.',
  },
};

const ANONYMOUS_IDS = new Set([
  'person:chinese-painter',
  'person:maori-artist',
  'person:peruvian-artist',
  'person:mabuiag-island-artist',
]);

const PERSON_NAME_FIXES = {
  'person:goya': 'Francisco de Goya y Lucientes',
};

const CULTURE_REGIONS = [
  [/^(chinese|china)/i, 'east-asia'],
  [/^(japanese|japan)/i, 'east-asia'],
  [/^(korean|korea)/i, 'east-asia'],
  [/^(indian|india|naga|tibet|tibetan|pakistan|nepal|sri lanka)/i, 'south-asia'],
  [/^(thai|thailand|indonesian|vietnam|khmer|burmese|malay)/i, 'southeast-asia'],
  [/^(iranian|persian|iran|iraq|turkish|ottoman|syrian|yemeni)/i, 'west-asia'],
  [/^(egyptian|egypt)/i, 'north-africa'],
  [/^(nigerian|ghana|mali|ethiopian)/i, 'sub-saharan-africa'],
  [/^(italian|french|german|spanish|dutch|flemish|english|british|austrian|russian)/i, 'europe'],
  [/^(american|united states)/i, 'north-america'],
  [/^(mexican|maya|aztec|guatemalan)/i, 'central-america'],
  [/^(peruvian|andean|colombian)/i, 'south-america'],
  [/^(maori|māori|papua|australian|new zealand)/i, 'oceania'],
];

function normalizedCulture(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

export function regionForEntity(entity) {
  const tag = entity.keywords.find((keyword) => keyword.startsWith('region:'));
  const keywordRegion = tag ? tag.slice('region:'.length) : null;
  const label = normalizedCulture(entity.cultural_context?.label);

  if (keywordRegion && keywordRegion !== 'unclassified') {
    return {
      region: keywordRegion,
      basis: entity.entity_type === 'PLACE' ? 'museum-country' : 'museum-country',
      note: entity.entity_type === 'PLACE'
        ? 'Modern country label supplied by the museum.'
        : 'Region follows the museum country field, not a historical origin.',
    };
  }

  for (const [pattern, region] of CULTURE_REGIONS) {
    if (pattern.test(label)) {
      return {
        region,
        basis: 'culture-attribution',
        note: `Editorial region derived only from the museum culture label “${label}”; not a place, origin or findspot.`,
      };
    }
  }

  if (entity.entity_type === 'ORGANIZATION') {
    return {
      region: 'north-america',
      basis: 'manual',
      note: 'Institution located in New York; manual browse region.',
    };
  }

  return {
    region: null,
    basis: 'unclassified',
    note: 'No reliable country or culture mapping; left unclassified rather than forced.',
  };
}

function withRegionKeyword(entity, region) {
  const keywords = entity.keywords.filter((keyword) => !keyword.startsWith('region:'));
  keywords.push(region.region ? `region:${region.region}` : 'region:unclassified');
  return keywords;
}

export function remediateDataset(entities, relations) {
  const log = [];
  const orgIdMap = new Map();
  const anonLabels = new Map();
  const removedEntityIds = new Set();
  const removedRelationIds = new Set();
  const creatorByObject = new Map();
  const entityNameById = new Map(entities.map((entity) => [entity.id, entity.name]));

  const nextEntities = [];
  for (const entity of entities) {
    if (ORG_IDS[entity.id]) {
      const definition = ORG_IDS[entity.id];
      const next = {
        ...entity,
        id: definition.id,
        entity_type: 'ORGANIZATION',
        name: definition.name,
        description: `${definition.name}. ${definition.note}`,
        repository: null,
        place_kind: null,
        concept_kind: null,
        creator_attribution: null,
        end_date: entity.id === 'person:liberty-and-co' ? null : entity.end_date,
        date_note:
          entity.id === 'person:liberty-and-co'
            ? 'The museum end date 2050 is a placeholder and was removed; only the 1875 start is retained.'
            : entity.date_note,
        keywords: [...entity.keywords.filter((keyword) => keyword !== 'person' && keyword !== 'artist'), 'organization', 'maker'],
      };
      orgIdMap.set(entity.id, definition.id);
      nextEntities.push(next);
      log.push(`entity ${entity.id} -> ${definition.id} (PERSON -> ORGANIZATION; 2050 end date removed where present)`);
      continue;
    }

    if (ANONYMOUS_IDS.has(entity.id)) {
      anonLabels.set(entity.id, entity.name);
      removedEntityIds.add(entity.id);
      log.push(`entity ${entity.id} removed; anonymous creator label “${entity.name}” moved to creator_attribution`);
      continue;
    }

    const next = {
      ...entity,
      name: PERSON_NAME_FIXES[entity.id] ?? entity.name,
      creator_attribution: entity.creator_attribution ?? null,
    };
    if (PERSON_NAME_FIXES[entity.id]) {
      log.push(`entity ${entity.id} name restored to “${next.name}”`);
    }
    nextEntities.push(next);
  }

  // Relations: org id mapping, anonymous creator extraction, recorded-country rename.
  const nextRelations = [];
  for (const relation of relations) {
    if (removedEntityIds.has(relation.source_id) || removedEntityIds.has(relation.target_id)) {
      const objectId = removedEntityIds.has(relation.source_id) ? relation.target_id : relation.source_id;
      const label = anonLabels.get(removedEntityIds.has(relation.source_id) ? relation.source_id : relation.target_id);
      if (relation.relation_type === 'CREATED' && objectId && label) {
        creatorByObject.set(objectId, {
          label,
          role: 'Anonymous or group designation recorded by the museum',
          note: `The museum records “${label}” as the maker, an anonymous or group designation rather than an individual identity. It is retained as attribution, not as a PERSON entity.`,
          source_record_index: 0,
        });
      }
      removedRelationIds.add(relation.id);
      log.push(`relation ${relation.id} removed (anonymous creator; attribution moved to the object)`);
      continue;
    }

    const sourceId = orgIdMap.get(relation.source_id) ?? relation.source_id;
    const targetId = orgIdMap.get(relation.target_id) ?? relation.target_id;
    let next = {
      ...relation,
      source_id: sourceId,
      target_id: targetId,
      attestation: relation.attestation ?? 'source-stated',
      verification: {
        ...relation.verification,
        reviewed_by: 'automated-qa:met-import',
      },
    };

    if (relation.relation_type === 'ORIGINATES_IN') {
      next = {
        ...next,
        id: relation.id.replace(/-originates-in$/, '-recorded-country'),
        relation_type: 'SOURCE_RECORDED_COUNTRY',
        description:
          `The museum records “${entityNameById.get(relation.source_id) ?? relation.source_id}” with country “${entityNameById.get(relation.target_id) ?? relation.target_id}”.`,
        scope_note:
          'This is the modern country field in the museum record. It is not a historical origin, an archaeological findspot or a proven cultural attribution.',
      };
      log.push(`relation ${relation.id} -> ${next.id} (ORIGINATES_IN -> SOURCE_RECORDED_COUNTRY)`);
    }

    nextRelations.push(next);
  }

  for (const entity of nextEntities) {
    const region = regionForEntity(entity);
    entity.editorial_region = region;
    entity.keywords = withRegionKeyword(entity, region);
    if (creatorByObject.has(entity.id)) {
      entity.creator_attribution = creatorByObject.get(entity.id);
      log.push(`entity ${entity.id} creator_attribution set from anonymous maker`);
    }
  }

  return {
    entities: nextEntities,
    relations: nextRelations,
    log,
    removedEntityIds: [...removedEntityIds],
    removedRelationIds: [...removedRelationIds],
    renamedRelations: log.filter((line) => line.includes('SOURCE_RECORDED_COUNTRY')).length,
  };
}
