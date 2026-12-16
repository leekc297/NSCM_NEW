# SCP0087 TO-BE 설계 근거

## 1. 조회조건

| 라벨 원문 | AS-IS 컨트롤 | 유형 | 데이터 | 비고 |
|---|---|---|---|---|
| Class ID | txtClassId | TextBox | 자유 입력 | SP 파라미터 연결 확인 필요 |
| Class Name | txtClassName | TextBox | 자유 입력 | SP 파라미터 연결 확인 필요 |
| Use Flag | cboUseFlag | UsrComboBox | YesOrNo 공통코드 | 기본값 확인 필요 |

- 조회조건 패널 유형 HidePanel (designer.cs:93)
- TB_FX_SearchCondition 에 SCP0087 행 1건 있음. 내용 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load → InitControls:113 | 없음 (`biz:CommonData.YesOrNo`) | 공통코드 조회 API, 코드 YesOrNo |
| 화면 진입 | CreateSpread:118, InitSpread:129 | 없음 (SCM_MST_SHEET_COLUMNS 메타) | 시트 컬럼 메타 조회 API |
| 조회 | FindButton → FindData_Main:216 | SCP0087_GET_MDM_CLASS_MASTER | 조회 API 1건 |
| 저장 | SaveButton → SaveData_Main:330 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | 저장 API 1건 |
| 저장 | SaveData_Main → SCM_SYS_LOG_BATCH:395 | PR_SCM_SYS_LOG_BATCH | 저장 API 안에서 처리하거나 별도 로그 API, 결정 필요 |
| 저장 | SaveData_Main → FindData_Main:216 | SCP0087_GET_MDM_CLASS_MASTER | 저장 뒤 조회 API 재호출 |
| 편집 | EditButton:159 | 없음 | 그리드 편집 모드 전환, 동작 확인 필요 |

- 저장 대상 컬럼 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 에 USER_ID, PROGRAM_ID, DEBUG_MODE 를 더해 SP 로 넘김
- 저장 결과 판정은 result_code, 오류 표시는 err_code, err_message 사용함
- API URL, 명명은 BE 규약 적용, 미정

## 3. division별 Grid 변형

- 시트 MDM Class Master 1개, 컬럼 23개
- 14개 division 구성 같음. division 분기 처리 불필요함
- 헤더 2행 구성. LEVEL_1~LEVEL_4 그룹마다 ID, Code, Name 하위 컬럼 있음. 상단 그룹 라벨 확인 필요

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 6 | 그룹별 C/R/U/D 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |

- 코드 안 권한 분기 추출 0건
- 툴바 버튼 진입점 FindButton, SaveButton, EditButton 3개. 버튼별 권한 매핑 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 조회 SP 파라미터와 조회조건 3개 연결 |
| 2 | 조회 SP 안 INSERT SCM_MST_ITEM_CLASS_M 동작 조건 |
| 3 | 저장 SP UPDATE 대상 테이블 (별칭 A) |
| 4 | 저장 SP 행 단위 반복 호출 여부 |
| 5 | 화면 395줄 로그와 저장 SP 안 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 로그 중복 여부 |
| 6 | 그리드 컬럼 표시 순서, 폭, 편집 가능 컬럼 |
| 7 | EditButton 동작 범위 |
| 8 | usrLayoutControl1(657x184) 배치 위치 |
| 9 | TB_FX_GroupMenuAuth 6행 권한 값 |
