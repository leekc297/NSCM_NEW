# SCP0006 Project Route 업무분석서

## 1. 업무 목적과 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0006 |
| 클래스 | SCP0006_ProjectRoute |
| 도메인 | SCP Master |
| 원본 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0006_ProjectRoute\SCP0006_ProjectRoute.cs (2143줄), SCP0006_ProjectRoute.Designer.cs (886줄) |
| 목적 | Sales Site, Model, Project 기준으로 BOM 품목별 Plant Site, Priority, 적용 기간(FROM, TO), Valid 값을 조회하고 저장함. 근거는 Plant Assign 시트 컬럼(PLANT_SITE_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN)과 저장 SP 쓰기 테이블 SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY 임 |
| 범위 | Main 조회, BOM Explosion 조회, Plant Assign 조회와 저장 |
| 범위 밖 | 업무 정의서 원문 없음. 목적 문구는 정적 추출 결과로 정리함. 현업 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.YesOrNo`, `biz:CommonData.CommonDataList` [code=PERIOD_ 계열]을 부르고, CreateSpread > InitSpread > SetCalendar 가 `biz:CommonData.CommonDataList` [code=CalendarMonth]를 부름 | cboStatus 목록, drpPeriod 기본 기간(FROM_VALUE, TO_VALUE), 시트 3개 생성 |
| 2 | Division, Sales Site, Period, Status, Model, Project 입력 뒤 조회 | FindButton > FindDataSite 가 `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` 또는 `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` 호출 | Main 시트 채움 |
| 3 | Input All 버튼 클릭 | btnAllFind_Click > FindButton > FindDataSite 경로로 2번과 같은 SP 호출 | Main 시트 채움. 2번과 입력값 차이 확인 필요 |
| 4 | Main 행 더블클릭 | spdSite_CellDoubleClick > FindDataBOM 이 `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` 또는 `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` 호출. 같은 경로에서 SetCalendar 가 CalendarMonth 다시 조회 | BOM Explosion 시트 채움 |
| 5 | BOM Explosion 행 더블클릭 | spdBOM_CellDoubleClick > FindDataPlant 가 `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` 호출 | Plant Assign 시트 채움 |
| 6 | Plant Assign 수정 뒤 저장 | SaveButton > SaveDataPlant > SaveData 가 저장 전 검증(ChkPlantOs, checkValidN0 ~ checkValidN6) 뒤 `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` 호출. 저장 뒤 BOM, PLANT 조회 SP 다시 호출 | AfterSaveDataPlant 가 result_code, result_cnt 로 결과 판정. BOM Explosion, Plant Assign 다시 채움 |
| 7 | Model, Project 팝업 버튼 클릭 | btnItemId_Click, btnProject_Click | txtItemId.Text = sItemId (1310행), txtProject.Text = sProjectCode (1287행). 팝업 화면 미추출 |

## 3. 업무 흐름

1. 화면 열기. 공통코드 YesOrNo, PERIOD_, CalendarMonth 를 읽고 시트 3개(Main, BOM Explosion, Plant Assign)를 메타 SCM_MST_SHEET_COLUMNS 로 만듦.
2. 조회 조건 입력. Division* 은 라벨에 필수 표시가 있음.
3. 조회. division 분기로 SITE SP 2개 중 1개를 부르고 Main 을 채움. AfterFindDataSite 586, 587행에서 BOM Explosion, Plant Assign 시트 정보를 가져옴. 두 시트를 비우는지 확인 필요.
4. Main 행 더블클릭. division 분기로 BOM SP 2개 중 1개를 부르고 BOM Explosion 을 채움.
5. BOM Explosion 행 더블클릭. PLANT SP 를 부르고 Plant Assign 을 채움.
6. Edit(EditButton:515) 뒤 Plant Assign 수정. EditButton 은 spdPlant 시트만 대상으로 함.
7. 저장. 검증 통과 뒤 SAVE SP 호출. 결과 판정 뒤 BOM, PLANT 조회를 다시 부름. 세 호출의 순서는 Fact Pack 에 없음. 확인 필요.

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | 조회 SP 분기. division 82 이면 SCP0006_GET_PROJECT_ROUTE_SITE_82, 그 외 SCP0006_GET_PROJECT_ROUTE_SITE | FindDataSite:726, 730 | 분기 조건 원문 미추출. 확인 필요 |
| R2 | BOM 조회 SP 분기. division 82 이면 SCP0006_GET_PROJECT_ROUTE_BOM_82, 그 외 SCP0006_GET_PROJECT_ROUTE_BOM | GetQueryInfoGetBOM:757, 761 | 분기 조건 원문 미추출. 확인 필요 |
| R3 | Main 컬럼 3개를 `col.Visible = !isDivision82` 로 숨김 | InitSpread:320, 323, 331 | 대상 컬럼명, isDivision82 계산식 미추출 |
| R4 | Division 필수 | layoutControlItem1 Text "Division*" | 필수 검증 코드와 메시지 미추출 |
| R5 | Period 기본값은 공통코드 PERIOD_{값} 또는 PERIOD_DEFAULT 의 FROM_VALUE, TO_VALUE | SetChangedPeriod:1112, 1119, 1120 | {값} 출처, 두 코드 선택 조건 확인 필요 |
| R6 | Plant Assign 필수 표시 컬럼 5개: Plant Site*, Priority*, FROM*, TO*, Valid* | SCM_MST_SHEET_COLUMNS 라벨 | 필수 검증 코드 미추출 |
| R7 | 저장 전 검증 ChkPlantOs. dtChkSite 의 packer_item_id_suffix, company_id, division_id 를 읽음 | ChkPlantOs:1339~1341 | 규칙 본문, dtChkSite 조회 출처 미추출 |
| R8 | 저장 전 검증 checkValidN0. dtChkSite 의 packer_item_id_suffix, company_id, division_id, site_id 를 읽음 | checkValidN0:1492~1501 | 규칙 본문 미추출 |
| R9 | 저장 전 검증 checkValidN6. 행의 VALID_YN, ORG_TO_YYYYMMDD 를 읽음 | checkValidN6:1872 | 규칙 본문 미추출 |
| R10 | 검증 결과 숨김 컬럼 IS_PASS_N1 ~ IS_PASS_N7 (Plant Assign) | grid_effective.csv | checkValidN0 ~ N6 와 연결 여부 확인 필요 |
| R11 | 저장 결과는 result.Tables[0].Rows[0] 의 result_code, result_cnt 로 판정 | AfterSaveDataPlant:650, 652 | 성공 코드 값 미추출 |
| R12 | 저장 한 번에 SCM_MST_SITE_ITEM_PRIORITY 행을 INSERT, UPDATE, DELETE 함. 화면에 삭제 버튼 코드 없음 | SCP0006_SAVE_PROJECT_ROUTE_PLANT 객체 목록 | DELETE 조건 확인 필요 |
| R13 | 저장 때 이력 SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H 와 로그 SCM_SYS_LOG_BATCH 에 INSERT 함 | PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST, PR_SCM_SYS_LOG_BATCH | 확인함 |
| R14 | 조회 조건 활성 전환 2가지. 분기 1(1090~1093행)은 clbSalesSite 비활성, txtProject 비움과 비활성, btnProject 비활성. 분기 2(1098~1100행)는 clbSalesSite 비활성, txtProject, btnProject 활성 | SetChangedControl | 분기 조건, 호출 지점 확인 필요 |
| R15 | 월 컬럼은 CalendarMonth 결과 행마다 1개 추가(헤더 YYYYMM_NAME, 필드 YYYYMM, 폭 75) | SetCalendar:419, 429 | 대상 시트 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP / SQL | 읽기 테이블 | 쓰기 테이블 | 임시 테이블, 함수 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:266, <field:dtYesOrNo>:54 | 없음 | 미추출 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | InitControls:257 | 없음 | 미추출 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | SetChangedPeriod:1112 | 없음 | 미추출 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=CalendarMonth] | SetCalendar:419 | UP_FX_GetCommonDataList | SCM_SYS_CALENDAR_M | 없음 | 없음 |
| `SCP.SCP0006_GET_PROJECT_ROUTE_SITE_82` | FindDataSite:726 | SCP0006_GET_PROJECT_ROUTE_SITE_82 | SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, SCM_MST_DIVISION | 없음 | #TBLDYNAMICPIVOT_SCP0006_02, _02_TEMP, _03, _04, _INACTIVE / FN_GET_ITEM_OPERATION_GROUP, FN_GET_SCP_ITEM_INACTIVE, FN_GET_DIVISION_NAME, STRING_SPLIT / 동적 SQL |
| `SCP.SCP0006_GET_PROJECT_ROUTE_SITE` | FindDataSite:730 | SCP0006_GET_PROJECT_ROUTE_SITE | SCM_SYS_CALENDAR_M, SCM_MST_SITE_ITEM_PRIORITY, DM_PLN_MKT_FCST, DM_PLN_MKT_FCST_RESULT, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_MST_SITE, SCM_MST_BOM_ENG_SN, SCM_MST_SITE_ITEM, SCM_MST_DIVISION | 없음 | #TBLDYNAMICPIVOT_SCP0006_01, _02 / FN_GET_ITEM_OPERATION_GROUP, FN_GET_DIVISION_NAME, STRING_SPLIT / 동적 SQL |
| `SCP.SCP0006_GET_PROJECT_ROUTE_BOM_82` | GetQueryInfoGetBOM:757 | SCP0006_GET_PROJECT_ROUTE_BOM_82 | SCP_MST_ITEM_GROUP_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_FINAL_ITEM_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN | 없음 | #TBLDYNAMICPIVOT_SCP0006_BOM_82 / FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0006_GET_PROJECT_ROUTE_BOM` | GetQueryInfoGetBOM:761 | SCP0006_GET_PROJECT_ROUTE_BOM | SCP_MST_ITEM_GROUP_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_BOM_SN_V, SCM_MST_ITEM_SN, SCM_MST_SITE_ITEM, SCM_MST_FINAL_ITEM_V, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_BOM_ENG_SN | 없음 | #TBLDYNAMICPIVOT_SCP0006_BOM / FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0006_GET_PROJECT_ROUTE_PLANT` | GetQueryInfoGetPlant:792 | SCP0006_GET_PROJECT_ROUTE_PLANT | SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_SITE, SCM_MST_ITEM_SN, SCM_LINE_HIERARCHY_V_SN | 없음 | FN_CHAR_TO_DATE |
| `SCP.SCP0006_SAVE_PROJECT_ROUTE_PLANT` | GetQueryInfoSavePlant:823 | SCP0006_SAVE_PROJECT_ROUTE_PLANT | SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_FINAL_ITEM, SCM_MST_BOM_SN_V, SCM_MST_FINAL_ITEM_V, SCM_MST_BOM_ENG_SN | MERGE SCM_MST_SITE_ITEM / INSERT, UPDATE, DELETE SCM_MST_SITE_ITEM_PRIORITY / INSERT SCM_MST_SITE_ITEM_H, SCM_MST_SITE_ITEM_PRIORITY_H, SCM_SYS_LOG_BATCH | #TBLSCP0006_SAVE_CP, _CA_BOM_ITEMS, _CA_BOM_ITEMS_FINAL, _CA_CURR, _CA_ALL, _CA_OLD_ITEM, _CA_OLD_SCM_MST_SITE_ITEM_PRIORITY / STRING_SPLIT, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL / EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST |
| `SCP.GET_DATE_RANGE_1MONTH` | GetDayRange:1134 | foxquery_sql\SCP.GET_DATE_RANGE_1MONTH.sql | SCM_SYS_CALENDAR_M | 없음 | 없음. 진입점 미연결 |

