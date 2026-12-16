# SCP0039 Validation Master 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0039 |
| 클래스 | SCP0039_ValidationMaster |
| 폼 Text 원문 | "SCP0039_ValidationMaster" |
| 소스 경로 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0039_ValidationMaster |
| 소스 파일 | SCP0039_ValidationMaster.cs 1376줄, SCP0039_ValidationMaster.Designer.cs 616줄, Properties\AssemblyInfo.cs 37줄 |
| 업무 목적 | 검증 항목 목록(Validation Info 시트)을 만들고, 항목별 프로시저 조회 결과를 오른쪽 그리드에 항목 이름의 시트로 표시함. 업무 정의 문서 미확인 |
| 범위 | 조회 전용. 저장, 삭제 호출 0건 |
| 주석 처리된 호출 | 0건 |
| 검증 항목 원천 | dtMasterValidation 의 SEGMENT2, SEGMENT4, SEGMENT5, ATTRIBUTE1~3. dtMasterValidation 을 SCM0003_GET_LOOKUP_MASTER_DETAIL 결과로 채우는지 확인 필요 |
| DB 메타 등록 | SCM_ADM_LOOKUP_MASTER_DETAIL 1행, SCM_MST_SHEET_COLUMNS 183행, TB_FX_GroupMenuAuth 9행, TB_FX_SearchCondition 10행, TB_FX_Favorite 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:269 가 spdMain 에 Validation Info 시트를 만듦. GetSearchInfo:248, getLookupMasterValidation:520, SetCalendar:1238, SetCalendar:1255 는 진입점 미연결이라 호출 시점 확인 필요 | Validation Info 행, 조회조건 목록이 채워지는 시점 확인 필요 |
| S2 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 처리 본문 확인 필요. RefreshPlanGroupByDivision:452 호출 여부 확인 필요 |
| S3 | Plan Group 체크 변경 | ClbPlanGroup_SelectedIndexChanged 실행 | 처리 본문 확인 필요 |
| S4 | Model / Nickname 옆 버튼 클릭 | btnItemId_Click_1:1333 실행 | txtItemId.Text 에 sItemId 값을 넣음. sItemId 출처 확인 필요 |
| S5 | Search 버튼 또는 프레임워크 조회 버튼 클릭 | BtnSearch_Click 또는 FindButton → FindDataAll:556 → FindData:623 | 결과 테이블 1개 이상이면 sheetName 시트로 ChangeSheet:648, ChangeActiveSheet:649 |
| S6 | Validation Info QUERY 컬럼 셀 클릭 | SpdMain_CellClick:990 → FindData:623 | 선택 항목 조회. QUERY 분기와 FindData 대응 확인 필요 |
| S7 | Validation Info OPEN 컬럼 셀 클릭 | SpdMain_CellClick → GoPage:1144, 메뉴 권한 조회 | PROGRAM_ID 화면 이동 여부 확인 필요. OPEN 분기와 GoPage 대응 확인 필요 |
| S8 | Validation Info QUERY, OPEN 외 셀 클릭 | SpdMain_CellClick:1000, 1001 | 해당 행 VALIDATION_TYPE 이름의 spdProjectRouteInfo 시트로 전환 |
| S9 | 화면 닫기 | SCP0039_ValidationMaster_FormClosing 실행 | 처리 본문 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load (.ctor:146, .ctor:161 2회 등록, 실행 횟수 확인 필요)
  → CreateSpread:269  spdMain 에 'Validation Info' 시트 생성
  → InitSpread:383    SetSheetHeaderColumn, SCM_MST_SHEET_COLUMNS 메타로 Validation Info 헤더 구성
  → (호출 시점 확인 필요) GetSearchInfo:248  SCP.SCP0121_GET_SEARCH_INFO
  → (호출 시점 확인 필요) getLookupMasterValidation:520  SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL
  → (호출 시점 확인 필요) SetCalendar:1238  biz:CommonData.CommonDataList [code=PERIOD_DEFAULT]
  → (호출 시점 확인 필요) SetCalendar:1255  biz:CommonData.CommonDataList [code=CalendarMonth]
  → (호출 시점 확인 필요) InsertBaseRow:820~851  dtMasterValidation → Validation Info 행
  → InsertBaseRow:876, 879  Validation Info 행마다 spdProjectRouteInfo 에 VALIDATION_TYPE 이름 시트 생성
  → InitSpread:427    VALIDATION_TYPE 시트 메타 헤더 구성

