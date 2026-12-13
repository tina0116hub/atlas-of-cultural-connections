#!/usr/bin/env python3
"""Audit classification and country/civilization separation for round 3."""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "public" / "data"
ENT = json.loads((DATA / "entities/entities.json").read_text(encoding="utf-8"))["items"]
REL = json.loads((DATA / "relations/relations.json").read_text(encoding="utf-8"))["items"]

TYPE_RULES = [
    ("manuscript", r"\b(manuscript|qur.?an|book|album|scroll|codex|leaf from|folio|gospel|sutra|treatise)\b"),
    ("print", r"\b(print|photograph|photo|engraving|etching|lithograph|woodblock)\b"),
    ("painting", r"\b(painting|portrait|landscape|view of|scene|miniature|watercolour|watercolor|drawing)\b"),
    ("jewellery", r"\b(earring|earrings|necklace|bracelet|ring|brooch|pendant|jewelry|jewellery|armlet|diadem|tiara|hair ornament|tore)\b"),
    ("clothing", r"\b(robe|coat|dress|ensemble|jacket|waistcoat|skirt|shawl|veil|cap|hat|shoe|boot|glove|apron|sash|tunic|costume|collar|belt|girdle)\b"),
    ("textile", r"\b(textile|carpet|rug|tapestry|fabric|silk panel|cover|quilt|embroidery)\b"),
    ("vessel", r"\b(plate|dish|bowl|cup|vase|jar|bottle|ewer|pitcher|teapot|pot|basin|urn|beaker|goblet|tazza|vessel|container|flask|kettle|stem ?cup)\b"),
    ("arms", r"\b(armor|armour|shield|sword|dagger|knife|helmet|halberd|spear|bow|quiver|saddle|shaffron|horse's head defense|crossbow|mail)\b"),
    ("instrument", r"\b(bell|drum|flute|lyre|harp|lute|instrument|chime|gong|astrolabe|compass|globe|sundial|clock|measuring)\b"),
    ("sculpture", r"\b(buddha|bodhisattva|figure|statue|sculpture|head|bust|relief|stele|mask|amulet|idol|deity|apsara|guardian|lion|dragon|angel)\b"),
    ("architecture", r"\b(architectural|pillar|bracket|railing|gateway|gate|tile|brick|column|capital|door|window|frieze)\b"),
    ("furniture", r"\b(box|chest|cabinet|table|chair|stool|screen|lamp|candlestand|candlestick|mirror|stand|shelf|case)\b"),
    ("seal", r"\b(seal|coin|medal|token|weight)\b"),
    ("cosmetic", r"\b(paint box|cosmetic|palette|comb|fan|stationery|ink)\b"),
]
COUNTRY_ALIASES = {
    "netherlands", "france", "italy", "united states", "usa", "america", "china", "india",
    "iran", "japan", "egypt", "peru", "turkey", "uzbekistan", "syria", "iraq", "greece",
    "england", "great britain", "germany", "mexico", "thailand", "cambodia", "indonesia",
    "nepal", "pakistan", "afghanistan", "russia", "spain", "portugal", "belgium",
    "switzerland", "austria", "poland", "new zealand", "papua new guinea", "nigeria",
    "australia", "guatemala", "yemen",
}


def old_type(name: str, description: str | None, entity_type: str) -> str:
    haystack = f"{name} {description or ''}"
    for key, pattern in TYPE_RULES:
        if re.search(pattern, haystack, re.I):
            return key
    return "painting" if entity_type == "WORK" else "other"


def source_key(value: str | None) -> str | None:
    if not value:
        return None
    v = value.lower()
    if re.search(r"painting|drawing", v): return "painting"
    if re.search(r"print|photograph", v): return "print"
    if re.search(r"manuscript|book", v): return "manuscript"
    if re.search(r"sculpt|figur|statue|statuette", v): return "sculpture"
    if re.search(r"jewel|adornment", v): return "jewellery"
    if re.search(r"textile|carpet|rug", v): return "textile"
    if re.search(r"costume|cloth|robe|dress", v): return "clothing"
    if re.search(r"vessel|bowl|vase|plate|dish|teapot|ewer|pitcher|drinking vessel", v): return "vessel"
    if re.search(r"armor|arms|weapon", v): return "arms"
    if re.search(r"instrument|musical|bell", v): return "instrument"
    if re.search(r"architect|column|pillar", v): return "architecture"
    if re.search(r"furniture|woodwork", v): return "furniture"
    if re.search(r"seal|coin|medal", v): return "seal"
    return None


def tag(entity: dict) -> str | None:
    for keyword in entity.get("keywords") or []:
        if keyword.startswith("source-type:"):
            return keyword.split(":", 1)[1]
    return None


def country_of(entity: dict) -> str | None:
    label = (entity.get("cultural_context") or {}).get("label")
    if not label:
        return None
    cleaned = re.sub(r"\([^)]*\)", "", label).strip().lower()
    first = cleaned.split(",")[0].strip()
    return first if first in COUNTRY_ALIASES else None


arts = [e for e in ENT if e.get("entity_type") in {"OBJECT", "WORK"}]
changes = []
current = Counter()
old = Counter()
for entity in arts:
    prev = old_type(entity["name"], entity.get("description"), entity["entity_type"])
    value = tag(entity)
    new = source_key(value) or prev
    old[prev] += 1
    current[new] += 1
    if prev != new:
        changes.append((entity["id"], entity["name"], prev, new, value))

moved_country = [e for e in arts if country_of(e)]
cottage = next(e for e in arts if e["id"] == "object:cle-122345")
print("artifacts", len(arts))
print("source-type tags", sum(1 for e in arts if tag(e)))
print("type changes", len(changes))
print("change pairs", Counter((c[2], c[3]) for c in changes).most_common())
print("type distribution current", current.most_common())
print("type distribution previous", old.most_common())
print("records whose source culture was a country, now country-only civ", len(moved_country))
print("cottage", {"name": cottage["name"], "source_type": tag(cottage), "notes": cottage.get("notes"), "culture": (cottage.get("cultural_context") or {}).get("label")})
print("sample changes")
for row in changes[:25]:
    print(row)
