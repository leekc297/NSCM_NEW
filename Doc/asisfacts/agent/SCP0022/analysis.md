# SCP0022 Formation AS-IS 분석서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0022 |
| 도메인 | SCP |
| 폼 클래스 | SCP0022_Formation |
| 폼 Text | "Formation" (Designer.cs:477) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.csproj |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |
| 활성 엔드포인트 | 6건, 전부 MATCH |
| 주석 처리된 호출 | 1건 (1753줄) |

### 1-1. 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.cs | 1921 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.Designer.cs | 524 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\Properties\AssemblyInfo.cs | 37 |
| shared | 추출 사실 없음 | |
| legacy | 추출 사실 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 호출 줄 | 엔드포인트 | SP |
|---|---|---:|---|---|
| FindButton | FindButton → FindData_Main | 1690 | `SCP.SCP0022_GET_FORMATION` | SCP0022_GET_FORMATION |
| FindButton | FindButton → FindData_Except | 1767 | `SCP.SCP0022_GET_FORMATION_EXCEPT` | SCP0022_GET_FORMATION_EXCEPT |
| FindButton | FindButton → FindData_ExceptLT | 1817 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | SCP0022_GET_FORMATION_EXCEPT_LT |
| SaveButton | SaveButton → SaveData_Main | 845 | `SCP.SCP0022_SAVE_Formation` | SCP0022_SAVE_FORMATION |
| SaveButton | SaveButton → SaveExcept | 955 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT` | SCP0022_SAVE_FORMATION_EXCEPT |
| SaveButton | SaveButton → SaveExceptLT | 1097 | `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` | SCP0022_SAVE_FORMATION_EXCEPT_LT |
| SaveButton | SaveButton → SaveData_Main → FindData_Main | 1690 | `SCP.SCP0022_GET_FORMATION` | SCP0022_GET_FORMATION |
| SaveButton | SaveButton → SaveExcept → FindData_Except | 1767 | `SCP.SCP0022_GET_FORMATION_EXCEPT` | SCP0022_GET_FORMATION_EXCEPT |
| SaveButton | SaveButton → SaveExceptLT → FindData_ExceptLT | 1817 | `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | SCP0022_GET_FORMATION_EXCEPT_LT |

- 저장 3종 모두 저장 뒤 같은 시트 조회 메서드를 다시 호출함
- FindButton 651~666줄에서 ChangeSheet, ChangeActiveSheet 로 하단 탭(Formation Except, Formation Except LT)을 전환함
- FindButton, SaveButton 이 3개 메서드를 한 번에 부르는지, 활성 시트 기준으로 1개만 부르는지 분기 조건 미추출. 확인 필요

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 메서드:줄 | SP | 참조 테이블 (SP 내부 EXEC 전이 포함) |
|---|---|---|---|---|
| `SCP.SCP0022_GET_FORMATION` | MATCH | FindData_Main:1690 | SCP0022_GET_FORMATION | SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_FINAL_ITEM_V, SCP_MST_FORMATION, SSP_MST_MODEL_USER, SCM_MST_SSO_USER_INFO, SCM_MST_SITE (함수 FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT) |
| `SCP.SCP0022_GET_FORMATION_EXCEPT` | MATCH | FindData_Except:1767 | SCP0022_GET_FORMATION_EXCEPT | SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT, SCM_MST_SITE, SCM_MST_ITEM_SN (함수 FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT) |
| `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | MATCH | FindData_ExceptLT:1817 | SCP0022_GET_FORMATION_EXCEPT_LT | SCP_MST_FORMATION, SCP_OPMZ_MST_FORMATION_EXCEPT_LT, SCM_MST_SITE, SCM_MST_ITEM_SN (함수 FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT) |
| `SCP.SCP0022_SAVE_Formation` | MATCH | SaveData_Main:845 | SCP0022_SAVE_FORMATION | MERGE/INSERT SCP_MST_FORMATION, INSERT SCP_MST_FORMATION_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN, 임시 #SCP_MST_FORMATION_VIRTUAL_SITE, EXEC PR_SCP_MST_FORMATION_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT` | MATCH | SaveExcept:955 | SCP0022_SAVE_FORMATION_EXCEPT | MERGE/INSERT/DELETE SCP_MST_FORMATION_EXCEPT, INSERT SCP_MST_FORMATION_EXCEPT_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN, 임시 #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE, EXEC PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` | MATCH | SaveExceptLT:1097 | SCP0022_SAVE_FORMATION_EXCEPT_LT | MERGE/INSERT/DELETE SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, INSERT SCM_SYS_LOG_BATCH, SELECT SCM_MST_SITE, SCM_MST_PLANT_SN, 임시 #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL, EXEC PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |

