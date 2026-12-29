param(
    [string]$Pandoc = "pandoc",
    [string]$Python = "python",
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
    $build = Join-Path $projectRoot "tmp/publication"
    New-Item -ItemType Directory -Force -Path $build | Out-Null
    $common = @(
        "open-game-ownership-protocol-whitepaper.md", "--from", "markdown+smart",
        "--standalone", "--citeproc", "--data-dir", $PSScriptRoot,
        "--lua-filter", (Join-Path $PSScriptRoot "publication-links.lua"),
        "--lua-filter", (Join-Path $PSScriptRoot "whitepaper-tables.lua"),
        "--bibliography", "references.bib", "--csl", "ogop-numeric.csl",
        "--toc", "--toc-depth=1", "--number-sections"
    )
    & $Pandoc @common --to html5 --wrap=none --template pandoc-print.html --output (Join-Path $build "print.html")
    if ($LASTEXITCODE) { throw "Pandoc HTML generation failed" }
    & $Python (Join-Path $PSScriptRoot "publication_fonts.py")
    if ($LASTEXITCODE) { throw "Source Han font preparation failed" }
    & $Pandoc @common --to latex --template pandoc-latex-template.tex --output "open-game-ownership-protocol-whitepaper.tex"
    if ($LASTEXITCODE) { throw "Pandoc TeX generation failed" }

    # Match the committed LF policy before hashing the generated TeX artifact.
    $texPath = Join-Path $whitepaperDir "open-game-ownership-protocol-whitepaper.tex"
    $texText = [System.IO.File]::ReadAllText($texPath).Replace("`r`n", "`n")
    [System.IO.File]::WriteAllText($texPath, $texText, [System.Text.UTF8Encoding]::new($false))

    & $Tectonic --keep-logs --outdir $build "open-game-ownership-protocol-whitepaper.tex"
    if ($LASTEXITCODE -ne 0) {
        throw "LaTeX compilation exited with code $LASTEXITCODE"
    }
    # TeX is a separate, compile-tested export. The release PDF needs semantic tags.
    $log = Join-Path $build "open-game-ownership-protocol-whitepaper.log"
    if (Select-String -LiteralPath $log -Pattern 'Missing character:|Overfull \\[hv]box|undefined references') {
        throw "Review TeX diagnostics in $log"
    }
    & $Python (Join-Path $PSScriptRoot "print_whitepaper.py")
    if ($LASTEXITCODE) { throw "Tagged PDF generation failed" }
    Copy-Item -LiteralPath (Join-Path $build "tagged.pdf") -Destination ([IO.Path]::ChangeExtension($texPath, ".pdf"))
}
finally {
    $env:OGOP_SOURCE_COMMIT = $previousCommit
    Pop-Location
}
