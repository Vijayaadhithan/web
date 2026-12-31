# Vijayaadhithan Tamilselvan — Portfolio

Professional portfolio covering enterprise AI engineering, hybrid search, conversational commerce, data systems, and research. Built with semantic HTML, modular CSS, and lightweight vanilla JavaScript—no framework runtime or bundler dependencies required.

## Local preview

Rebuild the content-versioned stylesheet bundle and serve locally:

```sh
python3 scripts/build-assets.py
python3 -m http.server 4173 --bind 127.0.0.1
```

Visit `http://127.0.0.1:4173`. Relative paths support both local previews and GitHub Pages project hosting at `/web/`.

## Structure

- `index.html`: positioning, Accenture impact visuals, experience, interactive project previews (Querix query-routing simulator & stateful commerce walkthrough), research, skills, and contact.
- `work/enterprise-ai.html`: Accenture engineering breakdown, component ownership, and reported outcomes.
- `work/querix-search.html`: catalog ETL, interactive query-routing diagram, hybrid retrieval, and architecture docs.
- `work/conversational-commerce.html`: DuckDB catalog ETL, persistent multi-turn shopping state demo, PostgreSQL + Qdrant retrieval.
- `work/doorstep.html`: shared web and native Android marketplace architecture and screenshots.
- `work/twitch-sustainability.html`: Uppsala University master's thesis, experimental setup, and statistical analysis.
- `work/swedish-htr.html`: Laypa + Loghi historical manuscript HTR pipeline and contextualized CER/WER evaluation.
- `work/staffing-assistant.html`: multi-agent RAG staffing prototype with FAISS and `bge-reranker-large`.
- `assets/css/main.css` + `assets/css/portfolio.css`: source stylesheets bundled into `assets/css/site.css` by `scripts/build-assets.py`.
- `assets/js/main.js`: accessible navigation, scroll tracking, staggered entrance and metric count-up, interactive Querix and Commerce simulators, one-click email copy, and motion pause controls.
- `images/`: optimized portrait, cropped application screenshots, thesis cover, OG preview (`og-professional.png`), and SVG favicon.
- `documents/`: canonical résumé (`Vjaadhi_Resume_1.pdf`) and thesis (`Thesis.pdf`).
- `sitemap.xml`: public URLs for search indexing.

## Evidence & factual boundaries

- Source identification is explicitly separate from the downstream retrieval agent.
- The reported 40% reduction concerns candidate projects per claim, not a measured 40% token reduction.
- The ontology's reported 3% accuracy improvement is not characterized as percentage points; its baseline and metric definition were not supplied.
- Accenture metrics reflect reported outcomes: average matching accuracy from 40% to over 80% (93% peak), 85% binning coverage, 10,000+ claims per run, 25% lower batch-processing time, and missed projects reduced from 500/week to fewer than 10/week.
- HTR metrics include experimental context and both CER (2.56%) and WER (44.59%).
- Conversational Commerce walkthroughs are illustrative, make no live AI requests, and preserve historical-price and private-access boundaries.
- Motion respects `prefers-reduced-motion`, pauses continuous animations offscreen and in background tabs, and provides a session-persistent pause toggle in the footer.
