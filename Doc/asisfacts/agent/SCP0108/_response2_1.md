=== FILE: business_analysis.md ===
# SCP0108 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0108 |
| 클래스 | SCP0108_CAPA_LOB_Report |
| Form Text | "SCP0108_CAPA_LOB_Report" (Designer.cs:1032) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0108_CAPA_LOB_Report\SCP0108_CAPA_LOB_Report.csproj |
| .sln 등록 | 미등록. current 로 취급함 |
| 업무 구분 | SCP Report, 조회 전용임 |
| 업무 목적 원문 | 화면 설명 원문 추출 없음. 확인 필요 |
| 조회 대상 | 라인별 CAPA LOB 리포트. SP 2개(SCP0108_GET_CAPA_LOB_CURRENT, SCP0108_GET_CAPA_LOB)로 조회함 |
| 표시 | spdMain 시트 2개(CURRENT, CUTOFF)에 표시함. SP와 시트 대응 확인 필요 |
| 범위 | 조회조건 입력, 헤더 조회, 데이터 조회 |
| 범위 밖 | 저장(C/U/D) 엔드포인트 0건. 주석 처리된 호출 0건 |
| 파일 | SCP0108_CAPA_LOB_Report.cs 1626줄, SCP0108_CAPA_LOB_Report.Designer.cs 1119줄, Properties\AssemblyInfo.cs 37줄 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load → InitDatasAll → RefreshBottleneck 이 `biz:CommonData.YesOrNo` 호출 (882줄) | cboBottleneck 에 CODE, NAME 바인딩됨 |
| 2 | 화면 열기 | Form_Load → CreateSpread 가 AddSheet CURRENT(1167줄), CUTOFF(1168줄) 실행. RefreshSheetHeader → GetSpdTitle 이 `SCP.SCP0104_GET_SPREAD_TITLE` 호출 (1179줄) | 시트 2개 생성, 메타 헤더 표시됨 |
| 3 | cboDivision, cboVersion, cboVersionSeq 값 변경 | 각 SelectedIndexChanged → BeforeFindData → RefreshSheetHeader → GetSpdTitle 이 `SCP.SCP0104_GET_SPREAD_TITLE` 호출 | 헤더 다시 만듦 |
| 4 | rgrpDivisionType 선택 변경 | rgrpDivisionType_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 헤더 다시 만듦. 시트 전환 여부 확인 필요 |
| 5 | btnColumn 클릭 | btnColumn_Click → BeforeFindData → RefreshSheetHeader → GetSpdTitle | 헤더 다시 만듦 |
| 6 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 체크 변경 | 각 SelectedIndexChanged 핸들러 실행 | 엔드포인트 추출 없음. 하위 목록 갱신 여부 확인 필요 |
| 7 | btnItemId 클릭 | btnItem_Click → ShowItem → LookupService.Init 호출. USER_ID 읽음 (1588줄) | 선택 결과 nicknames 가 txtItem.Text 에 들어감 (1610줄) |
| 8 | 조회 버튼 클릭 | FindButton → FindData → FindDataMain → SetQueryInfoGet 이 `SCP.SCP0108_GET_CAPA_LOB_CURRENT`(1448줄) 또는 `SCP.SCP0108_GET_CAPA_LOB`(1452줄) 호출 | spdMain 에 결과 표시함. 두 SP 선택 조건 확인 필요 |
| 9 | spdMain 스크롤 | spdMain_TopChange 실행 | 처리 내용 확인 필요 |

## 3. 업무 흐름도

