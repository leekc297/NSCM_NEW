# SCP0005 미검증 분류 · 2026-11-30 23:11:43 · 라운드 1

- 원장 미검증(ERROR) 37 → 4행. 처리 대상(엔진·대조표·판단·미분류·자동 남음) 5 · 사람 확인 0 · 집계 4
- 집계 행 = 하위 행 판정을 따라감. 하위 행이 풀리면 같이 풀림(따로 고치지 않음).
- 자동 재측정: 없음

| 담당 | 유형 | 행 |
|---|---|---|
| 엔진 | AI검토:추출오류 | 5 |
| 집계 | 집계 | 4 |

## 담당 엔진 (5행)

### AI검토:추출오류 · 규칙 - · 5행
- 처리: AS-IS 사실 추출 오추출: 메타는 Distribution Route 시트 VALID_YN 행 자체에 CELL_COMBO_DATA_TYPE=YesOrNo 를 둔다. 추출본 ref 는 VALID_YN 의 콤보 원천을 POPUP 시트 DAYS_WED 행으로 적는다. / 추출기 원인 인자 없는 메타 콤보의 원천 ref 를 Data.Type 별 마지막 행으로 덮어쓰지 말고 컬럼 자신의 메타 행으로 기록 / 근거 Doc/asisfacts/screens/SCP0005/dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv:40 ; GSCM/01.Framework/GSCM.Windows.Forms/Class/SpreadInfo.cs:1952 ; Doc/asisfacts/screens/SCP0005/combo_src.csv → 추출기(tools/Harness/verify/facts_*.py · tools/AsisFacts) 보완 · 사실 파일을 손으로 고치지 않음 · 영향 검사: 콤보
- FACT-25a2269d [FACT] combo_src.csv VALID_YN | 메타는 Distribution Route 시트 VALID_YN 행 자체에 CELL_COMBO_DATA_TYPE=YesOrNo 를 둔다. 추출본 ref 는 VALID_YN 의 콤보 원천을 POPUP 시트 DAYS_WED 행으로 적는다.
- FACT-8a9aa03f [FACT] cell_rules.csv ONE_SEGMENT_COST | 원문은 FPNumberText 컬럼을 NumberCellType 으로 만들고 DecimalPlaces=0, ShowSeparator=false, FixedPoint=true, NegativeRed=true, 최대 99999999999999, 최소 -99999999999999 를 넣는다. 추출본 ONE_SEGMENT_COST 행은 NUMBER_TEXT 이고 decimals·min·max·sep
- FACT-96ff3ab8 [FACT] cell_rules.csv THREE_SEGMENT_COST | 원문은 FPNumberText 컬럼에 DecimalPlaces=0, ShowSeparator=false, FixedPoint=true, NegativeRed=true, 최대 99999999999999, 최소 -99999999999999 를 넣는다. 추출본 THREE_SEGMENT_COST 행은 NUMBER_TEXT 이고 decimals·min·max·separator·negative_red·
- FACT-b495f61d [FACT] cell_rules.csv LT_SUM | 원문은 FPNumberText 컬럼에 DecimalPlaces=0, ShowSeparator=false, FixedPoint=true, NegativeRed=true, 최대 99999999999999, 최소 -99999999999999 를 넣는다. 추출본 LT_SUM 행(Distribution Route·POPUP)은 NUMBER_TEXT 이고 decimals·min·max·separator
- FACT-daff7ee3 [FACT] cell_rules.csv TWO_SEGMENT_COST | 원문은 FPNumberText 컬럼에 DecimalPlaces=0, ShowSeparator=false, FixedPoint=true, NegativeRed=true, 최대 99999999999999, 최소 -99999999999999 를 넣는다. 추출본 TWO_SEGMENT_COST 행은 NUMBER_TEXT 이고 decimals·min·max·separator·negative_red·fi

## 담당 집계 (4행)

### 집계 · 규칙 H6 · 1행
- 처리: 하위 행 판정을 따라감 · 하위 미검증이 풀리면 같이 풀림
- V-ef37f9e9 [GENERAL] [SCP0007 결함 유형] Route 검색 팝업 제목 | 규칙 H6 판정 1행 중 FAIL 0 · 판정필요 0 · 미검증 1 — [V-0e9099ba] new GSCM.SCM.PopUp.UIL.SCP0005_DistributionRoutePopup(): 팝업이 열리지 않아 표준 확인 불가(G5 행 참고) → 기계 판정 불가 — 수동 검수 대상(작업 원장 W7)

### 집계 · 규칙 M4 · 1행
- 처리: 하위 행 판정을 따라감 · 하위 미검증이 풀리면 같이 풀림
- T-9343bbce [TRACE] SCP0005_DistributionRoute.spdMain_CellDoubleClick | 진입점 집계 — 대조표 SCP0005_DistributionRoute.spdMain_CellDoubleClick 의 M4 8요소: PASS:7 · NOT_RUN:1 (미실행 요소가 남아 판정필요)

### 집계 · 규칙 X-ROW · 2행
- 처리: 하위 행 판정을 따라감 · 하위 미검증이 풀리면 같이 풀림
- T-d920ea16 [TRACE] SCP0005_DistributionRoute.FindButton | 진입점 집계 9검사 — PASS:8 · ERROR:1
- T-e71343b5 [TRACE] SCP0005_DistributionRoute.FindDataReceive | 진입점 집계 8검사 — PASS:4 · NA:2 · ERROR:1 · WARN:1

