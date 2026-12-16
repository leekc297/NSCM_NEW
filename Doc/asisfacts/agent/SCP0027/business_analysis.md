# SCP0027 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0027 |
| 클래스 | SCP0027_ProjectRoute_Electrode |
| 도메인 | SCP Master |
| 폼 Text | "SCP0027_ProjectRoute_Electrode" (Designer.cs:445) |
| 관리 대상 | 저장 SP 가 SCM_MST_SITE_ITEM 을 MERGE 하고 SCM_MST_SITE_ITEM_PRIORITY 를 UPDATE, INSERT 함. 그리드 기본 표시 컬럼은 Division*, Plant Site*, Model*, Priority*, FROM*, TO*, Valid* 등 14개임 |
| 업무 정의 문구 | 확인 필요 |
| 기능 범위 | 조회(FindButton), 저장(SaveButton), 행 추가(InsertRow), 셀 편집, 붙여넣기, Model 검색(btnItemId) |
| 제외 | 삭제 엔드포인트 0건. 삭제 기능 유무 확인 필요 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 실행. 287줄 `biz:CommonData.YesOrNo` 를 cboValid 에 DataBind 함. 289줄 `biz:CommonData.CommonDataList` [code=LookupCommon] 호출함. 294줄과 SetChangedPeriod 528줄에서 `biz:CommonData.CommonDataList` [code=PERIOD_ 계열] 호출함 | 조회조건 목록 채움. PERIOD_ 결과 사용처 확인 필요 |
| 2 | 조회조건 입력 | getDivision:46, getPlantSite:60, getOperationGroup:74 가 GetCheckedListValue 로 CODE 값을 모음 | 조회 파라미터 구성 |
| 3 | Division 선택 변경 | ClbDivision_SelectedIndexChanged 실행 | 본문 동작 확인 필요 |
| 4 | Operation Group 선택 변경 | cboOperationGroup_SelectedIndexChanged 실행 | 본문 동작 확인 필요 |
| 5 | Model 검색 버튼 클릭 | btnItemId_Click 481줄에서 txtItemId.Text 에 sItemId 를 넣음 | Model 조회조건 입력. 팝업 화면ID 확인 필요 |
| 6 | 조회 | FindButton > FindData > FindDataMain:500 이 `SCP.SCP0027_GET_ProjectRoute_Electrode` 호출. SP SCP0027_GET_PROJECTROUTE_ELECTRODE 실행. BeforeFindData:349 에서 spdMain_Change 를 떼고 AfterFindData:379 에서 다시 붙임 | Main 시트에 결과 표시 |
| 7 | 행 추가 | InsertRow:554 가 DIVISION_ID 셀을 콤보로 바꾸고 목록에 BLUtils.GetDivisionWithoutEE(false, "") 결과를 넣음 | 새 행 생성. 진입 버튼 확인 필요 |
| 8 | Plant Site 셀 클릭 | SpdMain_CellClick 1017줄 spdMain_Change 해제, 1026줄 PLANT_SITE_ID 콤보 설정, 1039줄 다시 연결 | 같은 행 DIVISION_ID 기준 목록 표시. DIVISION_ID 빈값이면 빈 목록 |
| 9 | 셀 값 변경 | spdMain_Change 938줄에서 drs[0]["nick_name"] 을 읽음 | nick_name 반영 컬럼 확인 필요 |
| 10 | 셀 더블클릭 | spdMain_CellDoubleClick 실행 | 본문 동작 확인 필요 |
| 11 | 붙여넣기 | SpdMain_ClipboardPasted 816줄 spdMain_Change 해제, 821줄 다시 연결 | 붙여넣기 중 변경 이벤트 실행 안 함 |
| 12 | 저장 | SaveButton > SaveData:698 이 `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` 호출. SP SCP0027_SAVE_PROJECTROUTE_ELECTRODE 실행. 저장 뒤 FindData > FindDataMain:500 으로 `SCP.SCP0027_GET_ProjectRoute_Electrode` 재호출 | 저장 결과 재조회 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → InitControls
     → cboValid DataBind (biz:CommonData.YesOrNo, 287)
     → biz:CommonData.CommonDataList [LookupCommon] (289)
     → biz:CommonData.CommonDataList [PERIOD_ || PERIOD_DEFAULT] (294)
     → SetChangedPeriod → biz:CommonData.CommonDataList [PERIOD_{p:value} || PERIOD_DEFAULT] (528)
     → 이벤트 연결 (ClbDivision_SelectedIndexChanged, btnItemId_Click, SpdMain_CellClick, spdMain_CellDoubleClick)
