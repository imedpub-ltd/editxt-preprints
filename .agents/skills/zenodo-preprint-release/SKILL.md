---
name: zenodo-preprint-release
description: >-
  End-to-end autonomous pipeline for updating, compiling, verifying, and
  publishing new versions of EdiTXT preprints on Zenodo (preserving the
  Concept DOI). Use when the user asks to update, recompile, or release a
  new version of a manuscript in editxt-preprints.
---

# Zenodo Preprint New-Version Release Pipeline

Execute every step autonomously before asking the user for input. Pause
only at hard security boundaries (interactive OAuth/ORCID sign-in in the
browser pane or CAPTCHAs — never paste passwords into chat, prompts, or
tracked files, and never attempt to bypass anti-bot controls).

## 1. Synchronize Manuscript & Enforce Public-Private Boundary
1. Locate the manuscript folder under `editxt-preprints/manuscripts/<id>/`.
2. Update in lockstep:
   - Primary Markdown (`preprint_*.md`) and synced copy (`*_scientific_manuscript.md`).
   - LaTeX source (`manuscript_pdf/main.tex`) and `DOSSIER_README.md`.
   - `manuscript_metadata.json` (`version`, `updated_at`, `previous_zenodo_doi`, `public_dossier_release`).
   - `zenodo_description_v<X.Y>.html` for Zenodo record description.
3. Verify zero leakage of private branches, private commit hashes, or internal ADR IDs in public manuscript files.

## 2. Compile PDF Autonomously (XeLaTeX / Tectonic)
1. Check for `xelatex` or `tectonic`. If neither is installed locally, download the standalone **Tectonic** release binary into the session scratch directory instead of asking the user to install TeXLive/MiKTeX.
2. Ensure `main.tex` uses portable font fallbacks via `\IfFontExistsTF` (e.g., `Cascadia Mono` -> `Consolas`) and `\allowbreak` inside long monospace identifiers in narrow tables.
3. Compile `main.tex` with `--keep-intermediates --keep-logs`, verify exit code `0` and **zero `Overfull \hbox` or undefined reference warnings**, and copy `main.pdf` to `preprint_*_v<X.Y>.pdf`.
4. Run `python scripts/paperdraw/figcheck.py <figure.pdf> --json` on modified/new PDF figures (zero `ERROR`s for embedded fonts, min font size, and text collisions — see the `paperdraw-figures` skill).
5. Extract and inspect text from `preprint_*_v<X.Y>.pdf` with `pdfplumber` (verifying Unicode TCB blocks, clean spacing across slashes/commas/cells, and absence of stale version captions).

## 3. Pre-Freeze Peer-Review Coherence Gate
Before sealing a release or uploading to Zenodo, verify all six peer-review safeguards across Markdown, LaTeX, figures, and metadata in lockstep:
1. **Concise Abstract & Unified Framing:** Keep the Abstract around `200–250` words (no internal short git hashes, local `certificates/*.json` paths, or undefined enum tokens) and frame the Introduction around the unified study rather than an additive changelog.
2. **Figure, Decision Rule & Table Synchronization:** When adding or revising evaluated targets, regenerate figures (`.pdf`/`.png`), inspect rendered images via `read_file`, update the formal Decision Rule, ensure uniform `C_total` claim units across worked-evaluation tables and summary tables, and check identical `E_I` scores and verdicts everywhere.
3. **Secondary TCB Honesty:** Explicitly scope external Lean repositories (`disjoint` per-file builds) as inspected secondary evidence not locally recompiled under `leanchecker --fresh`, note unformalized prose-to-code bridges, and clarify static AST-only inspection whenever an external tarball ships without `lean-toolchain` or `lakefile`.
4. **Defined Constructs & No Internal Class Inventories:** Define any domain taxonomy or impact tier (e.g., `EFFECTIVE_GALACTIC`) inline prior to classification, replace informal gate-count jargon (`"8-gate protocol"`) with clear criteria labels, and exclude internal platform class names or capability counts from methodological body sections.
5. **Sampling & Cleanup Caveats:** If large build workspaces were reclaimed prior to manual validation sampling, disclose the unexecuted post-cleanup precision audit explicitly rather than estimating or inventing validation counts.
6. **Full File Parity:** Update `preprint_*.md`, `*_scientific_manuscript.md`, `manuscript_pdf/main.tex`, `DOSSIER_README.md`, `manuscript_metadata.json`, `zenodo_description_v<X.Y>.html`, and `scripts/verify_*.mjs` together in the same release cycle.

## 4. Verify Hygiene & Recalculate Merkle Receipt
1. Ensure verification scripts resolve paths relative to `import.meta.url` and normalize `\r\n` -> `\n` when hashing UTF-8 text artifacts so Windows `core.autocrlf` never causes false SHA-256 mismatches.
2. Run `node scripts/verify_alpoge_rh.mjs` (or the manuscript's verifier) and confirm `Title Hygiene: PASSED`, `Headings Hygiene: PASSED`, zero private leaks, and matching cryptographic certificate digests.

## 5. Publish New Version via Zenodo REST API (Same Concept DOI)
1. **Never** use `POST /api/deposit/depositions` for version updates (it mints a duplicate Concept DOI). Always run `scripts/zenodo-newversion.mjs` (`POST /api/deposit/depositions/<previous_id>/actions/newversion`), validating with `--dry-run` if needed.
2. **Autonomous REST API First (No Browser / No ORCID 2FA):** `scripts/zenodo-newversion.mjs` automatically loads `ZENODO_TOKEN` from the gitignored `.env` at the root of `editxt-preprints` and executes HTTPS requests via `curl --config -` (stdin config) to avoid Node `undici` Cloudflare WAF `403` rejections. Never log, echo, print, or commit `ZENODO_TOKEN`.
3. If `ZENODO_TOKEN` is missing or expired, obtain or sync the valid token strictly through authorized environment configuration rather than opening Zenodo/ORCID browser login flows. Only fall back to staging files in `<ArtifactDir>/browser_sandbox/uploads/` and invoking the `browser` subagent if no API credential path exists.

## 6. Seal Minted DOI & Push
1. Verify the newly minted record on Zenodo's public API (`GET https://zenodo.org/api/records/<new_id>`).
2. Update `manuscript_metadata.json` (`zenodo_doi`, `previous_zenodo_doi`, `is_published: true`, `permanent_doi_minted: true`, `status: "CERTIFIED_PREPRINT"`) and the verifier script, re-run the verifier to seal `merkle_receipt.json`, confirm `.env` is excluded from `git status` and staged diffs, and commit + push to `origin/main`.
