# SCP0107 TO-BE 설계 입력

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 | TO-BE 컴포넌트 | 값 추출 | 변경 이벤트 |
|---:|---|---|---|---|---|
| 1 | clbDivision | Division Text 미기재 | MultiSelect | getDivision:203 GetCheckedListValue | 머리글 갱신 |
| 2 | cboVersion | Plan Month | ComboBox | 확인 필요 | 머리글 갱신 |
| 3 | cboVersionSeq | Version | ComboBox | 확인 필요 | 머리글 갱신 |
| 4 | txtPlanType | PlanType Text 미기재 | 읽기 전용 입력칸 | 값 출처 확인 필요 | 없음 |
| 5 | clbSite | Site | MultiSelect | getSite:363 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 6 | clbPlant | Plant | MultiSelect | getPlant:401 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 7 | clbFactory | Building | MultiSelect | getFactory:425 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 8 | clbLine | Line | MultiSelect | getLine:449 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 9 | clbOperation | Operation | MultiSelect | getOperation:473 GetCheckedListValueNone | 핸들러 있음, 동작 확인 필요 |
| 10 | clbElectrodeType | Line Type | MultiSelect | getElectrodeType:497 GetCheckedListValueNone | 없음 |
| 11 | rgrpDivisionType | lciDivisionType Text 미기재 | 라디오 그룹 | 확인 필요 | 머리글 갱신 |

- 컨트롤 배치 순서는 LayoutControl 좌표가 Fact Pack 에 없어 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | AS-IS SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > CreateSpread > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 머리글(날짜 컬럼) 조회 API |
| Division, Plan Month, Version, DivisionType 변경 | 각 핸들러 > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 머리글 조회 API 재호출 |
| btnColumn 클릭 | btnColumn_Click > BeforeFindData > RefreshSheetHeader | SCP0104_GET_SPREAD_TITLE | 머리글 조회 API. 팝업 열기 여부 확인 필요 |
| 조회 | FindButton > FindData > FindDataMain > SetQueryInfoGet | SCP0107_GET_CAPA_TEEP_ASSEMBLY 또는 SCP0107_GET_CAPA_TEEP_ELTR | 시트 구분 파라미터를 받는 메인 조회 API 1개 또는 시트별 2개 |
| 팝업 열기 | SCP0107_CAPAReportPopup .ctor > GetTitleSet | SCM0002_GET_TITLESET_POPUP | 컬럼 설정 조회 API (공통 타이틀셋 API 재사용 후보) |
| 팝업 조회 | 팝업 FindButton > FindData | SCP0083_GET_DIO_REPORT_H | 사용 여부 확인 뒤 결정 |
| 조회조건 목록 | 미추출 | 미추출 | 콤보 메타 또는 공통 API, 확인 필요 |

## 3. division별 Grid 변형

| 시트 | division 14종 표시 컬럼 | 시트 사이 차이 |
|---|---|---|
| ASSEMBLY | 17 (차이 없음) | ELTR_LN_TP_CD 필수, OPERATION_NAME 필수 |
| ELTR | 16 (차이 없음) | ELTR_LN_TP_CD 숨김, OPERATION_NAME 기본 |
| SpdBase | 하드코딩 2컬럼 (COLUMN_NAME 숨김) | 팝업 좌측 |
| SpdUser | 하드코딩 2컬럼 (COLUMN_NAME 숨김) | 팝업 우측 |

- 메인 Grid 머리글 3행, 같은 라벨 병합 있음(MergeKeyColumns:1265~1267)
- 날짜 컬럼은 SP 가 만듦. 메타 컬럼 뒤에 붙는 위치는 _fixed_column_name 기준(RefreshSheetHeader:1279)

## 4. 권한(C/R/U/D) 관련 사실

| 항목 | 내용 |
|---|---|
| 호출 SP 종류 | GET 5종. 저장, 삭제 SP 호출 없음 |
| 쓰기 발생 지점 | SCM0002_GET_TITLESET_POPUP 이 SCM_MST_TITLESET_USER 에 INSERT 함(기본 타이틀셋) |
| IsEditMode 참조 | SetVisibleSheetColumns:1459 |
| 권한 메타 | TB_FX_GroupMenuAuth 5행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 행 값 확인 필요 |

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | _SHEETS 키 값과 시트 탭 순서 |
| 2 | 팝업 여는 위치, 팝업 FindData 의 SCP0083_GET_DIO_REPORT_H 사용 여부 |
| 3 | 조회조건 9개 목록 데이터 출처 |
| 4 | clbSite, clbPlant, clbFactory, clbLine, clbOperation 변경 때 하위 목록 갱신 규칙 |
| 5 | rgrpDivisionType 항목과 기본값, DivisionType 값이 시트 선택에 쓰이는지 여부 |
| 6 | txtPlanType 값 출처, dtProgressStatusCurr(PROG_STAT) 조회 SP |
| 7 | 날짜 컬럼 최대 개수(Oracle 1000 컬럼 한도 대비) |
| 8 | 팝업 SetTitleSet 이 쓰는 컬럼 8개 중 하드코딩되지 않은 6개 컬럼 생성 위치 |
