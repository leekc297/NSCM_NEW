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
