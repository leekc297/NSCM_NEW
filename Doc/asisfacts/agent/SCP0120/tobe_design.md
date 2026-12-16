# SCP0120 TO-BE 설계

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 컴포넌트 | 데이터 소스 | 비고 |
|---:|---|---|---|---|---|
| 1 | Plan Group | clbPlanGroup (UsrCheckedList2) | MultiSelect | SCP0121_GET_SEARCH_INFO 후보 (GetPlanGroupByUserID:306) | 체크 CODE 를 조회에 씀. 호출 진입점 미확인 |
| 2 | Valid | cboValid (UsrComboBox) | ComboBox | YesOrNo 후보 | DataBind 대상 확인 필요 |
| 3 | Lookup Type | txtLookupType (UsrTextBox) | input text | 없음 | |
| 없음 | 라벨 없음 | cboLookupGroup (UsrComboBox) | 확인 필요 | 미확인 | 레이아웃 미배치 |

- 순서는 Designer 선언 순서 기준임. 좌표 미확인
- usrConditionPanel1 PanelType.HidePanel. 조회조건 접기 기능 여부 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | API 후보 | 요청 데이터 |
|---|---|---|---|---|
| 화면 로드 | Form_Load > InitControls | `biz:CommonData.YesOrNo` | 공통코드 YesOrNo 조회 | 없음 |
| 화면 로드 | 필드 dtSystem | `biz:CommonData.CommonDataList` (LookupCommon) | 공통코드 LookupCommon 조회 | CConstVariable.System 값 미확인 |
| Plan Group 목록 | GetPlanGroupByUserID | SCP0121_GET_SEARCH_INFO | Plan Group 콤보 조회 | NowGroupID |
| 조회 | FindButton > FindData_Main | SCP0120_GET_LOOKUP_MASTER | 마스터 조회 | Plan Group CODE 목록, Valid, Lookup Type, NowGroupID 후보 |
| 마스터 더블클릭 | SpdMain_CellDoubleClick > FindData_Sub | SCP0120_GET_LOOKUP_MASTER_DETAIL | 상세 조회 | 선택 행 키 미확인 |
| 행 추가/삭제 | EditButton | 없음 | FE 처리 | spdMain, spdSub 중 포커스 Grid |
| 저장 | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER, SCP0120_DELETE_LOOKUP_MASTER | 마스터 저장 | GetChanges 변경 행 (ROW_ID) |
| 저장 | SaveButton > SaveData | SCP0120_SAVE_LOOKUP_MASTER_DETAIL, SCP0120_DELETE_LOOKUP_MASTER_DETAIL | 상세 저장 | GetChanges 변경 행 (ROW_ID) |
| 저장 후 | SaveData > FindData_Main, FindData_Sub | 조회 SP 2개 | 재조회 | 직전 조회조건 |

- 주석 처리됨: `SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL` (783줄). API 후보에서 제외함

## 3. division별 Grid 변형

| 시트 | 컬럼 수 | division 차이 |
|---|---:|---|
| Lookup Type | 34 (숨김 1) | 없음 (14개 division 같음) |
| Lookup Values | 43 (숨김 10, 폭 0 1) | 없음 (14개 division 같음) |

- 메타 행 없음. 컬럼 정의를 TO-BE 메타로 등록할지 결정 필요
- 필수 표시(*) 컬럼: Lookup Type 시트 13개, Lookup Values 시트 1개 (Lookup Type*)

## 4. 권한 (C/R/U/D) 관련 사실

| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0120 행 3건. 그룹, C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_SearchCondition | 4건. 저장 조회조건 내용 미확인 |
| TB_FX_Favorite | 1건 |
| 코드 내 권한 분기 | 추출 결과 없음 |
| 사용자 그룹 사용 | NowGroupID 3곳 (295, 384, 483줄) |
| Admin* 컬럼 | Lookup Type 시트 SEGMENT10, YesOrNo 콤보. 권한 연동 여부 미확인 |

## 5. 미확정 사항

| 번호 | 내용 |
|---:|---|
| 1 | GetPlanGroupByUserID 호출 진입점, Plan Group 목록 원천 |
| 2 | cboValid, cboLookupGroup 중 YesOrNo DataBind 대상, cboLookupGroup 용도 |
| 3 | SaveData 630, 632 와 747, 749 의 같은 SAVE SP 2회 호출 구분 |
| 4 | 더블클릭 시 상세 조회 키 컬럼 |
| 5 | FindData_Sub:467 숨김 컬럼, 512/516줄 dtPlanGroupAll NAME 용도 |
| 6 | Lookup Values SEGMENT10 폭 0 컬럼 노출 여부 |
| 7 | 마스터, 상세 저장 트랜잭션 단위 |
| 8 | TB_FX_GroupMenuAuth 3건, TB_FX_SearchCondition 4건 값 |
| 9 | YesOrNo 공통코드 원천 테이블 |
