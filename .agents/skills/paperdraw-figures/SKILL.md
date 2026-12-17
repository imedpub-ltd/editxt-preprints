---
name: paperdraw-figures
description: >-
  Multi-variant figure and diagram workflow for EdiTXT LaTeX manuscripts. Use
  when designing, redrawing, refining, or auditing Figure 1 diagrams, multi-panel
  plots, or complex tables in editxt-preprints via parallel subagent artists,
  geometric PDF verification (figcheck.py), contact-sheet visual comparison
  (sheet.py), and Tectonic compilation.
---

# PaperDraw Figures for EdiTXT

Follow this workflow whenever a manuscript needs a new conceptual figure (e.g. Figure 1), an experiment figure, or a visual audit of an existing PDF figure. All helper scripts live in `scripts/paperdraw/` (adapted under Apache-2.0 from `xzx34/PaperDraw`) and respect EdiTXT's **Tier 1 / Tier 2 / Tier 3** boundary: automated checks verify print geometry; the human author selects the preferred visual variant.

## Privacy & Routing Guardrail
- Never send unpublished or private manuscripts to unapproved third-party endpoints.
- Run parallel figure variants using Antigravity `invoke_subagent` workers in the local workspace rather than external CLI wrappers.

## 1. Define the Display Brief & Slot Width
1. Identify the target manuscript folder under `manuscripts/<id>/manuscript_pdf/` and the LaTeX slot width in points (`1 mm = 2.8346 pt`):
   - Nature 1-col (`89 mm`) -> `252.28 pt`
   - Nature 2-col (`183 mm`) -> `518.74 pt`
   - Standard `\textwidth` (`165 mm` / `6.5 in`) -> `468.0 pt`
2. Read [STANDARDS.md](../../../scripts/paperdraw/STANDARDS.md) for typography, stroke floor (`>= 0.4 pt`), embedded fonts, and colorblind-safe rules.

## 2. Parallel Multi-Artist Generation (`invoke_subagent`)
1. Spawn **2 to 4 parallel subagents** (`invoke_subagent` with distinct `Role`s, e.g., `Figure Artist A`, `Figure Artist B`, `Figure Artist C`), giving each a lean context:
   - Only the relevant manuscript section/data, target slot width (`--width`), and output path (`scratch/variants/<fig>_vA.py` -> `.pdf` & `.png`).
   - Instruct each artist to render both vector `.pdf` (for LaTeX `\includegraphics`) and `.png` (for visual inspection), and to pass `figcheck.py` with `0` errors.
2. Wait for all artists to finish (no polling loop).

## 3. Tier 1 Geometric PDF Verification (`figcheck.py`)
Run `figcheck.py --json` on every candidate PDF:

```powershell
python scripts/paperdraw/figcheck.py <variant.pdf> --width <slot_pt> --json
```

Verify:
- `errorCount === 0` (`passed: true`): exact slot width (`±0.75 pt`), single page, all fonts embedded, no text `< 5.5 pt`, no text clipped by page edge, and no text-on-text collisions.
- Review any `WARN` items (Type 3 glyph programs, thin strokes `< 0.4 pt`, text over marks/lines).
- In `editxt-core`, these JSON reports can be passed directly into `PreSubmissionDeepReviewCapability` (`figurePdfReports`) as `TIER_1_DETERMINISTIC` checks.

## 4. Contact Sheet & Author Selection (`sheet.py` + `read_file`)
1. Combine passing variants into a single comparison sheet:

```powershell
python scripts/paperdraw/sheet.py grid <scratch/sheet.png> A=<vA.png> B=<vB.png> C=<vC.png>
```

2. Inspect `<scratch/sheet.png>` (and individual variants if needed) via `read_file`, then present the variants to the human author to pick one and request refinements.

## 5. Install, Recompile & Verify in Page (`tectonic`)
1. Copy the winning `.pdf` and `.png` into `manuscripts/<id>/manuscript_pdf/figures/`.
2. Compile `main.tex` with Tectonic (`--keep-intermediates --keep-logs`), confirm `0 Overfull \hbox` and `0` undefined references, and render the target page to PNG (`sheet.py pages main.pdf <out.png> --pages <N>`) to verify the figure in-flow via `read_file`.
