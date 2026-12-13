#!/usr/bin/env python3
"""Validate the atlas JSON dataset against the published schema rules.

The validator is the enforceable part of the data governance policy: it cannot
decide whether a historical claim is true, but it can refuse a record that has
no source, carries an unresolved licence, or presents an inference as verified.

Usage
-----
    python scripts/validation/validate_data.py
    python scripts/validation/validate_data.py --data-dir public/data
    python scripts/validation/validate_data.py --quiet

Exit codes: 0 = no errors (warnings allowed), 1 = errors found, 2 = unusable
input (missing file, malformed JSON).

Requires Python 3.12+ and the standard library only.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable, Iterable, Sequence

PROJECT_ROOT = Path(__file__).resolve().parents[2]
if str(PROJECT_ROOT) not in sys.path:  # allow `python scripts/validation/validate_data.py`
    sys.path.insert(0, str(PROJECT_ROOT))

from scripts.validation import relations as relation_rules  # noqa: E402
from scripts.validation import vocabulary as vocab  # noqa: E402

# ---------------------------------------------------------------------------
# Schema constants
# ---------------------------------------------------------------------------

#: Schema version this validator implements. The manifest and every dataset
#: file must agree with it.
SCHEMA_VERSION = "1.2.0"

ENTITY_ID_RE = re.compile(
    r"^(person|place|object|event|work|concept|org|species):[a-z0-9]+(?:-[a-z0-9]+)*$"
)
RELATION_ID_RE = re.compile(r"^rel:[a-z0-9]+(?:-[a-z0-9]+)*$")
COLLECTION_ID_RE = re.compile(r"^collection:[a-z0-9]+(?:-[a-z0-9]+)*$")

_YEAR = r"-?\d{4}"
_DATE = rf"{_YEAR}(?:-\d{{2}}(?:-\d{{2}})?)?"
TEMPORAL_RE = re.compile(rf"^(?:\.\.|{_DATE})(?:/(?:\.\.|{_DATE}))?$")
ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

ENTITY_REQUIRED: tuple[str, ...] = (
    "id",
    "entity_type",
    "name",
    "name_translations",
    "description",
    "description_translations",
    "start_date",
    "end_date",
    "date_precision",
    "date_certainty",
    "date_note",
    "coordinates",
    "cultural_context",
    "repository",
    "place_kind",
    "valid_from",
    "valid_to",
    "concept_kind",
    "creator_attribution",
    "editorial_region",
    "external_identifiers",
    "media",
    "source_records",
    "license",
    "last_updated",
    "editorial_status",
    "keywords",
    "notes",
)

RELATION_REQUIRED: tuple[str, ...] = (
    "id",
    "source_id",
    "target_id",
    "relation_type",
    "description",
    "description_translations",
    "start_date",
    "end_date",
    "date_precision",
    "place_id",
    "evidence_note",
    "evidence_status",
    "confidence",
    "scope_note",
    "attestation",
    "verification",
    "source_records",
    "license",
    "last_updated",
    "editorial_status",
    "notes",
)

COLLECTION_REQUIRED: tuple[str, ...] = (
    "id",
    "kind",
    "title",
    "title_translations",
    "summary",
    "summary_translations",
    "entity_ids",
    "relation_ids",
    "cover",
    "license",
    "source_records",
    "published_at",
    "last_updated",
    "editorial_status",
    "notes",
)

LICENSE_REQUIRED: tuple[str, ...] = (
    "license_id",
    "license_url",
    "attribution_required",
    "attribution_text",
    "commercial_use",
    "derivatives",
    "share_alike",
    "verified_at",
    "notes",
)

SOURCE_RECORD_REQUIRED: tuple[str, ...] = (
    "provider",
    "record_id",
    "record_url",
    "retrieved_at",
    "license",
    "attribution",
    "processing_note",
    "source_type",
    "citation",
    "source_tier",
)

MEDIA_REQUIRED: tuple[str, ...] = (
    "id",
    "media_type",
    "url",
    "thumbnail_url",
    "caption",
    "credit",
    "license",
    "source_record",
    "is_primary",
)


# ---------------------------------------------------------------------------
# Report
# ---------------------------------------------------------------------------


@dataclass(frozen=True)
class Issue:
    level: str  # "error" | "warning"
    code: str
    location: str
    message: str

    def render(self) -> str:
        mark = "ERROR" if self.level == "error" else "WARN "
        return f"{mark} [{self.code}] {self.location}: {self.message}"


@dataclass
class Report:
    """Collected issues plus what was actually inspected."""

    issues: list[Issue] = field(default_factory=list)
    stats: dict[str, int] = field(default_factory=dict)

    def error(self, code: str, location: str, message: str) -> None:
        self.issues.append(Issue("error", code, location, message))

    def warn(self, code: str, location: str, message: str) -> None:
        self.issues.append(Issue("warning", code, location, message))

    @property
    def errors(self) -> list[Issue]:
        return [issue for issue in self.issues if issue.level == "error"]

    @property
    def warnings(self) -> list[Issue]:
        return [issue for issue in self.issues if issue.level == "warning"]

    @property
    def ok(self) -> bool:
        return not self.errors


# ---------------------------------------------------------------------------
# Primitive checks
# ---------------------------------------------------------------------------


def _is_str(value: Any) -> bool:
    return isinstance(value, str)


def _is_optional_str(value: Any) -> bool:
    return value is None or isinstance(value, str)


def _is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _check_required(
    obj: dict[str, Any],
    required: Sequence[str],
    location: str,
    report: Report,
    code: str = "FIELD_MISSING",
) -> None:
    for key in required:
        if key not in obj:
            report.error(code, f"{location}.{key}", "required field is missing (use null for 'not recorded')")


def _check_taxonomy(value: Any, location: str, report: Report) -> None:
    keys = (
        "source_culture",
        "source_geography",
        "source_period",
        "source_classification",
        "country_region",
        "civilization",
        "classification_source",
        "official_description",
        "description_source_record_index",
    )
    if not isinstance(value, dict):
        report.error("TAXONOMY_TYPE", location, "expected an object")
        return
    _check_required(value, keys, location, report)
    _check_unknown_fields(value, keys, location, report)
    for key in ("source_culture", "source_geography", "source_period", "source_classification", "country_region", "civilization", "classification_source", "official_description"):
        if not _is_optional_str(value.get(key)):
            report.error("TAXONOMY_FIELD", f"{location}.{key}", "expected a string or null")
    if value.get("description_source_record_index") is not None and not isinstance(value.get("description_source_record_index"), int):
        report.error("TAXONOMY_INDEX", f"{location}.description_source_record_index", "expected an integer or null")


def _check_unknown_fields(
    obj: dict[str, Any], known: Sequence[str], location: str, report: Report
) -> None:
    for key in obj:
        if key not in known:
            report.warn(
                "FIELD_UNKNOWN",
                f"{location}.{key}",
                f"field is not part of schema {SCHEMA_VERSION}; confirm it is intentional before publishing",
            )


def _check_iso_date(value: Any, location: str, report: Report) -> None:
    if value is None:
        return
    if not _is_str(value) or not ISO_DATE_RE.match(value):
        report.error("FIELD_DATE", location, f"expected an ISO date (YYYY-MM-DD) or null, got {value!r}")


def _check_temporal(value: Any, location: str, report: Report) -> None:
    if value is None:
        return
    if not _is_str(value) or not TEMPORAL_RE.match(value):
        report.error(
            "FIELD_TEMPORAL",
            location,
            f"expected a temporal value such as '1450', '1450-06', '-0044' or '0700/0800', got {value!r}",
        )


def _temporal_key(value: str) -> tuple[int, int, int] | None:
    """Comparable key for a single (non-interval) temporal value."""
    if "/" in value:
        return None
    negative = value.startswith("-")
    body = value[1:] if negative else value
    parts = body.split("-")
    year = int(parts[0]) * (-1 if negative else 1)
    month = int(parts[1]) if len(parts) > 1 else 1
    day = int(parts[2]) if len(parts) > 2 else 1
    return (year, month, day)


def _check_temporal_order(start: Any, end: Any, location: str, report: Report) -> None:
    if not (_is_str(start) and _is_str(end)):
        return
    if not (TEMPORAL_RE.match(start) and TEMPORAL_RE.match(end)):
        return
    try:
        start_key = _temporal_key(start)
        end_key = _temporal_key(end)
    except ValueError:
        return
    if start_key is not None and end_key is not None and start_key > end_key:
        report.error("FIELD_DATE_ORDER", location, f"start_date {start!r} is later than end_date {end!r}")


def _check_enum(value: Any, allowed: Sequence[str], location: str, report: Report, *, nullable: bool = False) -> None:
    if value is None and nullable:
        return
    if value not in allowed:
        report.error("FIELD_ENUM", location, f"expected one of {sorted(allowed)}, got {value!r}")


def _check_localized(value: Any, location: str, report: Report) -> None:
    if not isinstance(value, dict):
        report.error("FIELD_TEXT", location, "expected an object mapping BCP 47 language tags to strings")
        return
    for language, text in value.items():
        if not _is_str(language) or not language.strip():
            report.error("FIELD_TEXT", f"{location}.{language!r}", "language tag must be a non-empty string")
        if text is not None and not _is_str(text):
            report.error("FIELD_TEXT", f"{location}.{language}", "translation must be a string")
        elif _is_str(text) and not text.strip():
            report.warn("FIELD_TEXT_EMPTY", f"{location}.{language}", "translation is empty; prefer omitting the key")


# ---------------------------------------------------------------------------
# Composite checks
# ---------------------------------------------------------------------------


def _carrying_tier_count(records: Any) -> int:
    """Number of source records whose tier can carry a verified claim."""
    if not isinstance(records, list):
        return 0
    return sum(
        1
        for record in records
        if isinstance(record, dict) and record.get("source_tier") in vocab.SOURCE_TIERS_CARRYING_VERIFIED
    )


def _check_cultural_context(value: Any, location: str, source_count: int, report: Report) -> None:
    if not isinstance(value, dict):
        report.error("CULTURE_STRUCTURE", location, "cultural_context must be an object")
        return

    for key in ("label", "note"):
        if key not in value:
            report.error("CULTURE_FIELD", f"{location}.{key}", "required field is missing (use null)")
        elif not _is_optional_str(value[key]):
            report.error("CULTURE_FIELD", f"{location}.{key}", "expected a string or null")

    if "source_record_index" not in value:
        report.error(
            "CULTURE_FIELD",
            f"{location}.source_record_index",
            "required field is missing (use null when unsourced)",
        )
        return

    index = value["source_record_index"]
    label = value.get("label")
    if index is None:
        if _is_str(label) and label.strip():
            report.warn(
                "CULTURE_UNSOURCED",
                location,
                "cultural attribution has no source; cite the catalogue record or drop the label",
            )
        return

    if isinstance(index, bool) or not isinstance(index, int):
        report.error(
            "CULTURE_SOURCE",
            f"{location}.source_record_index",
            "expected an integer index into source_records, or null",
        )
        return
    if index < 0 or index >= source_count:
        report.error(
            "CULTURE_SOURCE",
            f"{location}.source_record_index",
            f"index {index} is outside source_records (0..{max(source_count - 1, 0)})",
        )


def _check_creator_attribution(
    value: Any, location: str, source_count: int, report: Report
) -> None:
    """Anonymous/group maker kept on the object instead of a PERSON record."""
    if value is None:
        return
    if not isinstance(value, dict):
        report.error("CREATOR_STRUCTURE", location, "creator_attribution must be an object or null")
        return
    keys = ("label", "role", "note", "source_record_index")
    _check_required(value, keys, location, report)
    _check_unknown_fields(value, keys, location, report)
    if not _is_str(value.get("label")) or not str(value.get("label")).strip():
        report.error("CREATOR_LABEL", f"{location}.label", "expected a non-empty string")
    for key in ("role", "note"):
        if key in value and not _is_optional_str(value[key]):
            report.error("CREATOR_FIELD", f"{location}.{key}", "expected a string or null")
    index = value.get("source_record_index")
    if index is not None:
        if isinstance(index, bool) or not isinstance(index, int):
            report.error("CREATOR_SOURCE", f"{location}.source_record_index", "expected an integer or null")
        elif index < 0 or index >= source_count:
            report.error(
                "CREATOR_SOURCE",
                f"{location}.source_record_index",
                f"index {index} is outside source_records",
            )


def _check_editorial_region(value: Any, location: str, report: Report) -> None:
    """Browse region, deliberately separate from places and origins."""
    if value is None:
        return
    if not isinstance(value, dict):
        report.error("REGION_STRUCTURE", location, "editorial_region must be an object or null")
        return
    keys = ("region", "basis", "note")
    _check_required(value, keys, location, report)
    _check_unknown_fields(value, keys, location, report)
    if value.get("region") is not None and not _is_str(value.get("region")):
        report.error("REGION_VALUE", f"{location}.region", "expected a slug string or null")
    _check_enum(value.get("basis"), vocab.REGION_BASES, f"{location}.basis", report)
    if not _is_optional_str(value.get("note")):
        report.error("REGION_NOTE", f"{location}.note", "expected a string or null")


def _check_relation_attestation(relation: dict[str, Any], location: str, report: Report) -> None:
    value = relation.get("attestation")
    if value is None:
        return
    _check_enum(value, vocab.ATTESTATIONS, f"{location}.attestation", report)
    if value == "independently-corroborated":
        records = relation.get("source_records")
        if isinstance(records, list):
            distinct = {
                (record.get("provider"), record.get("record_id"))
                for record in records
                if isinstance(record, dict)
            }
            if len(distinct) < 2:
                report.error(
                    "ATTESTATION_SOURCES",
                    f"{location}.attestation",
                    "independently-corroborated requires at least two distinct source records",
                )


def _check_repository(
    value: Any,
    location: str,
    entity_type: Any,
    entity_type_by_id: dict[str, str],
    report: Report,
) -> None:
    if value is None:
        return
    if not isinstance(value, dict):
        report.error("REPOSITORY_STRUCTURE", location, "repository must be an object or null")
        return

    keys = ("organization_id", "place_id", "accession_number", "note")
    _check_required(value, keys, location, report)
    _check_unknown_fields(value, keys, location, report)

    if entity_type not in ("OBJECT", "WORK"):
        report.error(
            "REPOSITORY_DOMAIN",
            location,
            "repository is only meaningful for OBJECT or WORK records; use cultural_context or a place relation otherwise",
        )

    organization_id = value.get("organization_id")
    if organization_id is not None:
        if not _is_str(organization_id) or entity_type_by_id.get(organization_id) != "ORGANIZATION":
            report.error(
                "REPOSITORY_ORGANIZATION",
                f"{location}.organization_id",
                f"{organization_id!r} is not a known ORGANIZATION entity",
            )

    place_id = value.get("place_id")
    if place_id is not None:
        if not _is_str(place_id) or entity_type_by_id.get(place_id) != "PLACE":
            report.error(
                "REPOSITORY_PLACE",
                f"{location}.place_id",
                f"{place_id!r} is not a known PLACE entity",
            )

    for key in ("accession_number", "note"):
        if key in value and not _is_optional_str(value[key]):
            report.error("REPOSITORY_FIELD", f"{location}.{key}", "expected a string or null")


def _check_verification(value: Any, location: str, published: bool, report: Report) -> None:
    if not isinstance(value, dict):
        report.error("VERIFICATION_STRUCTURE", location, "verification must be an object")
        return

    keys = ("status", "reviewed_by", "reviewed_at")
    _check_required(value, keys, location, report)
    _check_unknown_fields(value, keys, location, report)

    _check_enum(value.get("status"), vocab.VERIFICATION_STATUSES, f"{location}.status", report)
    if value.get("reviewed_by") is not None and not _is_str(value.get("reviewed_by")):
        report.error("VERIFICATION_REVIEWER", f"{location}.reviewed_by", "expected a string or null")
    _check_iso_date(value.get("reviewed_at"), f"{location}.reviewed_at", report)

    if published and value.get("status") == "unreviewed":
        report.error(
            "VERIFICATION_REQUIRED",
            location,
            "a published relation must have been reviewed (status checked, rechecked or challenged)",
        )


def _check_domain_range(
    relation: dict[str, Any],
    location: str,
    entity_type_by_id: dict[str, str],
    report: Report,
) -> None:
    relation_type = relation.get("relation_type")
    source_id = relation.get("source_id")
    target_id = relation.get("target_id")
    if not _is_str(relation_type) or relation_type not in relation_rules.RELATION_DOMAIN_RANGE:
        return
    if not (_is_str(source_id) and _is_str(target_id)):
        return

    source_type = entity_type_by_id.get(source_id)
    target_type = entity_type_by_id.get(target_id)
    if source_type is None or target_type is None:
        return

    domain, range_ = relation_rules.RELATION_DOMAIN_RANGE[relation_type]
    if source_type not in domain:
        report.error(
            "RELATION_DOMAIN",
            f"{location}.source_id",
            f"{relation_type} does not accept a {source_type} as its source (allowed: {', '.join(sorted(domain))})",
        )
    if target_type not in range_:
        report.error(
            "RELATION_RANGE",
            f"{location}.target_id",
            f"{relation_type} does not accept a {target_type} as its target (allowed: {', '.join(sorted(range_))})",
        )

    if relation_type == "ASSOCIATED_WITH":
        specific = relation_rules.SPECIFIC_RELATIONS_BY_PAIR.get((source_type, target_type))
        if specific:
            report.warn(
                "ASSOCIATED_WITH_SPECIFIC",
                location,
                f"a more specific relation exists for {source_type} → {target_type}: {specific}",
            )


def _check_license(value: Any, location: str, report: Report, *, published: bool) -> None:
    if value is None:
        if published:
            report.error("LICENSE_MISSING", location, "a published record must state a licence")
        return
    if not isinstance(value, dict):
        report.error("LICENSE_STRUCTURE", location, "licence must be an object or null")
        return

    _check_required(value, LICENSE_REQUIRED, location, report)
    _check_unknown_fields(value, LICENSE_REQUIRED, location, report)

    license_id = value.get("license_id")
    if not _is_str(license_id) or not license_id.strip():
        report.error("LICENSE_ID", f"{location}.license_id", "licence identifier must be a non-empty string")
    elif published and license_id.strip().upper() in vocab.UNRESOLVED_LICENSE_IDS:
        report.error(
            "LICENSE_UNRESOLVED",
            f"{location}.license_id",
            f"licence {license_id!r} is not cleared for publication",
        )

    _check_iso_date(value.get("verified_at"), f"{location}.verified_at", report)
    _check_enum(
        value.get("commercial_use"),
        vocab.PERMISSION_FLAGS,
        f"{location}.commercial_use",
        report,
        nullable=True,
    )
    _check_enum(
        value.get("derivatives"),
        vocab.PERMISSION_FLAGS,
        f"{location}.derivatives",
        report,
        nullable=True,
    )
    if not isinstance(value.get("attribution_required"), bool):
        report.error("LICENSE_ATTRIBUTION", f"{location}.attribution_required", "expected a boolean")
    if not isinstance(value.get("share_alike"), bool):
        report.error("LICENSE_SHARE_ALIKE", f"{location}.share_alike", "expected a boolean")
    for key in ("license_url", "attribution_text", "notes"):
        if key in value and not _is_optional_str(value[key]):
            report.error("LICENSE_FIELD", f"{location}.{key}", "expected a string or null")


def _check_source_records(value: Any, location: str, report: Report, *, published: bool) -> int:
    if not isinstance(value, list):
        report.error("SOURCES_STRUCTURE", location, "source_records must be a list")
        return 0

    if published and not value:
        report.error("SOURCES_MISSING", location, "a published record must cite at least one source")

    for index, record in enumerate(value):
        item_location = f"{location}[{index}]"
        if not isinstance(record, dict):
            report.error("SOURCE_STRUCTURE", item_location, "source record must be an object")
            continue

        _check_required(record, SOURCE_RECORD_REQUIRED, item_location, report)
        _check_unknown_fields(record, SOURCE_RECORD_REQUIRED, item_location, report)

        for key in ("provider", "record_id"):
            if _is_str(record.get(key)) and not record[key].strip():
                report.error("SOURCE_IDENTITY", f"{item_location}.{key}", "must not be empty")

        if record.get("record_url") is None:
            report.warn(
                "SOURCE_NO_URL",
                f"{item_location}.record_url",
                "no URL for this source; a reader cannot verify the claim",
            )
        elif not _is_str(record.get("record_url")):
            report.error("SOURCE_URL", f"{item_location}.record_url", "expected a string or null")

        _check_iso_date(record.get("retrieved_at"), f"{item_location}.retrieved_at", report)
        _check_enum(record.get("source_type"), vocab.SOURCE_TYPES, f"{item_location}.source_type", report)
        _check_enum(record.get("source_tier"), vocab.SOURCE_TIERS, f"{item_location}.source_tier", report)
        _check_license(record.get("license"), f"{item_location}.license", report, published=False)

        for key in ("attribution", "processing_note", "citation"):
            if key in record and not _is_optional_str(record[key]):
                report.error("SOURCE_FIELD", f"{item_location}.{key}", "expected a string or null")

    return len(value)


def _check_media(value: Any, location: str, report: Report) -> None:
    if not isinstance(value, list):
        report.error("MEDIA_STRUCTURE", location, "media must be a list")
        return

    primary_count = 0
    for index, item in enumerate(value):
        item_location = f"{location}[{index}]"
        if not isinstance(item, dict):
            report.error("MEDIA_STRUCTURE", item_location, "media entry must be an object")
            continue

        _check_required(item, MEDIA_REQUIRED, item_location, report)
        _check_unknown_fields(item, MEDIA_REQUIRED, item_location, report)
        _check_enum(item.get("media_type"), vocab.MEDIA_TYPES, f"{item_location}.media_type", report)
        _check_license(item.get("license"), f"{item_location}.license", report, published=False)
        _check_localized(item.get("caption"), f"{item_location}.caption", report)

        if item.get("is_primary") is True:
            primary_count += 1
        if item.get("source_record") is not None and not isinstance(item.get("source_record"), dict):
            report.error("MEDIA_SOURCE", f"{item_location}.source_record", "expected an object or null")

    if primary_count > 1:
        report.error("MEDIA_PRIMARY", location, "only one media entry may be marked as primary")


def _check_coordinates(value: Any, location: str, report: Report) -> None:
    if value is None:
        return
    if not isinstance(value, dict):
        report.error("GEO_STRUCTURE", location, "coordinates must be an object or null")
        return

    latitude = value.get("latitude")
    longitude = value.get("longitude")
    if not _is_number(latitude) or not -90 <= latitude <= 90:
        report.error("GEO_LATITUDE", f"{location}.latitude", "latitude must be a number between -90 and 90")
    if not _is_number(longitude) or not -180 <= longitude <= 180:
        report.error("GEO_LONGITUDE", f"{location}.longitude", "longitude must be a number between -180 and 180")
    _check_enum(value.get("precision"), vocab.GEO_PRECISIONS, f"{location}.precision", report)


def _check_entity(
    entity: Any,
    index: int,
    entity_type_by_id: dict[str, str],
    report: Report,
) -> str | None:
    location = f"entities[{index}]"
    if not isinstance(entity, dict):
        report.error("ENTITY_STRUCTURE", location, "entity must be an object")
        return None

    _check_required(entity, ENTITY_REQUIRED, location, report)
    _check_unknown_fields(entity, ENTITY_REQUIRED + ('taxonomy',), location, report)
    if 'taxonomy' in entity and entity['taxonomy'] is not None:
        _check_taxonomy(entity['taxonomy'], f'{location}.taxonomy', report)

    entity_id = entity.get("id")
    entity_type = entity.get("entity_type")
    _check_enum(entity_type, vocab.ENTITY_TYPES, f"{location}.entity_type", report)

    if not _is_str(entity_id) or not ENTITY_ID_RE.match(entity_id):
        report.error(
            "ENTITY_ID",
            f"{location}.id",
            "id must look like '<type>:<slug>', e.g. 'person:al-biruni'",
        )
    elif entity_type in vocab.ENTITY_ID_PREFIX:
        expected = f"{vocab.ENTITY_ID_PREFIX[entity_type]}:"
        if not entity_id.startswith(expected):
            report.error(
                "ENTITY_ID_PREFIX",
                f"{location}.id",
                f"id for entity_type {entity_type} must start with {expected!r}",
            )

    name = entity.get("name")
    if not _is_str(name) or not name.strip():
        report.error("ENTITY_NAME", f"{location}.name", "name must be a non-empty string")

    _check_localized(entity.get("name_translations"), f"{location}.name_translations", report)
    _check_localized(entity.get("description_translations"), f"{location}.description_translations", report)

    if not _is_optional_str(entity.get("description")):
        report.error("ENTITY_DESCRIPTION", f"{location}.description", "expected a string or null")
    if not _is_optional_str(entity.get("date_note")):
        report.error("ENTITY_DATE_NOTE", f"{location}.date_note", "expected a string or null")
    if not _is_optional_str(entity.get("notes")):
        report.error("ENTITY_NOTES", f"{location}.notes", "expected a string or null")

    _check_temporal(entity.get("start_date"), f"{location}.start_date", report)
    _check_temporal(entity.get("end_date"), f"{location}.end_date", report)
    _check_temporal_order(entity.get("start_date"), entity.get("end_date"), location, report)
    _check_enum(entity.get("date_precision"), vocab.DATE_PRECISIONS, f"{location}.date_precision", report, nullable=True)
    _check_enum(entity.get("date_certainty"), vocab.DATE_CERTAINTIES, f"{location}.date_certainty", report, nullable=True)

    _check_coordinates(entity.get("coordinates"), f"{location}.coordinates", report)

    # --- Schema 1.1: cultural context, place/concept kinds, validity ----------
    source_count = _check_source_records(
        entity.get("source_records"), f"{location}.source_records", report, published=False
    )
    _check_cultural_context(entity.get("cultural_context"), f"{location}.cultural_context", source_count, report)
    _check_creator_attribution(
        entity.get("creator_attribution"), f"{location}.creator_attribution", source_count, report
    )
    _check_editorial_region(entity.get("editorial_region"), f"{location}.editorial_region", report)
    _check_repository(
        entity.get("repository"),
        f"{location}.repository",
        entity_type,
        entity_type_by_id,
        report,
    )

    place_kind = entity.get("place_kind")
    _check_enum(place_kind, vocab.PLACE_KINDS, f"{location}.place_kind", report, nullable=True)
    if entity_type == "PLACE":
        if place_kind is None:
            report.error("PLACE_KIND_REQUIRED", f"{location}.place_kind", "a PLACE record must state its place_kind")
    elif place_kind is not None:
        report.warn("PLACE_KIND_DOMAIN", f"{location}.place_kind", "place_kind is only meaningful for PLACE records")

    concept_kind = entity.get("concept_kind")
    _check_enum(concept_kind, vocab.CONCEPT_KINDS, f"{location}.concept_kind", report, nullable=True)
    if entity_type == "CONCEPT":
        if concept_kind is None:
            report.error(
                "CONCEPT_KIND_REQUIRED",
                f"{location}.concept_kind",
                "a CONCEPT record must state its concept_kind (practice, belief, technique, language, motif, scientific-idea)",
            )
    elif concept_kind is not None:
        report.warn("CONCEPT_KIND_DOMAIN", f"{location}.concept_kind", "concept_kind is only meaningful for CONCEPT records")

    _check_temporal(entity.get("valid_from"), f"{location}.valid_from", report)
    _check_temporal(entity.get("valid_to"), f"{location}.valid_to", report)
    _check_temporal_order(entity.get("valid_from"), entity.get("valid_to"), location, report)
    if entity_type != "PLACE" and (entity.get("valid_from") is not None or entity.get("valid_to") is not None):
        report.warn(
            "PLACE_VALIDITY_DOMAIN",
            f"{location}.valid_from",
            "valid_from/valid_to describe the validity of a place identity; use start_date/end_date for other kinds",
        )

    identifiers = entity.get("external_identifiers")
    if not isinstance(identifiers, list):
        report.error("IDENTIFIERS_STRUCTURE", f"{location}.external_identifiers", "expected a list")
    else:
        for position, identifier in enumerate(identifiers):
            item_location = f"{location}.external_identifiers[{position}]"
            if not isinstance(identifier, dict):
                report.error("IDENTIFIER_STRUCTURE", item_location, "identifier must be an object")
                continue
            if not _is_str(identifier.get("scheme")) or not identifier["scheme"].strip():
                report.error("IDENTIFIER_SCHEME", f"{item_location}.scheme", "scheme must be a non-empty string")
            if not _is_str(identifier.get("value")) or not identifier["value"].strip():
                report.error("IDENTIFIER_VALUE", f"{item_location}.value", "value must be a non-empty string")

    _check_media(entity.get("media"), f"{location}.media", report)

    _check_iso_date(entity.get("last_updated"), f"{location}.last_updated", report)
    _check_enum(
        entity.get("editorial_status"),
        vocab.EDITORIAL_STATUSES,
        f"{location}.editorial_status",
        report,
    )

    keywords = entity.get("keywords")
    if not isinstance(keywords, list) or any(not _is_str(word) for word in keywords):
        report.error("ENTITY_KEYWORDS", f"{location}.keywords", "expected a list of strings")

    published = entity.get("editorial_status") == "published"
    _check_license(entity.get("license"), f"{location}.license", report, published=published)

    if published:
        if source_count == 0:
            report.error("ENTITY_UNSOURCED", location, "a published entity must cite at least one source")
        if not (_is_str(entity.get("description")) and entity["description"].strip()):
            report.error("ENTITY_DESCRIPTION", f"{location}.description", "a published entity needs a description")
        if source_count and _carrying_tier_count(entity.get("source_records")) == 0:
            report.warn(
                "ENTITY_SOURCE_TIER",
                f"{location}.source_records",
                "no T1/T2 source: the record rests on reference works or databases",
            )

    if entity_type == "PLACE" and entity.get("coordinates") is None:
        report.warn("PLACE_UNGEOREFERENCED", f"{location}.coordinates", "place has no coordinates; it cannot be mapped")

    return entity_id if _is_str(entity_id) else None


def _check_relation(
    relation: Any,
    index: int,
    entity_ids: set[str],
    place_ids: set[str],
    entity_type_by_id: dict[str, str],
    report: Report,
) -> str | None:
    location = f"relations[{index}]"
    if not isinstance(relation, dict):
        report.error("RELATION_STRUCTURE", location, "relation must be an object")
        return None

    _check_required(relation, RELATION_REQUIRED, location, report)
    _check_unknown_fields(relation, RELATION_REQUIRED, location, report)

    relation_id = relation.get("id")
    if not _is_str(relation_id) or not RELATION_ID_RE.match(relation_id):
        report.error("RELATION_ID", f"{location}.id", "id must look like 'rel:<slug>'")

    source_id = relation.get("source_id")
    target_id = relation.get("target_id")
    for key, value in (("source_id", source_id), ("target_id", target_id)):
        if not _is_str(value) or value not in entity_ids:
            report.error("RELATION_ENDPOINT", f"{location}.{key}", f"{value!r} is not a known entity id")
    if _is_str(source_id) and source_id == target_id:
        report.error("RELATION_SELF_LOOP", location, "a relation cannot connect an entity to itself")

    _check_enum(relation.get("relation_type"), vocab.RELATION_TYPES, f"{location}.relation_type", report)
    _check_enum(relation.get("evidence_status"), vocab.EVIDENCE_STATUSES, f"{location}.evidence_status", report)
    _check_enum(relation.get("confidence"), vocab.CONFIDENCE_LEVELS, f"{location}.confidence", report, nullable=True)
    _check_enum(relation.get("date_precision"), vocab.DATE_PRECISIONS, f"{location}.date_precision", report, nullable=True)
    _check_enum(
        relation.get("editorial_status"),
        vocab.EDITORIAL_STATUSES,
        f"{location}.editorial_status",
        report,
    )

    place_id = relation.get("place_id")
    if place_id is not None and (not _is_str(place_id) or place_id not in place_ids):
        report.error("RELATION_PLACE", f"{location}.place_id", f"{place_id!r} is not a known PLACE entity")

    _check_temporal(relation.get("start_date"), f"{location}.start_date", report)
    _check_temporal(relation.get("end_date"), f"{location}.end_date", report)
    _check_temporal_order(relation.get("start_date"), relation.get("end_date"), location, report)

    _check_localized(relation.get("description_translations"), f"{location}.description_translations", report)
    if not _is_optional_str(relation.get("description")):
        report.error("RELATION_DESCRIPTION", f"{location}.description", "expected a string or null")
    if not _is_optional_str(relation.get("notes")):
        report.error("RELATION_NOTES", f"{location}.notes", "expected a string or null")
    if not _is_optional_str(relation.get("scope_note")):
        report.error("RELATION_SCOPE", f"{location}.scope_note", "expected a string or null")

    _check_domain_range(relation, location, entity_type_by_id, report)

    source_count = _check_source_records(
        relation.get("source_records"),
        f"{location}.source_records",
        report,
        published=False,
    )

    # --- The evidence contract ------------------------------------------------
    status = relation.get("evidence_status")
    note = relation.get("evidence_note")
    if not _is_optional_str(note):
        report.error("EVIDENCE_NOTE", f"{location}.evidence_note", "expected a string or null")
    note_missing = not (_is_str(note) and note.strip())

    if status in vocab.EVIDENCE_MINIMUM_SOURCES:
        required_sources = vocab.EVIDENCE_MINIMUM_SOURCES[status]
        if source_count < required_sources:
            report.error(
                "EVIDENCE_SOURCES",
                f"{location}.source_records",
                f"{status} requires at least {required_sources} source record(s), found {source_count}",
            )
        if status in ("DISPUTED", "INFERRED") and note_missing:
            report.error(
                "EVIDENCE_NOTE_REQUIRED",
                f"{location}.evidence_note",
                f"{status} requires an evidence note explaining the claim",
            )
        if status in ("DISPUTED", "INFERRED") and relation.get("confidence") is None:
            report.error(
                "EVIDENCE_CONFIDENCE_REQUIRED",
                f"{location}.confidence",
                f"{status} requires a confidence level",
            )
        if status == "VERIFIED" and relation.get("confidence") == "low":
            report.warn(
                "EVIDENCE_CONTRADICTION",
                f"{location}.confidence",
                "a VERIFIED relation with 'low' confidence usually belongs at INFERRED",
            )
        if status in vocab.EVIDENCE_REQUIRES_SCHOLARLY_SOURCE and source_count >= required_sources:
            if _carrying_tier_count(relation.get("source_records")) == 0:
                report.error(
                    "EVIDENCE_TIER",
                    f"{location}.source_records",
                    f"{status} requires at least one T1/T2 source; T3/T4 may corroborate but cannot carry the grade",
                )

    verification = relation.get("verification")
    _check_relation_attestation(relation, location, report)
    published = relation.get("editorial_status") == "published"
    _check_verification(verification, f"{location}.verification", published, report)

    _check_iso_date(relation.get("last_updated"), f"{location}.last_updated", report)

    _check_license(relation.get("license"), f"{location}.license", report, published=published)
    if published and source_count == 0:
        report.error("RELATION_UNSOURCED", location, "a published relation must cite at least one source")

    return relation_id if _is_str(relation_id) else None


def _check_collection(
    collection: Any,
    index: int,
    entity_ids: set[str],
    relation_ids: set[str],
    report: Report,
) -> str | None:
    location = f"collections[{index}]"
    if not isinstance(collection, dict):
        report.error("COLLECTION_STRUCTURE", location, "collection must be an object")
        return None

    _check_required(collection, COLLECTION_REQUIRED, location, report)
    _check_unknown_fields(collection, COLLECTION_REQUIRED, location, report)

    collection_id = collection.get("id")
    if not _is_str(collection_id) or not COLLECTION_ID_RE.match(collection_id):
        report.error("COLLECTION_ID", f"{location}.id", "id must look like 'collection:<slug>'")

    _check_enum(collection.get("kind"), vocab.COLLECTION_KINDS, f"{location}.kind", report)
    _check_localized(collection.get("title_translations"), f"{location}.title_translations", report)
    _check_localized(collection.get("summary_translations"), f"{location}.summary_translations", report)

    title = collection.get("title")
    if not _is_str(title) or not title.strip():
        report.error("COLLECTION_TITLE", f"{location}.title", "title must be a non-empty string")

    _check_iso_date(collection.get("published_at"), f"{location}.published_at", report)
    _check_iso_date(collection.get("last_updated"), f"{location}.last_updated", report)
    _check_enum(
        collection.get("editorial_status"),
        vocab.EDITORIAL_STATUSES,
        f"{location}.editorial_status",
        report,
    )

    for key, known in (("entity_ids", entity_ids), ("relation_ids", relation_ids)):
        values = collection.get(key)
        if not isinstance(values, list):
            report.error("COLLECTION_MEMBERS", f"{location}.{key}", "expected a list of ids")
            continue
        for position, value in enumerate(values):
            if not _is_str(value) or value not in known:
                report.error(
                    "COLLECTION_MEMBER_UNKNOWN",
                    f"{location}.{key}[{position}]",
                    f"{value!r} does not exist in the dataset",
                )

    _check_source_records(
        collection.get("source_records"),
        f"{location}.source_records",
        report,
        published=collection.get("editorial_status") == "published",
    )
    _check_license(
        collection.get("license"),
        f"{location}.license",
        report,
        published=collection.get("editorial_status") == "published",
    )

    return collection_id if _is_str(collection_id) else None


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------


def _duplicates(values: Iterable[str]) -> set[str]:
    seen: set[str] = set()
    duplicates: set[str] = set()
    for value in values:
        if value in seen:
            duplicates.add(value)
        seen.add(value)
    return duplicates


def validate_dataset(
    entities: Sequence[Any],
    relations: Sequence[Any],
    collections: Sequence[Any],
) -> Report:
    """Validate in-memory record lists. Files and manifest are not checked."""
    report = Report()
    report.stats = {
        "entities": len(entities),
        "relations": len(relations),
        "collections": len(collections),
    }

    entity_type_by_id: dict[str, str] = {}
    for entity in entities:
        if isinstance(entity, dict):
            candidate_id = entity.get("id")
            candidate_type = entity.get("entity_type")
            if _is_str(candidate_id) and candidate_type in vocab.ENTITY_TYPES:
                entity_type_by_id[candidate_id] = candidate_type

    entity_id_list = [
        eid
        for eid in (
            _check_entity(entity, index, entity_type_by_id, report)
            for index, entity in enumerate(entities)
        )
        if eid
    ]
    entity_ids = set(entity_id_list)
    place_ids = {eid for eid, kind in entity_type_by_id.items() if kind == "PLACE"}

    for duplicate in sorted(_duplicates(entity_id_list)):
        report.error("ENTITY_ID_DUPLICATE", f"entities.{duplicate}", "entity id appears more than once")

    relation_id_list = [
        rid
        for rid in (
            _check_relation(relation, index, entity_ids, place_ids, entity_type_by_id, report)
            for index, relation in enumerate(relations)
        )
        if rid
    ]
    relation_ids = set(relation_id_list)

    for duplicate in sorted(_duplicates(relation_id_list)):
        report.error("RELATION_ID_DUPLICATE", f"relations.{duplicate}", "relation id appears more than once")

    collection_id_list = [
        cid
        for cid in (
            _check_collection(collection, index, entity_ids, relation_ids, report)
            for index, collection in enumerate(collections)
        )
        if cid
    ]

    for duplicate in sorted(_duplicates(collection_id_list)):
        report.error("COLLECTION_ID_DUPLICATE", f"collections.{duplicate}", "collection id appears more than once")

    return report


class DatasetUnusableError(RuntimeError):
    """Raised when a dataset file is missing or is not valid JSON."""


def _read_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as error:
        raise DatasetUnusableError(f"missing file: {path}") from error
    except json.JSONDecodeError as error:
        raise DatasetUnusableError(f"invalid JSON in {path}: {error}") from error


def _load_dataset(path: Path) -> dict[str, Any]:
    payload = _read_json(path)
    if not isinstance(payload, dict) or not isinstance(payload.get("items"), list):
        raise DatasetUnusableError(f"{path} must be an object with an 'items' list")
    return payload


def validate_manifest(
    manifest: Any,
    counts: dict[str, int],
    file_exists: Callable[[str], bool],
) -> Report:
    """Validate a manifest against counts and a path-existence check.

    Kept free of file-system access so it can be tested — and reused by an
    export script — without writing anything to disk.
    """
    report = Report()
    report.stats = dict(counts)

    if not isinstance(manifest, dict):
        report.error("MANIFEST_STRUCTURE", "manifest.json", "manifest must be an object")
        return report

    published_counts = manifest.get("counts")
    if not isinstance(published_counts, dict):
        report.error("MANIFEST_COUNTS", "manifest.json", "counts must be an object")
    else:
        for key, actual in counts.items():
            if published_counts.get(key) != actual:
                report.error(
                    "MANIFEST_COUNT_MISMATCH",
                    f"manifest.json.counts.{key}",
                    f"manifest says {published_counts.get(key)!r}, dataset contains {actual}",
                )

    _check_iso_date(manifest.get("generated_at"), "manifest.json.generated_at", report)

    files = manifest.get("files")
    if isinstance(files, dict):
        for key, relative in files.items():
            if not _is_str(relative):
                report.error("MANIFEST_FILE_PATH", f"manifest.json.files.{key}", "expected a relative path")
                continue
            if not file_exists(relative):
                report.error(
                    "MANIFEST_FILE_MISSING",
                    f"manifest.json.files.{key}",
                    f"{relative} does not exist in the published dataset",
                )
    else:
        report.error("MANIFEST_FILES", "manifest.json", "files must be an object")

    return report


def check_schema_versions(manifest: Any, dataset_versions: dict[str, Any]) -> Report:
    """Compare the manifest's schema version with each dataset file (pure)."""
    report = Report()
    if not isinstance(manifest, dict):
        report.error("MANIFEST_STRUCTURE", "manifest.json", "manifest must be an object")
        return report

    declared = manifest.get("schema_version")
    if declared != SCHEMA_VERSION:
        report.warn(
            "SCHEMA_VERSION_STALE",
            "manifest.json.schema_version",
            f"manifest declares {declared!r}; this validator implements {SCHEMA_VERSION!r}",
        )
    for key, version in dataset_versions.items():
        if version != declared:
            report.error(
                "MANIFEST_SCHEMA_MISMATCH",
                f"{key}.schema_version",
                f"{key} dataset declares {version!r} but the manifest declares {declared!r}",
            )
    return report


