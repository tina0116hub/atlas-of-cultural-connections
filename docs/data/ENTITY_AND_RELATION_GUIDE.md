# Entity and relation guide

How to add a record to the Phase 03 dataset without inventing a connection.

## 1. Choose the entity kind by what the source says

| Kind | Use when the source describes | Example in the pilot |
|---|---|---|
| `OBJECT` | A physical thing: vessel, armour, dress, plate | `object:met-1000` Bread Plate |
| `WORK` | A created work whose identity is the composition/text: painting, drawing, print, manuscript, folio | `work:met-452635` Shahnama folio |
| `PERSON` | An individual maker or actor named in the record | `person:...` |
| `PLACE` | A geographic or political unit. In this pilot only a **modern country** label, `place_kind: "region"` | `place:iran` |
| `ORGANIZATION` | An institution | `org:metropolitan-museum-of-art` |
| `CONCEPT` | An idea, practice, technique, language or motif | not yet populated |
| `EVENT` | A dated occurrence | not yet populated |
| `SPECIES` | A cultivated or transported organism | not yet populated |

Rules:

- An object is not a `WORK` just because it is old. Use `WORK` only when the record names a
  composition/text and the work has its own identity.
- A **culture** label is `cultural_context`, not a `PLACE`. Never create `place:china` from
  `culture: "China"`; create it only when the museum gives a country field.
- A **modern country** is not a historical polity. If a source says "Uzbekistan", the place is a
  modern region label, not the Khanate of Bukhara. Historical polities need `place_kind: "polity"`,
  `valid_from`/`valid_to`, and their own source — not done in this phase.
- A person's nationality is not a place of birth. Do not add `BORN_IN` from `artistNationality`.

## 2. Choose the relation by what the source states

| Relation | Only when the source says | Not when |
|---|---|---|
| `CREATED` | the maker made this object/work | the object is merely attributed to a workshop with no name |
| `HELD_BY` | the institution currently holds it | the object passed through a dealer or was once owned |
| `SOURCE_RECORDED_COUNTRY` | the source records a modern country for the object | a historical origin, findspot or culture is asserted |
| `TRADED`, `TRANSPORTED` | a source describes a specific transaction or shipment | the object is “from the Silk Road” in a browse label |
| `INFLUENCED` | a source argues a specific direction of influence | two objects share a motif |
| `TRANSLATED` | a source names the translation | a text exists in several languages |
| `AFFILIATED_WITH` | a source says the person worked for/belonged to the organisation | the person and organisation appear in the same record |

If none fits, do not use `ASSOCIATED_WITH` to fill a gap in the graph. Leave the relation out and
record the open question in `data/review/queue.json`.

## 3. Identifiers

- Object/work: `object:met-<objectID>` / `work:met-<objectID>`; never a title slug.
- Person: `person:<slug>`, with a birth-year suffix on collision; the dedup key goes in `notes`.
- Place: `place:<normalised-country-slug>`.
- Organisation: `org:<slug>`.
- Relation: `rel:<object-slug>-<relation>`, unique and stable across rebuilds.

Do not renumber existing IDs. If a Met object is reclassified from OBJECT to WORK, the old id is
withdrawn and the change is recorded in the release notes.

## 4. Sources and evidence

Every entity and relation needs its own `source_records[]` entry. Reusing the object record for the
artist, holder and origin is legitimate because the same record states all three; a different claim
would need a different source. `source_tier` must be T1 or T2 for `VERIFIED`.

## 5. What this pilot deliberately does not do

- No relation is generated from two entities sharing a topic, region, medium or century.
- No coordinates are guessed for the 16 country records.
- No image is used without a per-object `isPublicDomain` check.
- No EVENT/CONCEPT/SPECIES record is created just to fill the eight-kind quota.

Those gaps are the next phase's work, and each needs its own source.