1. 화면 열기: Form_Load
2. 공통 데이터 바인딩: RefreshBottleneck → `biz:CommonData.YesOrNo` → cboBottleneck
3. 그리드 생성: CreateSpread → AddSheet CURRENT, CUTOFF → InitSpread(GetSheetInfo, InitSheet(_sheet_idx), ChangeSheet)
4. 헤더 생성: RefreshSheetHeader → GetSpdTitle → `SCP.SCP0104_GET_SPREAD_TITLE` → SetSheetHeaderColumnSCP(헤더 행 3)
5. 조회조건 입력: cboDivision, cboVersion, cboVersionSeq, rgrpDivisionType 변경 시 4단계 다시 실행
6. 조회조건 입력: clbSite, clbPlant, clbFactory, clbLine, clbOperation, clbElectrodeType, txtItem(btnItemId 팝업), cboBottleneck
7. 조회: FindButton → FindData → FindDataMain → SetQueryInfoGet
8. SP 분기: SetQueryInfoGet 이 `SCP.SCP0108_GET_CAPA_LOB_CURRENT` 또는 `SCP.SCP0108_GET_CAPA_LOB` 호출. 분기 조건 확인 필요
9. 결과 표시: spdMain 의 현재 시트에 메타 컬럼 + SP 동적 날짜 컬럼 표시

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R01 | 조회 SP 2개 중 1개 호출함 | SetQueryInfoGet 1448줄 SCP0108_GET_CAPA_LOB_CURRENT, 1452줄 SCP0108_GET_CAPA_LOB | 분기 조건 추출 없음, 확인 필요 |
| R02 | 헤더 재생성 진입점 6개임 | Form_Load, btnColumn_Click, cboDivision_SelectedIndexChanged, cboVersion_SelectedIndexChanged, cboVersionSeq_SelectedIndexChanged, rgrpDivisionType_SelectedIndexChanged | 확인됨 |
| R03 | 헤더 행 3단임 | RefreshSheetHeader:1213 SetSheetHeaderColumnSCP 인자 iColumnHeaderRowCount=3 | 확인됨 |
| R04 | 날짜 컬럼 앞 기준 컬럼명 인자 datePreColumnName 에 _fixed_column_name 전달함 | RefreshSheetHeader:1213 | _fixed_column_name 값 확인 필요 |
| R05 | 날짜 컬럼은 SP 동적 SQL 이 만듦. 메타(SCM_MST_SHEET_COLUMNS)에 없음 | DYNAMIC@SCP0108_GET_CAPA_LOB_CURRENT, DYNAMIC@SCP0108_GET_CAPA_LOB, 임시 테이블 #TBLSCP0108_DATE_COLS | 날짜 범위 산출식 확인 필요 |
| R06 | 헤더 SP 가 달력을 읽음 | SCP0104_GET_SPREAD_TITLE 이 SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL 읽음, 함수 FN_SCP0104_GET_SPREAD_TITLE 참조 | GetSpdTitle 이 COLUMN_NAME, SORT_ORDER_NO 읽음 |
| R07 | 버킷 마스터를 읽음 | SCP0108_GET_CAPA_LOB_CURRENT 가 SCM_MST_BUCKET 읽음 | 버킷 단위 확인 필요 |
| R08 | CUTOFF 계열 데이터 원천 | SCP0108_GET_CAPA_LOB 가 SCP_RPT_CAPA_LOB, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF 읽음 | 확인됨 |
| R09 | CURRENT 계열 데이터 원천 | SCP0108_GET_CAPA_LOB_CURRENT 가 SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LOSS_PLAN_MDL, SCM_MST_DIVISION 읽고 #ADJ_PRDN_CAPA 생성 | CAPA 조정 계산식 확인 필요 |
| R10 | 다중 선택 조건은 CODE 값을 모아 넘김 | GetCheckedListValueNone 호출 getDivision:198, getSite:410, getPlant:448, getFactory:472, getLine:496, getOperation:520, getElectrodeType:568 | 확인됨 |
| R11 | SP 2개가 STRING_SPLIT 으로 조건 문자열을 나눔 | SCP0108_GET_CAPA_LOB_CURRENT, SCP0108_GET_CAPA_LOB 의 REF:STRING_SPLIT | 구분자 확인 필요 |
| R12 | 조직 코드 집합을 임시 테이블로 만듦 | SP 2개 공통 #TBLSCP0104_CODE_ALL, #TBLSCP0104_SITE, #TBLSCP0104_COMPANY, #TBLSCP0104_PLANT, #TBLSCP0104_FACTORY, #TBLSCP0104_LINE, #TBLSCP0104_OPERATION. 원천 SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN | 확인됨 |
| R13 | Plan Type 표시 | RefreshPlanType:1015 txtPlanType.Text = _plan_type. SCP0108_GET_CAPA_LOB 은 #TBLSCP0108_PLAN_TP 생성 | _plan_type 출처 확인 필요 |
| R14 | 버전 진행 상태 읽음 | GetCurrVersionProgessStatus:148 dtProgressStatusCurr.Rows[0]["PROG_STAT"] | 조회 엔드포인트, cboProgressStatus 연결 확인 필요 |
| R15 | Bottleneck 목록은 Y/N 공통 데이터임 | RefreshBottleneck:882 `biz:CommonData.YesOrNo`, UsrComboBox.DataBind(CODE, NAME) | SP 파라미터 전달 여부 확인 필요 |
| R16 | 그리드 필수 컬럼 3개는 사용자 숨김 불가임 | SCM_MST_SHEET_COLUMNS USER_SELECTABLE_FLAG='N': ELTR_LN_TP_CD, NICK_NAME, OPERATION_NAME | 확인됨 |
| R17 | 조회조건 필수값 검증 | 검증 코드 추출 없음 | 확인 필요 |

## 5. 데이터 흐름 표

