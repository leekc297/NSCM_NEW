=== FILE: analysis.md ===
# SCP0107 AS-IS 분석

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0107 |
| 도메인 | SCP |
| 메인 클래스 | SCP0107_CAPA_TEEP_Report |
| 팝업 클래스 | SCP0107_CAPAReportPopup (폼 Text "CAPA Column Setting") |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj |
| .sln 등록 | 미등록 (files.csv sln_registered=N), current 로 취급함 |
| 호출 SP | 5종, 이름이 전부 GET 으로 시작함. 저장 SP 호출 없음 |
| 주석 처리됨 호출 | 0건 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.cs | 1781 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.Designer.cs | 950 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.cs | 480 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\POPUP\SCP0107_CAPAReportPopup.designer.cs | 317 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 클래스 | 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---|---:|---|---|
| SCP0107_CAPA_TEEP_Report | event:this.Load | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| SCP0107_CAPA_TEEP_Report | event:this.clbDivision.SelectedIndexChanged | clbDivision_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| SCP0107_CAPA_TEEP_Report | event:this.cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| SCP0107_CAPA_TEEP_Report | event:this.cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| SCP0107_CAPA_TEEP_Report | event:this.rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| SCP0107_CAPA_TEEP_Report | event:this.btnColumn.Click | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE | MATCH |
| SCP0107_CAPA_TEEP_Report | button:FindButton | FindButton > FindData > FindDataMain > SetQueryInfoGet | 1598 | SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY \| SCP.SCP0107_GET_CAPA_TEEP_ELTR | MATCH_PATTERN |
| SCP0107_CAPA_TEEP_Report | unreached (진입점 미연결) | <field:dtYesOrNo> | 70 | biz:CommonData.YesOrNo | BIZ_MATCH |
| SCP0107_CAPAReportPopup | ctor:.ctor | .ctor > GetTitleSet | 410 | SCM.SCM0002_GET_TITLESET_POPUP | MATCH |
| SCP0107_CAPAReportPopup | button:FindButton | FindButton > FindData | 445 | SCP.SCP0083_GET_DIO_REPORT_H | MATCH |

메인 조회 엔드포인트 원문: SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR

- SetQueryInfoGet:1598 의 원문 값은 `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}` 임. 시트 이름이 SP 이름 끝자리를 정함
- 후보 2건(ASSEMBLY, ELTR)이 패턴과 일치함. 실행 때 어느 SP 가 불리는지는 _sheet_name 값으로 결정됨
- 그리드 머리글 갱신(SCP0104_GET_SPREAD_TITLE)은 Form_Load 1번, 조회조건 4종 변경 때마다, btnColumn 클릭 때 호출됨

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블, 함수 |
|---|---|---:|---|---|
| SCM.SCM0002_GET_TITLESET_POPUP | MATCH | 1 | SCM0002_GET_TITLESET_POPUP | EXEC SCM0002_SET_DEFAULT_TITLESET_POPUP, FN_SCM_SYS_NVL, SELECT SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, INSERT SCM_MST_TITLESET_USER |
| SCP.SCP0083_GET_DIO_REPORT_H | MATCH | 1 | SCP0083_GET_DIO_REPORT_H | 동적 SQL(DYNAMIC@SCP0083_GET_DIO_REPORT_H)만 추출됨. 참조 테이블 확인 필요 |
| SCP.SCP0104_GET_SPREAD_TITLE | MATCH | 1 | SCP0104_GET_SPREAD_TITLE | FN_SCP0104_GET_SPREAD_TITLE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M |
| SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY \| SCP.SCP0107_GET_CAPA_TEEP_ELTR | MATCH_PATTERN | 1 | SCP0107_GET_CAPA_TEEP_ASSEMBLY, SCP0107_GET_CAPA_TEEP_ELTR | 실테이블 10개(SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M), 임시 테이블 25개, 함수 FN_SCP0104_GET_SPREAD_TITLE, STRING_SPLIT, SCM_ARR_SPL_CNT, 동적 SQL 2곳 |
| biz:CommonData.YesOrNo | BIZ_MATCH | 1 | 없음 | Data.Common[case Type.YesOrNo] > Data.CallBizData 경유. 원본 테이블 확인 필요 |

- SCP0083_GET_DIO_REPORT_H 는 화면ID가 SCP0083 인 SP 임. SCP0107 팝업 FindData:445 가 이 SP 를 호출함
- SCM0002_GET_TITLESET_POPUP 은 이름이 GET 이지만 SCM0002_SET_DEFAULT_TITLESET_POPUP 을 거쳐 SCM_MST_TITLESET_USER 에 INSERT 함

## 4. 이벤트 배선

