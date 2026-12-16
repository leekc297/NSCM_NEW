# SCP0024 TO-BE 설계 기초

## 1. 조회 조건

| 라벨 (원문) | AS-IS 컨트롤 | 필수 | 값 수집 | 초기값, 연동 |
|---|---|---|---|---|
| Division* | cboDivision | Y | getDivision:58 | 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD 호출, btnWLast 라벨 변경 |
| Operation Group* | cboOperationGroup | Y | getOperationGroup:82 | 변경 이벤트 동작 확인 필요 |
| Plant Site | clbPlantSite | N | getPlantSite:106 | 변경 이벤트 동작 확인 필요 |
| Line | clbLine | N | getLine:131 | 항목 출처 확인 필요 |
| Bucket | cboBucketType | 확인 필요 | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE. 변경 시 Grid 표시만 바꿈 (재조회 없음) |
| Material | txtItemId + btnItemId | N | 확인 필요 | btnItemId 가 txtItemId 채움 |
| Electrode | cboElectrode | N | getElectrodeType:227 | Enabled 전환 조건 확인 필요 |
| Sum | chkSum | N | | 변경 시 Grid 표시만 바꿈. 초기값 false (DefineProperty:409) |
| Period* | dCalendar | Y | 확인 필요 | 초기 기간 SCM0001_GET_SCP_DAY_PERIOD. W26, W52, W{dailyPlanPeriod} 버튼으로 바꿈 |

- 필수 표시(*)는 LayoutControlItem 라벨 기준임. 조회 전 검증 메시지 원문은 Fact Pack 에 없음. 확인 필요.
- TB_FX_SearchCondition 109행 있음. 저장 조회 조건 기능 유지 여부 확인 필요.

## 2. 액션별 API 후보

| 액션 | AS-IS 진입점 | 호출 SP | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load | DM0003_GET_BUCKET_TYPE_CODE, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD, SCP0009_GET_SHEET_CALENDAR_3SPAN | Bucket 콤보 조회, division 계획 기간 조회, 기간 범위 조회, Grid 헤더 달력 조회 |
| 조회 | FindButton > FindData_Main | SCP0024_GET_PRODUCTION_PLAN_FIX, SCP0009_GET_SHEET_CALENDAR_3SPAN | 메인 조회 1건 + 헤더 달력 조회 1건 |
| Division 변경 | CboDivision_SelectedIndexChanged | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | division 계획 기간 조회 |
| W26, W52, W{n} | BtnW26_Click, BtnW52_Click, BtnWLast_Click | SCM0001_GET_SCP_DAY_PERIOD | 기간 범위 조회 |
| Unfix | BtnUnfix_Click > SaveData_FixInfo_U | SCP0024_SAVE_PRODUCTION_PLAN_FIX_DATASET, PR_SCM_SYS_LOG_BATCH, 이어서 조회 SP 2개 | 고정 해제 저장 (행 목록 13컬럼) → 재조회 |
| Bucket 변경, Sum 체크 | cboBucketType_SelectedIndexChanged, chkSum_CheckedChanged | 없음 | FE 에서 컬럼 표시만 바꿈 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 없음 | 동작 확인 필요 |
| 저장 (미연결) | SaveData, SaveData_FixInfo | SCP0024_SAVE_PRODUCTION_PLAN_FIX | 진입점 미연결. 포함 여부 확인 필요 |

- Unfix 저장 요청 컬럼: p_active_flag, p_division_id, p_operation_group, p_scm_site_id, p_line_id, p_item_id, p_operation_id, p_yyyymmdd, p_qty, p_fix_reason, p_origin_division_id, p_electrode_type, p_user_id.
- Unfix 응답 컬럼: result_code, result_cnt, err_message.

## 3. division 별 Grid 변형

| division | 고정 컬럼 표시 수 | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 8 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 10 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시 |

- 판정식: `_division.Substring(0, 2).Equals("EE")` (InitSpread:475~481).
- 날짜 컬럼은 division 차이 없음. Bucket 과 Sum 체크로 D_, W_, M_ 표시를 바꿈 (SetSpreadColumn:719~751).

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0024 행 13건. 그룹별 권한 값은 Fact Pack 에 없음, 확인 필요 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_Favorite | 12건 |
| R | 프레임워크 FindButton 사용 |
| U | btnUnfix 가 SCP_ANL_PRODUCTION_PLAN_FIX 를 INSERT, UPDATE, DELETE 함. 버튼 권한 제어 코드는 미추출, 확인 필요 |
| C, D | 화면 전용 생성, 삭제 버튼 없음. 프레임워크 저장 버튼 연결 여부 확인 필요 |

## 5. 미확정 사항

| No | 항목 |
|---:|---|
| 1 | SaveData, SaveData_FixInfo 진입점과 SCP0024_SAVE_PRODUCTION_PLAN_FIX 전환 포함 여부 |
| 2 | Unfix 저장 행 생성 블록 2곳(1393, 1445) 분기 조건, p_active_flag 값 |
| 3 | SpdMain_CellDoubleClick, SpdMain_TopChange, CboOperationGroup_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged 동작 |
| 4 | cboElectrode 항목 출처(CommonDataList LookupCommon 미연결)와 Enabled 전환 조건 |
| 5 | btnItemId 동작 (팝업 여부), usrButton1 표시 여부 |
| 6 | SCM_MST_SHEET_MEASURE PRODUCTION_PLAN_FIX 2행 MEASURE 값 |
| 7 | 메인 조회 피벗 컬럼 수와 Oracle 1000 한도 (미측정) |
| 8 | DAILY 에서 W_ 컬럼 최종 표시값 (SetSpreadColumn:719, 724) |
| 9 | 주석 처리된 호출 0건 |
