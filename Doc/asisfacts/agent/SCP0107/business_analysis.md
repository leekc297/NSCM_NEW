# SCP0107 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0107 |
| 메인 클래스 | SCP0107_CAPA_TEEP_Report |
| 팝업 클래스 | SCP0107_CAPAReportPopup, 폼 Text "CAPA Column Setting" |
| 업무 목적 | 클래스명 기준 CAPA TEEP 리포트 조회 화면임. 업무 정의서 미확인 |
| 처리 유형 | 조회 전용임. 호출 SP 5개 이름이 GET 으로 시작하고 저장 SP 호출 없음 |
| 쓰기 발생 | SCM0002_GET_TITLESET_POPUP 전이 객체에 INSERT SCM_MST_TITLESET_USER 있음 |
| 메인 시트 | ASSEMBLY, ELTR 2개가 SP 이름 패턴 후보와 일치함. _SHEETS 키 값 확인 필요 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Report\SCP0107_CAPA_TEEP_Report\SCP0107_CAPA_TEEP_Report.csproj, .sln 미등록 |
| 주석 처리 호출 | 0건 |

대상 엔드포인트 5개
- SCP.SCP0104_GET_SPREAD_TITLE
- SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR
- SCM.SCM0002_GET_TITLESET_POPUP
- SCP.SCP0083_GET_DIO_REPORT_H
- biz:CommonData.YesOrNo

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 진입 | Form_Load > CreateSpread > RefreshSheetHeader > GetSpdTitle:1204 가 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | spdMain 에 _SHEETS 키별 시트 생성, 머리글 3행, 메타 컬럼과 날짜 머리글 구성함 |
| S2 | clbDivision, cboVersion, cboVersionSeq, rgrpDivisionType 값 변경 | 각 SelectedIndexChanged 핸들러 > BeforeFindData > RefreshSheetHeader > GetSpdTitle 이 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | spdMain 머리글 다시 구성함 |
| S3 | btnColumn 클릭 | btnColumn_Click > BeforeFindData > RefreshSheetHeader > GetSpdTitle 이 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | spdMain 머리글 다시 구성함. 팝업 열기 경로 미추출 |
| S4 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 값 변경 | 각 SelectedIndexChanged 핸들러 실행함 | 엔드포인트 경로 미추출. 하위 목록 갱신 여부 확인 필요 |
| S5 | 조회 버튼(FindButton) 클릭 | FindData > FindDataMain > SetQueryInfoGet:1598 이 `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}` 으로 SP 이름 결정함 | ASSEMBLY 시트는 SCP0107_GET_CAPA_TEEP_ASSEMBLY, ELTR 시트는 SCP0107_GET_CAPA_TEEP_ELTR 결과 표시함 |
| S6 | 팝업 생성 | SCP0107_CAPAReportPopup .ctor > GetTitleSet:410 이 SCM.SCM0002_GET_TITLESET_POPUP 호출함 | spdBase, spdUser 에 컬럼 목록 표시함. SetTitleSet:304~311 이 svTarget 8컬럼 기록함 |
| S7 | 팝업 조회 버튼(FindButton) 클릭 | FindData:445 가 SCP.SCP0083_GET_DIO_REPORT_H 호출함. FindData:437 이 SEL_COLUMN 머리글을 SEL_COLUMN_TEXT 로 바꿈 | 결과 반영 대상 시트 확인 필요 |
| S8 | 팝업 btnRight, btnLeft 클릭 | 이벤트 배선 미추출 | 확인 필요 |

## 3. 업무 흐름도

