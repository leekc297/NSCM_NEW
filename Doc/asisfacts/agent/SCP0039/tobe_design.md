# SCP0039 TO-BE 설계 입력

## 1. 조회조건

| 순번 | AS-IS 컨트롤 | 라벨 원문 | TO-BE 유형 | 연동 |
|---:|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 콤보 | 변경 시 ClbDivision_SelectedIndexChanged. Plan Group 다시 채움 후보(RefreshPlanGroupByDivision) |
| 2 | clbPlanGroup | "Plan Group" | 멀티 선택 | 변경 시 ClbPlanGroup_SelectedIndexChanged |
| 3 | txtItemId | "Model / Nickname" | 여러 줄 입력 | btnItemId 클릭 값이 채워짐 |
| 4 | btnItemId | Text 없음 | 아이콘 버튼 | btnItemId_Click_1 |

- InitControls 에서 Division, Plan Group 활성 분기가 있음(214, 215, 223, 224줄). 조건 확인 필요
- spdMain 셀 클릭 후 조회조건 4개 활성 상태가 바뀜(1011~1037줄)
- TB_FX_SearchCondition 에 SCP0039 저장 조회조건 10건 있음

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | AS-IS 호출 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | 진입점 미연결 4건 중 실제 호출 확인 필요 | Division, Plan Group 목록 조회 1건, Validation 항목 조회 1건, 기간 조회 1건 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 확인 필요 | Plan Group 목록 조회(SCP0121_GET_SEARCH_INFO 기반 후보) |
| Search 버튼 | BtnSearch_Click > FindDataAll > FindData | `{?arg:pProcedureNm}` 항목마다 호출 | Validation 항목별 조회 API. 프로시저명은 서버에서 허용 목록으로 결정 |
| Validation Info 셀 클릭 | SpdMain_CellClick > FindData | `{p:pProcedureNm}` | 선택 항목 1건 상세 조회 |
| Validation Info 셀 클릭 | SpdMain_CellClick > GoPage | UP_FX_GetGSCMAuthenticationMenuList | 메뉴 권한 확인 후 PROGRAM_ID 화면 열기. 공통 메뉴 이동 기능 사용 |
| 화면 닫기 | SCP0039_ValidationMaster_FormClosing | 엔드포인트 없음 | 처리 내용 확인 필요 |

- 프로시저명을 클라이언트에서 받아 실행하는 구조는 TO-BE 에서 서버 허용 목록(SEGMENT5 값)으로 제한해야 함
- 저장, 삭제 API 없음

## 3. Grid 구성

| Grid | 시트 | 구성 |
|---|---|---|
| 왼쪽 spdMain | Validation Info | 메타 9개 표시. 일반 화면 IMPACT 숨김, 팝업 QUERY, OPEN 숨김 |
| 오른쪽 spdProjectRouteInfo | VALIDATION_TYPE 값별 동적 시트 | 메타 시트 16개 후보. 탭 형태 FlexGrid |

- division별 Grid 변형: 14개 division 표시 컬럼 수 동일. division 분기 코드 0건
- 시트별 표시 컬럼 수: BOD 0, BOD / BOD Item 10, BOM 10, Capa : Line Assign 10, Capa : Tact Time 10, CAPA : Yield (Formation) 11, INTRANSIT INVENTORY 15, Line Assign 12, Outsourcing Capacity [40] 10, PJT ROUTE (ELEC) 0, Plan Group 9, Project Route 10, Project Route (Elec) 10, Stock OSP 10, Tact Time 7, Tact Time(OSP) [82] 10
- 월 컬럼 동적 추가 1건(SetCalendar:1264). 대상 시트 미확정
- 좌/우 비율 400:689. 조회조건 영역 높이 41

## 4. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| R | 조회 호출만 있음. FindData, GetSearchInfo, getLookupMasterValidation, SetCalendar |
| C, U, D | 호출 0건 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 에 SCP0039 행 9건. 그룹별 C/R/U/D 값 미확인 |
| 화면 이동 권한 | GoPage:1144 가 UP_FX_GetGSCMAuthenticationMenuList 로 TB_FX_GROUPMENUAUTH, TB_FX_USERGROUPAUTHEXTENTION 을 조회함 |

## 5. 미확정 사항

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | pProcedureNm 실제 값과 SP 목록 | FindDataAll:556, SpdMain_CellClick:990 인자 식 확인, SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT5 조회 |
| 2 | VALIDATION_TYPE 값과 메타 시트 16개 대응 | SEGMENT2 값 조회 후 SCM_MST_SHEET_COLUMNS SHEET_NAME 대조 |
| 3 | QUERY, OPEN 클릭별 동작 | SpdMain_CellClick:990~1037 분기 확인 |
| 4 | Form_Load 2회 등록 | .ctor:146, 161 분기 확인 |
| 5 | Division 라벨 원문 | Designer 'Division' LayoutControlItem Text 확인 |
| 6 | 진입점 미연결 4건 호출 시점 | Form_Load, InitControls, RefreshPlanGroupByDivision 본문 확인 |
| 7 | 월 컬럼 대상 시트 | SetCalendar:1264 앞뒤 시트 지정 확인 |
| 8 | FormClosing 처리 | SCP0039_ValidationMaster_FormClosing 본문 확인 |
| 9 | usrLayoutControl1 배치 위치 | Designer Controls.Add 순서 확인 |
