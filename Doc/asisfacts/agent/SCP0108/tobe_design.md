# SCP0108 TO-BE 설계 기초

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 원문 | 입력 형태 | 값 수집 메서드 | 비고 |
|---:|---|---|---|---|---|
| 1 | cboDivision | 확인 필요 | 단일 선택 | getDivision:198 | 변경 시 헤더 갱신 |
| 2 | cboVersion | Plan Month | 단일 선택 | 확인 필요 | 변경 시 헤더 갱신 |
| 3 | cboVersionSeq | Version | 단일 선택 | 확인 필요 | 변경 시 헤더 갱신 |
| 4 | txtPlanType | 확인 필요 | 읽기 전용 | RefreshPlanType:1015 | Enabled false |
| 5 | cboProgressStatus | Status | 읽기 전용 | GetCurrVersionProgessStatus:148 (PROG_STAT) | Enabled false |
| 6 | clbSite | Site | 다중 선택 | getSite:410 | |
| 7 | clbPlant | Plant | 다중 선택 | getPlant:448 | |
| 8 | clbFactory | Building | 다중 선택 | getFactory:472 | |
| 9 | clbLine | Line | 다중 선택 | getLine:496 | |
| 10 | clbOperation | Operation | 다중 선택 | getOperation:520 | |
| 11 | clbElectrodeType | Line Type | 다중 선택 | getElectrodeType:568 | |
| 12 | txtItem + btnItemId | Basic Nickname | 텍스트 + 팝업 | btnItem_Click:1610 | 팝업 결과 nicknames 대입 |
| 13 | cboBottleneck | Bottleneck | 단일 선택 | RefreshBottleneck:882 | YesOrNo 공통 데이터 |
| 14 | rgrpDivisionType | 확인 필요 | 라디오 | 확인 필요 | 변경 시 헤더 갱신 |

- 컨트롤 순서는 controls.csv 선언 순서가 아님. 화면 배치 순서 확인 필요
- 다중 선택 7건은 GetCheckedListValueNone 으로 CODE 값을 모음

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | API 후보 | 비고 |
|---|---|---|---|
| 화면 로드 | Form_Load → InitDatasAll → RefreshBottleneck | YesOrNo 공통 콤보 | biz:CommonData.YesOrNo |
| 화면 로드 | Form_Load → CreateSpread → RefreshSheetHeader → GetSpdTitle | 헤더 조회 (SCP0104_GET_SPREAD_TITLE 대응) | 시트 2개 생성 |
| 조회 버튼 | FindButton → FindData → FindDataMain → SetQueryInfoGet | 조회 (SCP0108_GET_CAPA_LOB_CURRENT 대응) | 선택 조건 확인 필요 |
| 조회 버튼 | FindButton → FindData → FindDataMain → SetQueryInfoGet | 조회 (SCP0108_GET_CAPA_LOB 대응) | 선택 조건 확인 필요 |
| 컬럼 버튼 | btnColumn_Click → BeforeFindData → RefreshSheetHeader | 헤더 조회 | |
| Division, Plan Month, Version 변경 | 각 SelectedIndexChanged → BeforeFindData → RefreshSheetHeader | 헤더 조회 | |
| rgrpDivisionType 변경 | rgrpDivisionType_SelectedIndexChanged → BeforeFindData → RefreshSheetHeader | 헤더 조회 | 시트 전환 여부 확인 필요 |
| Site, Plant, Building, Line, Operation 변경 | 각 SelectedIndexChanged | 확인 필요 | 하위 목록 갱신 여부 확인 필요 |
| Nickname 팝업 | btnItem_Click → ShowItem → LookupService.Init | 확인 필요 | USER_ID 사용 |
| Grid 스크롤 | spdMain_TopChange | 확인 필요 | |
| Status 표시 | GetCurrVersionProgessStatus | 확인 필요 | PROG_STAT 1건 |

- 저장 API 없음

## 3. division별 Grid 변형

| 시트 | 표시 컬럼 | division 차이 |
|---|---:|---|
| CURRENT | 14 (필수 3, 기본 11) | 14개 division 동일 |
| CUTOFF | 15 (필수 3, 기본 12) | 14개 division 동일. DV 추가 |
| MAIN | 0 | 메타 15행 전부 숨김, 코드 미참조 |

- 필수 컬럼: ELTR_LN_TP_CD, NICK_NAME, OPERATION_NAME
- 날짜 컬럼은 SP 결과로 동적 생성. 헤더 행 3단(SetSheetHeaderColumnSCP 인자)
- 컬럼 메타 테이블 SCM_MST_SHEET_COLUMNS 44행 (CURRENT 14, CUTOFF 15, MAIN 15)

## 4. 권한(C/R/U/D) 관련 사실

| 메타 테이블 | SCP0108 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 5 | 그룹별 권한 값 확인 필요 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 |
| TB_FX_Favorite | 3 | 즐겨찾기 |
| SCM_MST_TITLESET_USER | 62 | 사용자별 컬럼 설정 |
| SCM_ADM_LOOKUP_MASTER_DETAIL | 1 | 값 확인 필요 |
| SCM_ADM_DB_SCRIPT_BACKUP | 12 | SP 스크립트 백업 |

- 엔드포인트는 R(조회)만 있음. C, U, D 호출 0건
- 버튼별 권한 제어 코드 추출 없음

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | SCP0108_GET_CAPA_LOB_CURRENT, SCP0108_GET_CAPA_LOB 선택 조건과 CURRENT, CUTOFF 시트 대응 |
| 2 | rgrpDivisionType 항목 값, 라벨 |
| 3 | cboDivision, txtPlanType, btnColumn 라벨 원문 |
| 4 | Site, Plant, Building, Line, Operation 변경 이벤트 동작 |
| 5 | spdMain_TopChange 동작 |
| 6 | Nickname 팝업 조회 엔드포인트 |
| 7 | dtProgressStatusCurr 조회 엔드포인트 |
| 8 | cboBottleneck 값의 SP 파라미터 전달 여부 |
| 9 | MAIN 시트 메타 15행 처리 |
| 10 | TB_FX_GroupMenuAuth 5행 권한 값 |
