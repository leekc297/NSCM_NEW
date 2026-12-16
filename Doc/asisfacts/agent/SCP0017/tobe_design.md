# SCP0017 TO-BE 설계 기초

## 1. 조회조건

| 순서 | 라벨 | AS-IS 컨트롤 | 입력 형태 | 필수 | 연관 이벤트 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | 단일 선택 | Y | cboDivision_SelectedIndexChanged → Grid 재구성 |
| 2 | Operation Group* | cboOperationGroup | 단일 선택 | Y | cboOperationGroup_SelectedIndexChanged → Grid 재구성 |
| 3 | Plant Site | clbPlantSite | 다중 선택 | N | clbPlantSite_SelectedIndexChanged, 동작 확인 필요 |
| 4 | Version* | clbVersion | 다중 선택 | Y | cboVersion_SelectedIndexChanged, 동작 확인 필요 |
| 5 | Nick Name | txtNickName | 텍스트 | N | 없음 |
| 6 | Period* | dCalendar | 기간 | Y | 없음 |
| 7 | Bucket | cboBucketType | 단일 선택 | N | cboBucketType_SelectedIndexChanged → 날짜 컬럼 재구성 |
| 8 | Electrode | cboElectrode | 다중 선택 | N | 없음. 코드 출처 LookupCommon 확인 필요 |
| 9 | Line  | clbLine | 다중 선택 | N | 없음 |
| 10 | Model | txtModelId | 여러 줄 | N | 없음 |
| 11 | Material | txtItemId | 여러 줄 | N | btnItemId_Click, 동작 확인 필요 |
| 12 | UOM 라벨 확인 필요 | clbUOM | 다중 선택 | 확인 필요 | clbUOM_SelectedIndexChanged, 동작 확인 필요 |
| 숨김 | Gap, ALL, Sum | chkGap, chkALL, chkSum | 체크 | N | Designer Visible false. chkSum은 합계 컬럼 표시를 정함 |

표시 순서는 Designer 좌표가 Fact Pack에 없어 확인 필요. 필수 여부는 라벨 끝 '*' 기준임.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > CreateSpread > InitSpread_2 > GetSpdTitle | SCP0009_GET_SHEET_CALENDAR_3SPAN_ISO 또는 SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 조회 API 1개 |
| 조회 | FindButton > FindData_Model > SetQueryInfoGetModel | SCP0017_GET_PRODUCTION_PLAN_MODEL_WATERFALL | MODEL 조회 API |
| Division, Operation Group 변경 | InitSpread > GetSpdTitle | SCP0009 계열 | 날짜 헤더 조회 API 재사용 |
| Bucket 변경, ALL 체크 | InitSpread_2 > GetSpdTitle | SCP0009 계열 | 날짜 헤더 조회 API 재사용 |
| btnMeasure, btnColumn 클릭 | InitSpread > GetSpdTitle | SCP0009 계열 | 날짜 헤더 조회 API 재사용. 버튼 목적 확인 필요 |
| Sum 체크 | chkSum_CheckedChanged > SetSpreadColumn | 없음 | FE 컬럼 표시 처리 |
| Division 목록 | GetDivision(진입점 미연결) | SCM0001_GET_DIVISION | 콤보 메타로 대체 여부 확인 필요 |
| 기간 기본값 | SetChangedPeriod(진입점 미연결) | CommonDataList PERIOD_, PERIOD2_ | 기간 기본값 API 또는 공통코드, 확인 필요 |
| LINE 조회 | FindData_Line(진입점 미연결) | SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL | 전환 범위 결정 필요 |
| Grid 더블클릭, 스크롤 | SpdMain_CellDoubleClick, SpdMain_TopChange | 추출 0건 | 동작 확인 필요 |

저장 액션은 없음.

## 3. division별 Grid 변형 요약

| 시트 | EE 외 8개 division | EE 계열 6개 division | 차이 |
|---|---:|---:|---|
| MODEL | 10 | 12 | ORIGIN_DIVISION_ID, ELECTRODE_TYPE 표시(InitSpread:632~638) |
| LINE | 12 | 12 | 없음. 코드 미참조 |

MODEL 선택 컬럼 4개(CELL_NICKNAME, PRODUCT_LEVEL1, PRODUCT_LEVEL2, PRODUCT_LEVEL3)는 전 division 공통임. Operation Group A, P 값으로 SetColumnModelVisible(2314, 2317)이 컬럼 표시를 바꿈. 대상 컬럼 확인 필요.

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | 행 수 |
|---|---:|
| TB_FX_GroupMenuAuth | 13 |
| TB_FX_MenuItemInfo | 1 |
| TB_FX_ProgramInfo | 1 |
| TB_FX_Favorite | 12 |
| TB_FX_SearchCondition | 274 |

그룹별 C/R/U/D 플래그 값은 dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요. 화면 코드에 저장 호출이 없어 R 권한 외 사용처 추출 0건임.

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | GetSpdTitle ISO, 비ISO SP 선택 조건 |
| 2 | LINE 시트와 SCP0017_GET_PRODUCTION_PLAN_LINE_WATERFALL 전환 여부 |
| 3 | btnMeasure, btnColumn, btnItemId 버튼 목적과 팝업 여부 |
| 4 | 숨김 체크박스 chkGap, chkALL, chkSum의 TO-BE 노출 여부 |
| 5 | SCM_MST_SHEET_MEASURE MODEL 4건, LINE 3건 MEASURE 값 |
| 6 | PERIOD_, PERIOD2_ 공통코드 값과 기간 기본값 규칙 |
| 7 | 동적 피벗 날짜 컬럼 최대 건수(기간, Bucket 조합)와 Oracle 1000 컬럼 한도 |
| 8 | TB_FX_SearchCondition 274행의 조회조건 저장 항목 |