| 클래스 | 대상 | 이벤트 | 핸들러 | 배선 위치 | 엔드포인트 |
|---|---|---|---|---|---|
| SCP0107_CAPAReportPopup | this | Load | Form_Load | .ctor:82 | 경로 미추출 |
| SCP0107_CAPA_TEEP_Report | this | Load | Form_Load | .ctor:787 | SCP.SCP0104_GET_SPREAD_TITLE |
| SCP0107_CAPA_TEEP_Report | clbDivision | SelectedIndexChanged | clbDivision_SelectedIndexChanged | InitEvent:1321 | SCP.SCP0104_GET_SPREAD_TITLE |
| SCP0107_CAPA_TEEP_Report | cboVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:1322 | SCP.SCP0104_GET_SPREAD_TITLE |
| SCP0107_CAPA_TEEP_Report | cboVersionSeq | SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged | InitEvent:1323 | SCP.SCP0104_GET_SPREAD_TITLE |
| SCP0107_CAPA_TEEP_Report | clbSite | SelectedIndexChanged | clbSite_SelectedIndexChanged | InitEvent:1324 | 경로 미추출 |
| SCP0107_CAPA_TEEP_Report | clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:1325 | 경로 미추출 |
| SCP0107_CAPA_TEEP_Report | clbFactory | SelectedIndexChanged | clbFactory_SelectedIndexChanged | InitEvent:1326 | 경로 미추출 |
| SCP0107_CAPA_TEEP_Report | clbLine | SelectedIndexChanged | clbLine_SelectedIndexChanged | InitEvent:1327 | 경로 미추출 |
| SCP0107_CAPA_TEEP_Report | clbOperation | SelectedIndexChanged | clbOperation_SelectedIndexChanged | InitEvent:1328 | 경로 미추출 |
| SCP0107_CAPA_TEEP_Report | rgrpDivisionType | SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged | InitEvent:1330 | SCP.SCP0104_GET_SPREAD_TITLE |
| SCP0107_CAPA_TEEP_Report | btnColumn | Click | btnColumn_Click | InitEvent:1331 | SCP.SCP0104_GET_SPREAD_TITLE |

- clbElectrodeType(Line Type)은 이벤트 배선 없음
- clbSite, clbPlant, clbFactory, clbLine, clbOperation 핸들러 5개는 엔드포인트 경로가 추출되지 않음. 하위 목록 갱신 여부 확인 필요
- RefreshLine(1041~1070)이 _dt 의 CODE, SEQ1, SEQ2 를 읽음. 어느 핸들러가 부르는지 확인 필요

## 5. Grid 구성 방식

구성 방식: `HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)`

### 5-1. 메인 spdMain
- CreateSpread:1190 이 `foreach(kvp in this._SHEETS)` 로 시트를 만듦(머리글 3행). 시트 이름은 kvp.Key 이며 _SHEETS 키 값은 확인 필요
- RefreshSheetHeader:1277 GetSpdTitle(SCP0104_GET_SPREAD_TITLE)이 COLUMN_NAME, SORT_ORDER_NO 를 읽음
- RefreshSheetHeader:1279 SetSheetHeaderColumnSCP(_si, 3, refreshAllColumn, _fixed_column_name)가 메타 컬럼을 만듦
- MergeKeyColumns:1265~1267 이 머리글 0~2행에서 라벨이 같은 이웃 컬럼을 가운데 정렬, 높이 20으로 병합함
- SetVisibleSheetColumns:1459 SetVisibleSheetColumn(_si, IsEditMode, VER_ID, VER_SEQ …)이 표시 컬럼을 바꿈. 목록 전체는 잘려 있어 확인 필요
- ChangeColumnNameToCodeName:814, 819 가 DataTable 컬럼 이름을 CODE, NAME 으로 바꿈

### 5-2. 메타 시트(SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE)

| 시트 | 메타 컬럼 | 필수 | 기본 | 숨김 | MEASURE 행 |
|---|---:|---:|---:|---:|---:|
| ASSEMBLY | 25 | 3 | 14 | 8 | 28 |
| ELTR | 25 | 1 | 15 | 9 | 28 |

- division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 표시 컬럼 수 차이 없음(ASSEMBLY 17, ELTR 16)
- 시트 사이 차이 2건
  - ELTR_LN_TP_CD: ASSEMBLY 필수(라벨 "Line Type"), ELTR 숨김(라벨 "LineType")
  - OPERATION_NAME: ASSEMBLY 필수, ELTR 기본
- 파서 연결 판정은 '메타 정의만, 코드 미참조(미사용 가능)' 임. 코드가 시트 이름을 kvp.Key 변수로 쓰기 때문에 정적 연결이 안 잡힘. SP 패턴 후보가 ASSEMBLY, ELTR 와 일치하므로 사용 여부는 _SHEETS 값으로 확인 필요
- SP 실행 결과 대조: 시트×division 28건 비교, 차이 840건(grid_diff.csv). 날짜 컬럼은 SP 가 만들어 메타에 없음

