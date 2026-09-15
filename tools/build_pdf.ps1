param(
    [string]$Pandoc = "pandoc",
    [string]$Tectonic = "tectonic",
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
        --to latex `
        --standalone `
        --citeproc `
        --lua-filter (Join-Path $PSScriptRoot "publication-links.lua") `
        --lua-filter (Join-Path $PSScriptRoot "whitepaper-tables.lua") `
        --bibliography "references.bib" `
        --csl "ogop-numeric.csl" `
        --template "pandoc-latex-template.tex" `
        --resource-path "." `
        --toc `
        --number-sections `
        --output "open-game-ownership-protocol-whitepaper.tex"
    if ($LASTEXITCODE -ne 0) {
        throw "Pandoc exited with code $LASTEXITCODE"
    }

    # Match the committed LF policy before hashing the generated TeX artifact.
    $texPath = Join-Path $whitepaperDir "open-game-ownership-protocol-whitepaper.tex"
    $texText = [System.IO.File]::ReadAllText($texPath).Replace("`r`n", "`n")
    [System.IO.File]::WriteAllText($texPath, $texText, [System.Text.UTF8Encoding]::new($false))

    & $Tectonic --keep-logs --outdir "." "open-game-ownership-protocol-whitepaper.tex"
    if ($LASTEXITCODE -ne 0) {
        throw "LaTeX compilation exited with code $LASTEXITCODE"
    }
}
finally {
    $env:OGOP_SOURCE_COMMIT = $previousCommit
    Pop-Location
}
