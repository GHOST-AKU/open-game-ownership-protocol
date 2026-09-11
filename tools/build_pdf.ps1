$ErrorActionPreference = "Stop"
$env:PYTHONUTF8 = "1"

$projectRoot = Split-Path -Parent $PSScriptRoot
$whitepaperDir = Join-Path $projectRoot "whitepaper"
$pandoc = "C:\ProgramData\Anaconda3\Scripts\pandoc.exe"
$python = "C:\Users\GHOST_AKU\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
$latexCompiler = "C:\Users\GHOST_AKU\.codex\plugins\cache\openai-bundled\latex\0.2.6\scripts\compile_latex.py"

Push-Location $whitepaperDir
try {
    & $pandoc "open-game-ownership-protocol-whitepaper.md" `
        --from "markdown+smart" `
        --to latex `
        --standalone `
        --citeproc `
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

    & $python $latexCompiler "open-game-ownership-protocol-whitepaper.tex" `
        --compiler tectonic `
        --output-directory "."
    if ($LASTEXITCODE -ne 0) {
        throw "LaTeX compilation exited with code $LASTEXITCODE"
    }
}
finally {
    Pop-Location
}
