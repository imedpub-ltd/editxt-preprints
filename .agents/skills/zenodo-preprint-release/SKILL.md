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
3. Compile `main.tex` with `--keep-intermediates`, verify exit code `0` and zero `Overfull \hbox` warnings on modified tables, and copy `main.pdf` to `preprint_*_v<X.Y>.pdf`.

## 3. Verify Hygiene & Recalculate Merkle Receipt
1. Ensure verification scripts resolve paths relative to `import.meta.url` and normalize `\r\n` -> `\n` when hashing UTF-8 text artifacts so Windows `core.autocrlf` never causes false SHA-256 mismatches.
2. Run `node scripts/verify_alpoge_rh.mjs` (or the manuscript's verifier) and confirm `Title Hygiene: PASSED`, `Headings Hygiene: PASSED`, and matching cryptographic certificate digests.

## 4. Publish New Version on Zenodo (Same Concept DOI)
1. **Never** use `POST /api/deposit/depositions` for version updates (it mints a duplicate Concept DOI). Always use `scripts/zenodo-newversion.mjs` (`POST /api/deposit/depositions/<previous_id>/actions/newversion`), validating first with `--dry-run`.
2. Load `ZENODO_TOKEN` in memory only (never echo, log, or commit it). If a local `.env` has multiple Zenodo keys, prefer `ZENODO_TOKEN` / the last active entry.
3. If Zenodo's WAF returns `403 Forbidden` on `/api/deposit/*` (common on GitHub Actions Azure runners and headless HTTP clients):
   - Stage all upload files (`preprint_*.md` and `preprint_*_v<X.Y>.pdf`) into `<ArtifactDir>/browser_sandbox/uploads/`.
   - Delegate immediately to the `browser` subagent (`Model: "flash"`) targeting `https://zenodo.org/records/<previous_id>` to click **New version**, replace files, fill metadata, and publish.
   - If the `browser` subagent pauses for interactive login (Zenodo/ORCID/GitHub OAuth), ask the user to sign in once in the open browser pane, then **re-stage `browser_sandbox/uploads/`** before sending `send_message` to resume publication.

## 5. Seal Minted DOI & Push
1. Once Zenodo mints the new version DOI (`10.5281/zenodo.<new_id>`), update `manuscript_metadata.json` (`zenodo_doi`, `is_published: true`, `permanent_doi_minted: true`, `status: "CERTIFIED_PREPRINT"`), update the verifier script, re-run it to seal `merkle_receipt.json`, and commit + push to `origin/main`.
