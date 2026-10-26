# App-wide templates

- [x] Audit installed Inertia v3 layout/SSR APIs and existing layouts.

- [x] Authorization decision: authenticated users through `manage-templates`; RBAC later.

- [x] Refactor Default with unchanged layout/spacing; darken light muted text for WCAG AA.

- [x] File-backed settings, preview/save/discard, token reconciliation, dev gallery.

- [x] Add Horizon and Atelier after Default passes; no additional design test run.

- [x] Document SSR, adding templates/slots, deployment, and verification limits.

## Change log

2026-10-26 — Codex: audited the current design and began Default-first implementation. No existing tracker or domain specifications were present beyond theming documentation.

2026-10-26 — Codex: Default checkpoint passed 11 JavaScript tests, 7 PHP feature tests, check/type validation and client/SSR builds. Added Horizon and Atelier afterwards; final TypeScript and client/SSR compilation passed; formatting/lint completion recorded below. Manual browser acceptance remains outstanding.

2026-10-26 — Codex: finished three-template implementation and extension/deployment guide. No tests were rerun for the extra designs as requested. Browser/manual acceptance and production shared-storage selection remain for deployment review.

Final static verification: 123 files formatted, 110 files linted with no warnings/errors, TypeScript passed, and client + SSR production builds passed. Final middleware syntax validation passed. No post-Default test rerun or manual browser acceptance was performed.

2026-10-26 — Codex: reproduced the blank page in a clean browser. Fixed shared page `name` overriding explicit TemplateSlot names and added the real shared app name to the rendering regression fixture. Public/auth route browser smoke checks passed; Appearance bootstrap fixtures passed for all three template layouts. Regression suite (11 tests), lint/formatting, TypeScript, and rebuilt client/SSR assets passed.

2026-10-26 — Codex: redesigned Olive Grove, Horizon and Atelier around the supplied references while retaining template colour tokens. Added a lazy dashboard slot and shared school widgets, 24 filterable school navigation groups, and unavailable states for modules without routes. Desktop dark/mobile light browser fixtures passed for all three with no page errors or horizontal overflow; nested Question Bank filtering passed. TypeScript and client/SSR production builds passed. Guide updated; live school data remains unconnected.

Final redesign verification: npm run check passed (12 regression tests; no lint/format warnings), npm run types:check passed, npm run build:ssr passed including client build. Browser checks used isolated dashboard bootstrap fixtures, not authenticated live school data or a global template write.

2026-10-26 — Codex: made every school workspace full width with square outer edges; removed template frame overrides. Sidebar stays fixed at viewport height, with independent menu scrolling in expanded and collapsed modes. Browser assertions passed all three templates in both states (fixed top/height, scrollable menu, full width and zero outer radius). Formatting/lint passed. Styling-only change; no new unit/feature tests.

2026-10-26 — Codex: corrected collapsed Olive Grove/Horizon alignment using stable sidebar markers (collapsible triggers replace data-slot), non-shrinking buttons, zero collapsed group padding and symmetric scrollbar gutters. Browser assertions verified all 26 visible menu icons centred within 0.5px at 607px and 1000px heights in both templates. Formatting/lint passed; Atelier unchanged.
