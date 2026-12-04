"""Controlled vocabularies shared by the validation scripts.

These values mirror the TypeScript unions in ``src/types/``. They are duplicated
here deliberately: the Python tooling must be able to run without a Node
toolchain. ``tests/test_vocabulary_parity.py`` reads the TypeScript sources and
fails if the two ever drift apart.
"""

from __future__ import annotations

ENTITY_TYPES: tuple[str, ...] = (
    "PERSON",
    "PLACE",
    "OBJECT",
    "EVENT",
    "WORK",
    "CONCEPT",
    "ORGANIZATION",
    "SPECIES",
)

ENTITY_ID_PREFIX: dict[str, str] = {
    "PERSON": "person",
    "PLACE": "place",
    "OBJECT": "object",
    "EVENT": "event",
    "WORK": "work",
    "CONCEPT": "concept",
    "ORGANIZATION": "org",
    "SPECIES": "species",
}

RELATION_TYPES: tuple[str, ...] = (
    "INFLUENCED",
    "DERIVED_FROM",
    "TRADED",
    "TRANSPORTED",
    "TRAVELLED_TO",
    "LIVED_IN",
    "BORN_IN",
    "DIED_IN",
    "CORRESPONDED_WITH",
    "MENTORED",
    "PATRONIZED",
    "COMMISSIONED",
    "CREATED",
    "TRANSLATED",
    "ADAPTED",
    "COMMENTED_ON",
    "LOCATED_IN",
    "OCCURRED_AT",
    "PARTICIPATED_IN",
    "DOCUMENTED",
    "COLLECTED",
    "EXHIBITED_AT",
    "ORIGINATES_IN",
    "PRACTISED_IN",
    "PART_OF",
    "AFFILIATED_WITH",
    "HELD_BY",
    "SUBJECT_OF",
    "SOURCE_RECORDED_COUNTRY",
    "ASSOCIATED_WITH",
)

EVIDENCE_STATUSES: tuple[str, ...] = ("VERIFIED", "DISPUTED", "INFERRED")

ATTESTATIONS: tuple[str, ...] = ("source-stated", "independently-corroborated", "inferred")
REGION_BASES: tuple[str, ...] = ("museum-country", "culture-attribution", "manual", "unclassified")

# Minimum number of source records each evidence grade requires. Mirrors
# EVIDENCE_STATUS_DEFINITIONS in src/types/relation.ts.
EVIDENCE_MINIMUM_SOURCES: dict[str, int] = {
    "VERIFIED": 1,
    "DISPUTED": 2,
    "INFERRED": 1,
}

# Grades that require at least one T1/T2 source. Mirrors SOURCE_TIER_DEFINITIONS
# `carries_verified` and the v1.1 evidence policy.
EVIDENCE_REQUIRES_SCHOLARLY_SOURCE: frozenset[str] = frozenset({"VERIFIED", "DISPUTED"})

CONFIDENCE_LEVELS: tuple[str, ...] = ("high", "medium", "low")

VERIFICATION_STATUSES: tuple[str, ...] = ("unreviewed", "checked", "rechecked", "challenged")

EDITORIAL_STATUSES: tuple[str, ...] = ("draft", "in-review", "published", "withdrawn")

COLLECTION_KINDS: tuple[str, ...] = ("collection", "exhibition", "tour")

PLACE_KINDS: tuple[str, ...] = ("settlement", "region", "polity", "site", "route", "unknown")

CONCEPT_KINDS: tuple[str, ...] = (
    "practice",
    "belief",
    "technique",
    "language",
    "motif",
    "scientific-idea",
    "unknown",
)

SOURCE_TYPES: tuple[str, ...] = (
    "museum",
    "library",
    "archive",
    "gazetteer",
    "encyclopedia",
    "scholarly-article",
    "dataset",
    "fieldwork",
    "other",
)

#: Reliability tiers. T1/T2 can carry a VERIFIED relation; T3/T4 cannot.
SOURCE_TIERS: tuple[str, ...] = ("T1", "T2", "T3", "T4")

SOURCE_TIERS_CARRYING_VERIFIED: frozenset[str] = frozenset({"T1", "T2"})

MEDIA_TYPES: tuple[str, ...] = ("image", "audio", "video", "document", "iiif", "3d")

DATE_PRECISIONS: tuple[str, ...] = (
    "day",
    "month",
    "year",
    "decade",
    "century",
    "millennium",
    "unknown",
)

DATE_CERTAINTIES: tuple[str, ...] = ("exact", "approximate", "disputed", "unknown")

GEO_PRECISIONS: tuple[str, ...] = ("exact", "site", "settlement", "region", "approximate")

PERMISSION_FLAGS: tuple[str, ...] = ("allowed", "prohibited", "unknown")

#: Licence ids that state rights are not cleared. Acceptable on source records
#: while rights are being investigated, never on our own published text.
UNRESOLVED_LICENSE_IDS: frozenset[str] = frozenset({"", "UNKNOWN", "TBD"})
