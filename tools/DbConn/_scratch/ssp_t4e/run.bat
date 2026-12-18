@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
echo [V6] SSP usage dashboard maker. The page and this bat must both be V6.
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
if not exist data\SSP_USAGE_U0.csv goto pick
for /f "usebackq tokens=1-5 delims=," %%a in ("data\SSP_USAGE_U0.csv") do if "%%~a"=="U0" (set "S_DB=%%~b" & set "S_FROM=%%~c" & set "S_TO=%%~d" & set "S_AT=%%~e")
if not defined S_AT echo [STOP] data\SSP_USAGE_U0.csv has no U0 row. Run the SQL again.
if not defined S_AT goto pick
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
if not defined NAME goto pick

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

rem 4) put the data inside the HTML pages, so the page alone shows the data on another PC
rem    SSP_..._DASHBOARD.html (all results in history + the data inside) and SSP_USAGE_<DB>_<from>_<to>_<saved time>.html (this result only)
rem    with no new CSV, the newest result already in history goes in the page
:pick
set "EMB=%NAME%"
if defined EMB goto embed
for /f "delims=" %%D in ('dir /b /ad /o:d history 2^>nul') do if exist "history\%%D\SSP_USAGE_U5.csv" if /i not "%%D"=="ZIOUI1_20261110_20261210_20261214102002" set "EMB=%%D"
if not defined EMB echo [STOP] no CSV and no saved result in history. Run the SQL with F5 first. The data was not put in the page.
if not defined EMB goto list
echo [2] no new CSV. The newest saved result in history goes in the page : %EMB%
:embed
set "DASH="
for %%F in (*DASHBOARD.html) do set "DASH=%%F"
set "TPL=history\_dashboard_template.html"
if not defined DASH echo [STOP] DASHBOARD.html is missing in this folder. Copy it from the package. The data was not put in the page.
if not defined DASH goto list
rem a page without the data line (first run or a new package) is kept as the template history\_dashboard_template.html
findstr /l /b /c:"<!--SSP_DATA-->" "%DASH%" >nul 2>nul
if errorlevel 1 copy /y "%DASH%" "%TPL%" >nul
if not exist "%TPL%" echo [STOP] %TPL% is missing. Copy DASHBOARD.html from the package again and run this bat. The data was not put in the page.
if not exist "%TPL%" goto list
set "E=history\%EMB%"
for %%U in (0 1 2 3 4 5) do if not exist "%E%\SSP_USAGE_U%%U.csv" set "E="
if not defined E echo [STOP] history\%EMB% does not have SSP_USAGE_U0 - U5.csv. Run the SQL again. The data was not put in the page.
if not defined E goto list
copy /y /b "%E%\SSP_USAGE_U0.csv"+"%E%\SSP_USAGE_U1.csv"+"%E%\SSP_USAGE_U2.csv"+"%E%\SSP_USAGE_U3.csv"+"%E%\SSP_USAGE_U4.csv"+"%E%\SSP_USAGE_U5.csv" "%E%\data.csv" >nul
rem base64 keeps the Korean text right whatever encoding the CSV has. if certutil is blocked on this PC, the CSV text goes in as it is
set "BODY=%E%\data.b64"
if exist "%BODY%" del "%BODY%"
certutil_blocked_test -f -encode "%E%\data.csv" "%BODY%" >nul 2>nul
if exist "%BODY%" goto body
set "BODY=%E%\data.csv"
echo     certutil is not available. The CSV text is put in the page as it is.
findstr /i /c:"</script" "%BODY%" >nul 2>nul
if not errorlevel 1 echo [STOP] the data has the text ^</script and cannot go in the page as it is. The data was not put in the page.
if not errorlevel 1 goto list
:body
>"history\_h.tmp" echo ^<!--SSP_DATA--^>
>>"history\_h.tmp" echo ^<script type="text/plain" class="ssp-data" data-name="%EMB%"^>
>"history\_t.tmp" echo ^</script^>
set "ONE=SSP_USAGE_%EMB%.html"
if exist "%ONE%" attrib -r "%ONE%" >nul 2>nul
copy /y /b "%TPL%"+"history\_h.tmp"+"%BODY%"+"history\_t.tmp" "%ONE%" >nul
del "history\_h.tmp" "history\_t.tmp"
findstr /l /b /c:"<!--SSP_DATA-->" "%ONE%" >nul 2>nul
if errorlevel 1 echo [STOP] %ONE% was not written. Close programs using it and run this bat again. The data was not put in the page.
if errorlevel 1 goto list
attrib -r "%DASH%" >nul 2>nul
copy /y "%ONE%" "%DASH%" >nul
findstr /l /b /c:"<!--SSP_DATA-->" "%DASH%" >nul 2>nul
if errorlevel 1 echo [STOP] %DASH% was not overwritten (read-only or open in another program). Copy %ONE% to the other PC instead.
if errorlevel 1 goto list
set "OUT=%DASH%"
for %%S in ("%DASH%") do echo [3] data put in the page (%%~zS bytes). Either file can be copied to another PC and opened alone.
echo     %~dp0%DASH%
echo     %~dp0%ONE%
goto list

:sample
echo [2] only the old sample data is here. Skipped. Run the SQL first.
del /q data\SSP_USAGE_U?.csv
set "NAME="
goto pick

:list
if not defined OLD set "OLD=false"
>history\list.js echo SSP_RUN("%date% %time:~0,8%","%NAME%",%OLD%);
set /a N=0
for /d %%D in (history\*) do if exist "%%D\set.js" if /i not "%%~nxD"=="ZIOUI1_20261110_20261210_20261214102002" (
  >>history\list.js echo SSP_LIST("%%~nxD"^);
  set /a N+=1 >nul
)
echo [4] saved results in history : %N%
if not defined OUT echo [END] the page has no new data inside. Send the lines above to the person in charge.
if not "%~1"=="/q" for %%F in (*DASHBOARD.html) do start "" "%%F"
if not "%~1"=="/q" pause