[조회]
  btnSearch.Click → BtnSearch_Click        ┐
  프레임워크 FindButton                    ┘→ FindDataAll:556  {?arg:pProcedureNm}
  → FindData:623  {p:pProcedureNm}
  → ds.Tables.Count > 0 → ChangeSheet:648, ChangeActiveSheet:649 (sheetName)

[Validation Info 셀 클릭]
  spdMain.CellClick → SpdMain_CellClick
  → nCol == QUERY, 헤더 아님 → (확인 필요) FindData  {?arg:pProcedureNm}:990 → {p:pProcedureNm}:623
  → nCol == OPEN, 헤더 아님  → (확인 필요) GoPage:1144  MenuContainer.UP_FX_GetGSCMAuthenticationMenuList
  → 그 외                   → ChangeSheet:1000, ChangeActiveSheet:1001 (VALIDATION_TYPE)
  → 조회조건 활성 변경 1011~1014 true, 1027~1037 false (조건 확인 필요)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R01 | dtMasterValidation 행마다 VALID_YN 을 읽어 Validation Info 행 대상 여부를 판정함. 판정 값 확인 필요 | InsertBaseRow:820 |
| R02 | Validation Info 컬럼 값 매핑: VALIDATION_TYPE ← SEGMENT2, SHEET_NAME ← SEGMENT2, IMPACT ← ATTRIBUTE3, PROGRAM_ID ← SEGMENT4, PROCEDURE_NAME ← SEGMENT5, CONSTRAINTS01 ← ATTRIBUTE1 | InsertBaseRow:827~833, 845~851 |
| R03 | COUNT 는 같은 줄에서 dtMasterValidation 컬럼을 읽지 않음. 채우는 값 확인 필요 | InsertBaseRow:828, 846 |
| R04 | ATTRIBUTE2 값을 읽은 뒤 827~833 블록과 845~851 블록이 같은 컬럼을 채움. 분기 조건 확인 필요 | InsertBaseRow:839 |
| R05 | Validation Info 행 수만큼(nRow < siMain.ActiveSheet.Rows.Count) spdProjectRouteInfo 에 VALIDATION_TYPE 값 이름의 시트를 만듦 | InsertBaseRow:876, 878, 879 |
| R06 | 시트 헤더: SheetName == "Validation Info" 이면 InitSpread:383, 그 외 시트는 InitSpread:427 에서 SetSheetHeaderColumn 호출. 메타 컬럼 VISIBLE_FLAG, VALID_YN, COLUMN_LABEL_NAME, COLUMN_WIDTH 등 19개를 읽음 | InitSpread:382, 383, 426, 427 |
| R07 | 조회 결과 테이블이 1개 이상일 때만 sheetName 시트로 전환함 | FindData:648, 649 조건 ds.Tables.Count > 0 |
| R08 | Validation Info 셀 클릭 분기: QUERY 컬럼 셀, OPEN 컬럼 셀, 그 외 셀 3갈래. 컬럼 헤더 클릭(e.ColumnHeader)은 QUERY, OPEN 분기에서 빠짐 | SpdMain_CellClick:1000, 1001 조건 |
| R09 | 조회조건 활성: SpdMain_CellClick 에서 cboDivision, clbPlanGroup, txtItemId, btnItemId 를 true(1011~1014) 또는 false(1027, 1032, 1036, 1037)로 바꿈. InitControls 에서 Division, lciPlanGroup 을 false(214, 215) 또는 true(223, 224)로 바꿈. 분기 조건 확인 필요 | props.csv |
| R10 | 팝업 여부 표시 규칙: IsPopup 아니면 IMPACT 숨김(너비 0), QUERY 70, OPEN 70. IsPopup 이면 IMPACT 70, QUERY 숨김, OPEN 숨김 | SetVisibleSheetColumns:463~465, 469~471 |
| R11 | 기간: PERIOD_DEFAULT 결과 첫 행 FROM_VALUE, TO_VALUE 를 읽음. CalendarMonth 결과 dtCalendar 행마다 숫자 컬럼 1개 추가(헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75, 병합 없음). 추가 대상 시트 확인 필요 | SetCalendar:1247, 1248, 1264 |
| R12 | 체크 목록 값은 GetCheckedListValue 가 CODE 컬럼을 읽어 만듦. 대상 컨트롤 확인 필요 | RefreshPlanGroupByDivision:452, FindDataAll:544, FindData:609, FindData:629 |
| R13 | 프로시저명은 FindData 파라미터 pProcedureNm 로 받음. 호출부 인자 식은 정적 결정 불가. Validation Info PROCEDURE_NAME(SEGMENT5) 값을 넘기는지 확인 필요 | FindDataAll:556, SpdMain_CellClick:990, FindData:623 |
| R14 | 필수 조회조건 검증 코드 미추출. 확인 필요 | 없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `SCP.SCP0121_GET_SEARCH_INFO` | GetSearchInfo:248 | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO (INSERT 후 SELECT) |
| `SCM.SCM0003_GET_LOOKUP_MASTER_DETAIL` | getLookupMasterValidation:520 | SCM0003_GET_LOOKUP_MASTER_DETAIL | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `{?arg:pProcedureNm}` | FindDataAll:556, SpdMain_CellClick:990 | 확인 필요 | 확인 필요 | 확인 필요 |
| `{p:pProcedureNm}` | FindData:623 | 호출부 인자 값에 따름. 확인 필요 | 확인 필요 | 확인 필요 |
| `MenuContainer.UP_FX_GetGSCMAuthenticationMenuList` | GoPage:1144 | UP_FX_GetGSCMAuthenticationMenuList | TB_FX_MENUITEMINFO, TB_FX_USER, TB_FX_USERGROUPINFO, TB_FX_GROUPMENUAUTH, SCM_ADM_LOOKUP_MASTER_DETAIL, TB_FX_USERGROUPAUTHEXTENTION, TB_FX_PROGRAMINFO, CTE MENUCTE1 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_DEFAULT] | SetCalendar:1238 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M, 함수 FN_MULTY_TIME | 없음 |
| `biz:CommonData.CommonDataList` [code=CalendarMonth] | SetCalendar:1255 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M | 없음 |

