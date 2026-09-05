# OGOP by OGO Whitepaper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a researched, reproducible Open Game Ownership Protocol whitepaper package by Open Gaming Oasis, containing canonical Markdown, BibTeX, LaTeX, a verified PDF, a verified DOCX, diagrams, and source notes.

**Architecture:** Author one citation-bearing Markdown manuscript as the canonical text. Generate diagrams with a small deterministic Python renderer, use Pandoc to transform the manuscript into LaTeX and DOCX, compile LaTeX through the bundled LaTeX plugin, and verify both final formats through page rendering and structural checks.

**Tech Stack:** Markdown, BibTeX, Pandoc, LaTeX/Tectonic, bundled Python with Pillow and python-docx, LibreOffice-based DOCX renderer, Poppler.

**Spec:** `projects/open-game-ownership-protocol/design/2026-09-03-whitepaper-design.md`

## Global Constraints

- The subproject remains under `projects/open-game-ownership-protocol/` and does not change the existing personal ERC-20 project status or task queue.
- The protocol has four layers: digital-use-rights kernel; player identity and rights; commerce, tax, and transfer; open ecosystem.
- Ethereum/EVM is the v0.1 reference profile, while protocol semantics remain separable from one chain implementation.
- Biometrics only unlock local keys; biometric data never becomes key material and never leaves the device.
- The paper must disclose that offline continuity, immediate post-transfer revocation, and absence of device control cannot all be absolute.
- The paper must distinguish NFT control, contractual license rights, copyright ownership, and ownership of a software copy.
- No token sale, fundraising, investment return, mainnet deployment, or claim of uncrackable DRM is in scope.
- Final PDF and DOCX require full-page rendering inspection before delivery.

---

### Task 1: Evidence Ledger and Citation Database

**Files:**
- Create: `projects/open-game-ownership-protocol/whitepaper/sources.md`
- Create: `projects/open-game-ownership-protocol/whitepaper/references.bib`

**Interfaces:**
- Consumes: the source classes and legal boundaries in the approved design spec.
- Produces: stable BibTeX keys referenced by the manuscript and a human-readable claim-to-source ledger.

- [ ] **Step 1: Record the evidence set**

Create `sources.md` with one entry per source containing title, issuer or author, date, URL, supported claim, and limitations. Include Ethereum standards, W3C WebAuthn, U.S. and EU primary legal materials, OECD VAT/GST guidance, the peer-reviewed Denuvo revenue study, and dated official platform/infrastructure pricing examples.

- [ ] **Step 2: Create exact BibTeX records**

Create `references.bib` with citation keys used by the manuscript, including `erc721`, `erc1155`, `eip712`, `erc1271`, `erc4337`, `webauthn3`, `usedsoft2012`, `vernor2010`, `redigi2018`, `usco2016`, `eu2019digitalcontent`, `eu2026games`, `usco2024dmca`, `volckmann2025`, `oecd2017vat`, `itchpayments2026`, `epicdistribution2026`, and `cloudflarer22026`.

- [ ] **Step 3: Validate the bibliography**

Run:

```powershell
& 'C:\ProgramData\Anaconda3\Scripts\pandoc.exe' --citeproc --bibliography 'projects/open-game-ownership-protocol/whitepaper/references.bib' -f markdown -t plain 'projects/open-game-ownership-protocol/whitepaper/citation-smoke.md'
```

Expected: exit code 0 and no missing-citation warnings. Remove the smoke file after validation.

- [ ] **Step 4: Commit the evidence set**

```powershell
git add -- projects/open-game-ownership-protocol/whitepaper/sources.md projects/open-game-ownership-protocol/whitepaper/references.bib
git commit -m 'docs: 建立 OGOP 证据库 / build OGOP evidence base'
```

### Task 2: Canonical Manuscript and Diagrams

**Files:**
- Create: `projects/open-game-ownership-protocol/README.md`
- Create: `projects/open-game-ownership-protocol/.gitignore`
- Create: `projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.md`
- Create: `projects/open-game-ownership-protocol/tools/render_diagrams.py`
- Generate: `projects/open-game-ownership-protocol/whitepaper/assets/four-layer-architecture.png`
- Generate: `projects/open-game-ownership-protocol/whitepaper/assets/activation-flow.png`
- Generate: `projects/open-game-ownership-protocol/whitepaper/assets/offline-transfer-tradeoff.png`

**Interfaces:**
- Consumes: BibTeX keys from Task 1 and the four-layer state model from the design spec.
- Produces: the complete canonical manuscript and reusable 300-DPI raster diagrams for both output formats.

