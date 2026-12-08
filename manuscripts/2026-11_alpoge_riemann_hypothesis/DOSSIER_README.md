# Riemann & Generalized Riemann Hypothesis: Independent Epistemic Verification Dossier

[![Public Audit Dossier](https://img.shields.io/badge/Dossier-Public%20Evidence%20%26%20Certificates-0969da)](manuscript/preprint_rh_grh_epistemic_audit.md)
[![Audited by CoResearcher](https://img.shields.io/badge/Audited%20with-CoResearcher-1f883d)](https://github.com/Fundacion-de-Neurociencias/coresearcher)
[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](LICENSE)

This repository publishes the complete **verification evidence, cryptographic certificates, axiom traces, topological dependency cartography, and comparative forensic inventories** generated during our independent audit of two November 20, 2026 proof claims targeting the Riemann Hypothesis (RH) and Generalized Riemann Hypothesis (GRH):

1. **Levent Alpöge (+ Claude AI):** `175,187`-file Lean 4 formalization ([alpo.ge](https://alpo.ge/)).
2. **Alessandro Maria Masullo:** `940`-page informal human manuscript ([Ravi Vakil announcement](https://math216.wordpress.com/2026/11/20/hurried-announcement-alessandro-masullo-grh/)).

> [!IMPORTANT]
> **What This Repository Contains — And How To Replicate Automated Audits**
> This public dossier provides **all primary evidence records, logical verification criteria, and reproducible certificates** so any mathematician or reviewer can independently audit every claim and rerun standard Lean 4 (`v4.33.1`) commands.  
> The automated multi-gate auditing platform behind these evaluations is **CoResearcher**, maintained by Fundación de Neurociencias:  
> 👉 **[Explore CoResearcher → https://github.com/Fundacion-de-Neurociencias/coresearcher](https://github.com/Fundacion-de-Neurociencias/coresearcher)**

---

## Executive Summary of Verified Findings

| Target | Scale & Form | Kernel Compilation (`v4.33.1`) | Static Soundness | Structural / Logical Completeness | Epistemic Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Alpöge RH / Dirichlet GRH (Nov 20, 2026)** | `175,187` `.lean` files (`17.37M` lines); verbatim `28`-line external TCB | **`lake build Main` `exit_code=0`** (`127,812s`) + **`leanchecker --fresh Main` `exit_code=0`** (`26,898s`) + **`lean4lean` `175,187/175,187` `0` failures** (`204,972.82s`, `1,927,488` decls, trusting precomp. `Mathlib`) on Apple M4 Max 64 GB | **0** `sorry`/`axiom`/`native_decide`/`unsafe`; `#print axioms` = `[propext, Classical.choice, Quot.sound]` | Canonical `Mathlib` `RiemannHypothesis` & `DirichletCharacter.LFunction`; ERH unformalized in note | **`VALID_OPAQUE`** (`Epistemia Risk: 0.2450` on 5 theorems; `SUSPEND_JUDGMENT` on ERH prose, `0.4075`) |
| **Alpöge Number-Theory Drop (Dec 7, 2026)** | `41` `.lean` files (`7,424` lines, `1,162` decls; `69,913` B, `SHA-256 8320c39d...`) | **`0.0%`** proof bodies compiled (`41` `sorry`, `ALL_PROOF_BODIES_SORRY`) | `0` custom axioms / `0` meta fails / `361` syntactic review sites (`0` in Dedekind/ERH); fails `0-sorry` gate | `AbcInequalityRationals`: `tower 3 (12 * n + 90)` $\to$ `EFFECTIVE_GALACTIC` (`breaks_deployed_cryptography = false`) | **`SUSPEND_JUDGMENT`** (`STATEMENT_SKELETON_ONLY_SORRY`; commits `5108ccc` & `392f476`) |
| **Masullo Hecke GRH (Nov 20 $\to$ Dec 7, 2026)** | `940`-page PDF (`6.76 MB`) + external Lean 4 audits (`leochlon/music-of-the-primes-lean`, `mccorvie/riemann-masullo`) | Hassana Labs: `531` disjoint files (`1,393/1,506` decls), `44` issues (`23` new); community: `~293` refuted statements | `DISJOINT_PER_FILE_BUILDS_ONLY`; conditional Hecke/Hadamard/$PA(h)=RWR$ & cached receipts caveats | Empty Ch. 13 (`19` `??` refs) + `BoundaryFreeTraceRepairD.remainder_independent_iff_critical_line` (circularity) | **`REFUTED_STRUCTURAL_CIRCULARITY`** (upgraded from `SUSPEND_JUDGMENT`, `Epistemia Risk: 0.850`) |

---

## Dossier Contents & Verifiable Artifacts

- **[Preprint Manuscript](manuscript/preprint_rh_grh_epistemic_audit.md)** — Full scientific manuscript formatted for archival dissemination (EdiTXT / Zenodo).
- **[Epistemic Verification Protocol](reports/epistemic_verification_protocol.md)** — Exact logical specification of the **8 sequential verification gates** and **Contestability Cards** explaining *what* each gate proves without leaking proprietary tooling internals.
- **[Mathematical Architecture Primer ("Chapter 0")](reports/mathematical_architecture_primer.md)** — Accessible mathematical exposition combining `remark.pdf` with dependency cartography across `ReciprocityTheory` (`UniformisationConclusion`, fan-in `2,390`) and the 6 real proof motifs (`15,750` unitary theta-lift modules, `109,260` Galois modularity modules, etc.).
- **[Comparative Forensic Audit: Alpöge vs. Masullo](reports/comparative_audit_alpoge_vs_masullo.md)** — Side-by-side empirical breakdown with exact page/section citations.
- **[December 2026 Addendum Report](reports/december_2026_addendum_alpoge_and_masullo.md)** — Postscript audit of Alpöge's Dec 7 `41`-file `sorry` announcement, bit-exact `statements_only.tar.gz` blueprint/cryptographic impact audit, and Masullo's mechanical circularity corroboration (`commits 5108ccc & 392f476`).
- **[Interactive Epistemic Spine Explorer](visualizations/epistemic_spine_explorer.html)** — Standalone D3 visualization of the 43-stratum DAG, 11 libraries, bottlenecks, and 6 barrier-breaking motifs.
- **[Certificates & Logs](certificates/)**:
  - [alpoge_rh_kernel_certificate.json](certificates/alpoge_rh_kernel_certificate.json) — Apple M4 Max compilation metrics, SHA-256 digests, and transparent verification limits.
  - [alpoge_rh_axioms.log](certificates/alpoge_rh_axioms.log) — Raw `#print axioms` trace (`SHA-256: 590d5252...`).
  - [alpoge_rh_leanchecker_fresh.log](certificates/alpoge_rh_leanchecker_fresh.log) — Verbatim `lake env leanchecker --fresh Main` transitive replay log (`26,898s`, `exit_code=0`, `SHA-256: ff8ea3d0...`).
  - [lean4lean_summary.json](certificates/lean4lean_summary.json) — Full-archive bounded-RAM `lean4lean@67f63b0c` verification receipt (`175,187/175,187` modules, `1,927,488` decls, `0` failures, `204,972.82s`, `SHA-256: 2a127531...`).
  - [alpoge_static_soundness_summary.json](certificates/alpoge_static_soundness_summary.json) — Full 175,187-file AST/soundness & statement-fidelity audit.
  - [alpoge_epistemic_spine_summary.json](certificates/alpoge_epistemic_spine_summary.json) — Stratified library counts, top-15 pivot modules, and 6 real barrier motifs.
  - [masullo_forensic_summary.json](certificates/masullo_forensic_summary.json) — Verbatim page/section gap audit of the 940-page PDF.
  - [comparative_epistemic_verdicts.json](certificates/comparative_epistemic_verdicts.json) — Trust Ladder rungs, Epistemia risk states, and Contestability Cards.
  - [phase2_prose_reconstruction_cross_audit.json](certificates/phase2_prose_reconstruction_cross_audit.json) — Empirical Phase 2 cross-audit of a community prose reconstruction (`148` passage-ledger rows, `12/453` total and `8/345` proof-bearing statement links, `12/12` residual packages, `29` omissions, `0/20` reconciled `V1..V20` boundary items, and topological convergence against our Phase 1 spine).
  - [december_2026_addendum_verdicts.json](certificates/december_2026_addendum_verdicts.json) — Sealed December 2026 addendum certificate (`commit 5108ccc`, SHA-256 `11754462...`): Alpöge Dec 7 `41`-file `sorry` drop (`SUSPEND_JUDGMENT` / `STATEMENT_SKELETON_ONLY_SORRY`) and Masullo mechanical circularity verdict (`REFUTED_STRUCTURAL_CIRCULARITY`).
  - [alpoge_dec7_statements_blueprint_audit.json](certificates/alpoge_dec7_statements_blueprint_audit.json) — Bit-exact empirical audit of `https://alpo.ge/statements_only.tar.gz` (`69,913` B, SHA-256 `8320c39d...`, `41` files / `7,424` lines / `1,162` decls / `361` syntactic review sites) and `EFFECTIVE_GALACTIC` cryptographic assessment (`tower 3 (12 * n + 90)`, commit `392f476`, SHA-256 `519baf5a...` [Unix LF line-ending normalized `aa36c52a...`]).
- **[SHA256SUMS.txt](SHA256SUMS.txt)** — Cryptographic checksum manifest covering every file in this dossier.

---

## Honest Limits & Open Escalation Gates

We explicitly preserve epistemic humility where computational boundaries and kernel lineage distinctions remain open:
1. **Lean `v4.33.1` Compilation & Transitive `--fresh` Replay (Completed):** Clean `lake build Main` (`127,812s`, `exit_code = 0`), `#print axioms`, and full transitive `lake env leanchecker --fresh Main` replay from `mkEmptyEnvironment` (`26,898s` / `7 h 28 min 18 s`, `exit_code = 0`, `SHA-256: ff8ea3d0...`) confirm type-theoretic soundness and rule out `.olean` corruption or environment hacking under the reference Lean C++ kernel.
2. **Bounded-RAM `lean4lean` Module Replay (Full Archive Verified — `175,187 / 175,187`):** Using unmodified `digama0/lean4lean@67f63b0c` (`Lean4Lean.Replay.replayFromImports`, 3 workers × 10-module chunks) directly on `.olean` binaries bypasses the externally measured ~`61.57 GB` export wall (`~15.47 GB` combined RSS, `88%` free system memory). Completed `2026-11-26T08:18:04Z` in `204,972.82s` (`56 h 56 min 13 s`): **`175,187 / 175,187`** modules (`100%`) and **`1,927,488`** declarations passed with **`0` failures** (`175,170` default fuel + `17` elevated-fuel modules: `5` `Formalism` `decide +kernel` + `12` `Development.AbelianVarietyTheory` units, enumerated in full in the `v1.8` manuscript; `certificates/lean4lean_summary.json` SHA-256 `2a127531...`). **Remaining boundaries:** per-module `replayFromImports` trusts precompiled `Mathlib` `.olean` artifacts and batch `.olean` boundaries (complemented by empty-env `leanchecker --fresh`), and `lean4lean` shares C++ kernel design lineage rather than clean-room Rust/C reimplementations.
3. **Clean-Room Flat-Export Checkers (`nanoda` / `con-leche`):** Independent clean-room replay remains open locally on `64 GB` RAM because single-threaded monolithic NDJSON export (`~61.57 GB` full archive) stalled at `46.47 GB` and full flat replay requires high-memory cluster hardware (`82.6–98.8 GiB`+ peak RAM).
4. **Transitive Import-Closure & Secondary Audit Boundaries (`v1.8`):** Automated ingestion explicitly distinguishes transitively closed Lean projects (`TRANSITIVE_PROJECT_CLOSED`, as in Alpöge's `Main.lean` cone) from standalone per-file builds with potential duplicate definitions (`DISJOINT_PER_FILE_BUILDS_ONLY`, the pattern observed in `leochlon/music-of-the-primes-lean`), paired with formal debate arbitration, reverse-equivalence checking, finite-rank Lean ladders, structured manuscript defect ledgers, and asymptotic bound classification (`EFFECTIVE_GALACTIC` for `tower 3 (12 * n + 90)`). Both `leochlon/music-of-the-primes-lean` and `mccorvie/riemann-masullo` are cited as inspected secondary Lean 4 audit evidence not locally recompiled under `leanchecker --fresh`, and `https://alpo.ge/statements_only.tar.gz` underwent static AST/lexical audit only because it ships without `lean-toolchain` or `lakefile`.

---

## Independent Verification Instructions

Anyone can verify checksum integrity locally:

```bash
sha256sum -c SHA256SUMS.txt
```

And independently re-run Lean 4 compilation on the original archive (`SHA-256: 9631b4f020199e580ba86178cb56c6e9b09f690c2369a80dc4334aa93f49c7fc`):

```bash
lake exe cache get
lake build Main
```

To run automated multi-gate scientific claims audits, manuscript gap forensics, statement-fidelity checks, and Epistemia/Contestability governance on your own proofs or preprints, visit **[CoResearcher](https://github.com/Fundacion-de-Neurociencias/coresearcher)**.
