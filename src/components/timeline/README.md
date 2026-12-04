# Timeline components

**Scope (Phase 02).** Temporal views:

- `TimelineAxis` — century ticks with BCE/CE handling.
- `TimelineTrack` — entity and relation spans, respecting `date_precision` (a year-precision record
  must not be drawn as a one-day event).
- `TimelineFilter` — brush selection that feeds the explore and connections views.

**Rules**

- Undated records are shown in an explicit "date unknown" band, never silently dropped.
- Approximate and disputed dates are visually distinct from exact ones.
- Timeline rendering is canvas or SVG, chosen after measuring a realistic dataset.
