# SCP0105 TO-BE 설계 입력

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 | 입력 형식 | 변경 시 동작 |
|---:|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 선택 | 헤더 재생성 (cboDivision_SelectedIndexChanged) |
| 2 | cboVersion | Plan Month | 단일 선택 | 헤더 재생성 (cboVersion_SelectedIndexChanged) |
| 3 | cboVersionSeq | Version | 단일 선택 | 헤더 재생성 (cboVersionSeq_SelectedIndexChanged) |
| 4 | txtPlanType | 확인 필요 | 읽기 전용 | 없음 |
| 5 | cboProgressStatus | Status | 단일 선택 | 헤더 재생성 (cboProgressStatus_SelectedIndexChanged) |
| 6 | rgrpDivisionType | 확인 필요 | 라디오 | 헤더 재생성 (rgrpDivisionType_SelectedIndexChanged) |
| 7 | clbSite | Site | 다중 선택 | clbSite_SelectedIndexChanged, 동작 확인 필요 |
| 8 | clbPlant | Plant | 다중 선택 | clbPlant_SelectedIndexChanged, 동작 확인 필요 |
| 9 | clbFactory | Building | 다중 선택 | clbFactory_SelectedIndexChanged, 동작 확인 필요 |
| 10 | clbLine | Line | 다중 선택 | clbLine_SelectedIndexChanged, 동작 확인 필요 |
| 11 | clbOperation | Operation | 다중 선택 | clbOperation_SelectedIndexChanged, 동작 확인 필요 |
| 12 | clbElectrodeType | Line Type | 다중 선택 | 이벤트 없음 |
| 13 | txtItem + btnItemId | Basic Nickname (런타임 NICK_NAME 또는 MODEL) | 팝업 선택 | btnItem_Click |

- 순서는 controls.csv 선언 순서가 아닌 Designer 배치 기준으로 다시 확인 필요
- 다중 선택 값은 GetCheckedListValueNone(CODE)로 넘김 (getDivision, getSite, getPlant, getFactory, getLine, getOperation, getElectrodeType)
- TB_FX_SearchCondition 10행. 저장 조회조건 항목 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 SP | API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > CreateSpread > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 헤더 제목 조회 API |
| 조회조건 변경 | 콤보 4개, rgrpDivisionType 변경 > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 헤더 제목 조회 API 재호출 |
| 컬럼 버튼 | btnColumn_Click > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 헤더 제목 조회 API 재호출 |
| 조회 | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0105_GET_CAPA_SPEED_PLAN_{CURRENT 또는 1ST_CUTOFF}_{ASSEMBLY 또는 ELTR} | 조회 API 1개, 내부에서 SP 4종 중 1건 선택 |
| 저장 | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave | SCP0105_SAVE_CAPA_SPEED_PLAN_{ASSEMBLY 또는 ELTR} | 저장 API 1개, 내부에서 SP 2종 중 1건 선택 |
| 저장 결과 | AfterSaveData | 결과 result_code, result_cnt | 저장 응답에 두 값 포함 |
| 모델·닉네임 선택 | btnItem_Click, ShowItem:3130 LookupService.Init | 미추출 | 확인 필요 |
| 셀 클릭 | SpdMain_CellClick | 미추출 | 확인 필요 |
| 데이터 변경 감지 | _defaultDataModel_Changed (AfterFindData 에서 재연결) | 없음 | FE 변경 행 추적 |

## 3. division별 Grid 변형

- division 14종에서 ASSEMBLY 31컬럼, ELTR 29컬럼으로 같음. division 분기 없음
- 시트 변형은 ASSEMBLY, ELTR 2종. _sheet_idx 기준 1개 시트만 표시함
- 조회 SP 는 진행 단계 CURRENT, 1ST_CUTOFF 2종으로 나뉨. 단계 결정 조건(cboProgressStatus 또는 GetCurrVersionProgessStatus PROG_STAT 여부) 확인 필요
- 날짜 컬럼은 SP 결과로 생성함. 메타 정의 없음
- "_ASSIGN_PRIORITY" 컬럼 크기 조절 금지
- 헤더 3행 구조 (SetSheetHeaderColumnSCP iColumnHeaderRowCount=3)

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 사실 |
|---|---|
| 버튼 | FindButton(R), SaveButton(U) 진입점 확인함. 신규·삭제 진입점 없음 |
| 편집 모드 | SetVisibleSheetColumn 에 this.IsEditMode 전달함(1396). IsEditMode 결정 기준 확인 필요 |
| 편집 가능 컬럼 | ASSEMBLY 메타에 BASE_EDITABLE_YN, EDITABLE_YN 있음. 셀 잠금 사용 여부 확인 필요 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 내용 확인 필요 |
| 즐겨찾기 | TB_FX_Favorite 3행 |
| 사용자 헤더 설정 | SCM_MST_TITLESET_USER 146행 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | _sheet_name, _division_type_name 값 생성 로직 |
| 2 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR SP 존재 여부 |
| 3 | SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 참조 객체 |
| 4 | 저장 경로 SetQueryInfoGet 호출 순서 |
| 5 | 콤보 4개, 다중 선택 6개 데이터 출처 |
| 6 | Division, PlanType, lciDivisionType, layoutControlItem1 라벨 원문 |
| 7 | fpSpread1, usrLayoutControl1 사용 여부 |
| 8 | SpdMain_CellClick, btnItem_Click 팝업 데이터 출처 |
| 9 | SCM_MST_SHEET_MEASURE ASSEMBLY 6행, ELTR 1행 값 |
| 10 | dtYesOrNo(biz:CommonData.YesOrNo) 사용처 |
