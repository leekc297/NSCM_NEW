@echo off
chcp 65001 >nul
set PYTHONIOENCODING=utf8
python "C:\Projects\NSCM\tools\Analysis\ssp_batch_vt\evidence_xlsx.py" "%~dp0."
pause