| 엔드포인트 | SP | 호출 위치 | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | 없음 (Data.Common → Data.CallBizData) | RefreshBottleneck:882, 필드 dtYesOrNo:69(진입점 미연결) | 확인 필요 | 없음 |
| `SCP.SCP0104_GET_SPREAD_TITLE` | SCP0104_GET_SPREAD_TITLE | GetSpdTitle:1179 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE | 없음 |
| `SCP.SCP0108_GET_CAPA_LOB_CURRENT` | SCP0108_GET_CAPA_LOB_CURRENT | SetQueryInfoGet:1448 | SCM_MST_BUCKET, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LOSS_PLAN_MDL, SCM_MST_DIVISION, SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 영구 테이블 없음. 임시 #TBLSCP0108_DATE_COLS, #SCP_MST_CAPA_LINE_ASSIGN, #SCP_MST_CAPA_LOSS_PLAN_MDL_RAW, #SCP_MST_CAPA_LOSS_PLAN_MDL, #ADJ_PRDN_CAPA, #SCM_MST_DIVISION, #TBLSCP0104_CODE_ALL, #TBLSCP0104_SITE, #TBLSCP0104_COMPANY, #TBLSCP0104_PLANT, #TBLSCP0104_FACTORY, #TBLSCP0104_LINE, #TBLSCP0104_OPERATION |
| `SCP.SCP0108_GET_CAPA_LOB` | SCP0108_GET_CAPA_LOB | SetQueryInfoGet:1452 | SCP_MST_CAPA_LINE, SCM_MST_OPERATION_SN, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_RPT_CAPA_LOB, SCP_MST_CAPA_LINE_ASSIGN, SCP_MST_CAPA_LINE_ASSIGN_CUTF, SCM_SYS_CALENDAR_M, 함수 FN_SCP0104_GET_SPREAD_TITLE | 영구 테이블 없음. 임시 #TBLSCP0108_DATE_COLS, #TBLSCP0108_PLAN_TP, #TBLSCP0104_CODE_ALL, #TBLSCP0104_SITE, #TBLSCP0104_COMPANY, #TBLSCP0104_PLANT, #TBLSCP0104_FACTORY, #TBLSCP0104_LINE, #TBLSCP0104_OPERATION, #TBLSCP0108_RAW_TEMP, #TBLSCP0105_SCP_MST_CAPA_LINE_ASSIGN, #TBLSCP0108_RAW1, #TBLSCP0108_RAW |

엔드포인트 미확인 데이터:

| 메서드 | 줄 | 읽는 값 | 상태 |
|---|---:|---|---|
| GetCurrVersionProgessStatus | 148 | dtProgressStatusCurr PROG_STAT | 엔드포인트 확인 필요 |
| ShowItem | 1588 | LookupService.Init, USER_ID | 엔드포인트 확인 필요 |
| RefreshPlanType | 1015 | _plan_type | 출처 확인 필요 |

## 6. division·권한별 변형

| 구분 | 사실 | 상태 |
|---|---|---|
| 대상 division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) | 확인됨 |
| 그리드 표시 | CURRENT 14컬럼, CUTOFF 15컬럼, MAIN 0컬럼. 14개 division 동일함 | 확인됨 |
| 코드 분기 | division 값으로 표시를 바꾸는 코드 0건 | 확인됨 |
| SP 내부 분기 | SCP0108_GET_CAPA_LOB_CURRENT 가 SCM_MST_DIVISION 읽음 | division 분기 내용 확인 필요 |
| 실행 결과 차이 | 메타 대비 SP 실행 결과 차이 1260건(42개 시트×division, grid_diff.csv). SP 동적 날짜 컬럼이 원인 | 확인됨 |
| 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_Favorite 3행 | 그룹별 권한 값 확인 필요 |
| 사용자 컬럼 설정 | SCM_MST_TITLESET_USER 62행 | btnColumn 연결 여부 확인 필요 |
| 권한 유형 | 엔드포인트 R(조회)만 있음. C, U, D 0건. 버튼별 권한 제어 코드 추출 없음 | 확인됨 |

## 7. 외부 인터페이스

외부 시스템 연계 추출 없음. 화면 내부 팝업 LookupService(ShowItem:1588)만 있음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SCP0108_GET_CAPA_LOB_CURRENT(1448), SCP0108_GET_CAPA_LOB(1452) 선택 조건 | flow.csv 분기 조건 없음 |
| 2 | SP 2개와 시트 CURRENT, CUTOFF 대응 | 코드 연결 추출 없음 |
| 3 | rgrpDivisionType 항목 값, 라벨, 시트 전환 관계 | RadioGroup Items 추출 없음 |
| 4 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 핸들러 동작 | 엔드포인트 추출 없음 |
| 5 | spdMain_TopChange 동작 | 엔드포인트 추출 없음 |
| 6 | dtProgressStatusCurr 조회 엔드포인트 | 148줄 PROG_STAT 읽기만 추출됨 |
| 7 | LookupService.Init 조회 대상 | 1588줄 USER_ID 읽기만 추출됨 |
| 8 | cboBottleneck, txtItem 값의 SP 파라미터 전달 | 파라미터 추출 없음 |
| 9 | _plan_type, _fixed_column_name, _sheet_idx 값 | 변수 출처 추출 없음 |
| 10 | 날짜 범위, 버킷 단위 산출식 | SP 동적 SQL 본문 미추출 |
| 11 | 조회조건 필수값, 검증 메시지 | 검증 코드 추출 없음 |
| 12 | biz:CommonData.YesOrNo 원천 테이블 | Data.CallBizData 경유, 테이블 미추출 |
| 13 | TB_FX_GroupMenuAuth 5행 권한 값 | 값 미추출 |

=== FILE: screen_design.md ===
# SCP0108 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0108 |
| 명칭 | SCP0108_CAPA_LOB_Report (Form Text 원문, Designer.cs:1032) |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 메뉴 경로 값 확인 필요 |
| 화면 유형 | 조회 전용 Report. 저장 엔드포인트 0건 |
| 그리드 구성 | META(프레임워크) + 코드 시트 추가(CURRENT, CUTOFF) |

## 2. 화면 레이아웃

SplitContainer 없음. props.csv 에 Orientation, SplitterDistance 값 없음. 분할은 Dock 으로만 구성함. Form 크기 미추출이라 두 영역 높이 합 574 를 기준으로 비율 계산함.