```
[화면 진입]
  Form_Load
    → CreateSpread:1190 (foreach kvp in _SHEETS, AddSheet 머리글 3행)
    → RefreshSheetHeader
    → GetSpdTitle:1204 [SCP.SCP0104_GET_SPREAD_TITLE]
    → SetSheetHeaderColumnSCP:1279 (_si, 3, refreshAllColumn, _fixed_column_name)

[조회조건 변경: clbDivision, cboVersion, cboVersionSeq, rgrpDivisionType / btnColumn 클릭]
  해당 핸들러
    → BeforeFindData
    → RefreshSheetHeader
    → GetSpdTitle:1204 [SCP.SCP0104_GET_SPREAD_TITLE]

[조회]
  FindButton
    → FindData
    → FindDataMain
    → SetQueryInfoGet:1598 [SCP.SCP0107_GET_CAPA_TEEP_{_sheet_name}]
        _sheet_name = ASSEMBLY → SCP0107_GET_CAPA_TEEP_ASSEMBLY
        _sheet_name = ELTR     → SCP0107_GET_CAPA_TEEP_ELTR
    → SetVisibleSheetColumns:1459
    → MergeKeyColumns:1265~1267

[팝업 CAPA Column Setting]
  .ctor → GetTitleSet:410 [SCM.SCM0002_GET_TITLESET_POPUP] → SetTitleSet:304~311
  FindButton → FindData:445 [SCP.SCP0083_GET_DIO_REPORT_H]

[진입점 미연결]
  <field:dtYesOrNo>:70 [biz:CommonData.YesOrNo]
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | 메인 조회 SP 이름은 시트 이름으로 정함. 원문 `SCP.SCP0107_GET_CAPA_TEEP_{?_sheet_name}`, 후보 2건 일치함. _sheet_name 대입 위치 확인 필요 | SetQueryInfoGet:1598 |
| R02 | 머리글 조회(SCP0104_GET_SPREAD_TITLE)는 Form_Load 1회, clbDivision, cboVersion, cboVersionSeq, rgrpDivisionType 변경 때, btnColumn 클릭 때 실행함 | flow.csv 6행 |
| R03 | clbElectrodeType 변경은 이벤트 배선 없음. 값은 조회 때 getElectrodeType:497 로만 읽음 | events.csv, 4-2 |
| R04 | Division 값은 GetCheckedListValue(getDivision:203)로 읽음. Site, Plant, Building, Line, Operation, Line Type 값은 GetCheckedListValueNone 으로 읽음. 두 함수 CODE 컬럼 읽음. 두 함수 반환값 차이 확인 필요 | getSite:363, getPlant:401, getFactory:425, getLine:449, getOperation:473, getElectrodeType:497 |
| R05 | 조회조건 필수값 검증 코드 미추출. 확인 필요 | Fact Pack 미기재 |
| R06 | 날짜 머리글은 SCP0104_GET_SPREAD_TITLE 이 SCM_SYS_CALENDAR_M, SCM_ADM_LOOKUP_MASTER_DETAIL, FN_SCP0104_GET_SPREAD_TITLE 로 만듦. 날짜 컬럼은 메타에 없음 | endpoints.csv, grid_diff 840건 |
| R07 | 메인 SP 가 날짜 버킷 임시 테이블 #TBLSCP0107_DATE_COLS, #TBLSCP0107_DAY_CNT, #TBLSCP0107_YYYYMM_DDN, #TBLSCP0107_YYYYMM_DDN_DV 를 만듦. 버킷 단위와 기간 규칙 확인 필요 | endpoints.csv objects |
| R08 | 계획 유형 임시 테이블 #TBLSCP0107_PLAN_TP 를 만듦. txtPlanType 값과의 연결 확인 필요 | endpoints.csv objects |
| R09 | MEASURE 행은 SCM_MST_SHEET_MEASURE 기준 ASSEMBLY 28행, ELTR 28행임. SP 가 #TBLSCP0107_MEASURE_ALL, #TBLSCP0107_MEASURE_VISIBLE, #TBLSCP0107_MEASURE 로 표시 행 결정함 | Fact Pack 10장 |
| R10 | 메타 컬럼 위치 기준은 _fixed_column_name 임. 날짜 컬럼이 그 뒤에 붙음 | RefreshSheetHeader:1279 datePreColumnName |
| R11 | 조회 뒤 SetVisibleSheetColumn(_si, IsEditMode, VER_ID, VER_SEQ …)로 표시 컬럼 바꿈. 목록 뒷부분 잘림, 확인 필요 | SetVisibleSheetColumns:1459 |
| R12 | 머리글 0~2행에서 이웃 컬럼 Label 이 같고 headers.Count > 1 이면 가운데 정렬, 높이 20 으로 병합함 | MergeKeyColumns:1265~1267 |
| R13 | DataTable 에 codeColumnName 이 있으면 CODE, nameColumnName 이 있으면 NAME 으로 컬럼 이름 바꿈 | ChangeColumnNameToCodeName:814, 819 |
| R14 | RefreshLine 이 _dt 의 CODE, SEQ1, SEQ2 를 읽음. 호출 핸들러 확인 필요 | RefreshLine:1041~1070 |
| R15 | 현재 버전 진행 상태는 dtProgressStatusCurr.Rows[0] PROG_STAT 로 읽음. 조회 SP 미추출 | GetCurrVersionProgessStatus:979 |
| R16 | 팝업 SetTitleSet 이 selectIndex.Keys 반복으로 svTarget 에 COLUMN_NAME, COLUMN_LABEL_NAME, SMALL_CLASS_LABEL_NAME, LARGE_CLASS_LABEL_NAME, SORT_METHOD_CODE, SORT_ORDER_NO, USER_SORT_METHOD_CODE, USER_SELECTABLE_FLAG 기록함 | SetTitleSet:304~311 |
| R17 | 팝업 SetTitleSet 이 svSource USER_SELECTABLE_FLAG, SORT_ORDER_NO 를 읽음(231~287줄). 정렬, 선택 판정 조건 원문 확인 필요 | meta_reads.csv |
| R18 | 팝업 SetFixColumnStatus 가 svSource COLUMN_NAME 을 읽음. 고정 컬럼 처리 내용 확인 필요 | SetFixColumnStatus:352 |
| R19 | 팝업 진입 때 SCM0002_GET_TITLESET_POPUP 이 SCM0002_SET_DEFAULT_TITLESET_POPUP 을 실행함. 전이 객체에 INSERT SCM_MST_TITLESET_USER 있음 | endpoints.csv |

## 5. 데이터 흐름

메인 조회 엔드포인트 원문: SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY|SCP.SCP0107_GET_CAPA_TEEP_ELTR (시트별 1건씩 아래 표에 나눔)

| 엔드포인트 | SP | 읽기 테이블, 함수 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|
| SCP.SCP0104_GET_SPREAD_TITLE | SCP0104_GET_SPREAD_TITLE | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE | 없음 | GetSpdTitle:1204 |
| SCP.SCP0107_GET_CAPA_TEEP_ASSEMBLY | SCP0107_GET_CAPA_TEEP_ASSEMBLY | SCP_MST_CAPA_LINE, SCP_MST_CAPA_VERSION, SCP_MST_CAPA_LOSS_PLAN_LN_CUTF, SCM_MST_OPERATION_SN, SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M, FN_SCP0104_GET_SPREAD_TITLE, STRING_SPLIT, SCM_ARR_SPL_CNT, 동적 SQL 1곳 | 임시 테이블만(#TBLSCP0107_*, #TBLSCP0104_*) | SetQueryInfoGet:1598 |
| SCP.SCP0107_GET_CAPA_TEEP_ELTR | SCP0107_GET_CAPA_TEEP_ELTR | SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LOSS_PLAN_LN_CUTF, 동적 SQL 1곳. ASSEMBLY 와 같이 쓰는 객체 구분 확인 필요 | 임시 테이블만(#TBLSCP0107_EQP, #TBLSCP0107_TOTAL_KEY, #TBLSCP0107_TOTAL_KEY_DV 등) | SetQueryInfoGet:1598 |
| SCM.SCM0002_GET_TITLESET_POPUP | SCM0002_GET_TITLESET_POPUP | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, FN_SCM_SYS_NVL, EXEC SCM0002_SET_DEFAULT_TITLESET_POPUP | SCM_MST_TITLESET_USER(INSERT) | 팝업 GetTitleSet:410 |
| SCP.SCP0083_GET_DIO_REPORT_H | SCP0083_GET_DIO_REPORT_H | 동적 SQL(DYNAMIC@SCP0083_GET_DIO_REPORT_H)만 추출됨. 참조 테이블 확인 필요 | 확인 필요 | 팝업 FindData:445 |
| biz:CommonData.YesOrNo | 없음 | Data.Common[case Type.YesOrNo] > Data.CallBizData. 원본 테이블 확인 필요 | 없음 | 필드 dtYesOrNo:70, 진입점 미연결 |

- endpoints.csv objects 는 ASSEMBLY, ELTR 두 SP 객체를 한 목록으로 기록함. EXEC:SCP0107_GET_CAPA_TEEP_ELTR 뒤에 나온 객체만 ELTR 행에 적음
- 실테이블 쓰기는 SCM_MST_TITLESET_USER 1개임

## 6. division, 권한별 변형

| 시트 | division 14종 표시 컬럼 | 필수 | 기본 | 숨김 | MEASURE 행 |
|---|---:|---:|---:|---:|---:|
| ASSEMBLY | 17 | 3 | 14 | 8 | 28 |
| ELTR | 16 | 1 | 15 | 9 | 28 |

- division 14종(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 사이 표시 컬럼 차이 없음
- 시트 사이 차이 2건. ELTR_LN_TP_CD 는 ASSEMBLY 필수(라벨 "Line Type"), ELTR 숨김(라벨 "LineType")임. OPERATION_NAME 은 ASSEMBLY 필수, ELTR 기본임
- SP 실행 결과 대조 28건(시트 2 × division 14), 차이 840건(grid_diff.csv). 날짜 컬럼은 메타에 없음으로 집계됨
- rgrpDivisionType 항목 값과 시트 선택 연결 확인 필요
- 권한 메타 TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 행 값 확인 필요
- 코드의 권한 분기는 SetVisibleSheetColumns:1459 IsEditMode 1곳임

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 인터페이스 없음
- biz:CommonData.YesOrNo 는 프레임워크 공통 데이터 호출(Data.CallBizData)임. 화면 진입점에 연결되지 않음

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | _SHEETS 키 값, 시트 탭 순서, ASSEMBLY, ELTR 외 시트 여부 | CreateSpread:1190 |
| 2 | _sheet_name 대입 위치 | SetQueryInfoGet:1598 |
| 3 | 팝업 여는 위치. btnColumn_Click 경로에 팝업 호출 미추출 | flow.csv |
| 4 | 팝업 FindData 가 SCP0083_GET_DIO_REPORT_H 를 부르는 이유, 참조 테이블 | 팝업 FindData:445 |
| 5 | 조회조건 UsrCheckedList 7개, UsrCombo 2개 목록 데이터 출처 | 엔드포인트 미추출 |
| 6 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 핸들러 처리 내용 | events.csv, 경로 미추출 |
| 7 | rgrpDivisionType 항목 값, 기본값 | props.csv 미기재 |
| 8 | txtPlanType 값 출처 | props.csv 미기재 |
| 9 | PROG_STAT 조회 SP | GetCurrVersionProgessStatus:979 |
| 10 | dtYesOrNo 사용처 | 필드 선언:70 |
| 11 | 날짜 버킷 단위, 기간, 최대 컬럼 수 | SCP0104_GET_SPREAD_TITLE, #TBLSCP0107_DATE_COLS |
| 12 | 조회조건 필수값 검증, 메시지 원문 | Fact Pack 미기재 |
| 13 | ASSEMBLY, ELTR 두 SP 가 같이 쓰는 객체의 SP별 구분 | endpoints.csv objects |
| 14 | TB_FX_GroupMenuAuth 5행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
