# SCP0114 TO-BE 설계 입력

## 1. 조회조건

| AS-IS 컨트롤 | 유형 | 라벨 | 값 읽기 | 변경 시 동작 | 본 |
|---|---|---|---|---|---|
| cboDivision | UsrCombo | LayoutControlItem Division, Text 미추출 | GetCheckedListValue → CODE | cboDivision_SelectedIndexChanged → FindData 재조회 | Master, Report |
| rgrpSearchLevel | RadioGroup | usrLabel1 "Product Group" | GetCheckedListValue 호출 위치 1849(Master) | rgrpSearchLevel_SelectedIndexChanged → FindData 재조회 | Master |

- 조회조건 패널 위치: Master 본은 usrPanel(Division) 1곳과 하단 panel1(Product Group) 1곳으로 나뉨
- rgrpSearchLevel 항목, 기본값 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | API 후보 | 대응 SP |
|---|---|---|---|
| 조회 버튼 | FindButton > FindData | 조회 API 1개 | SCP0114_GET_CAPA_LINE_MASTER |
| 저장 버튼 | SaveButton > SaveData > FindData | 저장 API 1개, 저장 뒤 조회 API 재호출 | SCP0114_SAVE_CAPA_LINE_MASTER (Master 908) |
| 저장 버튼(Report 본) | SaveButton > SaveData | 확인 필요 | UP_FX_SaveMenuItemInfo, UP_FX_DeleteMenuItemInfo (Report 578~580) |
| Division 변경 | cboDivision_SelectedIndexChanged > FindData | 조회 API 재호출 | SCP0114_GET_CAPA_LINE_MASTER |
| Product Group 변경 | rgrpSearchLevel_SelectedIndexChanged > FindData | 조회 API 재호출 | SCP0114_GET_CAPA_LINE_MASTER |
| Level1~4 더블클릭 | SpdLevel1~4_CellDoubleClick > FindData | 조회 API 재호출 | SCP0114_GET_CAPA_LINE_MASTER |
| Level5 더블클릭 | SpdLevel5_CellDoubleClick | 없음 | 경로 없음 |
| 붙여넣기 | spdLevel1~5_ClipboardPasted (Master) | FE 처리 | 없음 |
| 셀 변경 | spdAssign_Change (Master) | FE 처리 | 없음 |
| 셀 클릭 | spdLevel1~5_CellClick (Report) | FE 처리 | 없음 |
| 콤보 변경 | spdLevel1~2_ComboSelChange, spdAssign_ComboSelChange, _defaultDataModel_Changed (Report) | FE 처리 | 없음 |
| 행 추가 | InsertRow (Master 1212, Report 724) | FE 처리 | 없음, SORT_ORDER 읽음 |
| VALID_YN 콤보 | dtYesOrNo | 공통코드 조회 API | biz:CommonData.YesOrNo |

- 주석 처리된 Master 1129~1131 SCP0114_SAVE_CAPA_LINE_MASTER 호출은 설계 대상에서 제외함
- 조회 API 를 레벨별로 나눌지 1회로 받을지는 SP 결과셋 수 확인 뒤 정함

## 3. division별 Grid 변형

- division 분기 없음. 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 같은 컬럼 구성임
- 변형은 level 분기 5개뿐임

| 시트 | Master 컬럼 수 | Report 컬럼 수 | 표시 컬럼(Master) |
|---|---:|---:|---|
| Level1 | 5 | 5 | DIVISION_ID, SITE_ID, SITE_NAME, DUMMY_YN |
| Level2 | 7 | 7 | COMPANY_ID, COMPANY_NAME, DUMMY_YN |
| Level3 | 9 | 9 | PLANT_ID, PLANT_NAME, DUMMY_YN |
| Level4 | 11 | 11 | FACTORY_ID, FACTORY_NAME, DUMMY_YN |
| Level5 | 15 | 13 | LINE_ID, LINE_NAME, SHOP_GROUP_ID, DUMMY_YN, VALID_YN |

- 기준 본 결정 뒤 컬럼 정의를 확정함. Master 본은 DUMMY_YN, SHOP_GROUP_ID 있음. Report 본은 Level1~5 VALID_YN("UseYN*") 있음

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| dbo.TB_FX_MenuItemInfo | 1 | 메뉴 항목. 컬럼 값 미추출 |
| dbo.TB_FX_ProgramInfo | 1 | 프로그램 정보. 연결 어셈블리 확인 필요 |
| dbo.TB_FX_GroupMenuAuth | 3 | 그룹 메뉴 권한 3행. C/R/U/D 값 미추출 |
| dbo.TB_FX_Favorite | 3 | 즐겨찾기 3행 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 11 | 스크립트 백업 11행 |

- 화면 코드에 버튼 진입점 FindButton, SaveButton 2개 있음. 삭제 버튼 진입점 없음
- 권한 값은 dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요

## 5. 미확정 사항

| 번호 | 항목 | 상태 |
|---:|---|---|
| 1 | 기준 본(Master, Report) 선택 | 확인 필요 |
| 2 | Report 본 저장 버튼의 메뉴 SP 호출 성격 | 확인 필요 |
| 3 | Division 라벨 원문, 다중 선택 여부 | 확인 필요 |
| 4 | rgrpSearchLevel 항목, 기본값 | 확인 필요 |
| 5 | 더블클릭 재조회 조건 값 | 확인 필요 |
| 6 | Level5 더블클릭 동작 | 확인 필요 |
| 7 | Report Level3~5 컬럼 폭, 표시 | 확인 필요 |
| 8 | 필수 표시('*') 헤더 검증 로직 위치 | 확인 필요 |
| 9 | YesOrNo 공통코드 원천 테이블 | 확인 필요 |
| 10 | GroupMenuAuth 3행 C/R/U/D 값 | 확인 필요 |
| 11 | SCP0114_SAVE_CAPA_LINE_MASTER 동적 SQL 원문 | 확인 필요 |