- [ ] **Step 1: Write the complete manuscript**

Write all fifteen sections listed in the design spec. Include formal definitions, lifecycle pseudocode, the signed activation message, local capability schema, transfer convergence, threat model, unit-economics equations, legal limitations, and an incremental adoption path. Use Pandoc citations such as `[@erc721]` and do not leave citation placeholders.

- [ ] **Step 2: Implement deterministic diagrams**

Use bundled Python and Pillow to render three diagrams at 300 DPI. Use a restrained monochrome academic style with one teal accent, embedded Chinese-capable fonts, generous margins, and captions supplied by the manuscript.

- [ ] **Step 3: Generate and inspect diagrams**

Run:

```powershell
& 'C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' 'projects/open-game-ownership-protocol/tools/render_diagrams.py'
```

Expected: three non-empty PNG files with dimensions at least 1800 by 1000 pixels. Inspect all three images visually.

- [ ] **Step 4: Validate manuscript structure and citations**

Run:

```powershell
rg -n '^#|^##|\[@' 'projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.md'
rg -n 'T[B]D|T[O]DO|PLACEH[O]LDER|\?\?\?' 'projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.md'
```

Expected: all required sections and citation keys are present; the placeholder scan returns no matches.

- [ ] **Step 5: Commit the manuscript**

```powershell
git add -- projects/open-game-ownership-protocol/README.md projects/open-game-ownership-protocol/.gitignore projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.md projects/open-game-ownership-protocol/whitepaper/assets projects/open-game-ownership-protocol/tools/render_diagrams.py
git commit -m 'docs: 撰写 OGOP 白皮书正文 / author OGOP whitepaper manuscript'
```

### Task 3: LaTeX and PDF Production

**Files:**
- Create: `projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.tex`
- Create: `projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.pdf`
- Create: `projects/open-game-ownership-protocol/whitepaper/pandoc-latex-template.tex`
- Generate for QA only: `projects/open-game-ownership-protocol/tmp/pdf-pages/page-*.png`

**Interfaces:**
- Consumes: the canonical Markdown, BibTeX, and diagrams from Tasks 1-2.
- Produces: reproducible LaTeX and the final typeset PDF.

- [ ] **Step 1: Mark the PDF artifact operation**

Run exactly once immediately before authoring the PDF pipeline:

```powershell
& 'C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' 'C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\container_tools\mark_artifact_operation_started.mjs' --operation-kind create --expected-output-count 1 --output-format pdf
```

Expected: exit code 0.

- [ ] **Step 2: Create the LaTeX template and source**

Create a XeTeX-compatible Pandoc template with A4 geometry, Chinese fonts, hyperref, microtype-safe settings, styled code blocks, restrained headings, figure captions, page numbers, and title metadata. Generate the `.tex` with:

```powershell
& 'C:\ProgramData\Anaconda3\Scripts\pandoc.exe' 'projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.md' --from markdown --to latex --standalone --citeproc --bibliography 'projects/open-game-ownership-protocol/whitepaper/references.bib' --template 'projects/open-game-ownership-protocol/whitepaper/pandoc-latex-template.tex' --resource-path 'projects/open-game-ownership-protocol/whitepaper' --output 'projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.tex'
```

- [ ] **Step 3: Compile through the LaTeX plugin**

Run:

```powershell
& 'C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' 'C:\Users\GHOST_AKU\.codex\plugins\cache\openai-bundled\latex\0.2.6\scripts\compile_latex.py' 'E:\project\crypto-aku\projects\open-game-ownership-protocol\whitepaper\open-game-ownership-protocol-whitepaper.tex' --output-directory 'E:\project\crypto-aku\projects\open-game-ownership-protocol\whitepaper'
```

Expected: exit code 0 and a non-empty final PDF.

- [ ] **Step 4: Run structural PDF checks**

Run `pdfinfo` and `pdftotext` from the bundled Poppler directory. Require a valid page count, A4 pages, non-empty extracted text, presence of the title and bibliography, and absence of unfinished markers, raw citation keys, or Pandoc warnings in the document text.

- [ ] **Step 5: Render and inspect every PDF page**

Render at 150 DPI with bundled `pdftoppm` into `projects/open-game-ownership-protocol/tmp/pdf-pages/`. Inspect every page for clipping, overlap, missing Chinese glyphs, poor figure scaling, broken URLs, widows/orphans that materially harm reading, and bibliography defects. Correct observed issues and rerun Steps 2-5 once per correction batch.

- [ ] **Step 6: Commit the verified PDF pipeline**

