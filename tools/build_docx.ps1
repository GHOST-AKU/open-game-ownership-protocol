$ErrorActionPreference = "Stop"
$env:PYTHONUTF8 = "1"

$projectRoot = Split-Path -Parent $PSScriptRoot
$whitepaperDir = Join-Path $projectRoot "whitepaper"
$pandoc = "C:\ProgramData\Anaconda3\Scripts\pandoc.exe"
$python = "C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"

Push-Location $whitepaperDir
try {
    & $pandoc "open-game-ownership-protocol-whitepaper.md" `
        --from "markdown+smart" `
        --to docx `
        --standalone `
        --citeproc `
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
    Pop-Location
}