### 5-3. 팝업 spdBase, spdUser

| 시트 | 줄 | 컬럼 | 헤더 | 폭 | 표시 |
|---|---:|---|---|---:|---|
| SpdBase | 151 | COLUMN_NAME | ColumnName | 80 | false |
| SpdBase | 152 | COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | true |
| SpdUser | 158 | COLUMN_NAME | COLUMN_NAME | 80 | false |
| SpdUser | 159 | COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | true |

- InitSpread:150, 157 SetSheetHeaderColumn 을 먼저 부르고 AddTextColumn 2개를 더함. SpdBase, SpdUser 메타 행은 없음
- SetTitleSet:304~311 이 svTarget 행에 8개 컬럼 값을 씀(COLUMN_NAME, COLUMN_LABEL_NAME, SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME, SORT_METHOD_CODE, SORT_ORDER_NO, USER_SORT_METHOD_CODE, USER_SELECTABLE_FLAG). 하드코딩 컬럼은 2개뿐이라 나머지 6개 컬럼 생성 위치 확인 필요

## 6. 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | _SHEETS 키 값(ASSEMBLY, ELTR 외 시트 여부) | CreateSpread:1190, SetQueryInfoGet:1598 |
| 2 | 팝업 FindData 가 SCP0083_GET_DIO_REPORT_H 를 부르는 이유와 실제 사용 여부 | POPUP FindData:445 |
| 3 | 팝업을 여는 위치. btnColumn_Click 경로에서 팝업 호출이 추출되지 않음 | flow.csv |
| 4 | 조회조건 7개 UsrCheckedList, UsrCombo 2개 목록 데이터 출처 | 엔드포인트 미추출 |
| 5 | dtProgressStatusCurr(PROG_STAT) 조회 SP | GetCurrVersionProgessStatus:979 |
| 6 | dtYesOrNo 사용처. 진입점에 연결되지 않음 | 필드 선언:70 |
| 7 | rgrpDivisionType 항목 값, txtPlanType 값 출처 | props.csv 미기재 |
| 8 | grid_effective 가 SpdUser COLUMN_NAME 라벨을 ColumnName 으로 기록함. 코드 158줄 헤더는 COLUMN_NAME 임 | grid_code.csv 158 |
| 9 | grid_effective 표시 2컬럼과 코드 bVisible=false 차이. 화면 표시 컬럼은 1개로 확인 필요 | InitSpread:151, 158 |

=== FILE: source_links.md ===
# SCP0107 소스 위치