- SAVE SP 의 DELETE:SMSIP 는 SCM_MST_SITE_ITEM_PRIORITY 별칭으로 추출됨. 원문 확인 필요.
- PERIOD_, YesOrNo 공통코드가 읽는 테이블은 DB 보강 없음.

## 6. division, 권한별 변형

| 구분 | division 82 | 그 외 13개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) |
|---|---|---|
| Main 조회 | SCP0006_GET_PROJECT_ROUTE_SITE_82 | SCP0006_GET_PROJECT_ROUTE_SITE |
| BOM Explosion 조회 | SCP0006_GET_PROJECT_ROUTE_BOM_82 | SCP0006_GET_PROJECT_ROUTE_BOM |
| Plant Assign 조회, 저장 | SCP0006_GET_PROJECT_ROUTE_PLANT, SCP0006_SAVE_PROJECT_ROUTE_PLANT | 같음 |
| Main 표시 컬럼 | 메타 8개 중 코드로 3개 숨김 | 메타 8개 |
| 메타 표시 컬럼 | Main 8, BOM Explosion 6, Plant Assign 10(선택 2 별도) | 같음 |

- SITE_82 SP 만 SCP_OPMZ_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_CLASS_SN, FN_GET_SCP_ITEM_INACTIVE 를 읽음. SITE SP 만 SCM_MST_SITE_ITEM 을 읽음.
- BOM SP 만 SCM_MST_SITE_ITEM 을 읽음. BOM_82 SP 는 읽지 않음.
- 권한 메타: TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 13행, TB_FX_Favorite 44행, TB_FX_SearchCondition 165행. 그룹별 C/R/U/D 값은 Fact Pack 에 없음.

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음. SCM_SYS_LOG_BATCH 는 사내 로그 테이블임.

