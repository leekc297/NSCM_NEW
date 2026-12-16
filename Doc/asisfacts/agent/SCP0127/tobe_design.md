# SCP0127 TO-BE 설계 기초

## 1. 조회조건

| 순번 | 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 필수 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 선택 | Y | 변경 시 ClbDivision_SelectedIndexChanged |
| 2 | SCM Site | clbSite | 다중 선택 | 확인 필요 | RefreshSiteByDivision:264 |
| 3 | Plan Group | clbPlanGroup | 다중 선택 | 확인 필요 | RefreshPlanGroupByDivision:257 |
| 4 | Stage | cboStage | 단일 선택 | 확인 필요 | RefreshStageByDivision:280 |
| 5 | Model | txtItemId, btnItemId | 다중 행 입력, 팝업 | 확인 필요 | btnItemId_Click:1092 결과를 txtItemId 에 넣음 |
| 6 | Type | cboType | 단일 선택 | 확인 필요 | 데이터 출처 확인 필요 |
| 7 | Valid | cboValid | 단일 선택 | 확인 필요 | YesOrNo 바인딩 대상 확인 필요 |
| 8 | Period* | dCalendar | 기간 | Y | 시작, 종료 파라미터명 확인 필요 |

- 순번은 컨트롤 목록 순서임. 화면 배치 순서는 TB_FX_SearchCondition 6행과 Designer Location 확인 필요
- TB_FX_SearchCondition 6행과 조회조건 컨트롤 8개 차이 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | biz:CommonData.YesOrNo | 공통코드 YesOrNo 조회 |
| 조회 | FindButton > FindData_Main | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | 메인 조회 API |
| 저장 | SaveButton > SaveData | SCP0127_GET_SEARCH_INFO, SCP0127_SAVE_PRECEDE_SAFETY_STOCK_DAY | 저장 전 검증 조회 API, 저장 API |
| 저장 후 | SaveData > FindData_Main | SCP0127_GET_PRECEDE_SAFETY_STOCK_DAY | 메인 조회 API 재호출 |
| Division 변경 | ClbDivision_SelectedIndexChanged | 미추출 | SCM Site, Plan Group, Stage 목록 갱신 API 확인 필요 |
| Model 팝업 | btnItemId_Click | 미추출 | Model 선택 팝업 API 확인 필요 |
| 붙여넣기 | SpdMain_ClipboardPasted | 없음 | FE 에서 Plan Group NAME → CODE 변환 |
| 행 추가 | Insert_Row | 없음 | FE 행 추가. 진입 버튼 확인 필요 |
| 수정 | EditButton | 없음 | 동작 확인 필요 |
| 셀 클릭, 더블클릭, 스크롤 | spdMain_CellClick, SpdMain_CellDoubleClick, SpdMain_TopChange | 미추출 | 본문 확인 필요 |

- API URL, BE 메서드명은 NSCM 명명 규약 적용 시 확정함

## 3. division별 Grid 변형

- 시트 PRECEDE / SAFETY STOCK DAY 1개
- 14개 division 표시 컬럼 16개 동일, 숨김 1개(OPMZ_PLAN_GR_NAME)
- division 분기 코드 0건. TO-BE 에서 division별 컬럼 분기 불필요함

## 4. 권한 관련 사실

| 메타 테이블 | 행 수 |
|---|---:|
| TB_FX_GroupMenuAuth | 3 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |

- 그룹별 C/R/U/D 값은 Fact Pack 에 없음. dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요
- 화면 코드 버튼: FindButton, SaveButton, EditButton. 신규, 삭제 버튼 존재 여부 확인 필요
- 저장 SP 가 DELETE 를 처리함. 삭제 권한과 행 삭제 진입점 연결 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 메뉴명. 폼 Text "Integration PSI" 와 화면명 PrecedeSafetyStockDay 불일치 |
| 2 | SaveData 안 SCP0127_GET_SEARCH_INFO 호출 목적과 순서 |
| 3 | SCM Site, Plan Group, Stage, Type 콤보 데이터 출처 |
| 4 | Model 팝업 화면ID와 반환값 |
| 5 | usrButton1 용도 |
| 6 | Grid 컬럼 표시 순서, 셀 편집 유형, 필수 입력 검증 위치 |
| 7 | PRE_KEY_VALUES 컬럼 표시 유지 여부 |
| 8 | SP 실행 결과 컬럼과 시트 컬럼 대조 미실행 |
| 9 | .sln 미등록 프로젝트의 운영 배포 여부 |
