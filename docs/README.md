# RARE project website

Static, responsive project page for **Action-aware visual steering for world-action models**.

Public site: <https://tev-fbk.github.io/rare/> · Repository: <https://github.com/tev-fbk/rare>

Personal mirror: <https://gfmei.github.io/rare/> · Repository: <https://github.com/gfmei/rare>

## Preview

From the repository root:

```bash
python3 -m http.server 8765 --directory docs
```

Open <http://localhost:8765/>. No package installation, build, external fonts, analytics or CDN scripts are required. The paper PDF is downloaded only when opened.

## Publishing

GitHub Pages publishes `main` → `/docs` using its built-in branch deployment. In the repository's **Settings → Pages**, the publishing source is **Deploy from a branch**, with branch **main** and folder **/docs**. The `.nojekyll` file keeps the HTML, CSS, JavaScript and assets unchanged. No custom Actions workflow or additional token scope is needed. This follows the [official GitHub Pages publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Both repositories publish the same `main` branch and `/docs` directory. Keep future website updates synchronized by pushing the same commit to both repositories (organization mirror requested on 2 December 2026):

```bash
git push https://github.com/gfmei/rare.git main
git push https://github.com/tev-fbk/rare.git main
```

The organization URL is the canonical address and the project link embedded in the paper, as requested on 2 December 2026. Relative asset paths allow both sites to serve the same files.

All runtime asset paths are relative, so deployment under `/rare/` works without a build-time base path. To move the site, update the canonical URL, social preview URLs, and repository links in `index.html`.

## Editing

- Keep the original paper block diagram (`assets/figures/overview.webp`) visible on the website, with a full-size link. Do not replace it with a simplified flow or remove it when improving the explanation (author correction, 2 December 2026).
- Keep the website self-contained: explain the diagram's panels, inset, terms and notation in the surrounding prose. The `.method-guide` and `.method-inset` sections provide this explanation; references are for attribution, not a substitute for explanations.
- Use numbered inline citations linked to a References section following the author’s Fovea3D page (https://gfmei.github.io/fovea3d/): linked numbered titles, author/publication metadata, and a short explanation of each source’s role. Cite Efficient-WAM (`arXiv:2606.10040`, 2026) and RoboTwin 2.0 (`arXiv:2506.18088`, 2025) as arXiv preprints. Do not add a prose “References: see our paper, Section 3” paragraph.
- `index.html`: paper title, author order, affiliations, prose, result table, links and citation.
- `styles.css`: responsive layout and the paper's purple visual identity.
- `app.js`: result chart, task/budget/keyframe controls, per-task rollout takeaways, and BibTeX copy fallback. Each task must explain what the recorded comparison demonstrates. Scanning, microphone handover and bottle disposal show shared 60-token failures and 240-token successes; block sorting succeeds late (step 707, after the shown frames). Preserve the supplement’s caveat that the cup example’s 60-token outcomes reversed in the complete evaluation. Do not frame shared failures as evidence of improvement or infer causes from a few keyframes.
- `scenes.js`: six recorded visualization reruns, with checkpoint and outcome metadata.
- `assets/video/`: the author-provided 1080p60 explainer video, a poster frame, optional English WebVTT captions, and a separate `provenance.json`. The original MP4 is copied without re-encoding; its H.264/AAC streams and fast-start layout are preserved. Playback starts on request (`preload="none"`, no autoplay), with native controls and inline mobile playback. The original video already includes burned-in captions, so the optional browser caption track is off by default.
- `citation.bib`: downloadable preprint citation. Keep it synchronized with the citation displayed in `index.html`.
- `assets/rare-paper.pdf`: 22-page author preprint with supplement, compiled from the clean arXiv sources on 2 December 2026. Retained as an archived preview; the website Paper links and citation now point to https://arxiv.org/abs/2612.03768 (updated 3 December 2026).
- `assets/provenance.json`: original asset paths, SHA256 hashes, PDF page/image references and conversion details.
- The PDF title block includes the clickable contact email `gmei@fbk.eu` and project URL `https://tev-fbk.github.io/rare/`, synchronized with the Overleaf preprint.

## Research sources and distinctions

The source manuscript is the local `6a5754b400c83c7bb746dd2e` checkout. The website does not use the older SWAM README's v3 experiment table.

- Title and authors: `main.tex` and `authors.tex`. Affiliation 3 (Qinfeng Xiao) is Hong Kong Polytechnic University, corrected by the author on 1 December 2026; the webpage, logo and downloadable PDF use this correction.
- Method: `sec/0_abstract.tex`, `sec/1_intro.tex`, `sec/3_method.tex`.
- Matched results: `tables/robotwin.tex`. Website table and chart preserve the paper's displayed values; gains were computed before rounding.
- The 240-token RARE row uses `experiments/author_reported_240_131126.json`. Preserve its reported mean (85.0), rather than calculating additional precision from rounded clean/randomized rates. Do not assign historical rollout checkpoint identities to this aggregate row.
- Cost: `tables/efficiency.tex`. The FLOPs highlight is 5.8 / 1492.0 ≈ 0.4%, not a claim of zero latency overhead.
- Protocol: `sec/4_exps.tex`. All 50 tasks, both settings, 100 episodes per task/setting; no independent training-seed error bars.
- Rollouts: `figures/frames/scenes.json` and the six corresponding original PDFs. The viewer uses released 60-/240-token baselines, not the matched fine-tuning controls in the result chart. It includes both RARE successes and failures. These selected visualization reruns must not be used as benchmark results.
- Relevance: original `figures/relevance_panels.pdf`, pages 4, 5, 7, 8 and 13.
- Institution artwork: `figures/affiliations/`, with original source URLs recorded in the manuscript's `sources.json`. Logos retain their original colors and proportions; institution marks retain their owners' rights.

The export helper renders existing PDF artwork and losslessly extracts embedded RGB rollout frames. It performs no training, evaluation, synthetic data generation or research-image retouching. To refresh assets from the manuscript:

```bash
uv run --with pymupdf --with pillow python docs/tools/export_assets.py \
  --paper-dir /path/to/manuscript \
  --paper-pdf /path/to/compiled/arxiv.pdf
```

Changing a result in the manuscript also requires updating the HTML table and `app.js`; the asset exporter deliberately does not import experiment identities or invent missing results.
