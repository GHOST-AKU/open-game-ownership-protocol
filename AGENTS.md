# Repository Agent Rules

These rules apply to automated agents working in this repository.

## Windows shell

- Use PowerShell 7 (`pwsh`) for PowerShell commands on Windows.
- Do not place complex commands inside nested `-Command` strings. Write a temporary `.ps1` file and execute it with `pwsh -File` instead.

## Verification must be risk-based and deduplicated

- Record the verified commit SHA, working-tree state, and relevant commands when checks succeed.
- If the commit SHA, tracked working tree, relevant generated inputs, and execution environment have not changed, reuse the latest successful evidence. Do not rerun a full verification suite merely because a new turn or workflow stage started.
- A conflict-free fast-forward merge preserves the verified tree. After it, check only the current branch, clean status, expected HEAD, ancestry, and remote hash after pushing. Do not repeat the full test, documentation, build, artifact, or validation suite.
- Pushing an already verified commit does not justify rerunning tests. Confirm only that the remote reference points to the expected commit.
- When tracked content, generated inputs, dependencies, toolchain, environment, or conflict resolution may affect results, run only the smallest relevant checks. Run the full suite only when the actual scope or risk requires it.
- State whether verification evidence was freshly run or reused, and identify the change that justified any repeated verification.
- An explicit user request for fresh or full verification overrides these deduplication rules.

## Visual inspection

- Do not use screenshots, rendered pages, image viewing, browser visual checks, or other visual capabilities to inspect file edits unless the user explicitly authorizes visual inspection again.
- Use text, structure, links, hashes, builds, and targeted automated checks when appropriate. If those cannot establish a visual property, report it as visually unverified.
