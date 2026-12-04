# Research module (planned)

**Purpose.** The scholarly layer: methods, source register, data dictionary, downloads and
citation guidance — the parts a researcher needs in order to trust and reuse the atlas.

**Planned routes**

- `/research` — methods summary, data versions, citation format.
- `/research/download` — dataset export links with version, schema and licence.
- `/research/sources` — the public view of the source register.

**Rules**

- Downloads are generated from the same validated JSON that the site renders — never a separate
  export path with different content.
- Every download states its schema version, record counts, generation date and licence.
- Citation guidance must include the retrieval date and dataset version.
