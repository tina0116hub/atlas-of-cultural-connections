# Published dataset

This folder is the public, static dataset the site reads at runtime. It is the canonical
publication format — anything not here is not published.

```
data/
├── manifest.json              # versions, counts, file paths, status note
├── entities/entities.json     # AtlasEntity[]   (schema 1.0.0)
├── relations/relations.json   # AtlasRelation[] (schema 1.0.0)
├── collections/collections.json
└── geography/places.geojson   # places and routes for the map
```

## Current contents

**No records have been published yet.** The files exist with empty `items` arrays so that the
schema, the manifest contract and the validator can be exercised end to end. This is deliberate:
the atlas publishes a record only after its sources and licences have been reviewed.

## Manifest contract

`manifest.json` is the only file the application reads at startup. `counts` must equal the
lengths of the dataset arrays — the validator enforces this, so the interface can never show a
number that the data does not support.

| Field | Meaning |
|---|---|
| `atlas_version` | Application/data release version |
| `schema_version` | Record schema version (currently `1.0.0`) |
| `generated_at` | Export date, or `null` if nothing has been exported |
| `counts` | Entities, relations, collections — computed at export |
| `files` | Paths relative to this folder |
| `note` | Plain-language status, rendered on the front page |

## Adding a record

1. Read `docs/research-methods/METHODOLOGY.md` and
   `docs/data-sources/DATA_SOURCE_REGISTER.md`.
2. Write the record with full provenance and its own licence. Use the structures in
   `docs/data-dictionary/`.
3. Run `npm run validate:data` — it must report `OK` with zero errors.
4. Have a second person review the evidence grade before setting `editorial_status: "published"`.
5. Rebuild (`npm run build`) so the exported site includes the change.

## Licensing

Each record carries its own `license`; each source record and each media item carries its own too.
Never assume that records from the same provider share a licence. The atlas's own text licence is
still undecided — see ADR-006 in `docs/project-log/DECISIONS.md`.
