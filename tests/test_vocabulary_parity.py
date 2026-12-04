from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from scripts.validation import vocabulary

TYPES_DIR = PROJECT_ROOT / "src" / "types"


def extract_ts_array(filename: str, constant: str) -> list[str]:
    """Read a literal string array out of a TypeScript source file.

    The Python toolchain must not depend on Node, so the vocabularies are
    duplicated in Python; this helper keeps the duplication honest by failing
    the suite as soon as the two definitions diverge.
    """
    source = (TYPES_DIR / filename).read_text(encoding="utf-8")
    match = re.search(rf"export const {constant} = \[(.*?)\] as const;", source, re.S)
    if match is None:
        raise AssertionError(f"{constant} not found in {filename}")
    return re.findall(r"'([A-Za-z0-9_-]+)'", match.group(1))


class VocabularyParityTestCase(unittest.TestCase):
    """TypeScript unions and Python vocabularies describe the same world."""

    def assert_same(self, filename: str, constant: str, python_values: tuple[str, ...]) -> None:
        typescript_values = extract_ts_array(filename, constant)
        self.assertTrue(typescript_values, f"{constant} extracted empty from {filename}")
        self.assertEqual(typescript_values, list(python_values), f"{constant} drifted from {filename}")

    def test_entity_types_match(self) -> None:
        self.assert_same("entity.ts", "ENTITY_TYPES", vocabulary.ENTITY_TYPES)

    def test_relation_types_match(self) -> None:
        self.assert_same("relation.ts", "RELATION_TYPES", vocabulary.RELATION_TYPES)

    def test_evidence_statuses_match(self) -> None:
        self.assert_same("relation.ts", "EVIDENCE_STATUSES", vocabulary.EVIDENCE_STATUSES)

    def test_collection_kinds_match(self) -> None:
        self.assert_same("collection.ts", "COLLECTION_KINDS", vocabulary.COLLECTION_KINDS)

    def test_editorial_statuses_match(self) -> None:
        self.assert_same("common.ts", "EDITORIAL_STATUSES", vocabulary.EDITORIAL_STATUSES)

    def test_evidence_minimum_sources_match(self) -> None:
        source = (TYPES_DIR / "relation.ts").read_text(encoding="utf-8")
        blocks = re.findall(r"(VERIFIED|DISPUTED|INFERRED): \{(.*?)\n  \},", source, re.S)
        self.assertEqual(len(blocks), 3, "could not read EVIDENCE_STATUS_DEFINITIONS")

        parsed: dict[str, int] = {}
        for status, block in blocks:
            minimum = re.search(r"minimum_sources: (\d+)", block)
            self.assertIsNotNone(minimum, f"minimum_sources missing for {status}")
            parsed[status] = int(minimum.group(1))

        self.assertEqual(parsed, vocabulary.EVIDENCE_MINIMUM_SOURCES)

    def test_entity_id_prefixes_cover_every_entity_type(self) -> None:
        self.assertEqual(set(vocabulary.ENTITY_ID_PREFIX), set(vocabulary.ENTITY_TYPES))


class RelationRulesParityTestCase(unittest.TestCase):
    """The Python domain/range table must match the TypeScript definitions."""

    def test_domain_and_range_match_typescript(self) -> None:
        from scripts.validation import relations

        source = (TYPES_DIR / "relation.ts").read_text(encoding="utf-8")
        block_match = re.search(
            r"RELATION_TYPE_DEFINITIONS[^{]*\{(.*?)\n\};", source, re.S
        )
        self.assertIsNotNone(block_match, "could not read RELATION_TYPE_DEFINITIONS")
        block = block_match.group(1)

        entries = re.findall(r"\n  ([A-Z_]+): \{(.*?)\n  \},", block, re.S)
        self.assertEqual(len(entries), len(vocabulary.RELATION_TYPES))

        parsed: dict[str, tuple[frozenset[str], frozenset[str]]] = {}
        for relation_type, body in entries:
            domain_match = re.search(r"domain: \[(.*?)\]", body, re.S)
            range_match = re.search(r"range: \[(.*?)\]", body, re.S)
            self.assertIsNotNone(domain_match, f"domain missing for {relation_type}")
            self.assertIsNotNone(range_match, f"range missing for {relation_type}")
            domain = frozenset(re.findall(r"'([A-Z_]+)'", domain_match.group(1)))
            range_ = frozenset(re.findall(r"'([A-Z_]+)'", range_match.group(1)))
            parsed[relation_type] = (domain, range_)

        self.assertEqual(parsed, relations.RELATION_DOMAIN_RANGE)

    def test_every_relation_has_domain_and_range(self) -> None:
        from scripts.validation import relations

        for relation_type in vocabulary.RELATION_TYPES:
            self.assertIn(relation_type, relations.RELATION_DOMAIN_RANGE)


if __name__ == "__main__":
    unittest.main()
