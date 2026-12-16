# SCP0010 TO-BE 설계 입력

## 1. 조회 조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 값 출처 | 연동 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | Y | 미확인 (GetDivision 진입점 미연결) | 변경 시 Operation Group 재조회(LookupCommon), 기간 재조회(SCM0001_GET_SCP_DAILY_PLAN_PERIOD) |
| 2 | Operation Group* | cboOperGroup | Y | CommonDataList LookupCommon | 핸들러 2개 연결 |
| 3 | Bucket | cboBucketType | N | DM0003_GET_BUCKET_TYPE_CODE | 변경 시 날짜 헤더 재구성(SCP0009_GET_SHEET_CALENDAR_3SPAN) |
| 4 | Plan-date* | cboPlanDate | Y | 확인 필요 | 변경 시 기간 재조회(SCM0001_GET_SCP_DAY_PERIOD) |
| 5 | Plan-type* | cboPlanType | Y | 확인 필요 | |
| 6 | Seq* | cboPlanSeq | Y | 확인 필요 | |
| 7 | Model | txtItemId + btnItem_Id | N | 입력 | 여러 줄 입력 |
| 8 | From Site | clbFromSite | N | 확인 필요 | |
| 9 | To Site | clbToSite | N | 확인 필요 | |
| 10 | Electrode | clbElecType | N | 확인 필요 | |
| 11 | 기간 | dCalendar + W26, W52, W | 확인 필요 | SCM0001_GET_SCP_DAY_PERIOD | 버튼 3개가 기간 재계산 |
| 12 | Sum | chkSum | N | 체크 | 날짜 SUM 컬럼 표시 |

- chkAll(ALL)은 Visible=false 라 화면 조건에서 제외함. CboBucketType 변경 때 SetSpreadColumn 은 chkAll.Checked 일 때만 실행됨

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | API 후보 (SP 대응) | 순서 |
|---|---|---|---|
| 화면 열기 | `Form_Load` | 공통코드 조회(LookupCommon), Bucket 조회(DM0003_GET_BUCKET_TYPE_CODE), 기간 조회(SCM0001_GET_SCP_DAILY_PLAN_PERIOD, SCM0001_GET_SCP_DAY_PERIOD), 날짜 헤더 조회(SCP0009_GET_SHEET_CALENDAR_3SPAN) | 1 → 5 |
| Division 변경 | `CboDivision_SelectedIndexChanged` | 공통코드 조회 2회(700, 704 줄), SCM0001_GET_SCP_DAILY_PLAN_PERIOD | |
| Plan-date 변경 | `CboPlanDate_SelectedIndexChanged` | SCM0001_GET_SCP_DAY_PERIOD | |
| W26, W52, W | `BtnW26_Click`, `BtnW52_Click`, `BtnWLast_Click` | SCM0001_GET_SCP_DAY_PERIOD | |
| Bucket 변경, Measure 버튼 | `CboBucketType_SelectedIndexChanged`, `btnMeasure_Click` | SCP0009_GET_SHEET_CALENDAR_3SPAN | |
| 조회 | FindButton | SCP0010_GET_SHIPMENT_PLAN_SEMI, SCP0009_GET_SHEET_CALENDAR_3SPAN | 헤더 → 데이터 |
| 저장 | SaveButton | SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_WEEKLY 또는 SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_DATASET → PR_SCM_SYS_LOG_BATCH → 재조회 | 저장 가능 판정 → 저장 → 로그 → 재조회 |
| Fix | `BtnFix_Click` | SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_SAVE_ANL_SHIPMENT_PLAN_SEMI_FIX_DATASET → PR_SCM_SYS_LOG_BATCH → 재조회 | |
| Unfix | `BtnUnfix_Click` | Fix 와 같은 SP | Fix 와 구분 값 확인 필요 |
| New | `BtnNew_Click` | SCP0013_GET_PLAN_TYPE_SAVE_YN → SCP0010_GET_SHIPMENT_PLAN_SEMI | |
| Grid 셀 조작 | `SpdMain_CellDoubleClick`, `spdMain_CellClick`, `SpdMain_KeyUp`, `SpdMain_TopChange`, `spdMain_Changed` | 서버 호출 없음 | 동작 확인 필요 |