```powershell
git add -- projects/open-game-ownership-protocol/whitepaper/pandoc-latex-template.tex projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.tex projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.pdf
git commit -m 'docs: 生成并验证 OGOP PDF / produce and verify OGOP PDF'
```

### Task 4: DOCX Production and Verification

**Files:**
- Create: `projects/open-game-ownership-protocol/tools/style_docx.py`
- Create: `projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.docx`
- Generate for QA only: `projects/open-game-ownership-protocol/tmp/docx-pages/page-*.png`

**Interfaces:**
- Consumes: the same canonical Markdown, BibTeX, and diagrams used for the PDF.
- Produces: a visually aligned, editable Word version with the same substantive content and citations.

- [ ] **Step 1: Mark the DOCX artifact operation**

Run exactly once immediately before authoring the DOCX pipeline:

```powershell
& 'C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' 'C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\container_tools\mark_artifact_operation_started.mjs' --operation-kind create --expected-output-count 1 --output-format docx
```

Expected: exit code 0.

- [ ] **Step 2: Generate DOCX from the canonical manuscript**

Run Pandoc with `--citeproc`, `references.bib`, the whitepaper resource path, automatic heading numbering, and a generated table of contents. Output the final path directly.

- [ ] **Step 3: Apply deterministic Word styling**

Use bundled Python and `python-docx` in `style_docx.py` to apply A4 margins, Chinese and Latin fonts, heading hierarchy, caption styles, code-block shading, table header repetition, page-number footer, and restrained teal accents without changing substantive text.

- [ ] **Step 4: Render and inspect every DOCX page**

Use the packaged renderer:

```powershell
& 'C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' 'C:\Users\GHOST_AKU\.codex\plugins\cache\openai-primary-runtime\documents\26.826.12353\skills\documents\render_docx.py' 'E:\project\crypto-aku\projects\open-game-ownership-protocol\whitepaper\open-game-ownership-protocol-whitepaper.docx' --output_dir 'E:\project\crypto-aku\projects\open-game-ownership-protocol\tmp\docx-pages' --emit_pdf
```

Expected: one PNG for every page and a non-empty diagnostic PDF. Inspect every page at 100% for missing glyphs, clipping, poor page breaks, broken tables, malformed code blocks, figure scaling, headers, and footers. Correct observed issues and rerun Steps 2-4.

- [ ] **Step 5: Run DOCX structural audits**

Run `style_lint.py`, `heading_audit.py`, `images_audit.py`, and `a11y_audit.py` from the Documents skill package. Require no critical structural defects and no missing figure alt text.

- [ ] **Step 6: Commit the verified DOCX**

```powershell
git add -- projects/open-game-ownership-protocol/tools/style_docx.py projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.docx
git commit -m 'docs: 生成并验证 OGOP Word 文档 / produce and verify OGOP Word document'
```

### Task 5: Final Consistency and Delivery Check

**Files:**
- Modify: `projects/open-game-ownership-protocol/README.md`
- Modify: `projects/open-game-ownership-protocol/design/2026-09-03-whitepaper-implementation-plan.md`

**Interfaces:**
- Consumes: all final artifacts and verification outputs.
- Produces: a navigable subproject and fresh evidence that all requested deliverables are aligned.

- [ ] **Step 1: Compare format contents**

Extract PDF and DOCX text, normalize whitespace, and confirm both contain every top-level section, all three figure captions, the protocol pseudocode, legal disclaimer, and bibliography. Record any format-specific differences in the README only when they are intentional.

- [ ] **Step 2: Verify all deliverables**

Run:

```powershell
git diff --check
git status --short
Get-Item 'projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.md','projects/open-game-ownership-protocol/whitepaper/references.bib','projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.tex','projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.pdf','projects/open-game-ownership-protocol/whitepaper/open-game-ownership-protocol-whitepaper.docx' | Select-Object Name,Length
```

Expected: all artifacts exist and are non-empty; no untracked QA outputs are included in the final deliverable set.

- [ ] **Step 3: Mark plan checkboxes complete and commit final metadata**

```powershell
git add -- projects/open-game-ownership-protocol/README.md projects/open-game-ownership-protocol/design/2026-09-03-whitepaper-implementation-plan.md
git commit -m 'docs: 完成 OGOP 白皮书交付 / complete OGOP whitepaper delivery'
```

- [ ] **Step 4: Run final fresh verification**

Repeat PDF structural checks, DOCX render existence checks, citation-key scan, placeholder scan, and `git status --short`. Only claim completion from this fresh output.
