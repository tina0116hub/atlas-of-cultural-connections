"""Domain and range rules for relation types (schema 1.1).

Mirrors ``RELATION_TYPE_DEFINITIONS`` in ``src/types/relation.ts``. The parity
test parses the TypeScript definitions and fails if the two disagree, so this
table cannot drift silently.

``allowed_pairs`` maps a relation type to the entity kinds accepted as source
(domain) and target (range). It is what makes "a relation must describe a
specific cultural connection" enforceable rather than editorial.
"""

from __future__ import annotations

from . import vocabulary as vocab

# relation -> (domain, range)
RELATION_DOMAIN_RANGE: dict[str, tuple[frozenset[str], frozenset[str]]] = {
    "INFLUENCED": (
        frozenset({"PERSON", "WORK", "CONCEPT", "OBJECT", "EVENT"}),
        frozenset({"PERSON", "WORK", "CONCEPT", "OBJECT"}),
    ),
    "DERIVED_FROM": (
        frozenset({"WORK", "OBJECT", "CONCEPT"}),
        frozenset({"WORK", "OBJECT", "CONCEPT"}),
    ),
    "TRADED": (
        frozenset({"OBJECT"}),
        frozenset({"PERSON", "PLACE", "EVENT"}),
    ),
    "TRANSPORTED": (frozenset({"OBJECT"}), frozenset({"PLACE"})),
    "TRAVELLED_TO": (frozenset({"PERSON"}), frozenset({"PLACE"})),
    "LIVED_IN": (frozenset({"PERSON"}), frozenset({"PLACE"})),
    "BORN_IN": (frozenset({"PERSON"}), frozenset({"PLACE"})),
    "DIED_IN": (frozenset({"PERSON"}), frozenset({"PLACE"})),
    "CORRESPONDED_WITH": (frozenset({"PERSON"}), frozenset({"PERSON"})),
    "MENTORED": (frozenset({"PERSON"}), frozenset({"PERSON"})),
    "PATRONIZED": (frozenset({"PERSON"}), frozenset({"PERSON"})),
    "COMMISSIONED": (frozenset({"PERSON"}), frozenset({"WORK", "OBJECT"})),
    "CREATED": (frozenset({"PERSON", "ORGANIZATION"}), frozenset({"WORK", "OBJECT"})),
    "TRANSLATED": (frozenset({"PERSON", "WORK"}), frozenset({"WORK"})),
    "ADAPTED": (frozenset({"WORK"}), frozenset({"WORK"})),
    "COMMENTED_ON": (frozenset({"PERSON", "WORK"}), frozenset({"WORK", "CONCEPT"})),
    "LOCATED_IN": (
        frozenset({"PLACE", "OBJECT", "EVENT", "WORK"}),
        frozenset({"PLACE"}),
    ),
    "OCCURRED_AT": (frozenset({"EVENT"}), frozenset({"PLACE"})),
    "PARTICIPATED_IN": (frozenset({"PERSON", "OBJECT"}), frozenset({"EVENT"})),
    "DOCUMENTED": (
        frozenset({"PERSON", "WORK"}),
        frozenset({"PLACE", "OBJECT", "EVENT"}),
    ),
    "COLLECTED": (frozenset({"PERSON", "OBJECT"}), frozenset({"OBJECT"})),
    "EXHIBITED_AT": (frozenset({"OBJECT", "WORK"}), frozenset({"PLACE"})),
    "ORIGINATES_IN": (
        frozenset({"OBJECT", "WORK", "CONCEPT", "SPECIES"}),
        frozenset({"PLACE"}),
    ),
    "PRACTISED_IN": (frozenset({"CONCEPT"}), frozenset({"PLACE"})),
    "PART_OF": (
        frozenset({"PLACE", "OBJECT", "ORGANIZATION"}),
        frozenset({"PLACE", "ORGANIZATION"}),
    ),
    "AFFILIATED_WITH": (frozenset({"PERSON"}), frozenset({"ORGANIZATION"})),
    "HELD_BY": (frozenset({"OBJECT", "WORK"}), frozenset({"ORGANIZATION"})),
    "SUBJECT_OF": (
        frozenset({"PERSON", "PLACE", "OBJECT", "EVENT", "CONCEPT"}),
        frozenset({"WORK"}),
    ),
    "SOURCE_RECORDED_COUNTRY": (
        frozenset({"OBJECT", "WORK"}),
        frozenset({"PLACE"}),
    ),
    "ASSOCIATED_WITH": (
        frozenset(vocab.ENTITY_TYPES),
        frozenset(vocab.ENTITY_TYPES),
    ),
}

#: Pairs that a more specific relation type already covers. When a record uses
#: ASSOCIATED_WITH for one of these, the validator warns and points to the
#: specific type (pilot issue F6).
SPECIFIC_RELATIONS_BY_PAIR: dict[tuple[str, str], str] = {
    ("OBJECT", "PLACE"): "ORIGINATES_IN or TRANSPORTED",
    ("WORK", "PLACE"): "ORIGINATES_IN or EXHIBITED_AT",
    ("CONCEPT", "PLACE"): "PRACTISED_IN",
    ("PERSON", "ORGANIZATION"): "AFFILIATED_WITH",
    ("OBJECT", "ORGANIZATION"): "HELD_BY",
    ("WORK", "ORGANIZATION"): "HELD_BY",
    ("PLACE", "PLACE"): "PART_OF or LOCATED_IN",
    ("CONCEPT", "WORK"): "SUBJECT_OF (reversed) or COMMENTED_ON",
}
