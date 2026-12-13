"""Prune excess Cleveland imports and top up AIC to a balanced ~1,046 artifacts."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENT = DATA / "entities/entities.json"
REL = DATA / "relations/relations.json"
MAN = DATA / "manifest.json"


def main() -> None:
    entities = json.loads(ENT.read_text(encoding="utf-8"))
    relations = json.loads(REL.read_text(encoding="utf-8"))
    manifest = json.loads(MAN.read_text(encoding="utf-8"))

    cle_new = [
        entity
        for entity in entities["items"]
        if entity["entity_type"] == "OBJECT"
        and "catalogue-open-data" in (entity.get("keywords") or [])
        and (entity.get("repository") or {}).get("organization_id") == "org:cleveland-museum-of-art"
    ]
    keep_ids = {entity["id"] for entity in cle_new[:400]}
    remove_ids = {entity["id"] for entity in cle_new[400:]}
    if remove_ids:
        entities["items"] = [entity for entity in entities["items"] if entity["id"] not in remove_ids]
        relations["items"] = [
            relation
            for relation in relations["items"]
            if relation["source_id"] not in remove_ids and relation["target_id"] not in remove_ids
        ]
    manifest["counts"]["entities"] = len(entities["items"])
    manifest["counts"]["relations"] = len(relations["items"])
    ENT.write_text(json.dumps(entities, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    REL.write_text(json.dumps(relations, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    MAN.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("removed Cleveland", len(remove_ids), "kept", len(keep_ids))
    print("entities", len(entities["items"]), "relations", len(relations["items"]))


if __name__ == "__main__":
    main()
