# Navigation components

**Scope.** Wayfinding shared across modules:

- Primary navigation for the five modules (explore, database, connections, museum, research).
- Breadcrumbs for entity and exhibition pages.
- A view switcher for the database module (table / map / timeline).

**Rules**

- Navigation items appear only when their destination exists; no links to unbuilt pages.
- The current route is marked with `aria-current="page"`.
- The mobile menu must be keyboard-operable and must not trap focus.