```
SCP0108 (Form, 기준 1346 x 574)
+-- usrConditionPanel1   Dock Top   1346x110   상단 19.2%   UsrPanelType HidePanel   [조회조건 영역]
|   +-- usrLayoutControl2   Dock Fill   1346x110
|       +-- layoutControlGroup2   1346x116
|           +-- Division (cboDivision)            300x32
|           +-- Division1 "Plan Month" (cboVersion)   300x32
|           +-- VersionSeq "Version" (cboVersionSeq)  155x96
|           +-- PlanType (txtPlanType)            45x96
|           +-- Division3 "Status" (cboProgressStatus)  250x32  Enabled false
|           +-- lciDivisionType (rgrpDivisionType)    300x32
|           +-- layoutControlItem8 "Site" (clbSite)   300x32
|           +-- layoutControlItem2 "Plant" (clbPlant)  300x32
|           +-- layoutControlItem4 "Building" (clbFactory)  200x32
|           +-- layoutControlItem6 "Line" (clbLine)   250x32
|           +-- lciOperation "Operation" (clbOperation)  200x32
|           +-- lciElectrodeType "Line Type" (clbElectrodeType)  200x32
|           +-- layoutControlItem11 "Basic Nickname" (txtItem)  270x32
|           +-- layoutControlItem10 "layoutControlItem2" (btnItemId)  30x32  [팝업 버튼]
|           +-- layoutControlItem9 "Bottleneck" (cboBottleneck)  200x32
|           +-- layoutControlItem1 (btnColumn)    141x32  [버튼 영역]
|           +-- emptySpaceItem4 641x32, emptySpaceItem1 491x32, emptySpaceItem2 141x32
+-- spdMain   Dock Fill   1346x464   하단 80.8%   [그리드 영역]
    +-- 시트 CURRENT   CreateSpread:1167 AddSheet
    +-- 시트 CUTOFF    CreateSpread:1168 AddSheet
    +-- spdMain_Sheet1 Designer SheetView, 코드 시트와 관계 확인 필요

부모 미확인: usrLayoutControl1 Dock Fill 657x184, layoutControlGroup1 657x184 (controls.csv parent 빈값)
팝업: btnItemId → ShowItem → LookupService (Nickname 선택)
```

- LayoutControlItem 의 Location 값 미추출. 행, 열 위치 확인 필요
- VersionSeq, PlanType 높이 96 은 32 x 3 행 높이와 같음
- 높이 32 항목 너비 합 4514 로 1346 x 3행에 들어가지 않음. 실제 배치 확인 필요

## 3. 컨트롤 명세

필수 입력 검증 코드 추출 없음. 필수여부 열은 근거가 없는 항목을 '확인 필요'로 적음.

| 컨트롤명 | 타입 | 라벨(Text 원문) | Size | 초기값 | 필수여부 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1346x110, Dock Top | HidePanel | 해당없음 | 없음 | 접이식 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 1346x110, Dock Fill | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| usrLayoutControl1 | UsrLayoutControl | 없음 | 657x184, Dock Fill | 없음 | 해당없음 | 없음 | 전환 대상 여부 확인 필요 |
| cboDivision | UsrCombo | 확인 필요 (항목명 Division, Text 미추출) | 148x20 | 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| cboVersion | UsrCombo | "Plan Month" | 126x20 | 확인 필요 | 확인 필요 | cboVersion_SelectedIndexChanged | Wijmo ComboBox |
| cboVersionSeq | UsrCombo | "Version" | 87x20 | 확인 필요 | 확인 필요 | cboVersionSeq_SelectedIndexChanged | Wijmo ComboBox |
| txtPlanType | TextBox | 확인 필요 (항목명 PlanType, Text 미추출) | 37x21 | Enabled false, RefreshPlanType:1015 _plan_type | 해당없음 | 없음 | 읽기 전용 Input |
| cboProgressStatus | UsrCombo | "Status" | 100x20 | Enabled false | 해당없음 | 없음 | 읽기 전용 ComboBox |
| rgrpDivisionType | RadioGroup | 확인 필요 (lciDivisionType Text 미추출) | 292x24 | 확인 필요 | 확인 필요 | rgrpDivisionType_SelectedIndexChanged | Radio 그룹 |
| clbSite | UsrCheckedList | "Site" | 166x21 | 확인 필요 | 확인 필요 | clbSite_SelectedIndexChanged | Wijmo MultiSelect |
| clbPlant | UsrCheckedList | "Plant" | 160x21 | 확인 필요 | 확인 필요 | clbPlant_SelectedIndexChanged | Wijmo MultiSelect |
| clbFactory | UsrCheckedList | "Building" | 246x21 | 확인 필요 | 확인 필요 | clbFactory_SelectedIndexChanged | Wijmo MultiSelect |
| clbLine | UsrCheckedList | "Line" | 265x21 | 확인 필요 | 확인 필요 | clbLine_SelectedIndexChanged | Wijmo MultiSelect |
| clbOperation | UsrCheckedList | "Operation" | 133x21 | 확인 필요 | 확인 필요 | clbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| clbElectrodeType | UsrCheckedList | "Line Type" | 133x21 | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItem | TextBox | "Basic Nickname" | 175x24 | 빈값 확인 필요 | 확인 필요 | 값 대입 btnItem_Click:1610 | Input |
| btnItemId | UsrButton | "layoutControlItem2" (Designer 기본값, 화면 표시 확인 필요) | 24x24 | 없음 | 해당없음 | btnItem_Click | 팝업 버튼 |
| cboBottleneck | UsrComboBox | "Bottleneck" | 60x20 | 목록 `biz:CommonData.YesOrNo` (CODE, NAME) | 확인 필요 | 없음 | Wijmo ComboBox |
| btnColumn | UsrButton | 확인 필요 (layoutControlItem1 Text 미추출) | 24x24 | 없음 | 해당없음 | btnColumn_Click | 컬럼 설정 버튼 |
| spdMain | FpSpread | 없음 | 1346x464, Dock Fill | 시트 CURRENT, CUTOFF | 해당없음 | spdMain_TopChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 없음 | Designer 기본 시트 | 해당없음 | 없음 | 코드 시트와 관계 확인 필요 |
| imageList1 | ImageList | 없음 | 없음 | 없음 | 해당없음 | 없음 | 사용처 확인 필요 |