[조회조건 입력] clbDivision, clbPlantSite, cboOperationGroup, txtItemId(btnItemId), cboValid
[조회] FindButton → FindData → BeforeFindData(spdMain_Change 해제)
  → FindDataMain → SCP.SCP0027_GET_ProjectRoute_Electrode → SCP0027_GET_PROJECTROUTE_ELECTRODE
  → AfterFindData(spdMain_Change 연결) → Main 시트 표시
[편집] InsertRow / 셀 클릭(PLANT_SITE_ID 콤보) / 셀 변경(nick_name) / 붙여넣기
[저장] SaveButton → (checkValidN6, 호출 위치 확인 필요) → SaveData
  → SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE → SCP0027_SAVE_PROJECTROUTE_ELECTRODE
  → FindData → FindDataMain → SCP.SCP0027_GET_ProjectRoute_Electrode (재조회)
```

## 4. 업무 규칙

| 규칙ID | 내용 | 근거 |
|---|---|---|
| BR-01 | PLANT_SITE_ID 셀 콤보 목록은 같은 행 DIVISION_ID 값으로 거름. division.Equals("") 또는 Length 0 이면 빈 DataTable 을 넣음 | SpdMain_CellClick:1026 |
| BR-02 | BR-01 적용 조건은 siMain.IsLock("Main") == false, IsLockCell(e.Row, e.Column) == false, 클릭 컬럼 = PLANT_SITE_ID 임 | SpdMain_CellClick:1026 분기 조건 |
| BR-03 | RefreshPlantSiteForSpread 가 DBUtils.Filter(dtPlantSiteForSpreadAll, filter, true) 결과 또는 빈 DataTable 을 셀 콤보에 넣음. filter 식과 호출 위치 확인 필요 | RefreshPlantSiteForSpread:792 |
| BR-04 | 행 추가 때 DIVISION_ID 콤보 목록 = BLUtils.GetDivisionWithoutEE(false, ""). 조건 siMain != null, IsLock == false, SheetName == "Main". EE 제외 범위는 함수 본문 확인 필요 | InsertRow:554 |
| BR-05 | checkValidN6 이 VALID_YN, ORG_TO_YYYYMMDD(1486), VALID_YN(1505), DIVISION_ID(1506), SCM_SITE_ID(1507), PROJECT_CODE(1508), ITEM_ID, ORG_TO_YYYYMMDD(1509)를 읽음. 비교식, 오류 메시지, 호출 위치 확인 필요 | checkValidN6:1486~1509 |
| BR-06 | 숨김 컬럼 IS_PASS_N1~IS_PASS_N7 이 있음. N1~N5, N7 검증 메서드 존재 여부 확인 필요 | grid_effective.csv |
| BR-07 | 그리드 헤더에 * 표시 컬럼 7개: DIVISION_ID, PLANT_SITE_ID, ITEM_ID, PRIORITY, FROM_YYYYMMDD, TO_YYYYMMDD, VALID_YN. 필수값 검증 코드 확인 필요 | grid_effective.csv label |
| BR-08 | 조회 SP 가 FN_GET_BUCKET_YYYYMMDD, FN_GET_START_YYYYMMDD, FN_DATE_TO_CHAR, SCM_SYS_CALENDAR_M 을 참조함. 버킷 단위와 기준일 확인 필요 | endpoints.csv objects |
| BR-09 | PERIOD_ 공통코드 code = PERIOD_{p:value}, 값이 없으면 PERIOD_DEFAULT. p 값 출처와 결과 사용처 확인 필요 | SetChangedPeriod:528, InitControls:294 |
| BR-10 | 조회, 붙여넣기, 셀 클릭 처리 중에는 dsdm.Changed 에서 spdMain_Change 를 뗌 | events.csv 349, 379, 816, 821, 1017, 1039 |
| BR-11 | 저장 뒤 FindDataMain 으로 재조회함 | flow.csv SaveButton > SaveData > FindData > FindDataMain |
| BR-12 | 저장 SP 가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 파라미터 구성 확인 필요 | endpoints.csv objects |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:287, 필드 dtYesOrNo:163 | 없음 | 없음 | 없음 |
| `biz:CommonData.CommonDataList` [code=LookupCommon] | InitControls:289 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_ \|\| PERIOD_DEFAULT] | InitControls:294 | 확인 필요 | 확인 필요 | 없음 |
| `biz:CommonData.CommonDataList` [code=PERIOD_{p:value} \|\| PERIOD_DEFAULT] | SetChangedPeriod:528 | 확인 필요 | 확인 필요 | 없음 |
| `SCP.SCP0027_GET_ProjectRoute_Electrode` | FindDataMain:500 | SCP0027_GET_PROJECTROUTE_ELECTRODE | SCP_ANL_PRODUCTION_PLAN, SCM_MST_DIVISION, SCM_MST_MODEL_FINAL_ITEM_BOM_V, SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_TACT_TIME, SCM_MST_LINE_SN, SCP_MST_OUTSOURCING_CAPA, SCP_MST_TACT_TIME_OSP, SCM_MST_LINE_OSP, SCM_MST_SITE, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCM_SYS_CALENDAR_M (15개). 함수 FN_GET_ITEM_NICKNAME, FN_GET_BUCKET_YYYYMMDD, FN_DATE_TO_CHAR, FN_GET_START_YYYYMMDD, STRING_SPLIT 참조 | 없음 |
| `SCP.SCP0027_SAVE_PROJECTROUTE_ELECTRODE` | SaveData:698 | SCP0027_SAVE_PROJECTROUTE_ELECTRODE (내부 EXEC PR_SCM_SYS_LOG_BATCH, PR_SCM_MST_SITE_ITEM_HIST, PR_SCM_MST_SITE_ITEM_PRIORITY_HIST) | SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SITE_ITEM_PRIORITY | MERGE SCM_MST_SITE_ITEM, UPDATE SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_MST_SITE_ITEM_PRIORITY, INSERT SCM_SYS_LOG_BATCH, INSERT SCM_MST_SITE_ITEM_H, INSERT SCM_MST_SITE_ITEM_PRIORITY_H |

## 6. division, 권한별 변형

- 그리드 Main 시트 표시 컬럼 수는 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 에서 14개로 같음. 숨김 16개.
- 코드 division 분기 0건.
- 행 추가 DIVISION_ID 목록은 GetDivisionWithoutEE(false, "") 결과로 제한함(InsertRow:554).
- 권한 메타 TB_FX_GroupMenuAuth 12행, TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행 있음. 그룹별 C/R/U/D 값 확인 필요.

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 없음.

## 8. 미확정, 확인 필요

| No | 항목 |
|---:|---|
| 1 | PERIOD_ 계열 `biz:CommonData.CommonDataList` 호출(294, 528줄)의 SP, 테이블, 화면 사용처 |
| 2 | 필드 dtYesOrNo(163줄) 호출 시점 |
| 3 | 4-2장 SaveButton:404 SaveData 가 PersonalSettingPopup.SaveData 로 해석됨. 화면 SaveData(698줄)와 다른 해석으로 파서 오인 여부 |
| 4 | SCM_MST_SHEET_COLUMNS 31행, grid_effective 30컬럼. 1건 차이 |
| 5 | SpdMain_ClipboardPasted 이벤트 연결 위치 |
| 6 | InsertRow(554줄) 진입 버튼 |
| 7 | checkValidN6 호출 위치, 비교식, 메시지 원문 |
| 8 | ClbDivision_SelectedIndexChanged, cboOperationGroup_SelectedIndexChanged, spdMain_CellDoubleClick 본문 동작 |
| 9 | btnItemId_Click 팝업 화면ID, sItemId 출처 |
| 10 | spdMain_Change 938줄 nick_name 반영 컬럼과 drs 출처 DataTable |
| 11 | 업무 정의 문구, 메뉴 위치 |
| 12 | 삭제 기능 유무 |
