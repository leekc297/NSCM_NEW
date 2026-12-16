# SCP0019 TO-BE 설계 입력

## 1. 조회조건

| 컨트롤 | 라벨 | 필수 | 목록 출처 | 비고 |
|---|---|---|---|---|
| cboDivision | Division* | 필수 | SCM0001_GET_DIVISION 후보. GetDivision 진입점 미연결, 확인 필요 | 변경 시 CboDivision_SelectedIndexChanged |
| dCalendar | Period* | 필수 | 기본 기간 출처 확인 필요 (SetChangedPeriod PERIOD_{p:value}) | |
| clbPlantSite | Plant Site | 확인 필요 | 확인 필요 | 다중 선택 |
| clbBuilding | Building | 확인 필요 | 확인 필요 | AS-IS Visible false |
| clbOperation | Operation | 확인 필요 | 확인 필요 | 다중 선택 |
| clbLine | Line | 확인 필요 | 확인 필요 | 다중 선택 |
| cboBucketType | Bucket | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE | 값 DAILY, WEEKLY, MONTHLY 코드 비교 있음 |
| chkSum | Sum | 해당없음 | - | AS-IS Visible false, 기본 false |

### 1-1. Grid 편집 보조 컨트롤

| 컨트롤 | 라벨 | 동작 |
|---|---|---|
| cboDayWeek | Day of the week | 목록 출처 LookupCommon 후보 (dtDayWeek 필드:59). 변경 시 txtInpuValue Enabled, Text 초기화 |
| txtInpuValue | Input Value | 입력값 |
| btnInput | Input | BtnInput_Click 동작 확인 필요 |

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 로드 | Form_Load > InitControls > GetBucketType | DM0003_GET_BUCKET_TYPE_CODE | Bucket 콤보 조회 |
| 화면 로드 | Form_Load > CreateSpread > InitSpread > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 조회 |
| 조회 | FindButton > FindData_Main | SCP0019_GET_WORKING_TIME, SCP0009_GET_SHEET_CALENDAR_3SPAN | 메인 조회 + 날짜 헤더 조회 |
| 저장 | SaveButton > SaveData_Main | SCP0019_SAVE_WORKING_TIME_ROW (호출 지점 3곳) | 변경 행 저장 후 재조회 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Sum 변경 | chkSum_CheckedChanged | 없음 | 클라이언트 컬럼 표시 전환 |
| Division 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 하위 조건 재조회 후보 |
| Plant Site, Building, Operation 변경 | ClbPlantSite_SelectedIndexChanged, ClbBuilding_SelectedIndexChanged, ClbOperation_SelectedIndexChanged | 확인 필요 | 하위 조건 재조회 후보 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 확인 필요 | 확인 필요 |
| Input 버튼 | BtnInput_Click | 확인 필요 | 확인 필요 |

## 3. division별 Grid 변형

- Working Time 시트 1개. 14개 division 표시 10열, 숨김 4열 동일
- division 분기 코드 0건
- 날짜 컬럼 수는 Period, Bucket 값으로 바뀜. Bucket, Sum 표시 규칙은 web_components.md 3-2 표 적용

## 4. 권한(C/R/U/D)

- TB_FX_GroupMenuAuth 13행 있음. 그룹별 C/R/U/D 값 Fact Pack 에 없음. 확인 필요
- AS-IS 버튼 진입점 FindButton, SaveButton 확인함. EditButton(430) 메서드 있음, 활성 조건 확인 필요
- 저장 SP 가 MERGE, DELETE 둘 다 수행함. 삭제 버튼 진입점 Fact Pack 에 없음. DELETE 실행 조건 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | Division, Plant Site, Building, Operation, Line 목록 조회 엔드포인트와 연쇄 조건 |
| 2 | Period 기본값 출처 (SetChangedPeriod 진입점 미연결, PERIOD_{p:value} 코드값) |
| 3 | Day of the week, Input Value, Input 버튼의 일괄 입력 규칙 |
| 4 | 저장 호출 3곳(929, 930, 931) 분기와 p_loc_flag 값 |
| 5 | DAILY Bucket 에서 W_ 컬럼 최종 표시값 (530, 535) |
| 6 | chkSum 화면 숨김 상태에서 SetSpreadColumn:522 Checked true 실행 조건 |
| 7 | 메타 14컬럼 표시 순서 (SORT_ORDER_NO) |
| 8 | usrButton1 용도 |
| 9 | TB_FX_SearchCondition 152행 저장 조회조건의 TO-BE 반영 범위 |