## 4. 그리드 명세

공통 사항:
- 메타 원천 SCM_MST_SHEET_COLUMNS 44행 (CURRENT 14, CUTOFF 15, MAIN 15)
- SetSheetHeaderColumnSCP(RefreshSheetHeader:1213)가 COLUMN_LABEL_NAME, COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, VISIBLE_FLAG 등 메타 컬럼 19개로 헤더를 만듦. 헤더 행 3단
- 셀 타입(CELL_CONTROL_OBJECT_TYPE_CODE) 값 미추출. 타입 열은 확인 필요
- 저장 엔드포인트 0건. SetVisibleSheetColumns:1347 이 isEditMode=this.IsEditMode 로 호출함. 셀 편집 가능 여부 확인 필요
- 헤더 스타일: Designer 998~1001줄 HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General. 대상 시트 확인 필요
- division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 동일함
- AddSheet 인자 3, 1, 35 의미 확인 필요

### 4-1. CURRENT (META+코드연결, CreateSpread:1167)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| COMPANY_ID | Company | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| DIVISION_ID | Div | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| ELTR_LN_TP_CD | Line Type | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| LINE_ID | Line | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| LINE_NAME | Line Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| NICK_NAME | Basic Nickname | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| OPERATION_ID | Operation | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| OPERATION_NAME | Operation Name | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| PLANT_ID | Plant | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| PLANT_NAME | Plant Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_ID | Site | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_NAME | Site Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_ID | Ver | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_SEQ | Seq | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| 날짜 컬럼 | SP 결과 | 확인 필요 | SP 동적 SQL | 14/14 | 확인 필요 |

### 4-2. CUTOFF (META+코드연결, CreateSpread:1168)

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| COMPANY_ID | Company | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| DIVISION_ID | Div | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| DV | DV | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| ELTR_LN_TP_CD | Line Type | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| LINE_ID | Line | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| LINE_NAME | Line Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| NICK_NAME | Basic Nickname | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| OPERATION_ID | Operation | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| OPERATION_NAME | Operation Name | 확인 필요 | META | 필수 14/14 | 확인 필요 |
| PLANT_ID | Plant | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| PLANT_NAME | Plant Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_ID | Site | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| SITE_NAME | Site Name | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_ID | Ver | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| VER_SEQ | Seq | 확인 필요 | META | 기본 14/14 | 확인 필요 |
| 날짜 컬럼 | SP 결과 | 확인 필요 | SP 동적 SQL | 14/14 | 확인 필요 |

### 4-3. MAIN (메타 정의만, 코드 미참조)

코드 참조 0건. 메타 15행 전부 숨김. 폐기 후보임.

| 컬럼 | 헤더 | 출처 | division별 표시 |
|---|---|---|---|
| COMPANY_ID | Company | META | 숨김 14/14 |
| DIVISION_ID | Div | META | 숨김 14/14 |
| ELTR_LN_TP_CD | Line Type | META | 숨김 14/14 |
| FACTORY_ID | Building | META | 숨김 14/14 |
| FACTORY_NAME | Building | META | 숨김 14/14 |
| LINE_ID | Line | META | 숨김 14/14 |
| LINE_NAME | Line | META | 숨김 14/14 |
| NICK_NAME | Basic Nickname | META | 숨김 14/14 |
| OPERATION_ID | Operation | META | 숨김 14/14 |
| PLANT_ID | Plant | META | 숨김 14/14 |
| PLANT_NAME | Plant | META | 숨김 14/14 |
| SITE_ID | Site | META | 숨김 14/14 |
| SITE_NAME | Site | META | 숨김 14/14 |
| VER_ID | Ver | META | 숨김 14/14 |
| VER_SEQ | Seq | META | 숨김 14/14 |

### 4-4. 코드 하드코딩 항목

