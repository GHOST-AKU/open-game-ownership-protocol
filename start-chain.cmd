@echo off
REM Run from the Windows bundle root, using its own Node and Anvil executables.
cd /d "%~dp0"
chcp 65001 >nul
set "OGOP_ANVIL=%~dp0runtime\anvil.exe"
runtime\node.exe prototype\activation\scripts\node.mjs --shop
if errorlevel 1 pause
