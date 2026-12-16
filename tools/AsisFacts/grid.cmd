@echo off
setlocal
cd /d "%~dp0"
REM ROOT = vibe_ctx.py project_root(), fallback = two folders up (proposal 20261214175456_SELF)
set "ROOT="
for /f "usebackq delims=" %%R in (`python -c "import sys;sys.path.insert(0,sys.argv[1]);import vibe_ctx;print(vibe_ctx.project_root())" "%~dp0..\Harness" 2^>nul`) do set "ROOT=%%R"
if not defined ROOT for %%I in ("%~dp0..\..") do set "ROOT=%%~fI"
if not exist "%ROOT%\" for %%I in ("%~dp0..\..") do set "ROOT=%%~fI"
set "LOG=%ROOT%\Doc\asisfacts\grid-log.txt"
if not exist "%ROOT%\Doc\asisfacts" mkdir "%ROOT%\Doc\asisfacts"
echo [%date% %time%] grid start > "%LOG%"
powershell -NoProfile -ExecutionPolicy Bypass -File grid.ps1 >> "%LOG%" 2>&1
echo [%date% %time%] grid exit %ERRORLEVEL% >> "%LOG%"
endlocal
