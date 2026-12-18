@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
if not exist data mkdir data
if not exist history mkdir history

rem 0) folder used by the first package (an old SQL tab may still write there)
if exist "C:\Projects\NSCM\Doc\SSP_USAGE\data\SSP_USAGE_U0.csv" xcopy "C:\Projects\NSCM\Doc\SSP_USAGE\data\SSP_USAGE_U*.csv" data\ /D /Y /Q >nul 2>nul

rem 1) find the folder the SQL writes to (DEFINE OUT_DIR line) and take newer CSV files
set "SRC="
for /f "tokens=2 delims='" %%A in ('findstr /b /c:"DEFINE OUT_DIR" *.sql') do set "SRC=%%A"
if defined SRC set "SRC=%SRC:/=\%"
echo [1] SQL output folder : %SRC%
if not defined SRC goto copied
if not exist "%SRC%\" mkdir "%SRC%" 2>nul
if not exist "%SRC%\" echo [STOP] cannot create %SRC% . Change DEFINE OUT_DIR in the SQL to a folder you can write to.
if not exist "%SRC%\" goto copied
if not exist "%SRC%\SSP_USAGE_U0.csv" echo     folder is ready, no CSV yet. Run the SQL with F5, then run this bat again.
if exist "%SRC%\SSP_USAGE_U0.csv" xcopy "%SRC%\SSP_USAGE_U*.csv" data\ /D /Y /Q >nul 2>nul
:copied
if exist SSP_USAGE_U0.csv xcopy SSP_USAGE_U*.csv data\ /D /Y /Q >nul 2>nul

rem 2) read the saved information (U0)
set "OUT=" & set "NAME=" & set "S_DB=" & set "S_FROM=" & set "S_TO=" & set "S_AT="
if not exist data\SSP_USAGE_U0.csv goto list
for /f "usebackq tokens=1-5 delims=," %%a in ("data\SSP_USAGE_U0.csv") do if "%%~a"=="U0" (set "S_DB=%%~b" & set "S_FROM=%%~c" & set "S_TO=%%~d" & set "S_AT=%%~e")
if not defined S_AT echo [STOP] data\SSP_USAGE_U0.csv has no U0 row. Run the SQL again.
if not defined S_AT goto list
set "T=%S_AT:-=%"
set "T=%T::=%"
set "T=%T: =%"
set "NAME=%S_DB%_%S_FROM%_%S_TO%_%T%"
rem sample files shipped by mistake in the 2026-12-14 package
if "%NAME%"=="ZIOUI1_20261110_20261210_20261214102002" goto sample
echo [2] saved data : DB %S_DB%, %S_FROM% - %S_TO%, saved %S_AT%
for %%U in (0 1 2 3 4 5) do if not exist data\SSP_USAGE_U%%U.csv (
  echo [STOP] data\SSP_USAGE_U%%U.csv is missing. Run the SQL again.
  set "NAME="
)
if not defined NAME goto list

rem 3) keep it in history and make set.js for the page
set "OLD=false"
if exist "history\%NAME%\set.js" set "OLD=true"
if "%OLD%"=="true" echo     same data as the last run. The SQL did not write new files.
if not exist "history\%NAME%" mkdir "history\%NAME%"
copy /y data\SSP_USAGE_U?.csv "history\%NAME%\" >nul
>"history\_h.tmp" echo SSP_SET(function(){/*
>"history\_t.tmp" echo */});
copy /y /b "history\_h.tmp"+data\SSP_USAGE_U0.csv+data\SSP_USAGE_U1.csv+data\SSP_USAGE_U2.csv+data\SSP_USAGE_U3.csv+data\SSP_USAGE_U4.csv+data\SSP_USAGE_U5.csv+"history\_t.tmp" "history\%NAME%\set.js" >nul
del "history\_h.tmp" "history\_t.tmp"

rem 4) one HTML file with the data inside : SSP_USAGE_<DB>_<from>_<to>_<saved time>.html (opens alone, can be sent as one file)
set "TPL="
for %%F in (*DASHBOARD.html) do set "TPL=%%F"
if not defined TPL echo [STOP] DASHBOARD.html is missing in this folder. The HTML with data was not made.
if not defined TPL goto list
copy /y /b data\SSP_USAGE_U0.csv+data\SSP_USAGE_U1.csv+data\SSP_USAGE_U2.csv+data\SSP_USAGE_U3.csv+data\SSP_USAGE_U4.csv+data\SSP_USAGE_U5.csv "history\%NAME%\data.csv" >nul
if exist "history\%NAME%\data.b64" del "history\%NAME%\data.b64"
certutil -f -encode "history\%NAME%\data.csv" "history\%NAME%\data.b64" >nul
if not exist "history\%NAME%\data.b64" echo [STOP] certutil could not encode the data. The HTML with data was not made.
if not exist "history\%NAME%\data.b64" goto list
>"history\_h.tmp" echo ^<script type="text/plain" class="ssp-data" data-name="%NAME%"^>
>"history\_t.tmp" echo ^</script^>
copy /y /b "%TPL%"+"history\_h.tmp"+"history\%NAME%\data.b64"+"history\_t.tmp" "SSP_USAGE_%NAME%.html" >nul
del "history\_h.tmp" "history\_t.tmp"
if exist "SSP_USAGE_%NAME%.html" set "OUT=SSP_USAGE_%NAME%.html"
if defined OUT echo [3] HTML with data : %~dp0%OUT%
goto list

:sample
echo [2] only the old sample data is here. Skipped. Run the SQL first.
del /q data\SSP_USAGE_U?.csv
set "NAME="

:list
if not defined OLD set "OLD=false"
>history\list.js echo SSP_RUN("%date% %time:~0,8%","%NAME%",%OLD%);
set /a N=0
for /d %%D in (history\*) do if exist "%%D\set.js" if /i not "%%~nxD"=="ZIOUI1_20261110_20261210_20261214102002" (
  >>history\list.js echo SSP_LIST("%%~nxD"^);
  set /a N+=1 >nul
)
echo [4] saved results in history : %N%
if not "%~1"=="/q" if defined OUT start "" "%OUT%"
if not "%~1"=="/q" if not defined OUT for %%F in (*DASHBOARD.html) do start "" "%%F"
if not "%~1"=="/q" pause
