# SCP0106 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 컨트롤 | 라벨 원문 | 형태 | 값 읽는 메서드:줄 | 변경 시 동작 (AS-IS) |
|---:|---|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 선택 | getDivision:229 | Operation 목록, 시트 헤더 다시 읽음 |
| 2 | cboVersion | Plan Month | 단일 선택 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 3 | cboVersionSeq | Version | 단일 선택 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 4 | txtPlanType | 확인 필요 | 읽기 전용 | RefreshPlanType:1237 | `_plan_type` 표시 |
| 5 | cboProgressStatus | Status | 단일 선택 | GetCurrVersionProgessStatus (PROG_STAT) | cboSheetType 변경 처리 호출 |
| 6 | cboSheetType | Status | 단일 선택 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 7 | rgrpDivisionType | 확인 필요 | 라디오 | 확인 필요 | Operation 목록, 시트 헤더 다시 읽음 |
| 8 | clbSite | Site | 다중 선택 | getSite:623 | Operation 목록 다시 읽음 |
| 9 | clbPlant | Plant | 다중 선택 | getPlant:661 | Operation 목록 다시 읽음 |
| 10 | clbFactory | Building | 다중 선택 | getFactory:685 | Operation 목록 다시 읽음 |
| 11 | clbLine | Line | 다중 선택 | getLine:709 | Operation 목록 다시 읽음 |
| 12 | clbOperation | Operation | 다중 선택 | getOperation:733 | 엔드포인트 호출 없음 |
| 13 | clbElectrodeType | Line Type | 다중 선택 | getElectrodeType:781 | 확인 필요 |
| 14 | txtItem + btnItemId | Basic Nickname (ELTR 기준 라벨 변경) | 텍스트 + 팝업 | btnItem_Click:4343 | 팝업 선택값을 txtItem 에 넣음 |
| 15 | chkShowRate | Show Rate Columns | 체크, 기본 true | 확인 필요 | 비율 컬럼 표시 전환. 연결 메서드 확인 필요 |

- 컨트롤 순서는 controls.csv 선언 순서가 아님. 화면 배치 순서는 Designer.cs Location 확인 필요.
- 다중 선택 7종은 GetCheckedListValueNone 으로 CODE 값을 문자열로 만듦.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 호출 | TO-BE API 후보 |
|---|---|---|
| 화면 열기 | Operation 목록 (CommonDataList LookupCommon), 시트 헤더 (SCP0104_GET_SPREAD_TITLE) | 공통코드 API, 헤더 타이틀 API |
| 조회 조건 변경 7종 | RefreshOperation, BeforeFindData | 공통코드 API 재호출, 헤더 타이틀 API 재호출 |
| btnColumn 클릭 | BeforeFindData → RefreshSheetHeader | 헤더 타이틀 API |
| 조회 | 시트별 GET SP 8종 중 1개 | 조회 API 1개 + 시트 구분 파라미터, PKG 안에서 8종 분기 |
| 저장 | 모델 저장 SP 또는 라인 저장 SP, ASSEMBLY/ELTR 구분 | 저장 API 1개 + 시트 구분, 구분값으로 PKG 분기. 모델/라인 호출 조건 확인 필요 |
| 편집 모드 전환 | EditButton. 날짜, PFRSLT_QTY, BASE_QTY 폭 140/80 | FE 처리. API 없음 |
| 품목 팝업 | btnItem_Click → ShowItem:4312 LookupService | 품목 팝업 공용 컴포넌트. 대상 API 확인 필요 |
| 셀 키 입력 | spdMain_KeyDown | FE 처리. 키 동작 확인 필요 |

- 측정값 계산 (PROD_CAPA_M, PROD_CAPA_D, THRY_CAPA_D, TEEP, PROD_OP_RT, *_RT 19종, SCP_PROD_PLAN, SCP_PROD_PLAN_DDN) 은 AssemblyUtils.cs, EltrUtils.cs 클라이언트 클래스에 있음. FE 이관과 DB 이관 중 위치 결정 필요.

## 3. 시트 변형 요약

| 축 | 값 | 화면 차이 |
|---|---|---|
| ASSEMBLY / ELTR | 4시트씩 | ELTR 에 BASIC_NICK_NAME 추가, NICK_NAME 라벨 "Model", OPERATION_NAME 필수 → 기본 |
| CURRENT | CA 26, CE 30 컬럼 | PFRSLT_QTY, BASE_QTY 표시. CA 만 DAY_CNT_BASE, CE 만 EQUIPMENT_NAME, ITEM_CNT, LINE_IDX |
| CUTOFF_MODEL | MA 25, ME 27 컬럼 | MA 의 MEASURE_NAME 기본. 측정 행 MA 25, ME 20 |
| 1ST / 2ND_CUTOFF_LINE | 21, 22 컬럼 | IDX, LINE_IDX 표시. SCP_PRDN_PLAN_REF_ST_YM, END_YM 숨김. 측정 행 6 |
| division 14종 | 40 ~ EE_UC | 컬럼 수 차이 없음 |

## 4. 권한 (C/R/U/D) 사실

| 구분 | 사실 |
|---|---|
| R | FindButton → 조회 SP 8종 |
| C/U | SaveButton → 저장 SP 4종. 4종 모두 MERGE 라 등록과 수정이 같은 호출임 |
| D | 삭제 SP 없음. 저장 SP 안 DELETE 는 임시 테이블 대상임 |
| 편집 | EditButton 으로 편집 모드 전환. 잠금 기준 SCP_PRDN_PLAN_REF_ST_YM, SCP_PRDN_PLAN_REF_END_YM, PROG_STAT |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 C/R/U/D 값 미확인 |
| 조회 조건 저장 | TB_FX_SearchCondition 12행, TB_FX_Favorite 4행, SCM_MST_TITLESET_USER 244행 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | `_SHEETS` 키 목록, `_sheet_name` 결정 조건 |
| 2 | `_division_type_name` 결정 조건. rgrpDivisionType 항목 값 |
| 3 | 저장 시 모델 SP, 라인 SP 호출 조건 |
| 4 | cboDivision, txtPlanType, rgrpDivisionType, btnColumn 라벨 원문 |
| 5 | cboProgressStatus 와 cboSheetType 라벨이 "Status" 로 같음. TO-BE 라벨 결정 필요 |
| 6 | 측정값 계산식 원문과 이관 위치 |
| 7 | 조회 SP 5종 원문 (CUTOFF_MODEL_ELTR, 1ST_CUTOFF_LINE_ASSEMBLY, 1ST_CUTOFF_LINE_ELTR, 2ND_CUTOFF_LINE_ASSEMBLY, 2ND_CUTOFF_LINE_ELTR) |
| 8 | `biz:CommonData.YesOrNo` 사용처 |
| 9 | TB_FX_GroupMenuAuth 5행 권한 값 |
| 10 | spdMain_KeyDown, chkShowRate_CheckedChanged, clbOperation_SelectedIndexChanged 처리 내용 |
