# SCP0105 CAPA Speed Plan 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0105 |
| 클래스 | SCP0105_CAPA_Speed_Plan |
| 도메인 | SCP |
| 업무 목적 | CAPA Speed Plan 조회, 저장 |
| 대상 시트 | ASSEMBLY, ELTR 2개. 한 번에 1개만 표시함 |
| 범위 | 엔드포인트 4건, SP 매칭 6건 중 5건 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0105_CAPA_Speed_Plan\SCP0105_CAPA_Speed_Plan.csproj. .sln 미등록, current 로 취급함 |
| 업무 정의 원문 | 소스, 메타에 없음. 현업 확인 필요 |

엔드포인트 원문 4건:

```
biz:CommonData.YesOrNo
SCP.SCP0104_GET_SPREAD_TITLE
SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR
SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR
```

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > CreateSpread 가 시트 ASSEMBLY, ELTR 생성함. RefreshSheetHeader > GetSpdTitle 이 SCP.SCP0104_GET_SPREAD_TITLE 호출함 | 헤더 3행 그리드 표시. _sheet_idx 시트 1개만 보임 |
| 2 | Division, Plan Month, Version, Status 콤보 변경 | 4개 SelectedIndexChanged 핸들러 > BeforeFindData > RefreshSheetHeader 로 헤더 다시 받음 | 헤더 갱신. 데이터 조회 SP 호출 없음 |
| 3 | rgrpDivisionType 선택 변경 | rgrpDivisionType_SelectedIndexChanged > BeforeFindData > RefreshSheetHeader | 헤더 갱신. 시트 전환 여부 확인 필요 |
| 4 | btnColumn 클릭 | btnColumn_Click > BeforeFindData > RefreshSheetHeader | 헤더 갱신 |
| 5 | Site, Plant, Building, Line, Operation 다중 선택 변경 | 핸들러 5개 연결됨. 엔드포인트 경로 미추출 | 확인 필요 |
| 6 | btnItemId 클릭 | btnItem_Click > ShowItem:3130 LookupService.Init(USER_ID) | 선택 결과 nicknames 를 txtItem.Text 에 넣음(3162). 팝업 데이터 출처 미추출 |
| 7 | 조회 | FindButton > FindData > FindDataMain > SetQueryInfoGet:2238 | SP 4종 후보 중 _sheet_name 값으로 1건 실행. 결과를 _sheet_idx 시트에 표시 |
| 8 | 셀 편집 | _defaultDataModel_Changed 발생. AfterFindData 에서 해제(2068) 후 재연결(2071)함 | 변경 감지 처리 내용 확인 필요 |
| 9 | 셀 클릭 | SpdMain_CellClick | 동작 미추출. 확인 필요 |
| 10 | 저장 | SaveButton > SaveData > SaveDataMain > SetQueryInfoSave:2273 | SP 2종 후보 중 _division_type_name 값으로 1건 실행. AfterSaveData 가 result_code, result_cnt 읽음 |

## 3. 업무 흐름도

