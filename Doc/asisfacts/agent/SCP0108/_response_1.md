=== FILE: analysis.md ===
# SCP0108 AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0108 |
| 도메인 | SCP (Report) |
| 클래스 | SCP0108_CAPA_LOB_Report |
| Form Text | "SCP0108_CAPA_LOB_Report" (Designer.cs:1032) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.csproj |
| .sln 등록 | 미등록 (sln_registered=N, current 로 취급함) |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0108_CAPA_LOB_Report.cs | 1626 |
| current | SCP0108_CAPA_LOB_Report.Designer.cs | 1119 |
| shared | 없음 | - |
| legacy | 없음 | - |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| FindButton | FindButton → FindData → FindDataMain → SetQueryInfoGet | 1448 | `SCP.SCP0108_GET_CAPA_LOB_CURRENT` | MATCH |
| FindButton | FindButton → FindData → FindDataMain → SetQueryInfoGet | 1452 | `SCP.SCP0108_GET_CAPA_LOB` | MATCH |
| this.Load | Form_Load → InitDatasAll → RefreshBottleneck | 882 | `biz:CommonData.YesOrNo` | BIZ_MATCH |
| this.Load | Form_Load → CreateSpread → RefreshSheetHeader → GetSpdTitle | 1179 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| btnColumn.Click | btnColumn_Click → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1179 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| cboDivision.SelectedIndexChanged | cboDivision_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1179 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| cboVersion.SelectedIndexChanged | cboVersion_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1179 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| cboVersionSeq.SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1179 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| rgrpDivisionType.SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 1179 | `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH |
| 진입점 미연결 | 필드 초기화 dtYesOrNo | 69 | `biz:CommonData.YesOrNo` | BIZ_MATCH |

- SetQueryInfoGet 1448줄, 1452줄 두 SP 중 어느 쪽을 부르는지 정하는 분기 조건 확인 필요
- 헤더 갱신 진입 경로 5건(btnColumn, cboDivision, cboVersion, cboVersionSeq, rgrpDivisionType)이 BeforeFindData 를 공유함

## 3. 엔드포인트 목록

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블 (임시 테이블 제외) |
|---|---|---:|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 없음 (Data.Common → Data.CallBizData) | 확인 필요 |
| `SCP.SCP0104_GET_SPREAD_TITLE` | MATCH | 1 | SCP0104_GET_SPREAD_TITLE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE |
| `SCP.SCP0108_GET_CAPA_LOB_CURRENT` | MATCH | 1 | SCP0108_GET_CAPA_LOB_CURRENT | SCM_MST_BUCKET, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LOSS_PLAN_MDL, SCM_MST_DIVISION, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `SCP.SCP0108_GET_CAPA_LOB` | MATCH | 1 | SCP0108_GET_CAPA_LOB | SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_RPT_CAPA_LOB, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE |

- 저장(C/U/D) 엔드포인트 없음. 조회 전용 화면임
- 주석 처리됨 호출 0건

### 3-1. 엔드포인트 미확인 데이터

| 메서드 | 줄 | 내용 | 비고 |
|---|---:|---|---|
| GetCurrVersionProgessStatus | 148 | dtProgressStatusCurr.Rows[0]["PROG_STAT"] 읽음 | dtProgressStatusCurr 를 채우는 엔드포인트 확인 필요 |
| ShowItem | 1588 | LookupService.Init 호출, USER_ID 읽음 | 조회 엔드포인트 확인 필요 |
| RefreshPlanType | 1015 | txtPlanType.Text = _plan_type | _plan_type 출처 확인 필요 |

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 연결 엔드포인트 |
|---|---|---|---|---|
| this.btnColumn | Click | btnColumn_Click | Designer InitializeComponent:208 | SCP.SCP0104_GET_SPREAD_TITLE |
| this | Load | Form_Load | .ctor:860 | biz:CommonData.YesOrNo, SCP.SCP0104_GET_SPREAD_TITLE |
| this.cboDivision | SelectedIndexChanged | cboDivision_SelectedIndexChanged | InitEvent:1236 | SCP.SCP0104_GET_SPREAD_TITLE |
| this.cboVersion | SelectedIndexChanged | cboVersion_SelectedIndexChanged | InitEvent:1237 | SCP.SCP0104_GET_SPREAD_TITLE |
| this.cboVersionSeq | SelectedIndexChanged | cboVersionSeq_SelectedIndexChanged | InitEvent:1238 | SCP.SCP0104_GET_SPREAD_TITLE |
| this.clbSite | SelectedIndexChanged | clbSite_SelectedIndexChanged | InitEvent:1239 | 추출 없음, 동작 확인 필요 |
| this.clbPlant | SelectedIndexChanged | clbPlant_SelectedIndexChanged | InitEvent:1240 | 추출 없음, 동작 확인 필요 |
| this.clbFactory | SelectedIndexChanged | clbFactory_SelectedIndexChanged | InitEvent:1241 | 추출 없음, 동작 확인 필요 |
| this.clbLine | SelectedIndexChanged | clbLine_SelectedIndexChanged | InitEvent:1242 | 추출 없음, 동작 확인 필요 |
| this.clbOperation | SelectedIndexChanged | clbOperation_SelectedIndexChanged | InitEvent:1243 | 추출 없음, 동작 확인 필요 |
| this.rgrpDivisionType | SelectedIndexChanged | rgrpDivisionType_SelectedIndexChanged | InitEvent:1245 | SCP.SCP0104_GET_SPREAD_TITLE |
| this.spdMain | TopChange | spdMain_TopChange | InitEvent:1247 | 추출 없음, 동작 확인 필요 |
| this.btnItemId | Click | btnItem_Click | InitEvent:1249 | 추출 없음, ShowItem 경유 LookupService 확인 필요 |

- clbElectrodeType 은 이벤트 배선 없음
- btnItem_Click 1610줄에서 txtItem.Text = nicknames 대입함

## 5. Grid 구성

구성 방식: META(프레임워크) (+코드 표시/라벨 변경)

- spdMain 1개에 시트 2개를 코드로 추가함. CreateSpread 1167줄 AddSheet CURRENT, 1168줄 AddSheet CUTOFF (인자 3, 1, 35)
- InitSpread 1199줄 GetSheetInfo(spdMain.Name, 0), 1203줄 InitSheet(_sheet_idx), 1205줄 ChangeSheet
- RefreshSheetHeader 1211줄 GetSpdTitle(COLUMN_NAME, SORT_ORDER_NO 읽음), 1213줄 SetSheetHeaderColumnSCP(헤더 행 3, refreshAllColumn, _fixed_column_name)로 메타 컬럼 생성
- SetVisibleSheetColumns 1347줄 SetVisibleSheetColumn(columnNames=null)
- ChangeColumnNameToCodeName 890줄, 895줄에서 DataTable 컬럼명을 CODE, NAME 으로 변경함 (Grid 컬럼 변경 여부 확인 필요)
- Designer 998~1001줄 헤더 스타일 지정 (HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General)
- 날짜 컬럼은 SP 동적 SQL 이 만듦. 메타 대비 실행 결과 차이 1260건 (42개 시트×division 비교, grid_diff.csv)

### 5-1. division별 차이

| 시트 | 연결 규칙 | 메타 행 | 표시 컬럼 수 (14개 division) | division 간 차이 |
|---|---|---:|---:|---|
| CURRENT | META+코드연결 | 14 | 14 | 없음 |
| CUTOFF | META+코드연결 | 15 | 15 | 없음 |
| MAIN | 메타 정의만, 코드 미참조 | 15 | 0 (전부 숨김) | 없음 |

- 대상 division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC
- CUTOFF 는 CURRENT 컬럼에 DV 1개 추가함
- 필수 컬럼 3개: ELTR_LN_TP_CD, NICK_NAME, OPERATION_NAME
- 코드 분기로 division별 표시를 바꾸는 줄 0건

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SetQueryInfoGet 에서 SCP0108_GET_CAPA_LOB_CURRENT(1448) 와 SCP0108_GET_CAPA_LOB(1452) 선택 조건 | flow.csv 에 분기 조건 없음 |
| 2 | rgrpDivisionType 항목 값과 CURRENT, CUTOFF 시트 전환 관계 | RadioGroup Items 추출 없음 |
| 3 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 핸들러 동작 | 엔드포인트 추출 없음 |
| 4 | spdMain_TopChange 동작 | 엔드포인트 추출 없음 |
| 5 | dtProgressStatusCurr 조회 엔드포인트 | 148줄 PROG_STAT 읽기만 추출됨 |
| 6 | btnItem_Click → ShowItem → LookupService.Init 조회 대상 | 1588줄 USER_ID 읽기만 추출됨 |
| 7 | cboBottleneck 값이 SP 파라미터로 넘어가는지 | 파라미터 추출 없음 |
| 8 | dtYesOrNo 필드(69줄) 사용처 | 진입점 미연결 |
| 9 | MAIN 시트 메타 15행 폐기 여부 | 코드 미참조, 전부 숨김 |
| 10 | usrLayoutControl1(657×184) 부모 컨트롤 | controls.csv parent 빈값 |

=== FILE: source_links.md ===
# SCP0108 소스 링크

기준 폴더: `06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/`

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L69) | 필드 dtYesOrNo | 69 | biz:CommonData.YesOrNo (진입점 미연결) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L882) | RefreshBottleneck | 882 | cboBottleneck DataBind → biz:CommonData.YesOrNo |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1179) | GetSpdTitle | 1179 | SCP.SCP0104_GET_SPREAD_TITLE |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1448) | SetQueryInfoGet | 1448 | SCP.SCP0108_GET_CAPA_LOB_CURRENT |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1452) | SetQueryInfoGet | 1452 | SCP.SCP0108_GET_CAPA_LOB |

## 2. 이벤트 배선

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.Designer.cs#L208) | InitializeComponent | 208 | btnColumn.Click += btnColumn_Click |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L860) | .ctor | 860 | Load += Form_Load |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1236) | InitEvent | 1236 | cboDivision.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1237) | InitEvent | 1237 | cboVersion.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1238) | InitEvent | 1238 | cboVersionSeq.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1239) | InitEvent | 1239 | clbSite.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1240) | InitEvent | 1240 | clbPlant.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1241) | InitEvent | 1241 | clbFactory.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1242) | InitEvent | 1242 | clbLine.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1243) | InitEvent | 1243 | clbOperation.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1245) | InitEvent | 1245 | rgrpDivisionType.SelectedIndexChanged |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1247) | InitEvent | 1247 | spdMain.TopChange |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1249) | InitEvent | 1249 | btnItemId.Click += btnItem_Click |

## 3. Grid, 메타 처리

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L890) | ChangeColumnNameToCodeName | 890 | ColumnName = "CODE" |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L895) | ChangeColumnNameToCodeName | 895 | ColumnName = "NAME" |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1167) | CreateSpread | 1167 | AddSheet CURRENT |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1168) | CreateSpread | 1168 | AddSheet CUTOFF |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1199) | InitSpread | 1199 | GetSheetInfo(spdMain.Name, 0) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1203) | InitSpread | 1203 | InitSheet(_sheet_idx) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1205) | InitSpread | 1205 | ChangeSheet |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1211) | RefreshSheetHeader | 1211 | GetSpdTitle 호출 |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1213) | RefreshSheetHeader | 1213 | SetSheetHeaderColumnSCP(_si, 3, refreshAllColumn, _fixed_column_name) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1347) | SetVisibleSheetColumns | 1347 | SetVisibleSheetColumn(_si, this.IsEditMode, null) |
| [SCP0108_CAPA_LOB_Report.Designer.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.Designer.cs#L998) | InitializeComponent | 998~1001 | 헤더 정렬, NoteIndicatorColor, Parent 지정 |

## 4. 조회조건 값 수집, 기타

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L148) | GetCurrVersionProgessStatus | 148 | PROG_STAT 읽음 |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L198) | getDivision | 198 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L410) | getSite | 410 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L448) | getPlant | 448 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L472) | getFactory | 472 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L496) | getLine | 496 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L520) | getOperation | 520 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L568) | getElectrodeType | 568 | GetCheckedListValueNone (CODE) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1015) | RefreshPlanType | 1015 | txtPlanType.Text = _plan_type |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1588) | ShowItem | 1588 | LookupService.Init (USER_ID) |
| [SCP0108_CAPA_LOB_Report.cs](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0108_CAPA_LOB_Report/SCP0108_CAPA_LOB_Report.cs#L1610) | btnItem_Click | 1610 | txtItem.Text = nicknames |

=== FILE: web_components.md ===
# SCP0108 화면 컴포넌트 매핑

## 1. 화면 배치

| 영역 | 컨트롤 | Dock | Size | 세로 비율 |
|---|---|---|---|---:|
| 상단 조회조건 | usrConditionPanel1 (HidePanel) | Top | 1346×110 | 19.2% |
| 하단 Grid | spdMain | Fill | 1346×464 | 80.8% |

- SplitContainer 없음. Orientation, SplitterDistance 추출값 없음
- 비율은 110 / 574, 464 / 574 로 계산함
- 조회조건 레이아웃 usrLayoutControl2 1346×110, layoutControlGroup2 1346×116
- usrLayoutControl1(657×184, Dock Fill) 배치 위치 확인 필요

## 2. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | LayoutControlItem | Size | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|---|---|
| cboDivision | UsrCombo | 확인 필요 | Division | 148×20 | Wijmo ComboBox | 변경 시 헤더 갱신 |
| cboVersion | UsrCombo | Plan Month | Division1 | 126×20 | Wijmo ComboBox | 변경 시 헤더 갱신 |
| cboVersionSeq | UsrCombo | Version | VersionSeq | 87×20 | Wijmo ComboBox | 변경 시 헤더 갱신 |
| txtPlanType | TextBox | 확인 필요 | PlanType | 37×21 | 읽기 전용 Input | Enabled false, RefreshPlanType 1015줄 값 대입 |
| cboProgressStatus | UsrCombo | Status | Division3 | 100×20 | 읽기 전용 ComboBox | Enabled false |
| clbSite | UsrCheckedList | Site | layoutControlItem8 | 166×21 | Wijmo MultiSelect | |
| clbPlant | UsrCheckedList | Plant | layoutControlItem2 | 160×21 | Wijmo MultiSelect | |
| clbFactory | UsrCheckedList | Building | layoutControlItem4 | 246×21 | Wijmo MultiSelect | |
| clbLine | UsrCheckedList | Line | layoutControlItem6 | 265×21 | Wijmo MultiSelect | |
| clbOperation | UsrCheckedList | Operation | lciOperation | 133×21 | Wijmo MultiSelect | |
| clbElectrodeType | UsrCheckedList | Line Type | lciElectrodeType | 133×21 | Wijmo MultiSelect | 이벤트 배선 없음 |
| txtItem | TextBox | Basic Nickname | layoutControlItem11 | 175×24 | Input | btnItem_Click 결과 nicknames 대입 |
| btnItemId | UsrButton | layoutControlItem2 | layoutControlItem10 | 24×24 | 팝업 버튼 | ShowItem, LookupService |
| cboBottleneck | UsrComboBox | Bottleneck | layoutControlItem9 | 60×20 | Wijmo ComboBox | YesOrNo 공통 데이터 |
| rgrpDivisionType | RadioGroup | 확인 필요 | lciDivisionType | 292×24 | Radio 그룹 | 항목 값 확인 필요 |
| btnColumn | UsrButton | 확인 필요 | layoutControlItem1 | 24×24 | 컬럼 설정 버튼 | 헤더 갱신 |
| spdMain | FpSpread | - | - | 1346×464 | Wijmo FlexGrid | 시트 CURRENT, CUTOFF |

- btnItemId 의 LayoutControlItem Text 원문 "layoutControlItem2" 는 Designer 기본값이며 화면 표시 여부 확인 필요
- EmptySpaceItem 3개: emptySpaceItem4 641×32, emptySpaceItem1 491×32, emptySpaceItem2 141×32

## 3. 시트별 Grid 컬럼 (grid_effective 기준)

division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 동일함.

### 3-1. CURRENT (14컬럼, META+코드연결)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| COMPANY_ID | Company | 기본 |
| DIVISION_ID | Div | 기본 |
| ELTR_LN_TP_CD | Line Type | 필수 |
| LINE_ID | Line | 기본 |
| LINE_NAME | Line Name | 기본 |
| NICK_NAME | Basic Nickname | 필수 |
| OPERATION_ID | Operation | 기본 |
| OPERATION_NAME | Operation Name | 필수 |
| PLANT_ID | Plant | 기본 |
| PLANT_NAME | Plant Name | 기본 |
| SITE_ID | Site | 기본 |
| SITE_NAME | Site Name | 기본 |
| VER_ID | Ver | 기본 |
| VER_SEQ | Seq | 기본 |

### 3-2. CUTOFF (15컬럼, META+코드연결)

CURRENT 14컬럼에 DV(라벨 "DV", 기본) 1개 추가함.

### 3-3. MAIN (메타 15행, 코드 미참조)

| 컬럼 | 라벨 | 구분 |
|---|---|---|
| COMPANY_ID | Company | 숨김 |
| DIVISION_ID | Div | 숨김 |
| ELTR_LN_TP_CD | Line Type | 숨김 |
| FACTORY_ID | Building | 숨김 |
| FACTORY_NAME | Building | 숨김 |
| LINE_ID | Line | 숨김 |
| LINE_NAME | Line | 숨김 |
| NICK_NAME | Basic Nickname | 숨김 |
| OPERATION_ID | Operation | 숨김 |
| PLANT_ID | Plant | 숨김 |
| PLANT_NAME | Plant | 숨김 |
| SITE_ID | Site | 숨김 |
| SITE_NAME | Site | 숨김 |
| VER_ID | Ver | 숨김 |
| VER_SEQ | Seq | 숨김 |

- MAIN 은 FACTORY_ID, FACTORY_NAME 이 있고 OPERATION_NAME 이 없음. 폐기 후보임

### 3-4. 코드 하드코딩, 표시 변경

| 메서드 | 줄 | 내용 |
|---|---:|---|
| CreateSpread | 1167, 1168 | AddSheet CURRENT, CUTOFF (인자 3, 1, 35 의미 확인 필요) |
| RefreshSheetHeader | 1213 | SetSheetHeaderColumnSCP 헤더 행 3, 고정 컬럼 _fixed_column_name |
| SetVisibleSheetColumns | 1347 | SetVisibleSheetColumn, columnNames null |
| Designer InitializeComponent | 998~1001 | 헤더 정렬 General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced" |

- 날짜 컬럼은 SP 동적 SQL 이 생성함. 메타에 없음
- division별 코드 분기 0건

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 근거 |
|---|---|---|
| CURRENT | META+코드연결 | CreateSpread:1167 AddSheet |
| CUTOFF | META+코드연결 | CreateSpread:1168 AddSheet |
| MAIN | 메타 정의만, 코드 미참조 | 코드 참조 0건 |

- 표시 시트 선택은 InitSpread 1203줄 InitSheet(_sheet_idx), 1205줄 ChangeSheet 에서 함. _sheet_idx 결정 조건 확인 필요
- CURRENT 시트와 SCP0108_GET_CAPA_LOB_CURRENT, CUTOFF 시트와 SCP0108_GET_CAPA_LOB 대응 여부 확인 필요

=== FILE: oracle_migration.md ===
# SCP0108 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 호출 위치 | 참조 테이블, 함수 | 임시 테이블 | 동적 SQL | MSSQL 전용 |
|---|---|---|---:|---|---|
| SCP0104_GET_SPREAD_TITLE | GetSpdTitle:1179 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE | 0 | 없음 | 없음 |
| SCP0108_GET_CAPA_LOB_CURRENT | SetQueryInfoGet:1448 | SCM_MST_BUCKET, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LOSS_PLAN_MDL, SCM_MST_DIVISION, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 13 | 있음 | STRING_SPLIT |
| SCP0108_GET_CAPA_LOB | SetQueryInfoGet:1452 | SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_RPT_CAPA_LOB, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE | 13 | 있음 | STRING_SPLIT |

### 1-1. EXEC 체인

| SP | EXEC 대상 |
|---|---|
| SCP0104_GET_SPREAD_TITLE | 자기 자신만 기록됨. 함수 FN_SCP0104_GET_SPREAD_TITLE 참조 |
| SCP0108_GET_CAPA_LOB_CURRENT | 자기 자신만 기록됨. 동적 SQL DYNAMIC@SCP0108_GET_CAPA_LOB_CURRENT |
| SCP0108_GET_CAPA_LOB | 자기 자신만 기록됨. 동적 SQL DYNAMIC@SCP0108_GET_CAPA_LOB, 함수 FN_SCP0104_GET_SPREAD_TITLE 참조 |

### 1-2. 임시 테이블

| SP | 임시 테이블 |
|---|---|
| SCP0108_GET_CAPA_LOB_CURRENT | #TBLSCP0108_DATE_COLS, #SCP_MST_CAPA_LINE_ASSIGN, #SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, #SCP_MST_CAPA_LOSS_PLAN_MDL, #ADJ_PRDN_CAPA, #SCM_MST_DIVISION, #TBLSCP0104_CODE_ALL, #TBLSCP0104_SITE, #TBLSCP0104_COMPANY, #TBLSCP0104_PLANT, #TBLSCP0104_FACTORY, #TBLSCP0104_LINE, #TBLSCP0104_OPERATION |
| SCP0108_GET_CAPA_LOB | #TBLSCP0108_DATE_COLS, #TBLSCP0108_PLAN_TP, #TBLSCP0104_CODE_ALL, #TBLSCP0104_SITE, #TBLSCP0104_COMPANY, #TBLSCP0104_PLANT, #TBLSCP0104_FACTORY, #TBLSCP0104_LINE, #TBLSCP0104_OPERATION, #TBLSCP0108_RAW_TEMP, #TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, #TBLSCP0108_RAW1, #TBLSCP0108_RAW |

- 공통 임시 테이블 8개: #TBLSCP0108_DATE_COLS, #TBLSCP0104_CODE_ALL, #TBLSCP0104_SITE, #TBLSCP0104_COMPANY, #TBLSCP0104_PLANT, #TBLSCP0104_FACTORY, #TBLSCP0104_LINE, #TBLSCP0104_OPERATION
- #TBLSCP0104_* 는 SCP0104 계열 이름, #TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN 은 SCP0105 계열 이름임. 다른 화면 SP 와 GTT 공유 여부 확인 필요
- #ADJ_PRDN_CAPA 는 INSERT 만 추출됨. SELECT 사용처 확인 필요

## 2. 공통코드 분기

| 코드 | 경로 | 테이블 |
|---|---|---|
| Type.YesOrNo | UsrComboBox.DataBind → Data.Common → Data.CallBizData (RefreshBottleneck:882) | 확인 필요 |
| Type.YesOrNo | Data.Common → Data.CallBizData (필드 dtYesOrNo:69) | 확인 필요 |

- DataBind 가 읽는 컬럼: CODE, NAME

## 3. FoxQuery 미등록, 직접 호출 SP

- FoxQuery 미등록 0건. SP 엔드포인트 3건 MATCH
- 직접 호출 SP 0건
- biz:CommonData.YesOrNo 는 FoxQuery 외 Biz 호출임

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | SCP0108_GET_CAPA_LOB_CURRENT, SCP0108_GET_CAPA_LOB | STRING_SPLIT 참조 2건. Oracle 분리 함수 또는 REGEXP_SUBSTR 계층 쿼리로 변환 필요 |
| 2 | 두 SP 동적 SQL | 날짜 컬럼 피벗 생성. 조회 기간이 길면 Oracle 컬럼 1000개 한도(ORA-01792) 점검 필요 |
| 3 | 임시 테이블 SP당 13개 | GTT 또는 WITH 절 전환 방식 결정 필요 |
| 4 | FN_SCP0104_GET_SPREAD_TITLE | SCP0104_GET_SPREAD_TITLE, SCP0108_GET_CAPA_LOB 2곳에서 참조. Oracle 함수 선행 전환 필요 |
| 5 | SCP0104_GET_SPREAD_TITLE | SCP0104 화면과 공용 SP. 시그니처 변경 시 SCP0104 영향 확인 필요 |
| 6 | SCP_MST_CAPA_LINE_ASSIGN_CUTF | SCP0108_GET_CAPA_LOB 만 참조. CUTOFF 데이터 원천 여부 확인 필요 |
| 7 | 결과셋 컬럼 | 메타 대비 실행 결과 차이 1260건(grid_diff.csv). 날짜 컬럼명 규칙을 Oracle 결과와 대조 필요 |

### 4-1. 난이도 근거

| SP | 임시 테이블 | 동적 SQL | MSSQL 전용 함수 | 실 테이블 |
|---|---:|---:|---:|---:|
| SCP0104_GET_SPREAD_TITLE | 0 | 0 | 0 | 2 |
| SCP0108_GET_CAPA_LOB_CURRENT | 13 | 1 | 1 | 8 |
| SCP0108_GET_CAPA_LOB | 13 | 1 | 1 | 8 |

- 등급 기준 미정. 수치만 기재함

=== FILE: tobe_design.md ===
# SCP0108 TO-BE 설계 기초

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 원문 | 입력 형태 | 값 수집 메서드 | 비고 |
|---:|---|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 선택 | getDivision:198 | 변경 시 헤더 갱신 |
| 2 | cboVersion | Plan Month | 단일 선택 | 확인 필요 | 변경 시 헤더 갱신 |
| 3 | cboVersionSeq | Version | 단일 선택 | 확인 필요 | 변경 시 헤더 갱신 |
| 4 | txtPlanType | 확인 필요 | 읽기 전용 | RefreshPlanType:1015 | Enabled false |
| 5 | cboProgressStatus | Status | 읽기 전용 | GetCurrVersionProgessStatus:148 (PROG_STAT) | Enabled false |
| 6 | clbSite | Site | 다중 선택 | getSite:410 | |
| 7 | clbPlant | Plant | 다중 선택 | getPlant:448 | |
| 8 | clbFactory | Building | 다중 선택 | getFactory:472 | |
| 9 | clbLine | Line | 다중 선택 | getLine:496 | |
| 10 | clbOperation | Operation | 다중 선택 | getOperation:520 | |
| 11 | clbElectrodeType | Line Type | 다중 선택 | getElectrodeType:568 | |
| 12 | txtItem + btnItemId | Basic Nickname | 텍스트 + 팝업 | btnItem_Click:1610 | 팝업 결과 nicknames 대입 |
| 13 | cboBottleneck | Bottleneck | 단일 선택 | RefreshBottleneck:882 | YesOrNo 공통 데이터 |
| 14 | rgrpDivisionType | 확인 필요 | 라디오 | 확인 필요 | 변경 시 헤더 갱신 |

- 컨트롤 순서는 controls.csv 선언 순서가 아님. 화면 배치 순서 확인 필요
- 다중 선택 7건은 GetCheckedListValueNone 으로 CODE 값을 모음

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | API 후보 | 비고 |
|---|---|---|---|
| 화면 로드 | Form_Load → InitDatasAll → RefreshBottleneck | YesOrNo 공통 콤보 | biz:CommonData.YesOrNo |
| 화면 로드 | Form_Load → CreateSpread → RefreshSheetHeader → GetSpdTitle | 헤더 조회 (SCP0104_GET_SPREAD_TITLE 대응) | 시트 2개 생성 |
| 조회 버튼 | FindButton → FindData → FindDataMain → SetQueryInfoGet | 조회 (SCP0108_GET_CAPA_LOB_CURRENT 대응) | 선택 조건 확인 필요 |
| 조회 버튼 | FindButton → FindData → FindDataMain → SetQueryInfoGet | 조회 (SCP0108_GET_CAPA_LOB 대응) | 선택 조건 확인 필요 |
| 컬럼 버튼 | btnColumn_Click → BeforeFindData → RefreshSheetHeader | 헤더 조회 | |
| Division, Plan Month, Version 변경 | 각 SelectedIndexChanged → BeforeFindData → RefreshSheetHeader | 헤더 조회 | |
| rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader | 헤더 조회 | 시트 전환 여부 확인 필요 |
| Site, Plant, Building, Line, Operation 변경 | 각 SelectedIndexChanged | 확인 필요 | 하위 목록 갱신 여부 확인 필요 |
| Nickname 팝업 | btnItem_Click → ShowItem → LookupService.Init | 확인 필요 | USER_ID 사용 |
| Grid 스크롤 | spdMain_TopChange | 확인 필요 | |
| Status 표시 | GetCurrVersionProgessStatus | 확인 필요 | PROG_STAT 1건 |

- 저장 API 없음

## 3. division별 Grid 변형

| 시트 | 표시 컬럼 | division 차이 |
|---|---:|---|
| CURRENT | 14 (필수 3, 기본 11) | 14개 division 동일 |
| CUTOFF | 15 (필수 3, 기본 12) | 14개 division 동일. DV 추가 |
| MAIN | 0 | 메타 15행 전부 숨김, 코드 미참조 |

- 필수 컬럼: ELTR_LN_TP_CD, NICK_NAME, OPERATION_NAME
- 날짜 컬럼은 SP 결과로 동적 생성. 헤더 행 3단(SetSheetHeaderColumnSCP 인자)
- 컬럼 메타 테이블 SCM_MST_SHEET_COLUMNS 44행 (CURRENT 14, CUTOFF 15, MAIN 15)

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | SCP0108 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 5 | 그룹별 권한 값 확인 필요 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 |
| TB_FX_Favorite | 3 | 즐겨찾기 |
| SCM_MST_TITLESET_USER | 62 | 사용자별 컬럼 설정 |
| SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | 값 확인 필요 |
| SCM_ADM_DB_SCRIPT_BACKUP | 12 | SP 스크립트 백업 |

- 엔드포인트는 R(조회)만 있음. C, U, D 호출 0건
- 버튼별 권한 제어 코드 추출 없음

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | SCP0108_GET_CAPA_LOB_CURRENT, SCP0108_GET_CAPA_LOB 선택 조건과 CURRENT, CUTOFF 시트 대응 |
| 2 | rgrpDivisionType 항목 값, 라벨 |
| 3 | cboDivision, txtPlanType, btnColumn 라벨 원문 |
| 4 | Site, Plant, Building, Line, Operation 변경 이벤트 동작 |
| 5 | spdMain_TopChange 동작 |
| 6 | Nickname 팝업 조회 엔드포인트 |
| 7 | dtProgressStatusCurr 조회 엔드포인트 |
| 8 | cboBottleneck 값의 SP 파라미터 전달 여부 |
| 9 | MAIN 시트 메타 15행 처리 |
| 10 | TB_FX_GroupMenuAuth 5행 권한 값 |
