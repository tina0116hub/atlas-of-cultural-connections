# Timeline module (planned)

**Purpose.** A chronological reading of the atlas: what was happening, where, and what moved
between cultures in a given period.

**Planned routes**

- `/timeline` — century-scale axis with lanes for entity kinds; brush to filter.
- `/timeline/:century` — a shareable view of one period.

**Dependencies.** `src/components/timeline`, `src/components/charts`.

**Rules.** Undated records live in a separate "date unknown" band. Precision and certainty are
visible: a year-precision record is not drawn as a point event, and disputed dates are marked.
