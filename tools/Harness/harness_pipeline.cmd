@echo off
chcp 65001 >nul
REM 화면 ID 하나로 끝까지: FE 골격 -> 등록 SQL -> PKG 골격 -> FE 수선(Claude x3) -> PKG 이식(Claude x3) -> E2E 스펙 -> 대사표
REM 사용: harness_pipeline.cmd DMF0052 [--e2e] [--no-claude]
REM 2026-12-16 VMO 20261214175458_SELF: 프로젝트 루트 = vibe_ctx.project_root()(실패하면 이 파일 두 단계 위)
set "NSCM_ROOT="
for /f "usebackq delims=" %%R in (`python -c "import sys;sys.path.insert(0,r'%~dp0.');import vibe_ctx;print(vibe_ctx.project_root())" 2^>nul`) do set "NSCM_ROOT=%%R"
if not defined NSCM_ROOT for %%I in ("%~dp0..\..") do set "NSCM_ROOT=%%~fI"
cd /d "%NSCM_ROOT%"
echo [%date% %time%] pipeline %* >> Doc\gen\harness-log.txt
node tools\Harness\pipeline.js %* --max 3 >> Doc\gen\harness-log.txt 2>&1
type Doc\gen\%1\PIPELINE.md | findstr /b /c:"# " /c:"페이지" /c:"- "