| 메서드 | 줄 | 출처 | 내용 |
|---|---:|---|---|
| CreateSpread | 1167, 1168 | HARDCODED | AddSheet CURRENT, CUTOFF |
| InitSpread | 1199, 1203, 1205 | EXPR | GetSheetInfo(spdMain.Name, 0), InitSheet(_sheet_idx), ChangeSheet |
| ChangeColumnNameToCodeName | 890, 895 | HARDCODED | DataTable 컬럼명을 CODE, NAME 으로 바꿈. 그리드 컬럼 영향 확인 필요 |
| SetVisibleSheetColumns | 1347 | EXPR | SetVisibleSheetColumn, columnNames null |
| InitializeComponent | 1000 | HARDCODED | Parent "ColumnHeaderDefaultEnhanced" |

## 5. 액션 명세

| 액션 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 열기 | Form_Load | InitDatasAll → RefreshBottleneck | `biz:CommonData.YesOrNo` | cboBottleneck 목록 |
| 화면 열기 | Form_Load | CreateSpread → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 시트 CURRENT, CUTOFF 헤더 |
| 조회 버튼 | FindButton | FindData → FindDataMain → SetQueryInfoGet:1448 | `SCP.SCP0108_GET_CAPA_LOB_CURRENT` | spdMain 데이터. 대상 시트 확인 필요 |
| 조회 버튼 | FindButton | FindData → FindDataMain → SetQueryInfoGet:1452 | `SCP.SCP0108_GET_CAPA_LOB` | spdMain 데이터. 대상 시트 확인 필요 |
| btnColumn 클릭 | btnColumn_Click | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| cboDivision 변경 | cboDivision_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| cboVersion 변경 | cboVersion_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| cboVersionSeq 변경 | cboVersionSeq_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성 |
| rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged | BeforeFindData → RefreshSheetHeader → GetSpdTitle | `SCP.SCP0104_GET_SPREAD_TITLE` | 헤더 재생성. 시트 전환 확인 필요 |
| clbSite 변경 | clbSite_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbPlant 변경 | clbPlant_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbFactory 변경 | clbFactory_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbLine 변경 | clbLine_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| clbOperation 변경 | clbOperation_SelectedIndexChanged | 확인 필요 | 추출 없음 | 확인 필요 |
| btnItemId 클릭 | btnItem_Click | ShowItem → LookupService.Init(USER_ID) | 추출 없음 | txtItem.Text = nicknames (1610줄) |
| spdMain 스크롤 | spdMain_TopChange | 확인 필요 | 추출 없음 | 확인 필요 |

## 6. 검증·메시지

| 항목 | 사실 |
|---|---|
| 조회조건 필수 검증 | 추출 없음, 확인 필요 |
| 메시지 원문 | 추출 없음, 확인 필요 |
| 빈 결과 처리 | 추출 없음, 확인 필요 |
| 비활성 컨트롤 | txtPlanType, cboProgressStatus, Division3 Enabled false |

## 7. 권한(C/R/U/D)

| 구분 | 사실 |
|---|---|
| C, U, D | 엔드포인트 0건 |
| R | `SCP.SCP0108_GET_CAPA_LOB_CURRENT`, `SCP.SCP0108_GET_CAPA_LOB`, `SCP.SCP0104_GET_SPREAD_TITLE`, `biz:CommonData.YesOrNo` |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행. 그룹별 값 확인 필요 |
| 버튼 권한 제어 코드 | 추출 없음 |

## 8. To-Be 전환 메모

| 번호 | AS-IS | To-Be 안 |
|---:|---|---|
| 1 | FpSpread 1개에 시트 CURRENT, CUTOFF | FlexGrid 2개 또는 탭 전환. 시트 선택 규칙(_sheet_idx) 확인 뒤 정함 |
| 2 | 헤더 3단(SetSheetHeaderColumnSCP) | FlexGrid columnHeaders 3행 + 병합 |
| 3 | SP 동적 SQL 날짜 컬럼 | Oracle 동적 SQL 로 바꿈. 날짜 컬럼 수가 Oracle SELECT 컬럼 한도 1000(ORA-01792) 안인지 점검함 |
| 4 | STRING_SPLIT 2개 SP | MSSQL 키워드라 Oracle 분리 함수로 바꿈 |
| 5 | # 임시 테이블 (CURRENT SP 13개, LOB SP 13개) | GTT 또는 WITH 절로 바꿈 |
| 6 | 메타 SCM_MST_SHEET_COLUMNS CURRENT 14행, CUTOFF 15행 | 같은 메타로 컬럼 생성 |
| 7 | MAIN 메타 15행 | 코드 미참조, 이관 제외 여부 결정 필요 |
| 8 | UsrConditionPanel HidePanel | 접이식 조회조건 패널 |
| 9 | UsrCheckedList 6개 | MultiSelect. CODE 값 수집 방식 유지 |
| 10 | biz:CommonData.YesOrNo | 공통 Y/N 콤보 |
| 11 | LookupService Nickname 팝업 | 공통 Lookup 팝업. 조회 엔드포인트 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---:|---|
| 1 | SP 2개 선택 조건과 시트 CURRENT, CUTOFF 대응 |
| 2 | cboDivision, txtPlanType, btnColumn, rgrpDivisionType 라벨 원문 |
| 3 | rgrpDivisionType 항목 값 |
| 4 | LayoutControlItem 행, 열 위치 |
| 5 | usrLayoutControl1, layoutControlGroup1 부모 |
| 6 | spdMain_Sheet1 과 코드 시트 관계, 헤더 스타일 대상 시트 |
| 7 | clbSite, clbPlant, clbFactory, clbLine, clbOperation, spdMain_TopChange 동작 |
| 8 | 셀 타입, 편집 가능 여부 |
| 9 | 조회조건 초기값, 필수값, 메시지 |
| 10 | 메뉴 위치 |

