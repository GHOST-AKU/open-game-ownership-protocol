param(
    [string]$Pandoc = "pandoc",
    [string]$Python = "python",
    [string]$Tectonic = "tectonic"
)
$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$sourceCommit = git -C $projectRoot rev-parse HEAD
if ($LASTEXITCODE -ne 0) { throw "Cannot identify source revision" }
& $Python (Join-Path $PSScriptRoot "release_manifest.py") prepare --commit $sourceCommit --pandoc $Pandoc --tectonic $Tectonic
if ($LASTEXITCODE -ne 0) { throw "Release source validation failed" }
& (Join-Path $PSScriptRoot "build_pdf.ps1") -Pandoc $Pandoc -Python $Python -Tectonic $Tectonic -SourceCommit $sourceCommit
& (Join-Path $PSScriptRoot "build_docx.ps1") -Pandoc $Pandoc -Python $Python -SourceCommit $sourceCommit
& $Python (Join-Path $PSScriptRoot "release_manifest.py") finish --commit $sourceCommit --pandoc $Pandoc --tectonic $Tectonic
if ($LASTEXITCODE -ne 0) { throw "Release manifest verification failed" }