```
[화면 진입]
  Form_Load → CreateSpread(AddSheet ASSEMBLY:1302, ELTR:1303) → InitSpread(_sheet_idx 시트만 Visible:1343)
  → RefreshSheetHeader → GetSpdTitle(SCP.SCP0104_GET_SPREAD_TITLE) → SetSheetHeaderColumnSCP(헤더 3행, SCM_MST_SHEET_COLUMNS)
  → RefreshColumnsVisible(_ASSIGN_PRIORITY Resizable=false, SetVisibleSheetColumn IsEditMode)

[조회조건 변경] cboDivision, cboVersion, cboVersionSeq, cboProgressStatus, rgrpDivisionType, btnColumn
  → BeforeFindData → RefreshSheetHeader → GetSpdTitle(SCP.SCP0104_GET_SPREAD_TITLE)

[조회] FindButton
  → FindData → FindDataMain → SetQueryInfoGet:2238
  → SCP.SCP0105_GET_CAPA_SPEED_PLAN_{_sheet_name}
  → AfterFindData(_defaultDataModel_Changed 해제 2068 → 재연결 2071)

[저장] SaveButton
  → SaveData → SaveDataMain → SetQueryInfoSave:2273
  → SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_{_division_type_name}
  → AfterSaveData(result_code, result_cnt)
  → SetQueryInfoGet:2238 경로도 추출됨. 호출 순서 확인 필요
```

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회 SP 는 _sheet_name 값으로 결정함. 후보 CURRENT_ASSEMBLY, CURRENT_ELTR, 1ST_CUTOFF_ASSEMBLY, 1ST_CUTOFF_ELTR 4건 | SetQueryInfoGet:2238, matches=4 |
| R2 | 진행 단계 CURRENT, 1ST_CUTOFF 를 가르는 조건 미추출. GetCurrVersionProgessStatus:1061 이 PROG_STAT 읽음. 관계 확인 필요 | meta_reads.csv |
| R3 | 저장 SP 는 _division_type_name 값으로 결정함. 후보 ASSEMBLY, ELTR 2건 | SetQueryInfoSave:2273, matches=2 |
| R4 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR 는 SP 매칭 결과에 없음 | endpoints.csv sp_or_sql 3건 |
| R5 | 다중 선택 조건은 GetCheckedListValueNone 으로 CODE 값을 넘김. getDivision:225, getSite:361, getPlant:399, getFactory:423, getLine:447, getOperation:471, getElectrodeType:519 | 4-2 메타 소비 메서드 |
| R6 | 그리드 컬럼은 SCM_MST_SHEET_COLUMNS 메타로 만듦. 헤더 3행, 고정 컬럼 기준 _fixed_column_name | RefreshSheetHeader:1359 |
| R7 | 헤더 제목은 SCP0104_GET_SPREAD_TITLE 결과 COLUMN_NAME, SORT_ORDER_NO 로 받음 | RefreshSheetHeader:1357 |
| R8 | 날짜 컬럼은 조회 SP 가 만듦. 메타에 없음. SP 내부에서 #TBLSCP0105_DATE_COLS, SCM_SYS_CALENDAR_M 사용함 | endpoints.csv objects, grid_diff 1680건 |
| R9 | 컬럼명에 "_ASSIGN_PRIORITY" 가 들어가면 Resizable = false | RefreshColumnsVisible:1392 |
| R10 | 컬럼 표시는 SetVisibleSheetColumn(_si, this.IsEditMode, null) 로 정함. IsEditMode 결정 기준 확인 필요 | RefreshColumnsVisible:1396 |
| R11 | 저장 SP 는 날짜 컬럼 값을 나눠 #T_SCP0105_DATE_COLUMNS, #T_SCP0105_DATE_VALUES 에 담은 뒤 SCP_MST_CAPA_SPEED_PLAN 에 MERGE 함. TBLCHANGED 를 읽음 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY objects |
| R12 | 저장 SP 가 SCP0106_CHECK_CAPA_LOSS_PLAN_BY_SPEED_ASSEMBLY 를 EXEC 함. 이어서 SCP_MST_CAPA_LOSS_PLAN_MDL, SCP_MST_CAPA_LINE_SOP 읽음 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY objects |
| R13 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 를 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY objects |
| R14 | 저장 결과는 result.Tables[0].Rows[0] 의 result_code, result_cnt 로 판정함. 메시지 문구 미추출 | AfterSaveData:2162, 2165 |
| R15 | 필수 입력값 검증 코드 미추출. 확인 필요 | 사실 없음 |
| R16 | ChangeColumnNameToCodeName 이 DataTable 컬럼명을 CODE, NAME 으로 바꿈 | 896, 901 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 |
|---|---|---|---|
| biz:CommonData.YesOrNo | 없음. Data.Common[case Type.YesOrNo] > Data.CallBizData | 확인 필요 | 없음 |
| SCP.SCP0104_GET_SPREAD_TITLE | SCP0104_GET_SPREAD_TITLE | FN_SCP0104_GET_SPREAD_TITLE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_SYS_CALENDAR_M | 없음 |
| SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY\|SCP.SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR | SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ASSEMBLY, SCP0105_GET_CAPA_SPEED_PLAN_CURRENT_ELTR, SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ASSEMBLY | SCM_MST_SHEET_MEASURE, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_ADM_LOOKUP_MASTER, SCP_MST_CAPA_LINE, SCP_MST_CAPA_LINE_MDL, SCM_MST_OPERATION_SN, SCM_SITE_HIERARCHY_CPS_V_SN, SCM_SITE_HIERARCHY_V_SN, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_SPEED_PLAN_CUTF, SCM_SYS_CALENDAR_M, SCP_MST_FINAL_ITEM, SCM_MST_ITEM_SN, SCP_MST_CAPA_ELTR_LINE, SCP_MST_CAPA_ELTR_LINE_MDL, SCP_MST_CAPA_DUMMY_CODE, SCP_MST_CAPA_ELTR_SPEED_PLAN_V, SCP_MST_CAPA_ELTR_SPEED_PLAN_CUTF, SCM_DNM_EQP_SPED_MMLY, SCP_MST_MDL_EQP_SPED, SCP_MST_CAPA_LINE_ASSIGN_CUTF. 함수 FN_SCP0104_GET_SPREAD_TITLE, FN_SCM0002_GET_CAPA_ITEM_POPUP, FN_SCP0105_GET_CAPA_MEASURE | 영구 테이블 없음. 임시 테이블 #TBLSCP0105_*, #TBLSCP0104_* 만 씀 |
| SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY\|SCP.SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY, SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR | TBLCHANGED, SCP_MST_CAPA_SPEED_PLAN, SCP_MST_CAPA_LINE_SOP, SCP_MST_CAPA_SPEED_PLAN_V, SCP_MST_CAPA_LOSS_PLAN_MDL, SCM_ARR_SPL_CNT | SCP_MST_CAPA_SPEED_PLAN MERGE, SCM_SYS_LOG_BATCH INSERT |

