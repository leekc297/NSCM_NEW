# SCP0055 화면 구성 (React, Wijmo 매핑)

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|
| cboOperationGroup | UsrCombo | Operation Group* | ComboBox | 필수 표시 |
| cboDivision | UsrCombo | Division* | ComboBox | 필수 표시 |
| cboPlanDate | UsrCombo | Plan Date* | ComboBox | 필수 표시, 핸들러 2개 |
| cboGapDate | UsrCombo | Gap Date* | ComboBox | 필수 표시 |
| umpMonthFrom | UsrMonthPicker | Period* | InputDate (월 선택) | 필수 표시 |
| umpMonthTo | UsrMonthPicker | ~ | InputDate (월 선택) | Period 끝 월 |
| cboBucketType | UsrCombo | Bucket | ComboBox | DM0003_GET_BUCKET_TYPE_CODE |
| clbFromSite | UsrCheckedList2 | From Site | MultiSelect | |
| clbTeam | UsrCheckedList2 | Team  | MultiSelect | 원문 라벨 끝 공백 1자 |
| cboCellTypeGr | UsrCombo | Cell Type GR | ComboBox | |
| txtModel_ID | UsrMultiLineEditor | Model | 여러 줄 입력 + 버튼 | |
| btnModel_ID | UsrButton | 확인 필요 | Button | btnModel_ID_Click |
| txtNickName | UsrMultiLineEditor | Nick Name | 여러 줄 입력 + 버튼 | |
| btnNickName | UsrButton | layoutControlItem4 (LayoutControlItem 텍스트 원문) | Button | 라벨 표시 여부 확인 필요 |
| ulPlanType_Seq1 | UsrLabel | 확인 필요 | Label | |
| ulPlanType_Seq2 | UsrLabel | 확인 필요 | Label | |
| chkFCST | UsrCheckBox | 확인 필요 | CheckBox | props.csv 잘림 |
| usrButton1 | UsrButton | 확인 필요 | 확인 필요 | parent 없음, 75x23 |
| spdMain | FpSpread | 탭 제목 확인 필요 | FlexGrid | tabPage1 |
| spdGap | FpSpread | 탭 제목 확인 필요 | FlexGrid | tabPage2 |
| tabControl1 | TabControl | | TabPanel | 탭 2개 |

## 2. 화면 배치

- SplitContainer 없음. 분할 비율 해당 없음
- usrConditionPanel1: Dock Top, 1453x97, HidePanel 유형
- usrLayoutControl2: 조건 패널 안 Dock Fill, 1453x97
- tabControl1: Dock Fill. 조건 패널 아래 나머지 영역
- spdMain: tabPage1 안 Dock Fill, 1439x549
- spdGap: tabPage2 안. 크기 값 확인 필요
- 폼 전체 크기 확인 필요 (props.csv 잘림)

## 3. 시트별 Grid 컬럼

### Shipment(Allo) Report

연결 규칙 META+코드연결. spdMain, spdGap 이 같은 시트명으로 AddSheet 함(374, 378줄). 헤더 2행.

| 순서 | 컬럼 | 라벨 | 출처 | 형식 | 비고 |
|---:|---|---|---|---|---|
| 1 | FROM_SITE | From Site | META 기본 | 확인 필요 | |
| 2 | SITE_ID | SITE_ID | META 기본 | 확인 필요 | |
| 3 | EXTRA_SPEC | Extra Spec | META 기본 | 확인 필요 | |
| 4 | NICK_NAME | Nick Name | META 기본 | 확인 필요 | |
| 5 | DEPT_ID | DEPT_ID | META 기본 | 확인 필요 | |
| 6 | TEAM_NAME | Team | META 기본 | 확인 필요 | |
| 가변 | yyMM | 1행 yy/MM, 2행 Result 또는 Plan | 코드 루프 | 숫자, 폭 70 | 기준월 이전 Result, 이후 Plan |
| 가변 | yyMM | 1행 yy/MM 3칸 병합, 2행 Result, Plan, Total | 코드 루프 | 숫자, 폭 70 | 기준월 3컬럼 |
| 7 | SUBTOTAL | 소계 | 코드 하드코딩 | 숫자, 폭 70 | 헤더 2행 병합 |
| 8 | GAP | GAP | 코드 하드코딩 | 숫자, 폭 70 | 헤더 2행 병합 |
| 9 | 비고 | 비고 | 코드 하드코딩 | 텍스트, 폭 200, 좌측 정렬, 최대 500자 | 헤더 2행 병합 |

- 메타 6컬럼 순서는 grid_effective.csv 행 순서와 다름. 메타 표시 순서 확인 필요
- 메타 컬럼 폭, 정렬, 형식은 SCM_MST_SHEET_COLUMNS 원본 확인 필요

### division 별 표시 차이

| division | 고정 컬럼 수 |
|---|---:|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 9 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 9 |

- 14개 division 차이 없음

## 4. 시트 연결 규칙

- spdMain 월 컬럼은 cboPlanDate 기준, spdGap 월 컬럼은 cboGapDate 기준으로 만듦 (579, 582줄)
- MergeGrid 가 두 Grid 모두 DEPT_NAME 컬럼까지 폭을 맞춤 (726, 727줄)
- 셀 메모 표시 색 Red 지정 (Designer 1140, 1256줄). RefreshNote 결과와 연결 여부 확인 필요
- spdMain 더블클릭 시 SpdMain_CellDoubleClick 실행. 동작 확인 필요
