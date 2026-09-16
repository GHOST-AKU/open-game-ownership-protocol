# Issue #6 implementation and verification record

This record verifies the final repository state for GitHub Issue #6. It is a
working-draft publication record, not a new protocol decision.

## Acceptance matrix

| Criterion | Final state | Evidence |
|---|---|---|
| Smallest-unit arithmetic | Corrected without changing the DEC-0028 formula; integer vectors use `B=100`, `D=8/2/2/0`. | `specification/validation/commerce-arithmetic.json`, `tools/check_commerce_arithmetic.py` |
| Minimal MVP transfer/Core mapping | Versioned `OGOP-PROFILE-MVP-TRANSFER-0001` defines the sale-only mapping needed for Issue #3. Core v0.2 `OPEN_TRANSFER` remains unchanged. | `specification/mvp-transfer-profile-v0.1.md`, protected-source checks |
| Protocol identity | Technical documents use `OGOP — Open Game Ownership Protocol`; maintainer attribution is separate. | Core, Marketplace, Commerce, Naming metadata |
| Core-next boundary | Accepted requirements, conditional reference material, and open questions are separated. | `specification/core-next-requirements.md` |
| 107-case validation | Suite is named Core semantic model validation and its limits are stated. | `specification/conformance/README.md`, report and runner |
| Lifecycle and metadata | Version, status, dependency, snapshot, and provenance metadata are machine-readable. | `specification/document-lifecycle.md`, `specification/specification-set.json` |
| Working-draft publication | Component versions, statuses, source links, manifest, bookmarks, and URI annotations were generated and structurally verified. | `specification/publication/ogop-technical-specification-set-working-draft-2026-09-16.pdf` |
| Whitepaper pipeline | Existing whitepaper build completed and its package, links, bookmarks, and manifest were verified. | `whitepaper/` release artifacts |
| Scope control | No #3 executable demo or #4 commerce conformance completion is claimed. Broader Core redesign remains deferred. | This record and `DECISIONS.md` |

## Verification

Automated checks completed against the final sources include the arithmetic
vectors, the existing 107 explicit vectors against both semantic models,
metadata/tool unit tests, documentation link and inventory checks, historical
review-edition verification, working-draft verification, whitepaper release
verification, and `git diff --check`.

The working-draft PDF was generated with 40 pages, 65 URI annotations, and
bookmarks. The whitepaper PDF was generated with 19 pages, 70 URI annotations,
and bookmarks. DOCX package/XML checks also passed.

**Visual QA was not performed.** The user explicitly prohibited opening,
rendering, or checking document pages visually on 2026-09-16. These artifacts
therefore have structural, text, link, and hash verification only; no visual
acceptance is claimed.

## Deliberate deferrals

Executable demo work for Issue #3, commerce conformance work for Issue #4,
wire encoding and ABI, chain/finality policy, gifts, inheritance, fiat,
cross-chain, bundles, and a general Core redesign remain outside this issue.
