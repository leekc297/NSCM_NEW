# SCP0080 TO-BE 설계 입력

## 1. 조회조건

| AS-IS 컨트롤 | 라벨 원문 | 필수 | 초기값 | 화면 표시 | SP 파라미터 |
|---|---|---|---|---|---|
| cboDivision | Division* | Y | 확인 필요 | 표시 | 확인 필요 |
| clbOperation | Operation | 확인 필요 | 확인 필요 | 표시 | 확인 필요 |
| txtNickname | NickName | 확인 필요 | 빈값 | 표시, 여러 줄 입력 | 확인 필요 |
| txtModel | Model | 확인 필요 | 빈값 | 표시, 여러 줄 입력 | 확인 필요 |
| chkFCST | FCST | N | false | 표시 | 확인 필요 |
| chkProduction | Production | N | false | 표시 | 확인 필요 |
| chkActive | Active | N | false | 미표시(Visible false) | 확인 필요 |
| chkBOM | BOM | N | 확인 필요 | 미표시(Visible false) | 확인 필요 |

- cboDivision 값이 바뀌면 cboDivision_SelectedIndexChanged 가 실행됨. 본문에서 SetVisibleSheet 를 부르는지 확인 필요
- chkActive, chkBOM 은 화면에 없지만 값이 SP 로 넘어가는지 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 조회 | FindButton → FindData → FindDataMain → SetQueryInfoGet | SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | 조회 API 1개 |
| 저장 | SaveButton → SaveData_Main → SaveData → SetQueryInfoSave | SCP.SCP0080_SAVE_GROUP_CODE_MANAGEMENT | 저장 API 1개 |
| 저장 경로 조회 | SaveButton → SaveData_Main → SaveData → SetQueryInfoGet | SCP.SCP0080_GET_GROUP_CODE_MANAGEMENT | 저장 뒤 재조회 여부 확인 필요 |
| 셀 값 변경 | SpdMain_Change → CheckUser (spd40, spd81, spd82, spdEtc) | SCP.SCP0050_GET_CAPA_PIC_USERINFO_POPUP | 사용자 확인 API. 대상 컬럼은 PIC_ID 로 추정되나 미확인 |
| 셀 더블클릭 | spdMain_CellDoubleClick | 엔드포인트 0건 | 동작 확인 필요 |
| 키 입력 | spdMain_KeyPress | 엔드포인트 0건 | 동작 확인 필요 |
| 화면 열기 | Form_Load | 엔드포인트 0건 | 시트 생성, 이벤트 배선 |
| Division 변경 | cboDivision_SelectedIndexChanged | 엔드포인트 0건 | 표시 Grid 전환 확인 필요 |

- 저장 결과 판정: result_code, result_cnt 2개 값
- 사용자 확인 결과: USER_ID 1개 값

## 3. division별 Grid 변형

| Grid | 시트 | 표시 컬럼 | 셀 변경 이벤트 |
|---|---|---:|---|
| spd81 | Group Code Management - 81 | 35 | 있음 |
| spd81_UC | Group Code Management - 81_UC | 35 | 없음 |
| spd81_HM | Group Code Management - 81_HM | 35 | 없음 |
| spd81_ST | Group Code Management - 81_ST | 35 | 없음 |
| spd40 | Group Code Management - 40 | 34 | 있음 |
| spd82 | Group Code Management - 82 | 34 | 있음 |
| spdEtc | Group Code Management | 19 | 있음 |

- 메타의 DIVISION_ID 조건으로 갈리는 컬럼 0건. division 14종에서 시트별 컬럼 수 같음
- 화면에는 Grid 1개만 보임. TO-BE 는 FlexGrid 1개에 division 별 시트명으로 컬럼 메타를 다시 읽는 방식이 후보임
- division → 시트 대응표는 SetVisibleSheet(1521~1583) 분기 확인 뒤 확정
- 81_HD, 81_HG 메타 시트는 코드 미참조. 이관 여부 결정 필요

## 4. 권한(C/R/U/D)

- 버튼 진입점 2개: FindButton(R), SaveButton(C/U, 삭제 포함 여부 확인 필요)
- 행 추가, 삭제 버튼 진입점은 Fact Pack 에 없음
- dbo.TB_FX_GroupMenuAuth 에 SCP0080 행 6건 있음. 그룹별 권한 값은 dbmeta_dbo_TB_FX_GroupMenuAuth.csv 확인 필요
- SAVE SP 는 SCP_MST_FINAL_ITEM 을 MERGE 함. MERGE 안의 DELETE 분기 여부 확인 필요

## 5. 미확정 사항

| 번호 | 내용 | 확인 방법 |
|---:|---|---|
| 1 | division → Spread 대응 | .cs SetVisibleSheet 1521~1583, cboDivision_SelectedIndexChanged 본문 |
| 2 | 조회조건 SP 파라미터 매핑 | .cs SetQueryInfoGet:988 주변 파라미터 설정 |
| 3 | 저장 파라미터와 분리 문자열 형식(A, B, G, T) | .cs SetQueryInfoSave:1063, SAVE SP 본문 |
| 4 | spd81_HM, spd81_UC, spd81_ST 셀 변경 시 사용자 확인 누락 처리 | InitEvent:779~795 |
| 5 | 81_HD, 81_HG 시트 이관 여부 | SCM_MST_SHEET_COLUMNS |
| 6 | ChangeColumnTitle 라벨 변경 대상 | .cs:1786 |
| 7 | 82, 81_UC, 81_ST 컬럼 상세 | grid_effective.csv 원본 |
| 8 | Division, Operation 콤보 데이터 원천 | .cs getDivision:61, getOperation:75 |
| 9 | SaveData_Main:1489 의 PersonalSettingPopup.SaveData 매칭 | 파서 결과와 .cs 본문 대조 |