## 8. 미확정, 확인 필요

| No | 항목 | 확인 대상 |
|---:|---|---|
| 1 | _82 SP 분기 조건 원문 | SCP0006_ProjectRoute.cs 726, 757행 앞 조건문 |
| 2 | isDivision82 숨김 컬럼 3개 이름과 isDivision82 계산식 | InitSpread:320, 323, 331 |
| 3 | 저장 경로 SAVE, GET_BOM, GET_PLANT 호출 순서 | SaveDataPlant, SaveData |
| 4 | SaveDataPlant:1017 SaveData 해석. 파서가 PersonalSettingPopup.SaveData 로 연결함 | SaveDataPlant:1017 |
| 5 | 저장 검증 ChkPlantOs, checkValidN0 ~ N6 규칙 본문과 메시지 원문 | 1339행, 1492행, 1872행 |
| 6 | dtChkSite 조회 출처. 엔드포인트 목록에 없음 | ChkPlantOs, checkValidN0 |
| 7 | result_code 성공 값, result_cnt 사용 방식 | AfterSaveDataPlant:650, 652 |
| 8 | PERIOD_{값} 의 값 출처, PERIOD_DEFAULT 선택 조건 | SetChangedPeriod:1112 |
| 9 | SetChangedControl 분기 조건과 호출 지점 | 1076, 1090, 1098행 |
| 10 | cboDivision, clbSalesSite 데이터 출처 | 엔드포인트 목록에 없음 |
| 11 | SCP.GET_DATE_RANGE_1MONTH 미사용 여부 | GetDayRange:1134 |
| 12 | SCP0006_ProjectRoute_Load 본문, Form_Load 와 실행 순서 | Designer.cs:802, .ctor:193 |
| 13 | btnAllFind_Click 과 FindButton 조회 조건 차이 | btnAllFind_Click:539 GetCheckedListValue |
| 14 | 그룹별 메뉴 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv 13행 |
