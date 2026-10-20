@echo off
REM Report public chain identity without changing wallets, purchases, or saved state.
cd /d "%~dp0"
chcp 65001 >nul
runtime\node.exe prototype\activation\scripts\node.mjs --verify
pause
