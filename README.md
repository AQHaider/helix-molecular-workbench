# Helix — AI workbench for molecular biology

**From sequence to bench-ready insight.**

Helix is a self-contained molecular biology workbench with six connected tools: sequence analysis, primer design, CRISPR guide ranking, protein inspection, restriction digest simulation, and a sequence-grounded AI copilot. It runs locally in the browser with no build step and no mandatory dependencies.

Built by **Abdul Qadeer Haider** ([@AQHaider](https://github.com/AQHaider)) as a portfolio project at the intersection of molecular biology, bioinformatics and AI.

**Live demo:** <https://AQHaider.github.io/helix-molecular-workbench/> — the deterministic tools and local copilot run fully in your browser. Run the local server below for the reliable model relay.

![Helix dashboard](docs/screenshots/dashboard.png)

## What is inside

| Tool | What it does |
| --- | --- |
| **Sequence Lab** | Base composition, GC sliding-window profile, reverse complement, six-frame translation, ORF discovery and automatic sequence read-outs. |
| **Primer Studio** | Designs matched primer pairs for a chosen target region using nearest-neighbour Tm, GC balance, 3′ clamp, hairpin/self-dimer/heterodimer heuristics, template-match checks and amplicon size. |
| **CRISPR Design** | Finds and ranks SpCas9 (NGG), SaCas9 (NNGRRT) and Cas12a (TTTV) guides on both strands with transparent GC, homopolymer/TTTT and in-input seed-site heuristics. |
| **Protein Inspector** | Molecular weight, theoretical pI, extinction coefficient, GRAVY, aliphatic index, aromaticity, hydropathy plot and residue-class map. |
| **Digest Studio** | Maps 27 restriction enzymes on linear or circular DNA, lists fragments, and simulates an agarose gel including combined and single digests. |
| **Helix Copilot** | Sequence-aware assistant. In **local science mode** answers are computed by the deterministic engine; connect any OpenAI-compatible model for open-ended reasoning. |

The tools share one workspace sequence/protein context, so you can move from ORF discovery to protein inspection or use the copilot to start a primer design without copying data between pages.

### Screenshots

| Sequence Lab | Primer Studio |
| --- | --- |
| ![Sequence Lab](docs/screenshots/sequence-egfp.png) | ![Primer Studio](docs/screenshots/primers.png) |

| CRISPR Design | Protein Inspector |
| --- | --- |
| ![CRISPR Design](docs/screenshots/crispr.png) | ![Protein Inspector](docs/screenshots/protein.png) |

| Digest Studio — circular map | Digest Studio — simulated gel |
| --- | --- |
| ![Circular digest map](docs/screenshots/digest-circular.png) | ![Digest gel simulation](docs/screenshots/digest-gel.png) |

![Helix Copilot](docs/screenshots/copilot.png)

## Run it

**Requirements:** Node.js 18 or newer (no packages to install).

```bash
cd Bioinformatics
npm start
# open http://localhost:4173
```

If port 4173 is busy the server automatically tries the next port and prints the URL. The server binds to `127.0.0.1` only.

You can also open `public/index.html` directly to use the local tools; the AI copilot then requires a direct provider connection and may hit CORS restrictions, so running the server is recommended.

### AI copilot modes

- **Local science mode (default, no key):** answers use the deterministic engine — sequence summaries, primer candidates, guide shortlists, digest maps, protein read-outs and curated concept explanations. This works entirely offline.
- **Bring your own model:** open **AI settings** in the app and choose DeepSeek, OpenAI, OpenRouter, Ollama or a custom OpenAI-compatible endpoint. Enter a model and (for hosted providers) an API key. Keys are kept only in this browser's `localStorage` and relayed through the local server.
- **Server-side key:** set `DEEPSEEK_API_KEY` in the environment (or copy `.env.example` to `.env`) to use DeepSeek without entering a key in the browser. A key entered in the app overrides the server key.

On the static GitHub Pages demo there is no Helix server: deterministic tools and local science mode work normally, and BYOK model calls are attempted directly from the browser (some providers block cross-origin requests). Use `npm start` for the supported relay.

The copilot sends the current sequence/protein context to the configured provider. Do not paste patient-identifiable or regulated data.

## Scientific methods and limits

Helix is built for **research planning and education**, not clinical or diagnostic use. Each tool exposes its assumptions.

- **Tm:** SantaLucia (1998) unified nearest-neighbour parameters; defaults 50 mM Na⁺, 1.5 mM Mg²⁺, 0.2 mM dNTPs, 0.25 µM oligo. Mg²⁺ is folded into an equivalent monovalent concentration with the von Ahsen approximation.
- **Primer quality:** hairpin, self-dimer and cross-dimer calls are sequence heuristics, not full thermodynamic simulations. Specificity is checked only against the supplied template. Confirm with Primer-BLAST and a real PCR.
- **CRISPR:** guide scores prioritise GC balance and penalise homopolymers/TTTT and repeated PAM-proximal seeds *within the supplied sequence only*. They are not validated cleavage-efficiency or genome-wide off-target predictions. Check with CRISPOR and validate experimentally.
- **Protein:** pI assumes reduced cysteines and EMBOSS pKa values; mass uses average residue masses; hydropathy uses Kyte–Doolittle. PTMs, tags and disulfides can shift experimental values.
- **Digest:** 27 palindromic restriction enzymes with top-strand cut offsets. Gel migration is a log-size simulation; agarose percentage, topology, voltage and buffer are not modelled. Circular plasmids with no cut sites are not drawn as supercoiled DNA.
- **DNA molecular weight:** common sodium-salt approximation of 650 Da/bp. Nearest-neighbour Tm is shown for oligos ≤ 60 nt.

## Tests

```bash
npm test
```

21 engine tests cover sequence normalisation, translation and all six frames, ORF coordinates on both strands, digest fragments/circular topology, nearest-neighbour Tm, primer design and validation, guide coordinates for all three Cas systems, seed off-target proxy, and protein metrics. The test suite runs in Node without a browser.

Manual browser checks were also performed for every page, the local copilot, AI settings, pET-28a digest, and circular map mode. Live generative-model calls were not exercised here because no provider API key was available.

## Project structure

```text
Bioinformatics/
├── public/
│   ├── index.html
│   └── assets/
│       ├── app.js       # views, charts, copilot, settings
│       ├── engine.js    # dependency-free molecular biology engine
│       ├── styles.css   # responsive dark workbench UI
│       └── favicon.svg
├── tests/
│   └── engine.test.mjs  # Node test suite (21 tests)
├── docs/screenshots/    # verified UI captures
├── server.mjs           # static server + AI relay (Node built-ins only)
├── package.json
├── .env.example
└── PROJECT_STATUS.md
```

## Notes for reviewers

- No frameworks, no build step, no data leaves the browser unless a copilot model is configured.
- Sequence inputs accept raw text or FASTA; spaces, digits and FASTA headers are ignored.
- The bundled samples are real reference sequences (EGFP CDS, human preproinsulin CDS, hen egg-white lysozyme, a synthetic pET-28a-style MCS cassette, and a synthetic oligo). They are labelled as samples.
- Built as a portfolio demonstration; for production or regulated use, validate against reference tools and add independent test data.

## License

MIT © 2026 Abdul Qadeer Haider