- 저장 SP 2개 중 선택 기준 미확인. API 1개로 묶을지 2개로 나눌지 분기 조건 확인 뒤 결정함
- 저장 전후 PR_SCM_SYS_LOG_BATCH 를 화면에서 별도 호출함. 저장 SP 안에서도 로그 SP 를 부름. TO-BE 에서 중복 기록 여부 확인 필요

## 3. Division 별 Grid 변형

| 구분 | Division | 추가 표시 컬럼 | 보이는 고정 컬럼 수 |
|---|---|---|---:|
| 비EE | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 없음 | 10 |
| EE | EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | ELECTRODE_TYPE(Electrode Type), ORIGIN_FROM_DIVISION_ID(Origin From Div), ORIGIN_TO_DIVISION_ID(Origin To Div) | 13 |

- 판정 원문: `if(!division.Substring(0, 2).Equals("EE"))`
- Measure 메타: CELL 필수 3, 선택 2. ELECTRODE 필수 6, 선택 2. 14개 division 같음
- 날짜 컬럼은 Bucket(DAILY, WEEKLY, MONTHLY)과 Sum 체크로 D_, W_, M_ 표시가 바뀜. division 과 무관함

## 4. 권한, 편집 관련 사실

| 항목 | 사실 | 상태 |
|---|---|---|
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 | C/R/U/D 값 확인 필요 |
| 사용자 저장 조건 | TB_FX_SearchCondition 360행, TB_FX_Favorite 58행 | 이관 대상 여부 확인 필요 |
| 저장 가능 판정 | SCP0013_GET_PLAN_TYPE_SAVE_YN 을 저장, Fix, Unfix, New 전에 호출 | 확인됨 |
| 행 편집 가능 판정 | GetIsEditable 이 is_editable, PLAN_STATUS, confirm_yn 읽음 | 판정 규칙 확인 필요 |
| Fix 버튼 활성 | Set_FixButtonEnabled 가 CODE 읽음 | 값 출처 확인 필요 |
| Fix 셀 색 | Set_FixCellColor 가 yyyymmdd 읽음 | 색 규칙 확인 필요 |
| 사용자 컬럼 설정 | SCM_MST_TITLESET_USER 13행, SCP0010_GET_SHIPMENT_PLAN_SEMI 가 읽음 | 확인됨 |

## 5. 미확정 사항

| # | 항목 |
|---:|---|
| 1 | SaveData_Main 의 Weekly, Dataset 저장 SP 선택 조건 |
| 2 | GetLastPlanVersion(SCP0011_GET_LAST_PLAN_VERSION), GetDivision(SCM0001_GET_DIVISION), SetChangedPeriod(PERIOD_, PERIOD2_) 호출 지점 |
| 3 | dCalendar 라벨 원문, spdMain Dock 값 (props.csv 잘림) |
| 4 | btnItem_Id, btnMeasure, usrButton1 버튼 텍스트와 동작 |
| 5 | cboOperGroup 핸들러 2개(`cboOperGrp_SelectedIndexChanged`, `CboOperGroup_SelectedIndexChanged`) 역할 |
| 6 | Unfix 와 Fix 구분 값 (p_active_flag 여부) |
| 7 | DAILY 에서 W_ 컬럼 최종 표시 값 (658, 663 줄 조건 겹침) |
| 8 | InitSpread(410~464 줄) 호출 지점 |
| 9 | 필드명 T0_SITE_DESCRIPTION 과 SP 결과 컬럼명 일치 여부 |
| 10 | 메뉴 권한 C/R/U/D 값 |
