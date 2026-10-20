@echo off
REM Check chain identity before opening a shop that cannot use it.
cd /d "%~dp0"
chcp 65001 >nul
start "OGOP local development chain" "%ComSpec%" /k ""%~dp0start-chain.cmd""
runtime\node.exe prototype\activation\scripts\node.mjs --verify --wait
if errorlevel 1 (
    pause
    exit /b 1
)
start "OGOP NFT artwork" "%ComSpec%" /k ""%~dp0start-nft.cmd""
call "%~dp0start-shop.cmd"