- 엔드포인트 키 `SCP.SCP0022_SAVE_Formation` 은 대소문자 혼용, SP 명은 SCP0022_SAVE_FORMATION 임
- 주석 처리됨: 1753줄 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출 1건. 현행 호출은 1767줄임
- 저장 결과 오류 메시지 읽기: SaveExcept:1020, SaveExceptLT:1161 에서 `dtErr.Rows[0]["ERR_MESSAGE"]` 읽음. SaveData_Main 에는 ERR_MESSAGE 읽기 추출 없음

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:213 |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:349 |
| cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:350 |
| this.spdMain | CellClick | `SpdMain_CellClick` | InitEvent:353 |
| this.spdMain | EditChange | `SpdMain_EditChange` | InitEvent:355 |
| this.spdMain | EditModeOff | `SpdMain_EditModeOff` | InitEvent:356 |
| this.spdExcept | EditChange | `SpdExcept_EditChange` | InitEvent:358 |
| this.spdExcept | EditModeOff | `SpdExcept_EditModeOff` | InitEvent:359 |
| dsdmMain | Changed | `SpdMain_Changed` | InitEvent:363 |
| dsdmExcept | Changed | `SpdExcept_Changed` | InitEvent:366 |
| this.spdExcept | ActiveSheetChanged | `SpdExcept_ActiveSheetChanged` | InitEvent:370 |
| this.spdExcept | ActiveSheetChanging | `SpdExcept_ActiveSheetChanging` | InitEvent:371 |

- btnItemId_Click 1892줄에서 txtItemId.Text 에 itemId 를 넣음. 호출하는 팝업 이름 미추출
- 핸들러 12개 내부 로직(엔드포인트 호출 없음)은 Fact Pack 범위 밖. 확인 필요

## 5. Grid 구성 방식

구성 방식: META(프레임워크) (+코드 표시/라벨 변경)

| Spread | 시트 | 생성 줄 | 메타 컬럼 생성 | 메타 행 | 표시 컬럼 |
|---|---|---:|---|---:|---:|
| spdMain | Formation | CreateSpread:272 | SetSheetHeaderColumn@InitSpread:304 | 16 | 15 |
| spdExcept | Formation Except | CreateSpread:276 | SetSheetHeaderColumn@InitSpread:320 | 20 | 14 |
| spdExcept | Formation Except LT | CreateSpread:277 | SetSheetHeaderColumn@InitSpread:335 | 19 | 19 |

- 메타 테이블 SCM_MST_SHEET_COLUMNS 55행 (16 + 20 + 19)
- SetSheetHeaderColumn 이 읽는 메타 컬럼: ATTRIBUTE1~5, CELL_COMBO_DATA_TYPE, CELL_CONTROL_OBJECT_TYPE_CODE, COLUMN_LABEL_NAME, COLUMN_NAME, COLUMN_WIDTH, DATA_MAX_LENGTH, DATA_SCALE_NUMBER, FIXED_FLAG, HORIZONTAL_ALIGN_CODE, PROGRAM_ID, SHEET_NAME, UPPERCASE_APPLY_FLAG, VALID_YN, VISIBLE_FLAG
- 코드 변경은 Designer.cs 392~395줄, 443~446줄 헤더 스타일 4종(HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General)만 있음. 컬럼 추가, 숨김, 라벨 변경 코드 없음
- EditButton 722, 736, 745줄에서 활성 Spread 와 `_sActiveSheetName` ("Formation Except" / "Formation Except LT") 기준으로 시트 정보를 가져옴

### 5-1. Division별 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Formation | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 | 15 |
| Formation Except | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 |
| Formation Except LT | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 | 19 |

- Division 14종 표시 컬럼 수 같음. Division 분기 코드 0건
- 선택(USER_SELECTABLE) 컬럼 0건

## 6. 확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | FindButton, SaveButton 이 3개 시트 조회/저장을 모두 실행하는지, 활성 시트 1개만 실행하는지 | flow.csv 경로만 있고 분기 조건 미추출 |
| 2 | Formation Except LT 의 ORG_DIVISION_ID, ORG_ITEM_ID, ORG_PLANT_SITE_ID, ORG_FORMATION_START_DATE, ORG_FORMATION_END_DATE, plant_site_id 6컬럼 표시 여부 | 같은 컬럼이 Formation Except 에서는 숨김, Except LT 에서는 기본 표시임. AS-IS 실행 화면 확인 필요 |
| 3 | 1753줄 주석 처리된 GET_FORMATION_EXCEPT 호출 사유 | 1767줄 현행 호출과 같은 엔드포인트 |
| 4 | SaveData_Main 저장 오류 메시지 처리 | ERR_MESSAGE 읽기가 SaveExcept, SaveExceptLT 에만 있음 |
| 5 | btnItemId_Click 이 여는 품목 선택 팝업 화면ID | 1892줄 txtItemId.Text 대입만 추출 |
| 6 | SpdMain_CellClick 이 하단 시트 조회와 연결되는지 | 핸들러 본문 미추출 |
| 7 | 행 추가, 삭제 버튼 존재 여부 | SAVE_FORMATION_EXCEPT, SAVE_FORMATION_EXCEPT_LT SP 에 DELETE 문 있음. 화면 버튼 미추출 |