경로 기준: AS-IS 소스 루트 아래 `06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L70) | <field:dtYesOrNo> | 70 | biz:CommonData.YesOrNo, 진입점 미연결 |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1204) | GetSpdTitle | 1204 | SCP.SCP0104_GET_SPREAD_TITLE |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1598) | SetQueryInfoGet | 1598 | SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}, 후보 ASSEMBLY, ELTR |
| [SCP0107_CAPAReportPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.cs#L410) | GetTitleSet | 410 | SCM.SCM0002_GET_TITLESET_POPUP |
| [SCP0107_CAPAReportPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.cs#L445) | FindData | 445 | SCP.SCP0083_GET_DIO_REPORT_H |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0107_CAPAReportPopup.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/POPUP/SCP0107_CAPAReportPopup.cs#L82) | .ctor | 82 | this.Load += Form_Load |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L787) | .ctor | 787 | this.Load += Form_Load |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1321) | InitEvent | 1321 | clbDivision.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1322) | InitEvent | 1322 | cboVersion.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1323) | InitEvent | 1323 | cboVersionSeq.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1324) | InitEvent | 1324 | clbSite.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1325) | InitEvent | 1325 | clbPlant.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1326) | InitEvent | 1326 | clbFactory.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1327) | InitEvent | 1327 | clbLine.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1328) | InitEvent | 1328 | clbOperation.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1330) | InitEvent | 1330 | rgrpDivisionType.SelectedIndexChanged |
| [SCP0107_CAPA_TEEP_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0107_CAPA_TEEP_Report/SCP0107_CAPA_TEEP_Report.cs#L1331) | InitEvent | 1331 | btnColumn.Click |

## 3. 프레임워크 메타 소비 호출

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0107_CAPAReportPopup.cs | InitSpread | 150 | SetSheetHeaderColumn(siSpdBase, 1) |
| SCP0107_CAPAReportPopup.cs | InitSpread | 157 | SetSheetHeaderColumn(siSpdUser, 1) |
| SCP0107_CAPA_TEEP_Report.cs | getDivision | 203 | GetCheckedListValue, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getSite | 363 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getPlant | 401 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getFactory | 425 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getLine | 449 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getOperation | 473 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | getElectrodeType | 497 | GetCheckedListValueNone, CODE |
| SCP0107_CAPA_TEEP_Report.cs | RefreshSheetHeader | 1277 | GetSpdTitle, COLUMN_NAME, SORT_ORDER_NO |
| SCP0107_CAPA_TEEP_Report.cs | RefreshSheetHeader | 1279 | SetSheetHeaderColumnSCP(_si, 3, refreshAllColumn, _fixed_column_name) |

## 4. Grid 정의 코드

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0107_CAPAReportPopup.cs | CreateSpread | 133 | AddSheet SpdBase (1, 1, 30) |
| SCP0107_CAPAReportPopup.cs | CreateSpread | 137 | AddSheet SpdUser (1, 1, 30) |
| SCP0107_CAPAReportPopup.cs | InitSpread | 151~152 | SpdBase AddTextColumn COLUMN_NAME(80, 숨김), COLUMN_LABEL_NAME(200) |
| SCP0107_CAPAReportPopup.cs | InitSpread | 158~159 | SpdUser AddTextColumn COLUMN_NAME(80, 숨김), COLUMN_LABEL_NAME(200) |
| SCP0107_CAPAReportPopup.cs | SetTitleSet | 231~287 | svSource 컬럼 읽기 |
| SCP0107_CAPAReportPopup.cs | SetTitleSet | 304~311 | svTarget 셀 Text 8개 설정 |
| SCP0107_CAPAReportPopup.cs | SetFixColumnStatus | 352 | svSource COLUMN_NAME 읽기 |
| SCP0107_CAPAReportPopup.cs | ResetWidth | 370~377 | COLUMN_LABEL_NAME 폭, SplitterDistance = this.Width / 2 - iWidth2 |
| SCP0107_CAPAReportPopup.cs | FindData | 437 | SetColumnHeader SEL_COLUMN, SEL_COLUMN_TEXT |
| SCP0107_CAPA_TEEP_Report.cs | ChangeColumnNameToCodeName | 814, 819 | ColumnName = "CODE", "NAME" |
| SCP0107_CAPA_TEEP_Report.cs | GetCurrVersionProgessStatus | 979 | dtProgressStatusCurr PROG_STAT 읽기 |
| SCP0107_CAPA_TEEP_Report.cs | RefreshLine | 1041~1070 | _dt CODE, SEQ1, SEQ2 읽기 |
| SCP0107_CAPA_TEEP_Report.cs | CreateSpread | 1190 | foreach _SHEETS AddSheet(kvp.Key, 3, 1, 35) |
| SCP0107_CAPA_TEEP_Report.cs | InitSpread | 1234~1240 | GetSheetInfo, InitSheet, ChangeSheet(_sheet_idx) |
| SCP0107_CAPA_TEEP_Report.cs | MergeKeyColumns | 1265~1267 | ColumnHeaderSpan 0~2행, 높이 20, Center |
| SCP0107_CAPA_TEEP_Report.cs | SetVisibleSheetColumns | 1459 | SetVisibleSheetColumn(_si, IsEditMode, VER_ID, VER_SEQ …) |
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 800~803 | 머리글 스타일 General 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |

## 5. 화면 배치 속성

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 127~132 | usrConditionPanel1 Dock Top, 1346×110, HidePanel |
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 603~759 | LayoutControlItem 와 조회조건 컨트롤 연결, 라벨 Text |
| SCP0107_CAPA_TEEP_Report.Designer.cs | InitializeComponent | 778 | spdMain Dock (값 잘림) |
| SCP0107_CAPAReportPopup.cs | InitControl | 116~128 | pnlBottom Bottom, pnlCenter Left, 폼 600×400, SplitterDistance 식 2개 |
| SCP0107_CAPAReportPopup.designer.cs | InitializeComponent | 77~78 | splMain 509×158, SplitterDistance 217 |
| SCP0107_CAPAReportPopup.designer.cs | InitializeComponent | 192~244 | usrButtonList2 Left 숨김, usrButtonList1 Right |
| SCP0107_CAPAReportPopup.designer.cs | InitializeComponent | 279 | 폼 Text "CAPA Column Setting" |

=== FILE: web_components.md ===
# SCP0107 React/Wijmo 컴포넌트 매핑

## 1. 컨트롤 매핑 (메인 SCP0107_CAPA_TEEP_Report)

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| cboVersion | UsrCombo | "Plan Month" (Division1) | 126×20 | Wijmo ComboBox | SelectedIndexChanged 있음 |
| cboVersionSeq | UsrCombo | "Version" (VersionSeq) | 87×20 | Wijmo ComboBox | SelectedIndexChanged 있음 |
| txtPlanType | TextBox | PlanType Text 미기재 | 37×21 | 읽기 전용 입력칸 | Enabled false |
| clbDivision | UsrCheckedList | Division Text 미기재 | 148×21 | Wijmo MultiSelect | getDivision:203 GetCheckedListValue |
| clbSite | UsrCheckedList | "Site" | 166×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbPlant | UsrCheckedList | "Plant" | 160×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbFactory | UsrCheckedList | "Building" | 246×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbLine | UsrCheckedList | "Line" | 265×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbOperation | UsrCheckedList | "Operation" | 133×21 | Wijmo MultiSelect | GetCheckedListValueNone |
| clbElectrodeType | UsrCheckedList | "Line Type" | 133×21 | Wijmo MultiSelect | 이벤트 배선 없음 |
| rgrpDivisionType | RadioGroup | lciDivisionType Text 미기재 | 292×24 | 라디오 그룹 | 항목 값 확인 필요 |
| btnColumn | UsrButton | layoutControlItem1 Text "layoutControlItem1", 버튼 Text 미기재 | 300×32(항목) | 버튼 | 머리글 갱신 호출 |
| spdMain | FpSpread | | | Wijmo FlexGrid | 시트 탭 _SHEETS 키별 |
| usrConditionPanel1 | UsrConditionPanel | | 1346×110 | 조회조건 영역 | HidePanel 유형 |

## 2. 컨트롤 매핑 (팝업 SCP0107_CAPAReportPopup)

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 | 비고 |
|---|---|---|---|---|---|
| 폼 | Form | "CAPA Column Setting" | 600×400 | 모달 팝업 | InitControl:124 |
| spdBase | FpSpread | | 187×94 | Wijmo FlexGrid (좌측 원본 목록) | splMain.Panel1 |
| spdUser | FpSpread | | 181×94 | Wijmo FlexGrid (우측 선택 목록) | splMain.Panel2 |
| btnRight | Button | Text 미기재 | 40×26 | 이동 버튼 | pnlCenterButton |
| btnLeft | Button | Text 미기재 | 40×26 | 이동 버튼 | pnlCenterButton |
| usrButtonList1 | UsrButtonList | | 195×28 | 하단 버튼 영역(우측) | Dock Right |
| usrButtonList2 | UsrButtonList | | 188×28 | 없음 | Visible false |

## 3. 화면 배치

### 메인
- usrConditionPanel1 Dock Top, 높이 110. 아래 spdMain 배치
- spdMain Dock 값은 props.csv 778줄에서 잘려 확인 필요
- 조회조건 행 구성(LayoutControlItem 폭): Division 300, Plan Month 300, Version 155, PlanType 45, Site 300, Plant 300, Building 200, Line 250, Operation 200, Line Type 200, DivisionType 300, btnColumn 300
- usrLayoutControl1, layoutControlGroup1(657×184)은 parent 미기재. 화면 표시 여부 확인 필요

### 팝업
- splMain Orientation 은 props.csv 미기재. WinForms 기본값 Vertical 기준 좌/우 분할임
- 디자이너 값: 폭 509 중 SplitterDistance 217, 좌측 42.6%
- 실행 값: InitControl:127, 128 에 `this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth))`, `this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth) / 2)` 2개 식이 있음. iSplitter 값 확인 필요
- ResetWidth:377 은 `this.Width / 2 - iWidth2` 로 다시 계산함
- 우측 패널 안 pnlCenter(폭 42) Dock Left, 그 안 btnRight, btnLeft
- pnlBottom Dock Bottom, 높이 28

## 4. 시트별 Grid 컬럼 (grid_effective 기준)

### ASSEMBLY (표시 17, 숨김 8)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| ELTR_LN_TP_CD | Line Type | 필수 |
| MEASURE_NAME | Level 2 | 필수 |
| OPERATION_NAME | Operation Name | 필수 |
| BASE_QTY | Base | 기본 |
| BIZ_QTY | BP | 기본 |
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| FACTORY_NAME | Building Name | 기본 |
| LINE_NAME | Line Name | 기본 |
| MEASURE | Level 2 | 기본 |
| MEASURE_GROUP | Level 1 | 기본 |
| MEASURE_GROUP_NAME | Level 1 | 기본 |
| OPERATION_ID | Operation | 기본 |
| PFRSLT_QTY | Result | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| PRE_QTY | RP | 기본 |
| SITE_NAME | Site Name | 기본 |
| FACTORY_ID, LINE_ID, PLANT_ID, SITE_ID, SORT_ORDER_NO, SORT_ORDER_NO_GR, VER_ID, VER_SEQ | Building, Line, Plant, Site, SORT_ORDER_NO, SORT_ORDER_NO_GR, Ver, Seq | 숨김 |

### ELTR (표시 16, 숨김 9)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| MEASURE_NAME | Level 2 | 필수 |
| OPERATION_NAME | Operation Name | 기본 |
| BASE_QTY, BIZ_QTY, COMPANY_ID, DIVISION_ID, FACTORY_NAME, LINE_NAME, MEASURE, MEASURE_GROUP, MEASURE_GROUP_NAME, OPERATION_ID, PFRSLT_QTY, PLANT_NAME, PRE_QTY, SITE_NAME | ASSEMBLY 와 같은 라벨 | 기본 |
| ELTR_LN_TP_CD | LineType | 숨김 |
| FACTORY_ID, LINE_ID, PLANT_ID, SITE_ID, SORT_ORDER_NO, SORT_ORDER_NO_GR, VER_ID, VER_SEQ | ASSEMBLY 와 같은 라벨 | 숨김 |

- 두 시트 MEASURE 행 28건씩(SCM_MST_SHEET_MEASURE)
- division 14종 표시 차이 없음
- 날짜 컬럼은 SP 가 만듦(메타에 없음). SP 실행 대조 차이 840건(grid_diff.csv)
- 머리글 3행, MergeKeyColumns 가 같은 라벨 이웃 컬럼을 병합함

### SpdBase (팝업, 코드 하드코딩)

| 컬럼 | 헤더 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME | ColumnName | 80 | 숨김(bVisible false) |
| COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | 표시 |

### SpdUser (팝업, 코드 하드코딩)

| 컬럼 | 헤더 | 폭 | 표시 |
|---|---|---:|---|
| COLUMN_NAME | COLUMN_NAME | 80 | 숨김(bVisible false) |
| COLUMN_LABEL_NAME | COLUMN_LABEL_NAME | 200 | 표시 |

- grid_effective 는 SpdBase, SpdUser 표시 2컬럼으로 집계함. 코드 인자 기준 표시 1컬럼이라 확인 필요

## 5. 시트 연결 규칙

| 시트 | 연결 규칙 (파서) | 실제 연결 근거 |
|---|---|---|
| ASSEMBLY | 메타 정의만, 코드 미참조(미사용 가능) | SetQueryInfoGet:1598 SP 패턴 후보와 이름 일치. _SHEETS 키 확인 필요 |
| ELTR | 메타 정의만, 코드 미참조(미사용 가능) | 같은 근거. _SHEETS 키 확인 필요 |
| SpdBase | 코드 하드코딩 전용(메타 없음) | CreateSpread:133 |
| SpdUser | 코드 하드코딩 전용(메타 없음) | CreateSpread:137 |

=== FILE: oracle_migration.md ===
# SCP0107 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | EXEC 체인 | 참조 객체 |
|---|---|---|---|
| SCM0002_GET_TITLESET_POPUP | POPUP GetTitleSet:410 | SCM0002_SET_DEFAULT_TITLESET_POPUP | FN_SCM_SYS_NVL, SELECT SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, INSERT SCM_MST_TITLESET_USER |
| SCP0083_GET_DIO_REPORT_H | POPUP FindData:445 | 없음 | 동적 SQL 1곳. 참조 테이블 미추출 |
| SCP0104_GET_SPREAD_TITLE | GetSpdTitle:1204 | 없음 | FN_SCP0104_GET_SPREAD_TITLE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M |
| SCP0107_GET_CAPA_TEEP_ASSEMBLY | SetQueryInfoGet:1598 (_sheet_name=ASSEMBLY) | 없음 | 아래 표 |
| SCP0107_GET_CAPA_TEEP_ELTR | SetQueryInfoGet:1598 (_sheet_name=ELTR) | 없음 | 아래 표 |

### SCP0107_GET_CAPA_TEEP_ASSEMBLY, SCP0107_GET_CAPA_TEEP_ELTR 참조 객체
파서 출력은 두 SP 합집합임. EXEC:SCP0107_GET_CAPA_TEEP_ELTR 뒤에 처음 나온 객체만 ELTR 쪽으로 구분함. 앞쪽 객체를 ELTR 도 쓰는지는 확인 필요.

| 구분 | ASSEMBLY 구간 | ELTR 구간 (처음 등장) |
|---|---|---|
| 실테이블 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF |
| 함수 | FN_SCP0104_GET_SPREAD_TITLE, STRING_SPLIT, SCM_ARR_SPL_CNT | 없음 |
| 임시 테이블 #TBLSCP0107_ | DATE_COLS, PLAN_TP, MEASURE_ALL, MEASURE_VISIBLE, MEASURE, DAY_CNT, RAW_TEMP_ALL, YYYYMM_DDN, OPERATION_KEY, OPERATION_TOTAL, YYYYMM_DDN_DV, OPERATION_KEY_DV, OPERATION_TOTAL_DV, RAW_ALL, RAW (15개) | EQP, TOTAL_KEY, TOTAL_KEY_DV (3개) |
| 임시 테이블 #TBLSCP0104_ | CODE_ALL, SITE, COMPANY, PLANT, FACTORY, LINE, OPERATION (7개) | 없음 |
| 동적 SQL | DYNAMIC@SCP0107_GET_CAPA_TEEP_ASSEMBLY | DYNAMIC@SCP0107_GET_CAPA_TEEP_ELTR |

- 임시 테이블 합계 25개. #TBLSCP0104_ 7개는 SCP0104 계열과 이름이 같음
- FN_SCP0104_GET_SPREAD_TITLE 은 SCP0104_GET_SPREAD_TITLE 과 SCP0107 조회 SP 가 같이 씀

## 2. 공통코드 분기

| 호출 | 분기 | 테이블 |
|---|---|---|
| biz:CommonData.YesOrNo | Data.Common[case Type.YesOrNo] > Data.CallBizData | 확인 필요 |
| SP 내부 LOOKUP | SCP0104_GET_SPREAD_TITLE, SCP0107 조회 SP | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |

- SCM_ADM_LOOKUP_MASTER_DETAIL 에 SCP0107 값이 든 행 2건 있음
- 조회조건 UsrCheckedList 7개, UsrCombo 2개 목록 데이터 SP 는 추출되지 않음. 확인 필요

## 3. FoxQuery 미등록, 직접 호출 SP

| 항목 | 결과 |
|---|---|
| FoxQuery 미등록 | 0건 (5개 엔드포인트 MATCH 3, MATCH_PATTERN 1, BIZ_MATCH 1) |
| 동적 SP 이름 | 1건. `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}` 이 시트 이름으로 ASSEMBLY, ELTR 를 고름 |
| 다른 화면 SP 호출 | SCP0083_GET_DIO_REPORT_H (팝업), SCM0002_GET_TITLESET_POPUP (팝업), SCP0104_GET_SPREAD_TITLE (메인) |
| 주석 처리됨 호출 | 0건 |

## 4. 관련 메타 행

| 메타 테이블 | 행 수 |
|---|---:|
| SCM_MST_SHEET_COLUMNS | 50 (ASSEMBLY 25, ELTR 25) |
| SCM_MST_SHEET_MEASURE | 56 (ASSEMBLY 28, ELTR 28) |
| SCM_MST_TITLESET_USER | 137 |
| SCM_ADM_LOOKUP_MASTER_DETAIL | 2 |
| SCM_ADM_DB_SCRIPT_BACKUP | 49 |
| TB_FX_GroupMenuAuth | 5 |
| TB_FX_Favorite | 3 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |

## 5. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | MSSQL 키워드 금지 목록 대상. SCP0107 조회 SP 에서 참조함 |
| 2 | 임시 테이블 25개 | # 임시 테이블을 GTT 또는 WITH 절로 바꿈. #TBLSCP0104_ 7개는 SCP0104 쪽 GTT 와 이름 충돌 여부 확인 필요 |
| 3 | 동적 SQL 3곳 | SCP0083, SCP0107 ASSEMBLY, SCP0107 ELTR. EXECUTE IMMEDIATE 또는 SYS_REFCURSOR 로 바꿈 |
| 4 | 날짜 컬럼 피벗 | #TBLSCP0107_DATE_COLS, YYYYMM_DDN 이 날짜 컬럼을 만듦. 조회 기간 최대 길이와 Oracle 컬럼 1000개 한도(ORA-01792) 확인 필요 |
| 5 | SCM0002_GET_TITLESET_POPUP 의 INSERT | 조회 SP 가 SCM_MST_TITLESET_USER 에 INSERT 함. Oracle 에서 커밋 위치 확인 필요 |
| 6 | SCM_ARR_SPL_CNT, FN_SCM_SYS_NVL | Oracle 쪽 같은 이름 함수 존재 여부 확인 필요 |
| 7 | SP 이름 분기 | TO-BE 에서 PKG 프로시저 2개 유지 또는 시트 구분 파라미터 1개로 합칠지 결정 필요 |

## 6. 난이도

| SP | 난이도 | 근거 |
|---|---|---|
| SCP0107_GET_CAPA_TEEP_ASSEMBLY | 상 | 임시 테이블 22개, 동적 SQL, STRING_SPLIT, 날짜 피벗 |
| SCP0107_GET_CAPA_TEEP_ELTR | 상 | 동적 SQL, 임시 테이블 3개 이상(ASSEMBLY 공유분 확인 필요) |
| SCP0083_GET_DIO_REPORT_H | 확인 필요 | 동적 SQL 만 추출됨. 본문 미확인 |
| SCM0002_GET_TITLESET_POPUP | 중 | EXEC 1단계, INSERT 포함 |
| SCP0104_GET_SPREAD_TITLE | 하 | 테이블 2개, 함수 1개 |

=== FILE: tobe_design.md ===
# SCP0107 TO-BE 설계 입력

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 | TO-BE 컴포넌트 | 값 추출 | 변경 이벤트 |
|---:|---|---|---|---|---|
| 1 | clbDivision | Division Text 미기재 | MultiSelect | getDivision:203 GetCheckedListValue | 머리글 갱신 |
| 2 | cboVersion | Plan Month | ComboBox | 확인 필요 | 머리글 갱신 |
| 3 | cboVersionSeq | Version | ComboBox | 확인 필요 | 머리글 갱신 |
| 4 | txtPlanType | PlanType Text 미기재 | 읽기 전용 입력칸 | 값 출처 확인 필요 | 없음 |
| 5 | clbSite | Site | MultiSelect | getSite:363 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 6 | clbPlant | Plant | MultiSelect | getPlant:401 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 7 | clbFactory | Building | MultiSelect | getFactory:425 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 8 | clbLine | Line | MultiSelect | getLine:449 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 9 | clbOperation | Operation | MultiSelect | getOperation:473 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 10 | clbElectrodeType | Line Type | MultiSelect | getElectrodeType:497 GetCheckedListValueNone | 없음 |
| 11 | rgrpDivisionType | lciDivisionType Text 미기재 | 라디오 그룹 | 확인 필요 | 머리글 갱신 |

- 컨트롤 배치 순서는 LayoutControl 좌표가 Fact Pack 에 없어 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | AS-IS SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > CreateSpread > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 머리글(날짜 컬럼) 조회 API |
| Division, Plan Month, Version, DivisionType 변경 | 각 핸들러 > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 머리글 조회 API 재호출 |
| btnColumn 클릭 | btnColumn_Click > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 머리글 조회 API. 팝업 열기 여부 확인 필요 |
| 조회 | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0107_GET_CAPA_TEEP_ASSEMBLY 또는 SCP0107_GET_CAPA_TEEP_ELTR | 시트 구분 파라미터를 받는 메인 조회 API 1개 또는 시트별 2개 |
| 팝업 열기 | SCP0107_CAPAReportPopup .ctor > GetTitleSet | SCM0002_GET_TITLESET_POPUP | 컬럼 설정 조회 API (공통 타이틀셋 API 재사용 후보) |
| 팝업 조회 | 팝업 FindButton > FindData | SCP0083_GET_DIO_REPORT_H | 사용 여부 확인 뒤 결정 |
| 조회조건 목록 | 미추출 | 미추출 | 콤보 메타 또는 공통 API, 확인 필요 |

## 3. division별 Grid 변형

| 시트 | division 14종 표시 컬럼 | 시트 사이 차이 |
|---|---|---|
| ASSEMBLY | 17 (차이 없음) | ELTR_LN_TP_CD 필수, OPERATION_NAME 필수 |
| ELTR | 16 (차이 없음) | ELTR_LN_TP_CD 숨김, OPERATION_NAME 기본 |
| SpdBase | 하드코딩 2컬럼 (COLUMN_NAME 숨김) | 팝업 좌측 |
| SpdUser | 하드코딩 2컬럼 (COLUMN_NAME 숨김) | 팝업 우측 |

- 메인 Grid 머리글 3행, 같은 라벨 병합 있음(MergeKeyColumns:1265~1267)
- 날짜 컬럼은 SP 가 만듦. 메타 컬럼 뒤에 붙는 위치는 _fixed_column_name 기준(RefreshSheetHeader:1279)

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 내용 |
|---|---|
| 호출 SP 종류 | GET 5종. 저장, 삭제 SP 호출 없음 |
| 쓰기 발생 지점 | SCM0002_GET_TITLESET_POPUP 이 SCM_MST_TITLESET_USER 에 INSERT 함(기본 타이틀셋) |
| IsEditMode 참조 | SetVisibleSheetColumns:1459 |
| 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 값 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | _SHEETS 키 값과 시트 탭 순서 |
| 2 | 팝업 여는 위치, 팝업 FindData 의 SCP0083_GET_DIO_REPORT_H 사용 여부 |
| 3 | 조회조건 9개 목록 데이터 출처 |
| 4 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 변경 때 하위 목록 갱신 규칙 |
| 5 | rgrpDivisionType 항목과 기본값, DivisionType 값이 시트 선택에 쓰이는지 여부 |
| 6 | txtPlanType 값 출처, dtProgressStatusCurr(PROG_STAT) 조회 SP |
| 7 | 날짜 컬럼 최대 개수(Oracle 1000 컬럼 한도 대비) |
| 8 | 팝업 SetTitleSet 이 쓰는 컬럼 8개 중 하드코딩되지 않은 6개 컬럼 생성 위치 |
