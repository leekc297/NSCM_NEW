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
