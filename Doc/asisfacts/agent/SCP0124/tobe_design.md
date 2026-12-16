# SCP0124 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 컴포넌트 후보 | 필수 | 데이터 출처 |
|---:|---|---|---|---|---|
| 1 | 미추출 (항목 이름 Division) | cboDivision (UsrCombo) | ComboBox | 확인 필요 | 확인 필요 |
| 2 | Period* | dCalendar (UsrDateRangePicker3) | 기간 범위 입력 | 필수 (라벨 *) | 없음 |
| 3 | Plant | clbPlant (UsrCheckedList2) | MultiSelect | 확인 필요 | SCP.SCP0121_GET_SEARCH_INFO 후보. 확인 필요 |
| 4 | Plan Group | cboPlanGroup (UsrComboBox) | ComboBox | 확인 필요 | SCP.SCP0121_GET_SEARCH_INFO 후보 (SP 가 SCP_OPMZ_PLAN_GR_M 조회함). 확인 필요 |
| 5 | Completed | cboCompleted (UsrComboBox) | ComboBox | 확인 필요 | biz:CommonData.YesOrNo 후보 |

- 순번은 controls.csv 선언 순서가 아님. 화면 좌우 순서 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 API 후보 | 비고 |
|---|---|---|---|
| 화면 로드 | Form_Load > InitControls:135 | biz:CommonData.YesOrNo | 콤보 바인딩 (CODE, NAME) |
| Division 변경 | ClbDivision_SelectedIndexChanged | SCP.SCP0121_GET_SEARCH_INFO 후보 | RefreshPlantIdByDivision:216, RefreshPlanGroupByDivision:225 연결 여부 확인 필요 |
| Plan Group 변경 | CboPlanGroup_SelectedIndexChanged | 확인 필요 | 핸들러 본문 미추출 |
| 조회 | FindButton > FindData_Main:321 | SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD | 체크 목록 값 2개 전달 (301, 304줄) |
| 진입점 미연결 | 필드 dtProcessCdAll:46 | biz:CommonData.CommonDataList [code=LookupCommon] | TO-BE 포함 여부 확인 필요 |

- 저장, 삭제, 엑셀 업로드 엔드포인트 0건

## 3. Division별 Grid 변형

| 시트 | 연결 규칙 | 표시 컬럼 수 | division별 차이 |
|---|---|---:|---|
| Plan Group Dashboard | META+코드연결 | 13 | 없음 (14개 division 같음) |

- 컬럼 정의는 SCM_MST_SHEET_COLUMNS 메타 13행으로 생성함
- 헤더 스타일 Designer.cs:376~379 4건은 FlexGrid 공용 헤더 스타일로 처리함

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_ProgramInfo | SCP0124 1행 |
| TB_FX_MenuItemInfo | SCP0124 1행 |
| TB_FX_GroupMenuAuth | SCP0124 3행. 그룹별 C/R/U/D 값 Fact Pack 에 없음, 확인 필요 |
| 코드 기능 | 조회(R) 1건. 생성(C), 수정(U), 삭제(D) 호출 0건 |

## 5. 미확정 사항

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | Division 조회조건 라벨과 콤보 데이터 출처 | Designer.cs Division 항목 Text, InitControls 본문 |
| 2 | GetSearchInfo(187) 호출 진입점 | `ClbDivision_SelectedIndexChanged`, RefreshPlantIdByDivision, RefreshPlanGroupByDivision 본문 |
| 3 | `CboPlanGroup_SelectedIndexChanged` 동작 | 핸들러 본문 |
| 4 | SCP0124_GET_PLAN_GROUP_DASHBOARD 파라미터 목록, 순서 | FindData_Main 299~321줄, SP 선언부 |
| 5 | Period 필수 검증 메시지 | FindData_Main 본문 |
| 6 | dtProcessCdAll(LookupCommon) 사용처 | 필드 46줄 참조 검색 |
| 7 | Grid 컬럼 순서, 폭, 정렬 | dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv |
| 8 | SP 결과 컬럼과 메타 13개 컬럼 대조 | SP 실행 결과 (grid 단계 미실행) |
| 9 | 그룹별 메뉴 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv 3행 |
