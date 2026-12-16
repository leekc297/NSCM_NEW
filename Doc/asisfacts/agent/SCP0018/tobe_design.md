# SCP0018 TO-BE 설계 입력

## 1. 조회조건

| 순서 | 컨트롤 | 라벨 원문 | 필수 | 형태 | 값 출처 | 연동 |
|---:|---|---|---|---|---|---|
| 1 | cboDivision | Division* | Y | 단일 콤보 | CommonDataList 추정 불가, 확인 필요 | 변경 시 CboDivision_SelectedIndexChanged1. SetOperationGroupByDivision:852 존재 |
| 2 | cboOperGroup | Operation Group* | Y | 단일 콤보 | 확인 필요 | Division 값에 따라 목록 변경 여부 확인 필요 |
| 3 | clbVersion | Version* | Y | 다중 콤보 | 확인 필요 | 변경 시 ClbVersion_SelectedIndexChanged |
| 4 | dCalendar | Period* | Y | 기간 | GetDayRange:1033 | 기본 기간 산출식 확인 필요 |
| 5 | cboBucketType | Bucket | N | 단일 콤보 | DAILY, WEEKLY, WEEKLY_ISO, MONTHLY | 변경 시 날짜 컬럼 다시 생성 |
| 6 | txtItemId | Model | N | 여러 줄 입력 | 직접 입력, btnItem_Id 팝업 | |
| 7 | clbElecType | Electrode | N | 다중 콤보 | 확인 필요 | Enabled 전환 조건 확인 필요 |
| 8 | chkSum | Sum | N | 체크박스 | - | 합계 컬럼 표시 |

FindData_Main 에서 GetCheckedListValue 4건(653, 654, 661, 662)으로 다중 선택값을 파라미터로 만듦. 각 줄이 읽는 컨트롤은 확인 필요.

## 2. 액션별 API 후보

| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | CommonDataList 3건, SCP0009 SP 1개 | 공통 콤보 API, 날짜 헤더 조회 API |
| 조회 | FindButton > FindData_Main | SCP0018_GET_SHIPMENT_PLAN_SEMI_WATERFALL, SCP0009 SP 1개 | 본 조회 API 1개, 날짜 헤더 조회 API 1개 |
| Bucket 변경 | CboBucketType_SelectedIndexChanged | SCP0009 SP 1개 | 날짜 헤더 조회 API |
| Measure 버튼 | btnMeasure_Click | SCP0009 SP 1개 | Measure 선택 팝업 + 날짜 헤더 조회 API. 팝업 데이터 출처 확인 필요 |
| Model 버튼 | BtnItem_Id_Click | 기록 없음 | 모델 선택 공통 팝업. 팝업 종류 확인 필요 |
| Division 변경 | CboDivision_SelectedIndexChanged1 | 기록 없음 | 확인 필요 |
| Version 변경 | ClbVersion_SelectedIndexChanged | 기록 없음 | 확인 필요 |
| Sum 체크 | chkSum_CheckedChanged, ChkSum_CheckedChanged | 기록 없음 | FE 컬럼 표시 전환. 서버 호출 없음 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 기록 없음 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 기록 없음 | 확인 필요 |

저장, 삭제, 엑셀 업로드 엔드포인트 없음.

## 3. division별 Grid 변형

| division | 컬럼 수 (grid_effective) | 차이 |
|---|---:|---|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 21 | ELECTRODE_TYPE, ORIGIN_FROM_DIVISION_ID, ORIGIN_TO_DIVISION_ID 숨김 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 24 | 위 3개 표시 |

판정식: division 앞 2자리 "EE" 여부 (InitSpread_2:238~246). TO-BE 에서 같은 판정을 메타 DIVISION_ID 로 옮길지, FE 코드로 둘지 결정 필요.

날짜 컬럼은 Bucket 4종과 chkSum 으로 표시가 바뀜. 헤더 3행(대분류, 소분류, SUM 또는 MMDD, 주차, SUM) 구성임.

## 4. 권한 (C/R/U/D)

| 항목 | 사실 |
|---|---|
| 메뉴 권한 행 | TB_FX_GroupMenuAuth 13행. 그룹별 C/R/U/D 값 미추출 |
| 화면 기능 | R(조회)만 있음. C, U, D 엔드포인트 0건 |
| 버튼 | FindButton 1개가 조회 진입점. 그 외 프레임워크 버튼 사용 여부 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSpdTitle:999 에서 SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO, SCP0009_GET_SHEET_CALENDAR_3SPAN 을 고르는 조건 |
| 2 | 하드코딩 InitSpread 21개와 메타 SetSheetHeaderColumn 24행 중 실제 적용 경로 |
| 3 | 메타 규칙 14개와 grid_effective 24행 차이 |
| 4 | CommonDataList 3건이 채우는 콤보와 LOOKUP 코드값 |
| 5 | clbElecType Enabled 전환 조건 |
| 6 | chkSum.CheckedChanged 핸들러 2개 본문 |
| 7 | btnMeasure, btnItem_Id 팝업 종류와 SCM_MST_SHEET_MEASURE(CELL 5행, ELECTRODE 8행) 사용 방식 |
| 8 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 9 | SetSpreadColumn DAILY 분기 isWeekly 중복 조건(524, 529)의 최종 적용값 |
| 10 | usrButton1 용도 |
| 11 | FN_GET_IN_STR, FN_SCM_SPLIT Oracle 대응 함수 유무 |
| 12 | 동적 피벗 기간 컬럼 수와 Oracle 1000칸 한도 |
