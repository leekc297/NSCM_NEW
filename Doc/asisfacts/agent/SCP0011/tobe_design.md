# SCP0011 TO-BE 설계 입력

## 1. 조회조건
| 순번 | 라벨 원문 | AS-IS 컨트롤 | 유형 | 필수 | 값 원천 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 콤보 | 필수 | SCM0001_GET_DIVISION 후보 (GetDivision 진입점 미연결, 확인 필요) |
| 2 | Operation Group* | cboOperationGroup | 콤보 | 필수 | 확인 필요 |
| 3 | Plan-date* | cboPlanDate | 콤보 | 필수 | SCP0011_GET_LAST_PLAN_VERSION 결과 PLAN_START_YYYYMMDD 기본값 |
| 4 | Plan-type* | cboPlanType | 콤보 | 필수 | 같은 SP 결과 PLAN_TYPE 기본값 |
| 5 | Seq* | cboPlanSeq | 콤보 | 필수 | 같은 SP 결과 PLAN_SEQ 기본값 |
| 6 | Period* | dCalendar | 기간 | 필수 | CommonData PERIOD_, PERIOD2_ 의 FROM_VALUE, TO_VALUE 후보 (확인 필요) |
| 7 | Plant Site | clbPlantSite | 다중 선택 | 선택 | 확인 필요 |
| 8 | Electrode | cboElectrode | 다중 선택 | 선택 | 확인 필요 |
| 9 | Material | txtItemId, btnItemId | 여러 줄 입력, 버튼 | 선택 | 직접 입력 |
| 10 | Model | txtModelId | 입력 | 선택 | 직접 입력 |
| 11 | Nick Name | txtNickName | 입력 | 선택 | 직접 입력 |
| 12 | Bucket | cboBucketType | 콤보 | 선택 | DM0003_GET_BUCKET_TYPE_CODE (값 DAILY, WEEKLY, MONTHLY) |
| 13 | Sum | chkSum | 체크 | 선택 | 초기값 확인 필요 (Designer true, DefineProperty false) |
| 14 | All | chkAll | 체크 | 선택 | cboBucketType_SelectedIndexChanged 분기 조건 |

- 콤보 5종(Division, Operation Group, Plan-date, Plan-type, Seq) 변경 핸들러 등록됨. 연쇄 갱신 규칙 본문 미추출

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | 호출 순서 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load, SCP0011_ProductionPlan_Load | GetBucketType → CreateSpread → InitSpread → GetSpdTitle | Bucket 콤보 조회(DM0003_GET_BUCKET_TYPE_CODE), 날짜 헤더 조회(SCP0009_GET_SHEET_CALENDAR_3SPAN) |
| 조회 | FindButton | MODEL(1378) → TITLE_PARAL(1425) → MODEL(1494) → LINE(1639) → 날짜 헤더(3311) | Model 조회, Model 타이틀 조회, Line 조회, 날짜 헤더 조회 |
| 저장 | SaveButton | SAVE_PRODUCTION_PLAN_LINE(2806) → 조회 재실행 | Line 저장(SCP0011_SAVE_PRODUCTION_PLAN_LINE), 오류 시 ERR_MESSAGE 표시 |
| Calculate | btnCal_Click | PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND(3372) → 조회 재실행 | 계획 재계산 실행(PR_SCP_ANL_PRODUCTION_PLAN_I_AMEND) |
| Measure | btnMeasure_Click | InitSpread → 날짜 헤더(3311) | 날짜 헤더 조회 재사용 |
| Model 더블클릭 | SpdMain_CellDoubleClick | FindData_Line(1639), Get_IsEditInfo(1771) | Line 조회, 편집 정보 조회(SCP0011_GET_PLAN_EDIT_INFO) |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn | API 없음, FE 컬럼 표시 전환 |
| Sum 변경 | chkSum_CheckedChanged | SetSpreadColumn | API 없음, FE 컬럼 표시 전환 |
| Line 값 변경 | SpdLine_Changed | SetFormationYield, SetFormationYield1, CalculateSum 관계 확인 필요 | API 없음, FE 합계와 Formation Yield 계산 |
| Material 버튼 | btnItemId_Click | 본문 미추출 | 확인 필요 |
| 스크롤, Line 선택, Line 더블클릭 | SpdMain_TopChange, SpdLine_TopChange, SpdLine_SelectionChanged, spdLine_CellDoubleClick | 본문 미추출 | 확인 필요 |

- 주석 처리됨: SCP.SCP0011_GET_PRODUCTION_PLAN_MODEL_tuning3 은 API 후보에서 뺌

## 3. division별 Grid 변형
| 시트 | 메타 표시 | `_isEE` true | `_isEE` false | 변동 컬럼 |
|---|---:|---:|---:|---|
| Model | 9 | 9 | 7 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE |
| Line | 11 | 11 | 9 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE |

- 메타 규칙은 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 동일함
- `_isEE` 결정 조건 미추출. TO-BE 에서 division 메타(DIVISION_ID 행 분리)로 옮길지 결정 필요
- Operation Group A, P 분기 SetColumnModelVisible 대상 컬럼 확인 필요

## 4. 권한 관련 사실
| 항목 | 값 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0011 행 13건. C/R/U/D 컬럼 값 미추출 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_Favorite | 34건 |
| TB_FX_SearchCondition | 966건 (저장된 조회조건) |
| SCM_MST_TITLESET_USER | 38건 (사용자별 컬럼 설정, 조회 SP 3종이 읽음) |
| 편집 가능 판정 | SCP0011_GET_PLAN_EDIT_INFO 결과 osp_yn, fp_plan_period, offset, edit_start_date, confirm_yn, date_chk, is_editable, plan_start_yyyymmdd, plan_type, plan_seq 와 dtPlanType 마지막 행 CODE 를 EditButton(676~696), Set_FPOperationColor(2912~2932)가 읽음 |
| 저장 버튼 | 프레임워크 SaveButton. 버튼 권한 연결 미추출 |

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | GetLastPlanVersion, GetDivision, SetChangedPeriod, FindData_Model 호출자 |
| 2 | `_isEE` 결정 조건 |
| 3 | 콤보 5종 연쇄 갱신 규칙 |
| 4 | chkSum 초기값 |
| 5 | DAILY 버킷 W_ 컬럼 최종 표시 |
| 6 | FindData_Model_Parallel 의 MODEL 2회 호출(1378, 1494) 차이와 병렬 실행 여부 |
| 7 | Model, Line 연결 키 |
| 8 | Line 편집 셀 범위와 색상 규칙(Set_FPOperationColor) |
| 9 | SetFormationYield, SetFormationYield1, CalculateSum 계산식 |
| 10 | TB_FX_GroupMenuAuth C/R/U/D 값 |
| 11 | CommonData PERIOD_, PERIOD2_ code 값과 참조 테이블 |
| 12 | btnMeasure, btnItemId 버튼 Text, usrButton1 용도 |