def validate_data_dir(data_dir: Path) -> Report:
    """Validate the dataset files and manifest in ``data_dir``."""
    datasets = {
        "entities": _load_dataset(data_dir / "entities" / "entities.json"),
        "relations": _load_dataset(data_dir / "relations" / "relations.json"),
        "collections": _load_dataset(data_dir / "collections" / "collections.json"),
    }
    entities = datasets["entities"]["items"]
    relations = datasets["relations"]["items"]
    collections = datasets["collections"]["items"]

    report = validate_dataset(entities, relations, collections)

    try:
        manifest = _read_json(data_dir / "manifest.json")
    except DatasetUnusableError as error:
        report.error("MANIFEST_UNREADABLE", "manifest.json", str(error))
        return report

    manifest_report = validate_manifest(
        manifest,
        {"entities": len(entities), "relations": len(relations), "collections": len(collections)},
        lambda relative: (data_dir / relative).exists(),
    )
    report.issues.extend(manifest_report.issues)

    if isinstance(manifest, dict):
        report.issues.extend(
            check_schema_versions(
                manifest,
                {key: payload.get("schema_version") for key, payload in datasets.items()},
            ).issues
        )

    return report


def _summarise(report: Report) -> str:
    return (
        f"{report.stats.get('entities', 0)} entities, "
        f"{report.stats.get('relations', 0)} relations, "
        f"{report.stats.get('collections', 0)} collections - "
        f"{len(report.errors)} error(s), {len(report.warnings)} warning(s)"
    )


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Validate the atlas JSON dataset.")
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=PROJECT_ROOT / "public" / "data",
        help="directory containing manifest.json and the dataset folders",
    )
    parser.add_argument("--quiet", action="store_true", help="print only errors and the summary")
    parser.add_argument("--stats", action="store_true", help="print the summary even when clean")
    arguments = parser.parse_args(argv)

    try:
        report = validate_data_dir(arguments.data_dir.resolve())
    except DatasetUnusableError as error:
        print(f"ERROR [DATASET_UNUSABLE] {error}", file=sys.stderr)
        return 2

    issues = report.errors if arguments.quiet else report.issues
    for issue in issues:
        print(issue.render())

    if report.ok:
        print(f"OK - {_summarise(report)}")
        return 0

    print(f"FAILED - {_summarise(report)}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
