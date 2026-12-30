# Helix — Project Status

**Current objective:** Ship a polished, scientifically honest molecular-biology workbench that doubles as a portfolio piece and a foundation for future AI-for-biology projects.

## Completed
- Dependency-free science engine: sequence stats, six-frame translation, ORFs, 27-enzyme digests, nearest-neighbour Tm, primer design, SpCas9/SaCas9/Cas12a guides, protein properties.
- Workbench UI: Dashboard plus six tools — Sequence Lab, Primer Studio, CRISPR Design, Protein Inspector, Digest Studio and Helix Copilot.
- Grounded local copilot answers and optional BYOK streaming via local proxy (`/api/chat`).
- 21 engine tests passing (`npm test`).
- Browser-verified UI in Edge: all routes, ORF/translation tabs, primer design, CRISPR ranking, pET-28a linear + circular digest, AI settings modal, local copilot replies.
- Documentation, screenshots, MIT license.

## Important files
- `public/assets/engine.js` — calculations and samples
- `public/assets/app.js` — UI, charts, copilot, settings
- `server.mjs` — local server + AI relay
- `tests/engine.test.mjs` — test suite
- `README.md` — setup, methods, limitations
- `docs/screenshots/` — verified captures

## Remaining / not verified
- Live generative-model call with a real provider key (streaming proxy is implemented; no key available in this environment).
- Genome-wide specificity / off-target checking is intentionally out of scope and stated as a limitation.
- Mobile visual pass on a physical device; responsive CSS is implemented but only desktop was inspected.
- Optional: deploy a public demo; add more enzymes or a primer single-check mode.

## Next action
Open `http://localhost:4173` (or run `npm start`), review the workbench, then decide whether to publish it as a portfolio repo and LinkedIn case study.
