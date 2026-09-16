# Issue #6 Specification Set Implementation Plan

> Execution: inline with the executing-plans workflow; the user explicitly requested execution after planning, without another approval gate.

**Goal:** Complete [Issue #6](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/6) with a bounded semantic correction, a minimal MVP transfer profile, versioned metadata, and a verified working-draft publication.

**Architecture:** Authoritative Markdown components retain independent versions. The new transfer profile specializes only the approved sales subset; Core v0.2 semantics and its 107 expectations remain intact. Generated JSON snapshots and PDF/TeX reading views identify committed inputs, classifications and evidence.

**Tech stack:** Python, JSON metadata in Markdown front matter, Pandoc, Tectonic, PowerShell 7; existing Python/JavaScript semantic models.

**Baseline:** `7a4fdad2097234d96c52abf80abd6463db4d2543`, clean local review-edition branch. Remote main is `ed6282bb25a548e36fc1126ab394768b646973f7`; retain the subsequent accepted editorial work rather than reverting to main. Issue #6 and #3/#4 were read live before edits; #6 has no comments.

## Classification and constraints

1. Internal contradiction correction.
2. Already accepted decision/requirement (DEC-0028/0029 and current sources).
3. Minimum new decision strictly necessary for #3.
4. Editorial/structural normalization.

No monolithic protocol version, economic policy change, production contracts, generalized gifts, inheritance, fiat or cross-chain work. No #3/#4 implementation checkbox becomes complete through this documentation work. The current repository already has a specification README and a display-unit clarification; normalize these instead of assuming they are missing.

## Task 1 — Semantic sources and identities

- [ ] `specification/commerce-adapter-v0.1.md` (1/4): replace the ambiguous B=100/S=1 example by explicit smallest-unit integers yielding D=0; retain a separately labelled decimal display table. Bump to 0.1-draft.5 and record an erratum without changing the formula.
- [ ] `specification/conformance/commerce-marketplace-plan.md` (1/4): CF-01 integer expectations 8/2/2/0; distinguish decimal display examples; CF-03 stays D=0. Keep all 43 planned IDs.
- [ ] `specification/mvp-transfer-profile-v0.1.md` (2/3): add 0.1-draft.1 candidate sales-only semantic profile. Bind profile/deployment identity, immutable issuance-time purchase record and fee commitment; authorize exact sale terms, parties, current epochs, nonce and deadline; make all owner-changing sale paths pass one atomic settlement boundary; specify unchanged runtime/epoch postconditions and unsupported paths.
- [ ] `DECISIONS.md` (3): DEC-0030 records the narrow new profile/record mapping, its authority under #6, and deferred wire/deployment choices.
- [ ] `specification/core-next-requirements.md` (2/4): 0.1-draft.4; explicitly partition accepted future requirements, reference design and unresolved questions. Preserve accepted requirements; make §4.1/4.2 conditional, informative design language.
- [ ] `specification/core-v0.2.md`, `specification/marketplace-profile-v0.1.md`, `NAMING.md` (4): metadata and protocol-maintainer identity; retain technical bodies and versions.
- [ ] `specification/document-lifecycle.md` (4): schema (ID/component/version/status/date/maintainer/supersedes/dependencies/role/conformance target), Draft/Review/Last Call/Final rules, substantive versus editorial changes and requirement-keyword mapping; no retroactive promotion.
- [ ] `specification/p0-review.md`, `specification/review-edition.md`, `specification/publication/review-introduction.md` (4): conspicuous historical labels while preserving old evidence and paths.
- [ ] `specification/README.md`, `README.md`, `DOCUMENTATION_MAP.md`, `specification/mvp-scope.md`, `specification/conformance/requirements-traceability.md` (2/4): classify all reader paths, update current versions and link the transfer mapping; MVP technical body remains unchanged.
- [ ] `specification/conformance/README.md`, `specification/conformance/run_conformance.py`, generated `REPORT.md` (4): Core semantic model validation naming; execution logic and vectors unchanged.

## Task 2 — Regression and metadata checks

- [ ] `specification/validation/commerce-arithmetic.json`, `tools/check_commerce_arithmetic.py` (1): independently specified integer vectors; reject fractional inputs; compare authoritative example tables and CF-01/03 with computed integers. Audit zero, cap, floor and large-integer cases. This is arithmetic evidence only.
- [ ] `tools/specification_metadata.py`, `tools/test_specification_tools.py` (4): parse/validate front matter, required schema/types/status, unique IDs, exact dependency versions, existing source paths and snapshot drift. Negative tests for fractional expectation, wrong dependency/version/status, missing metadata/source and artifact/provenance drift.
- [ ] `tools/check_docs.py` (4): retain exact Core/Naming/MVP bodies and model/vector protections. Replace Issue #5 wholesale block preservation with explicit scoped revision checks and metadata/arithmetic checks; only permit the report-title change in the runner.

## Task 3 — Publication

- [ ] `tools/build_specification_set.py`, `tools/specification-set.tex` (4): reuse the existing Pandoc assembly/layout support without replacing the old builder. Generate component metadata panels, date/versions cover, roles and source-pinned links; fail on missing glyphs/overflow.
- [ ] `specification/publication/working-draft-introduction.md`, `RELEASING.md` (4): authoritative sources versus generated reading view, metadata/snapshot commands, rebuild and full-page QA procedure. Explain old review publication is historical.
- [ ] `specification/specification-set.json`, `specification/publication/working-draft-manifest.json`, `specification/publication/ogop-technical-specification-set-working-draft-2026-09-16.pdf` and `.tex` (4): generated snapshot, source commit, per-component versions/roles/dependencies/hashes, evidence, toolchain and artifact hashes. Snapshot is not a protocol version.
- [ ] Existing whitepaper `.pdf`/`.tex`/`.docx` and `whitepaper/release-manifest.json` (4): rebuild using unchanged whitepaper sources/pipeline; verify all hashes.

## Task 4 — Final verification and review

- [ ] Run arithmetic regressions, metadata/tool negative tests, documentation link/anchor/citation checks, `build_vectors.py` (byte equality) and `run_conformance.py` (107 × 2 full outputs).
- [ ] Commit sources before provenance-pinned builds. Build and verify the new specification PDF and whitepaper release; render all final PDF pages and inspect them, fixing layout problems and rebuilding as needed.
- [ ] `specification/issue-6-review.md`: map A–J and every acceptance criterion to final files/evidence, PDF hashes and actual reviewed page ranges; record semantic decisions, limits and deferrals.
- [ ] Inspect final diff against baseline for unexpected policy, epoch, fee, rights or authority changes; run `git diff --check`, manifest checks and clean-status check.
- [ ] Logical commits: plan; semantic/docs; tools; generated artifacts and acceptance evidence. User requested commits, not remote publication or issue closure.

## Concrete verification commands

```powershell
& 'C:/ProgramData/Anaconda3/python.exe' tools/check_commerce_arithmetic.py
& 'C:/ProgramData/Anaconda3/python.exe' -m unittest discover -s tools -p 'test_specification_tools.py'
& 'C:/ProgramData/Anaconda3/python.exe' specification/conformance/build_vectors.py
& 'C:/ProgramData/Anaconda3/python.exe' specification/conformance/run_conformance.py
& 'C:/ProgramData/Anaconda3/python.exe' tools/check_docs.py
& 'C:/ProgramData/Anaconda3/python.exe' tools/build_specification_set.py build --tectonic 'C:/Users/GHOST_AKU/.codex/plugins/cache/openai-bundled/latex/0.2.6/bin/tectonic.exe'
& 'C:/ProgramData/Anaconda3/python.exe' tools/build_specification_set.py verify
pwsh -File tools/build_release.ps1 -Python 'C:/ProgramData/Anaconda3/python.exe' -Tectonic 'C:/Users/GHOST_AKU/.codex/plugins/cache/openai-bundled/latex/0.2.6/bin/tectonic.exe'
& 'C:/ProgramData/Anaconda3/python.exe' tools/release_manifest.py verify
git diff --check
```

Coverage self-review: tasks 1/2 cover A–H, tasks 2/3 cover I/J, task 4 checks all acceptance criteria. Concrete exact-byte wire choices remain #3 implementation work; the semantic mapping itself must be complete here. No unrelated policy choice is assumed.

## Evidence-driven plan refinement

Final PDF inspection found the unchanged whitepaper appendix still labels its current Commerce/Marketplace links as draft.3. Add `whitepaper/open-game-ownership-protocol-whitepaper.md` to category 4: update only those two navigation versions to Commerce draft.5 and Marketplace draft.4; preserve all substantive prose. Update `tools/release_manifest.py` to point current rebuild QA to the hash-bound Issue #6 report and label the prior report historical. Rebuild all whitepaper formats and visually compare every rendered page; inspect changed pages directly. This is consistency maintenance, not another whitepaper rewrite.

The installed Anaconda is Python 3.9.19, which cannot run the existing Path.write_text(newline=...) publication calls. Execution uses the installed Codex Python 3.12.14 runtime; RELEASING now requires Python 3.10+. No dependency downgrade or weakened check is used.
