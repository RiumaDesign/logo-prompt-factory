# Logo Prompt Factory 10,000 — Dual Style Edition (Style 1 & Style 2)

A local-first brand identity prompt workspace and **10,000-prompt dual-style dataset** (`5,000` Vintage Badge & Emblem + `5,000` Minimalist Rusty Icon + Wordmark) designed for Flow AI generation through Adobe Illustrator vectorization and microstock publishing.

---

## 1. Dual Style System Overview (10,000 Prompts)

The combined dataset (`logo_prompt_database_combined_10000.csv`) brings together two distinct visual systems:

1. **Style 1: Vintage Rustic Badge & Emblem** (5,000 Prompts in `logo_prompt_database_5000.csv`)
   - Framed badge silhouettes (archtop, oval, hexagon, heraldic shield, diamond, notched plate) with center icon, banner ribbon, descriptor text, and bottom anchor (`ESTD`).
   - Print finishes: linocut relief, letterpress deboss, rubber stamp ink, and vintage squeegee screenprint.
2. **Style 2: Minimalist Rusty Icon + Wordmark (No Badge / Container)** (5,000 Prompts in `rusty_grunge_logo_prompt_database_5000.csv`)
   - **Standalone icon + exact wordmark (`COMPANY NAME`) only** — strictly no plaque, badge, shield, or outer frame.
   - Clean horizontal (left-right) or vertical (stacked) lockups with controlled distressed ink flecks contained inside the icon and letterforms for straightforward Adobe Illustrator tracing.

| Parameter | Style 1: Vintage Badge & Emblem | Style 2: Rusty Icon + Wordmark |
| :--- | :--- | :--- |
| **Silhouette Construction** | Framed badge/emblem contours | **Unframed** (no plaque/shield/crest) |
| **Design Elements** | Center icon + ribbon banner + top/bottom text | **1 standalone icon + wordmark only** |
| **Layout** | Symmetric badge / layered emblem | Horizontal (left-right) or vertical (stacked) |
| **Texture Finish** | Linocut block print, screenprint, letterpress bite | Subtle distressed ink flecks inside symbol & type |
| **Negative Prompt** | Excludes 3D bevels, gradients, chrome, photorealism | Excludes badges, plaques, shields, ribbons, frames |
| **Dataset Size** | 5,000 prompts | 5,000 prompts |

---

## 2. Included Datasets & Scripts

### Datasets
- **Combined Master Database (10,000 prompts):** [logo_prompt_database_combined_10000.csv](./logo_prompt_database_combined_10000.csv) — merges all 5,000 Style 1 and 5,000 enriched Style 2 prompts.
- **Style 1 Database (5,000 prompts):** [logo_prompt_database_5000.csv](./logo_prompt_database_5000.csv) — Vintage Badge & Emblem prompts.
- **Style 2 Database (5,000 prompts):** [rusty_grunge_logo_prompt_database_5000.csv](./rusty_grunge_logo_prompt_database_5000.csv) — Standalone Rusty Icon + Wordmark prompts enriched with `COMPANY NAME` placeholders and microstock SEO metadata.
- **Sample Batch (500 prompts):** [batch_01_first_500.csv](./batch_01_first_500.csv) — first 500 records for quick testing.

### Scripts & Web App
- **`server.js`**: Zero-dependency Node.js static file server serving the local workspace on `http://localhost:8000` with MIME types for HTML, CSS, JS, and CSV datasets.
- **`app.js` / `index.html` / `style.css`**: Browser workspace featuring dataset switching (`10,000 Combined`, `5,000 Style 2`, `5,000 Style 1`), search, multi-facet filtering (industry, batch, style family, palette, curation status), IndexedDB local persistence, sub-batch prompt copying, and Microstock CSV export (`Filename, Title, Title_Short_Adobe, Description, Keywords, Category`).
- **`generate_database.js`**: Deterministic Node.js generator producing the 5,000-record Style 1 / dual-style base CSV (`logo_prompt_database_5000.csv`) and `batch_01_first_500.csv`.
- **`enrich_and_combine.js`**: Node.js pipeline that standardizes Style 2 brand placeholders to `COMPANY NAME`, generates Shutterstock/Freepik titles, `<= 70`-char Adobe Stock short titles, prioritized keyword lists, and combines `logo_prompt_database_5000.csv` + `rusty_grunge_logo_prompt_database_5000.csv` into `logo_prompt_database_combined_10000.csv`.
- **`start_app.bat`**: Windows launcher that opens `http://localhost:8000` and starts `node server.js`.

---

## 3. Running Locally

Requires Node.js (no external npm packages required).

```bash
# Start the local web server on http://localhost:8000
node server.js
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

### Regenerating or Re-combining Datasets

```bash
# Regenerate base 5,000-prompt CSV and Batch 01
node generate_database.js

# Enrich Style 2 metadata and rebuild the 10,000-prompt combined CSV
node enrich_and_combine.js
```

---

## 4. Microstock SEO Metadata Export

Each record includes commercial microstock metadata tailored to its style family:

- **Full Title (Shutterstock / Freepik):** `Rustic [Industry] Logo Badge, ...` / `Rusty Grunge [Industry] Logo, Standalone [Symbol] Icon and Wordmark Vector`
- **Short Title (Adobe Stock $\le$ 70 chars):** Automatically truncated/formatted to fit the 70-character limit.
- **Prioritized Keywords:** Up to 45 deduplicated industry and style keywords ordered with top search terms first.
- **CSV Export:** Use **Export Microstock CSV** in the web UI to export ready-to-upload metadata sheets.

---

## License

This project is licensed under the MIT License — see [LICENSE](./LICENSE) for details.
