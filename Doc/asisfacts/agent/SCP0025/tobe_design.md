# SCP0025 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 데이터 원천 | 연동 |
|---:|---|---|---|---|---|
| 1 | Operation Group* | cboBizType | Y | 미확인(LookupCommon 192, 195 후보) | - |
| 2 | Division* | cboDivision | Y | 미확인(LookupCommon 192, 195 후보) | 변경 시 SCM0001_GET_SCP_DAILY_PLAN_PERIOD, W 버튼 텍스트 갱신 |
| 3 | Bucket | cboBucketType | N | DM0003_GET_BUCKET_TYPE_CODE | 변경 시 날짜 컬럼 표시 전환(조회 없음) |
| 4 | Model | txtItem_Id + btnItem_Id | N | 팝업 확인 필요 | 여러 줄 입력 |
| 5 | Electrode | clbElecType | N | 미확인 | Enabled 전환 조건 확인 필요 |
| 6 | Period* | dCalendar | Y | SCM0001_GET_SCP_DAY_PERIOD (Form Load, W 버튼) | - |
| 7 | Sum | chkSum | N | - | 합계 컬럼 표시 전환(조회 없음) |

## 2. 액션별 호출 API 후보

API 경로는 미확정. SP 대응만 확정함.

| 액션 | AS-IS 핸들러 | 호출 SP | 비고 |
|---|---|---|---|
| 화면 진입 | Form_Load | UP_FX_GetCommonDataList(LookupCommon 2회), DM0003_GET_BUCKET_TYPE_CODE, SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD, UP_FX_GetCommonDataList(SpreadTitle), SCP0009_GET_SHEET_CALENDAR_3SPAN | 그리드 헤더 생성 포함 |
| 조회 | FindButton > FindData_Main | SCP0025_GET_SHIPMENT_PLAN_FIX, UP_FX_GetCommonDataList(SpreadTitle), SCP0009_GET_SHEET_CALENDAR_3SPAN | 조회마다 날짜 헤더 재생성 |
| Division 변경 | CboDivision_SelectedIndexChanged | SCM0001_GET_SCP_DAILY_PLAN_PERIOD | btnWLast 텍스트 "W" + dailyPlanPeriod |
| W26, W52, W 클릭 | BtnW26_Click, BtnW52_Click, BtnWLast_Click | SCM0001_GET_SCP_DAY_PERIOD | Period 설정 |
| Unfix | BtnUnfix_Click > SaveData_FixInfo_U | SCP0025_SAVE_SHIPMENT_PLAN_FIX_DATASET, PR_SCM_SYS_LOG_BATCH, 이후 조회 SP 재호출 | PLAN_STATUS 사전 확인(766). 출처 미확인 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Sum 체크 | chkSum_CheckedChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Model 팝업 | BtnItem_Id_Click | 미확인 | txtItem_Id 값 설정 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 미확인 | 동작 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 미확인 | 동작 확인 필요 |

## 3. division별 Grid 변형

| division 그룹 | 대상 | ELECTRODE_TYPE, ORIGIN_TO_DIVISION_ID, ORIGIN_FROM_DIVISION_ID | 표시 고정 컬럼 |
|---|---|---|---:|
| 비EE | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 숨김 | 11 |
| EE | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 표시 | 14 |

판정은 division 앞 2자리 "EE" 비교임(InitSpread_2:264~272). 메타(SCM_MST_SHEET_COLUMNS) 는 division 구분 없이 14/0 이며 차이는 코드 분기에서 생김.

## 4. 권한 (C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 13 | 그룹별 메뉴 권한. C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_Favorite | 9 | 즐겨찾기 9건 |
| TB_FX_SearchCondition | 58 | 저장 조회조건 58건 |

저장 액션은 Unfix 1개임. Unfix 버튼 권한 제어 코드는 Fact Pack 에 없음. 확인 필요.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | InitSpread 하드코딩 16컬럼 실제 사용 여부(호출자 미확인) |
| 2 | Unfix 전 PLAN_STATUS 조회 SP 와 차단 조건 |
| 3 | SaveData_FixInfo_U 파라미터 블록 2개(1009, 1046) 분기 조건 |
| 4 | 저장 SP 안 로그 기록과 화면 1156 로그 기록 중복 여부 |
| 5 | Operation Group, Division, Electrode 콤보 원천 SP 와 LOOKUP 코드값 |
| 6 | Model 팝업 화면ID |
| 7 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 8 | MONTHLY 선택 시 SetSpreadColumn else 분기가 숨김 컬럼(biz_type 등)을 표시로 바꾸는지 여부. 루프 시작 인덱스 미확인 |
| 9 | 여러 Division 선택 시 EE 판정 기준 |
| 10 | Set_FixReason(FIX_REASON), Set_SumValues(measure) 호출 시점 |
| 11 | 메뉴 권한 C/R/U/D 값 |
