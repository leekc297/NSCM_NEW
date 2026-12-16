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
