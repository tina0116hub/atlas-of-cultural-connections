"""Homepage full-graph integrity checks.

The homepage builds its rendered graph from the published entity and relation
files. These checks rebuild the same derived artifact graph from those files
and guard the default dashboard scope: all 1,000 objects, all 4,344 relations,
all three museums, no image-only filter, no isolated-node deletion.
"""

from __future__ import annotations

import json
import re
import unittest
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data"


def parse_year(value: str | None) -> int | None:
    if not value:
        return None
    match = re.search(r"-?\d{3,4}", value)
    return int(match.group(0)) if match else None


def artifact_graph() -> tuple[list[dict], list[tuple[str, str, str]]]:
    entities = json.loads((DATA / "entities/entities.json").read_text(encoding="utf-8"))["items"]
    artifacts = []
    for entity in entities:
        if entity.get("entity_type") not in {"OBJECT", "WORK"}:
            continue
        taxonomy = entity.get("taxonomy") or {}
        artifacts.append(
            {
                "id": entity["id"],
                "name": entity["name"],
                "museum": (entity.get("repository") or {}).get("organization_id"),
                "civilization": taxonomy.get("civilization") or taxonomy.get("source_culture") or "unknown",
                "classification": taxonomy.get("source_classification"),
                "start_year": parse_year(entity.get("start_date")),
            }
        )

    relations: list[tuple[str, str, str]] = []
    seen: set[tuple[str, str, str]] = set()

    def add_group(kind: str, key, max_neighbours: int) -> None:
        groups: dict[str, list[dict]] = defaultdict(list)
        for artifact in artifacts:
            value = key(artifact)
            if value:
                groups[value].append(artifact)
        for group in groups.values():
            if len(group) < 2:
                continue
            ordered = sorted(
                group,
                key=lambda item: (
                    item["start_year"] if item["start_year"] is not None else 10**9,
                    item["name"].lower(),
                    item["id"],
                ),
            )
            for index, left in enumerate(ordered):
                for step in range(1, min(max_neighbours, len(ordered) - 1) + 1):
                    right = ordered[(index + step) % len(ordered)]
                    if left["id"] == right["id"]:
                        continue
                    source, target = (left, right) if left["id"] < right["id"] else (right, left)
                    edge = (kind, source["id"], target["id"])
                    if edge not in seen:
                        seen.add(edge)
                        relations.append(edge)

    add_group("SAME_CIVILIZATION", lambda item: item["civilization"] if item["civilization"] != "unknown" else None, 2)
    add_group("SAME_MUSEUM", lambda item: item["museum"], 1)
    add_group("SAME_OBJECT_TYPE", lambda item: item["classification"], 3)
    return artifacts, relations


class HomepageNetworkTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.artifacts, cls.relations = artifact_graph()
        cls.by_kind = Counter(kind for kind, _, _ in cls.relations)

    def test_default_graph_contains_all_one_thousand_objects(self) -> None:
        self.assertEqual(len(self.artifacts), 1000)
        self.assertEqual(
            Counter(artifact["museum"] for artifact in self.artifacts),
            {
                "org:art-institute-of-chicago": 308,
                "org:metropolitan-museum-of-art": 250,
                "org:cleveland-museum-of-art": 442,
            },
        )

    def test_default_graph_contains_all_relations(self) -> None:
        self.assertEqual(len(self.relations), 4344)
        self.assertEqual(
            self.by_kind,
            {
                "SAME_CIVILIZATION": 725,
                "SAME_MUSEUM": 1000,
                "SAME_OBJECT_TYPE": 2619,
            },
        )

    def test_all_objects_survive_and_components_are_known(self) -> None:
        degrees = Counter()
        adjacency: dict[str, list[str]] = defaultdict(list)
        for _, source, target in self.relations:
            degrees[source] += 1
            degrees[target] += 1
            adjacency[source].append(target)
            adjacency[target].append(source)
        isolated = [artifact["id"] for artifact in self.artifacts if degrees[artifact["id"]] == 0]
        self.assertEqual(isolated, [])
        self.assertEqual(min(degrees.values()), 2)
        self.assertEqual(max(degrees.values()), 12)

        seen: set[str] = set()
        components: list[int] = []
        for artifact in self.artifacts:
            start = artifact["id"]
            if start in seen:
                continue
            stack = [start]
            seen.add(start)
            size = 0
            while stack:
                current = stack.pop()
                size += 1
                for neighbour in adjacency[current]:
                    if neighbour not in seen:
                        seen.add(neighbour)
                        stack.append(neighbour)
            components.append(size)
        self.assertEqual(sorted(components, reverse=True), [692, 308])


if __name__ == "__main__":
    unittest.main()
