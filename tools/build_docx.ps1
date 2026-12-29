param(
    [string]$Pandoc = "pandoc",
    [string]$Python = "python",
    [string]$SourceCommit = ""
)
$ErrorActionPreference = "Stop"
$env:PYTHONUTF8 = "1"

$projectRoot = Split-Path -Parent $PSScriptRoot
$whitepaperDir = Join-Path $projectRoot "whitepaper"
if (-not $SourceCommit) { $SourceCommit = git -C $projectRoot rev-parse HEAD }
if ($SourceCommit -notmatch '^[0-9a-f]{40}$') { throw "SourceCommit must be a full Git commit" }
$previousCommit = $env:OGOP_SOURCE_COMMIT
$env:OGOP_SOURCE_COMMIT = $SourceCommit

Push-Location $whitepaperDir
try {
    & $pandoc "open-game-ownership-protocol-whitepaper.md" `
        --from "markdown+smart" `
        --data-dir $PSScriptRoot `
        --toc-depth=1 `
        --to docx `
        --standalone `
        --citeproc `
        --lua-filter (Join-Path $PSScriptRoot "publication-links.lua") `
        --lua-filter (Join-Path $PSScriptRoot "whitepaper-tables.lua") `
        --bibliography "references.bib" `
        --csl "ogop-numeric.csl" `
        --resource-path "." `
        --toc `
        --number-sections `
        --output "open-game-ownership-protocol-whitepaper.docx"
    if ($LASTEXITCODE -ne 0) {
        throw "Pandoc exited with code $LASTEXITCODE"
    }

    & $python (Join-Path $PSScriptRoot "style_docx.py")
    if ($LASTEXITCODE -ne 0) {
        throw "DOCX styling exited with code $LASTEXITCODE"
    }
}
finally {
    $env:OGOP_SOURCE_COMMIT = $previousCommit
    Pop-Location
}