=== FILE: unit_test.md ===
# SCP0108 단위테스트

공통 사전조건: 조회 권한 사용자 로그인, SCP0108 메뉴 접근 가능. 주석 처리된 호출 0건이라 해당 케이스 없음.

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0108-001 | 초기화 | 화면 닫힘 | SCP0108 화면 열기 → cboBottleneck 목록 펼침 | 없음 | Y/N 공통 데이터 목록 표시됨. 값 CODE, 표시 NAME | Form_Load, RefreshBottleneck:882, biz:CommonData.YesOrNo |
| TC-SCP0108-002 | 초기화 | 화면 닫힘 | SCP0108 화면 열기 → spdMain 시트 탭 확인 | 없음 | 시트 CURRENT, CUTOFF 생성됨. 메타 헤더 표시됨 | Form_Load, CreateSpread:1167, CreateSpread:1168, SCP.SCP0104_GET_SPREAD_TITLE, SCP0104_GET_SPREAD_TITLE, CURRENT, CUTOFF |
| TC-SCP0108-003 | 초기화 | 화면 열림 | txtPlanType, cboProgressStatus 입력 시도 | 임의 값 | 입력 안 됨(Enabled false) | Designer:619, Designer:642 |
| TC-SCP0108-004 | 그리드 | 화면 열림 | spdMain 시트 목록 확인 | 없음 | MAIN 시트 없음. MAIN 메타 15행 화면 표시 0건 | MAIN, SCM_MST_SHEET_COLUMNS |
| TC-SCP0108-005 | 이벤트 | 화면 열림 | cboDivision 값 변경 | Division 81 → EE | 헤더 다시 조회됨. 현재 시트 헤더 갱신됨 | cboDivision_SelectedIndexChanged, BeforeFindData, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-006 | 이벤트 | 화면 열림 | cboVersion 값 변경 | Plan Month 다른 월 | 헤더 다시 조회됨. 날짜 헤더가 선택 월 기준으로 바뀜 | cboVersion_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE, SCM_SYS_CALENDAR_M |
| TC-SCP0108-007 | 이벤트 | cboVersion 선택됨 | cboVersionSeq 값 변경 | Version 다른 차수 | 헤더 다시 조회됨 | cboVersionSeq_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-008 | 이벤트 | 화면 열림 | rgrpDivisionType 선택 변경 | 다른 항목(항목 값 확인 필요) | 헤더 다시 조회됨. 시트 전환 여부 AS-IS 실행 결과와 대조함 | rgrpDivisionType_SelectedIndexChanged, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-009 | 이벤트 | 화면 열림 | btnColumn 클릭 | 없음 | 헤더 다시 조회됨 | btnColumn_Click, SCP.SCP0104_GET_SPREAD_TITLE |
| TC-SCP0108-010 | 이벤트 | 화면 열림 | clbSite 항목 체크 변경 | Site 1건 체크 | 오류 없음. 하위 clbPlant 목록 변화 AS-IS 와 대조함 | clbSite_SelectedIndexChanged |
| TC-SCP0108-011 | 이벤트 | clbSite 선택됨 | clbPlant 항목 체크 변경 | Plant 1건 체크 | 오류 없음. 하위 clbFactory 목록 변화 AS-IS 와 대조함 | clbPlant_SelectedIndexChanged |
| TC-SCP0108-012 | 이벤트 | clbPlant 선택됨 | clbFactory 항목 체크 변경 | Building 1건 체크 | 오류 없음. 하위 clbLine 목록 변화 AS-IS 와 대조함 | clbFactory_SelectedIndexChanged |
| TC-SCP0108-013 | 이벤트 | clbFactory 선택됨 | clbLine 항목 체크 변경 | Line 1건 체크 | 오류 없음. 하위 clbOperation 목록 변화 AS-IS 와 대조함 | clbLine_SelectedIndexChanged |
| TC-SCP0108-014 | 이벤트 | clbLine 선택됨 | clbOperation 항목 체크 변경 | Operation 1건 체크 | 오류 없음. 처리 내용 AS-IS 와 대조함 | clbOperation_SelectedIndexChanged |
| TC-SCP0108-015 | 이벤트 | 화면 열림 | btnItemId 클릭 → 팝업에서 Nickname 선택 → 확인 | Nickname 2건 선택 | txtItem 에 선택 nicknames 표시됨 | btnItem_Click, ShowItem:1588, btnItem_Click:1610 |
| TC-SCP0108-016 | 이벤트 | 조회 결과 100행 이상 | spdMain 세로 스크롤 | 마지막 행까지 이동 | 오류 없음. 처리 내용 AS-IS 와 대조함 | spdMain_TopChange |
| TC-SCP0108-017 | 조회 | 조건 입력됨 | cboDivision, cboVersion, cboVersionSeq 선택 → 조회 버튼 클릭 | Division 81, 최신 Plan Month, Version | SP 호출 후 spdMain 에 결과 표시됨. 대상 시트 기록 | FindButton, SetQueryInfoGet:1448, SCP.SCP0108_GET_CAPA_LOB_CURRENT, SCP0108_GET_CAPA_LOB_CURRENT |
| TC-SCP0108-018 | 조회 | 조건 입력됨 | TC-SCP0108-017 과 다른 rgrpDivisionType 선택 → 조회 버튼 클릭 | Division 81, 같은 Plan Month | SP 호출 후 spdMain 에 결과 표시됨. 대상 시트 기록 | FindButton, SetQueryInfoGet:1452, SCP.SCP0108_GET_CAPA_LOB, SCP0108_GET_CAPA_LOB |
| TC-SCP0108-019 | 조회 | 조건 입력됨 | clbSite, clbPlant, clbFactory, clbLine, clbOperation, clbElectrodeType 다중 체크 → 조회 | 각 2건 체크 | 체크한 CODE 값만 결과에 나옴 | getSite:410, getPlant:448, getFactory:472, getLine:496, getOperation:520, getElectrodeType:568, SCP.SCP0108_GET_CAPA_LOB_CURRENT |
| TC-SCP0108-020 | 조회 | 조건 입력됨 | cboBottleneck 선택 → 조회 | Bottleneck Y, N 각 1회 | 결과 행 차이 AS-IS 와 대조함(파라미터 전달 확인 필요) | biz:CommonData.YesOrNo, SCP.SCP0108_GET_CAPA_LOB |
| TC-SCP0108-021 | 조회 | 데이터 없는 조건 | 조회 버튼 클릭 | 데이터 없는 Line 1건 | 0행 표시됨. 헤더 유지됨. 오류 없음 | SCP.SCP0108_GET_CAPA_LOB_CURRENT, SCP.SCP0108_GET_CAPA_LOB |
| TC-SCP0108-022 | 조회 | SP 오류 상태 | 조회 버튼 클릭 | SP 실행 오류 유도 | 오류 메시지 표시됨. 화면 멈춤 없음. 메시지 원문 확인 필요 | SCP.SCP0108_GET_CAPA_LOB_CURRENT, SCP.SCP0108_GET_CAPA_LOB |
| TC-SCP0108-023 | 조회 | 헤더 SP 결과 0행 | cboVersion 변경 | 달력 데이터 없는 월 | 오류 없음. 날짜 헤더 0개 처리 AS-IS 와 대조함 | SCP.SCP0104_GET_SPREAD_TITLE, GetSpdTitle:1179 |
| TC-SCP0108-024 | 초기화 | 공통 데이터 오류 상태 | SCP0108 화면 열기 | YesOrNo 조회 실패 유도 | 화면 열림. cboBottleneck 빈 목록 처리 AS-IS 와 대조함 | biz:CommonData.YesOrNo, Form_Load |
| TC-SCP0108-025 | 그리드 | CURRENT 조회됨 | CURRENT 시트 헤더 확인 | 없음 | 메타 14컬럼 표시됨: COMPANY_ID, DIVISION_ID, ELTR_LN_TP_CD, LINE_ID, LINE_NAME, NICK_NAME, OPERATION_ID, OPERATION_NAME, PLANT_ID, PLANT_NAME, SITE_ID, SITE_NAME, VER_ID, VER_SEQ + 날짜 컬럼 | CURRENT, SCM_MST_SHEET_COLUMNS |
| TC-SCP0108-026 | 그리드 | CUTOFF 조회됨 | CUTOFF 시트 헤더 확인 | 없음 | 메타 15컬럼 표시됨. CURRENT 14컬럼 + DV | CUTOFF, SCM_MST_SHEET_COLUMNS |
| TC-SCP0108-027 | 그리드 | CURRENT 조회됨 | btnColumn 클릭 → ELTR_LN_TP_CD, NICK_NAME, OPERATION_NAME 숨김 시도 | 3컬럼 해제 | 3컬럼 숨김 안 됨 | btnColumn_Click, CURRENT, USER_SELECTABLE_FLAG |
| TC-SCP0108-028 | 그리드 | 조회 결과 있음 | 헤더 행 수, 날짜 컬럼 순서 확인 | 없음 | 헤더 3행. 날짜 컬럼이 _fixed_column_name 뒤에 붙음 | SetSheetHeaderColumnSCP:1213, CURRENT, CUTOFF |
| TC-SCP0108-029 | division | division 14개 데이터 준비 | cboDivision 을 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 로 바꾸며 CURRENT 헤더 확인 | division 14개 | 14개 division 메타 컬럼 14개 동일함 | cboDivision_SelectedIndexChanged, CURRENT |
| TC-SCP0108-030 | division | division 14개 데이터 준비 | TC-SCP0108-029 와 같은 순서로 CUTOFF 헤더 확인 | division 14개 | 14개 division 메타 컬럼 15개 동일함 | cboDivision_SelectedIndexChanged, CUTOFF |
| TC-SCP0108-031 | 권한 | TB_FX_GroupMenuAuth 그룹별 사용자 | 그룹별 사용자로 화면 열기 → 조회 | 5개 그룹 | 조회 가능 여부 TB_FX_GroupMenuAuth 값과 일치함. 저장 기능 없음 | TB_FX_GroupMenuAuth, SCP.SCP0108_GET_CAPA_LOB_CURRENT |
