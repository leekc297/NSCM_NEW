# SCP0037 Operation LT AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0037 |
| 도메인 | SCP |
| 클래스 | SCP0037_OperationLT |
| 폼 Text | "SCP0037_OperationLT" (Designer.cs:461) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.csproj |
| 시트 | Operation LT 1개 |
| Grid 구성 방식 | META(프레임워크) (+코드 표시/라벨 변경) |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.cs | 981 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\SCP0037_OperationLT.Designer.cs | 510 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0037_OperationLT\Properties\AssemblyInfo.cs | 37 |
| shared | 없음 | |
| legacy | 없음 | |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| button:FindButton | FindButton → FindData | 338 | `SCP.SCP0037_GET_OPERATION_LT` | MATCH | SCP0037_GET_OPERATION_LT |
| button:SaveButton | SaveButton → SaveData | 476 | `SCP.SCP0037_SAVE_OPERATION_LT` | MATCH | SCP0037_SAVE_OPERATION_LT |
| button:SaveButton | SaveButton → SaveData → FindData | 338 | `SCP.SCP0037_GET_OPERATION_LT` | MATCH | SCP0037_GET_OPERATION_LT |
| event:this.Load | Form_Load → InitControls | 178 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |
| 진입점 미연결 | 필드 dtPlantSiteByDivisionForSpread | 50 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | BIZ_MATCH | 없음 |
| 진입점 미연결 | 필드 dtOperationLT | 55 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 없음 |
| 진입점 미연결 | 필드 dtYesOrNo | 56 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 없음 |

- 저장 뒤 FindData 재호출로 재조회함.
- 50, 55, 56줄 3건은 필드 초기화 식에서 호출됨. 파서가 진입점을 연결하지 못함. 호출 시점 확인 필요.

## 3. 엔드포인트 전체

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 테이블·객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE, STRING_SPLIT |
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 없음 | DB 참조 확인 필요 |
| `SCP.SCP0037_GET_OPERATION_LT` | MATCH | 1 | SCP0037_GET_OPERATION_LT | SCM_MST_SITE_ITEM, SCP_MST_OPERATION_LT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, STRING_SPLIT, UF_FX_STRING_SPLIT |
| `SCP.SCP0037_SAVE_OPERATION_LT` | MATCH | 1 | SCP0037_SAVE_OPERATION_LT | #TBLDYNAMIC_SCP0037, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OPERATION_LT(MERGE), SCP_MST_OPERATION_LT_H(INSERT), SCM_SYS_LOG_BATCH(INSERT), SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, EXEC PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |

- 주석 처리된 호출 0건.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 |
|---|---|---|---|
| this | Load | `Form_Load` | .ctor:103 |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:252 |
| cboLTOperation | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:253 |
| spdMain | CellClick | `SpdMain_CellClick` | InitEvent:254 |
| spdMain | ComboSelChange | `SpdMain_ComboSelChange` | InitEvent:255 |
| spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:256 |
| spdMain | KeyPress | `SpdMain_KeyPress` | InitEvent:257 |
| this.btnItemId | Click | `btnItemId_Click` | InitEvent:259 |

- cboDivision, cboLTOperation 2개 콤보가 같은 핸들러 `ClbDivision_SelectedIndexChanged` 를 씀.
- `ClbDivision_SelectedIndexChanged` 가 LT Operation 값이 "PRE_INSP" 이면 INV_FLAG 컬럼 표시(856줄), 아니면 숨김(860줄)함.
- `SpdMain_CellClick` 은 신규 행(Action "I")이고 시트 잠금이 없을 때 SCM_SITE_ID, DIVISION_ID 셀 콤보를 설정함(586~653줄).
- `SpdMain_ClipboardPasted` 는 붙여넣은 DIVISION_ID 가 빈값이면 SCM_SITE_ID 콤보를 dtEmpty 로 설정함(785줄).
- `btnItemId_Click` 은 txtItemId.Text 에 itemId 를 넣음(843줄). itemId 출처 확인 필요.
- `SpdMain_ComboSelChange`, `SpdMain_KeyPress` 본문 동작은 Fact Pack 에 없음. 확인 필요.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

- CreateSpread:230 에서 AddSheet 로 시트 "Operation LT" 생성. 인자 `spdMain ¦ SpdSheet.shtMain ¦ SpdSheet.shtMain ¦ 1 ¦ 1 ¦ 30`. 숫자 인자 1, 1, 30 의 뜻 확인 필요.
- InitSpread:241 에서 SpreadInfo.SetSheetHeaderColumn 으로 SCM_MST_SHEET_COLUMNS 메타 컬럼 생성.
- InitSpread:246 에서 INV_FLAG 숨김.
- FindData:357 에서 LT Operation = "PRE_INSP" 이면 INV_FLAG 표시.
- Designer.cs:426~429 에서 헤더 스타일 지정(HorizontalAlignment General, NoteIndicatorColor Red, Parent "ColumnHeaderDefaultEnhanced", VerticalAlignment General).

### division별 차이

| 시트 | 메타 컬럼(필수+기본/선택) | 최종 표시 | 판단불가 |
|---|---|---:|---:|
| Operation LT | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 전부 13/0 | 12 | 1 (INV_FLAG) |

- division별 컬럼 차이 없음.
- 표시 차이는 LT Operation 콤보 값("PRE_INSP" 여부)으로만 생김. division 값과 무관함.
- 셀 콤보 데이터는 신규 행 LT Operation 값으로 갈림. "SLITTING"/"PRE_INSP", "OSP_LT", "CTP_LT", 그 외 4개 분기(SpdMain_CellClick 586, 605, 623, 644줄, setScmSiteId 893, 913, 931줄).

## 6. 확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 필드 50, 55, 56줄 | 공통 데이터 3건 호출 시점 확인 필요 |
| 2 | `biz:CommonData.YesOrNo` | 조회 SP, 테이블 미추출 |
| 3 | AddSheet 인자 1, 1, 30 | 의미 확인 필요 |
| 4 | `SpdMain_ComboSelChange`, `SpdMain_KeyPress` | 본문 동작 미추출 |
| 5 | SaveButton:304 SaveData | 메타 소비 메서드로 PersonalSettingPopup.SaveData 가 매칭됨. 화면 자체 SaveData(476줄)와 동일 여부 확인 필요 |
| 6 | DefineProperty 130~159줄 | OSP_YN, OPERATION_GROUP, DIVISION_ID 를 읽는 DataTable 확인 필요 |
| 7 | dtPlantSiteByDivisionForIns, dtMyDivisionIns, dtEmpty | 데이터 출처 확인 필요 |
| 8 | Division LayoutControlItem | Text 속성 미추출. 라벨 확인 필요 |
| 9 | usrLayoutControl1 | parent 없음, 657x184. 화면 배치 위치 확인 필요 |
| 10 | 컬럼 순서 | grid_effective 는 컬럼명 순 정렬. 메타 표시 순서 확인 필요 |
| 11 | 실제 SP 실행 결과 | 매칭 시트 없음. 실행 확인 필요 |