- 조회 SP 읽기 목록은 SP 3개 합산임. SP별 구분 확인 필요
- 저장 읽기, 쓰기 목록은 SCP0105_SAVE_CAPA_SPEED_PLAN_ASSEMBLY 기준임. SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 참조 객체 미추출
- 저장 objects 목록이 #TBLSCP0106_RAW_BASE_LN_ID_RT 에서 끝남. 목록 잘림 여부 확인 필요

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division 14종 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
| 그리드 컬럼 | ASSEMBLY 31개, ELTR 29개. 14종 차이 없음 |
| SCM_MST_SHEET_MEASURE | ASSEMBLY 6행, ELTR 1행. 14종 차이 없음 |
| SP 실행 대조 | 28건(시트 2 × division 14), 차이 1680건. SP 생성 날짜 컬럼이 메타에 없어 생긴 차이 포함함 |
| rgrpDivisionType | 변경 시 헤더 갱신. _division_type_name, _sheet_idx 와 관계 확인 필요 |
| 권한 | 진입점 FindButton(R), SaveButton(U)만 있음. 신규, 삭제 진입점 없음 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 값 확인 필요 |
| 편집 모드 | SetVisibleSheetColumn 에 IsEditMode 전달함. 결정 기준 확인 필요 |

## 7. 외부 인터페이스

추출된 외부 시스템 연계 없음.

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | _sheet_name 결정 로직, CURRENT 와 1ST_CUTOFF 선택 조건 | SetQueryInfoGet:2238 |
| 2 | _division_type_name 결정 로직, rgrpDivisionType 과 관계 | SetQueryInfoSave:2273 |
| 3 | SCP0105_GET_CAPA_SPEED_PLAN_1ST_CUTOFF_ELTR SP 존재 여부 | sp_or_sql 3건 |
| 4 | SCP0105_SAVE_CAPA_SPEED_PLAN_ELTR 참조 객체 | objects 에 EXEC 표지 없음 |
| 5 | 저장 뒤 SetQueryInfoGet 호출 순서 | flow.csv SaveButton 경로 2건 |
| 6 | SaveButton:2034 SaveData 가 PersonalSettingPopup.SaveData 로 해석된 건 | 이름 충돌 여부 확인 필요 |
| 7 | 콤보 4개, 다중 선택 6개 목록 데이터 출처 | 엔드포인트 미추출 |
| 8 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 변경 시 동작 | 핸들러 연결만 확인함 |
| 9 | SpdMain_CellClick, btnItem_Click 팝업 데이터 출처 | LookupService.Init 만 확인함 |
| 10 | dtYesOrNo(74) 사용처 | 진입점 미연결 |
| 11 | PROG_STAT 조회 출처 | GetCurrVersionProgessStatus:1061 |
| 12 | 저장 결과 메시지 문구, result_code 값 의미 | AfterSaveData |
| 13 | TBLCHANGED 정체 | 저장 SP objects |