- 영구 테이블 쓰기 0건
- SCP0121_GET_SEARCH_INFO 결과를 받는 컨트롤(cboDivision, clbPlanGroup 후보) 확인 필요

## 6. division·권한별 변형

| 구분 | 사실 |
|---|---|
| division 메타 | SCM_MST_SHEET_COLUMNS 17개 시트, 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 시트별 표시 컬럼 수 같음 |
| division 코드 분기 | 0건 |
| 시트명 division 표기 | Outsourcing Capacity [40], Tact Time(OSP) [82]. 메타 전개 결과 division 구분 없음. 해당 division 에서만 시트가 생기는지 확인 필요 |
| 표시 분기 | IsPopup 1개(R10) |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0039 9행. 그룹별 C/R/U/D 값 미확인 |
| 화면 이동 권한 | GoPage:1144 가 UP_FX_GetGSCMAuthenticationMenuList 로 TB_FX_GROUPMENUAUTH, TB_FX_USERGROUPAUTHEXTENTION 을 조회함 |
| C, U, D 호출 | 0건 |

## 7. 외부 인터페이스

- 외부 시스템 호출 0건(정적 추출 기준)
- GoPage:1144 는 같은 시스템 안 다른 화면(PROGRAM_ID, SEGMENT4) 이동임

## 8. 미확정·확인 필요

| 번호 | 항목 | 확인 위치 |
|---:|---|---|
| 1 | `{?arg:pProcedureNm}` 인자 식과 실행 SP 목록 | FindDataAll:556, SpdMain_CellClick:990, SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT5 |
| 2 | 진입점 미연결 4건(GetSearchInfo:248, getLookupMasterValidation:520, SetCalendar:1238, 1255) 호출 시점 | Form_Load, InitControls, RefreshPlanGroupByDivision 본문 |
| 3 | Form_Load 2회 등록 실행 횟수 | .ctor:146, 161 |
| 4 | QUERY, OPEN 클릭과 FindData, GoPage 대응 | SpdMain_CellClick:990~1037 |
| 5 | VALID_YN 판정 값, ATTRIBUTE2 분기 조건, COUNT 값 출처 | InsertBaseRow:820, 828, 839 |
| 6 | VALIDATION_TYPE(SEGMENT2) 값과 메타 시트 16개 대응 | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SHEET_COLUMNS 대조 |
| 7 | 월 컬럼 추가 대상 시트 | SetCalendar:1264 |
| 8 | ClbDivision_SelectedIndexChanged, ClbPlanGroup_SelectedIndexChanged, SCP0039_ValidationMaster_FormClosing 본문 | SCP0039_ValidationMaster.cs |
| 9 | InitControls, SpdMain_CellClick 활성 분기 조건 | InitControls:214~224, SpdMain_CellClick:1011~1037 |
| 10 | sItemId 출처(btnItemId_Click_1) | SCP0039_ValidationMaster.cs:1333 |
| 11 | FoxQuery 에 SEGMENT5 프로시저 등록 여부 | 미확인 |
