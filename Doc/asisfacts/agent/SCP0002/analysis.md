# SCP0002 Line Master AS-IS 분석

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0002 |
| 도메인 | SCP |
| 클래스 | SCP0002_LineMaster |
| Form Text | "SCP0002_LineMaster" (Designer.cs:487) |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.csproj |
| 활성 엔드포인트 | 5종 |
| 주석 처리된 호출 | 0건 |

### 파일 구성

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\Properties\AssemblyInfo.cs | 37 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.cs | 1027 |
| current | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.Designer.cs | 539 |
| shared | 없음 (Fact Pack 미추출) | |
| legacy | 없음 (Fact Pack 미추출) | |

## 2. 기능 흐름

| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP |
|---|---|---:|---|---|---|
| this.Load | Form_Load → InitControls | 146 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 확인 필요 |
| this.Load | Form_Load → InitControls → SetChangedControl → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| cboDivision.SelectedIndexChanged | ClbDivision_SelectedIndexChanged → SetChangedControl → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| clbPlantSite.SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| clbBuilding.SelectedIndexChanged | ClbBuilding_SelectedIndexChanged → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| spdMain.ActiveSheetChanged | SpdMain_ActiveSheetChanged → SetChangedControl → RefreshOperationByBuilding | 166 | `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | UP_FX_GetCommonDataList |
| FindButton | FindButton → Find_Data → FindData_Plant | 468 | `SCP.SCP0002_GET_LINE_MASTER` | MATCH | SCP0002_GET_LINE_MASTER |
| FindButton | FindButton → Find_Data → Find_Packer | 544 | `SCP.SCP0002_GET_LINE_MASTER_OSP` | MATCH | SCP0002_GET_LINE_MASTER_OSP |
| SaveButton | SaveButton → Save_Data | 674 | `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | MATCH | SCP0002_SAVE_LINE_MASTER_OSP |
| SaveButton | SaveButton → Save_Data → Find_Data → FindData_Plant | 468 | `SCP.SCP0002_GET_LINE_MASTER` | MATCH | SCP0002_GET_LINE_MASTER |
| SaveButton | SaveButton → Save_Data → Find_Data → Find_Packer | 544 | `SCP.SCP0002_GET_LINE_MASTER_OSP` | MATCH | SCP0002_GET_LINE_MASTER_OSP |
| 진입점 미연결 | 필드 dtYesOrNo | 54 | `biz:CommonData.YesOrNo` | BIZ_MATCH | 확인 필요 |

- Find_Data 가 FindData_Plant 와 Find_Packer 중 무엇을 부르는지 정하는 분기 조건은 Fact Pack 에 없음. 활성 시트 기준 분기 여부 확인 필요.
- 저장 SP 는 SCP0002_SAVE_LINE_MASTER_OSP 1개임. Plant 시트 저장 SP 없음.
- 저장 뒤 Find_Data 를 다시 호출함.

## 3. 엔드포인트 전체 표

| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.YesOrNo` | BIZ_MATCH | 2 | 확인 필요 | 경유 Data.Common → Data.CallBizData. 참조 테이블 확인 필요 |
| `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SELECT SCM_ADM_LOOKUP_MASTER_DETAIL, SELECT SCM_MST_OPERATION_SN, REF STRING_SPLIT |
| `SCP.SCP0002_GET_LINE_MASTER` | MATCH | 1 | SCP0002_GET_LINE_MASTER | REF FN_GET_DIVISION_NAME, REF FN_GET_SCM_SITE_DESCRIPTION, SELECT SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_MST_DIVISION, REF STRING_SPLIT |
| `SCP.SCP0002_GET_LINE_MASTER_OSP` | MATCH | 1 | SCP0002_GET_LINE_MASTER_OSP | SELECT SCM_MST_LINE_OSP, SCM_MST_SITE, REF STRING_SPLIT |
| `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | MATCH | 1 | SCP0002_SAVE_LINE_MASTER_OSP | EXEC PR_SCM_SYS_LOG_BATCH, REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL, INSERT SCM_MST_LINE_OSP_H, UPDATE SCM_MST_LINE_OSP, INSERT SCM_MST_LINE_OSP, INSERT SCM_SYS_LOG_BATCH |

- YesOrNo 호출 2건은 InitControls:146(UsrComboBox.DataBind 경유)과 필드 dtYesOrNo:54(Data.Common 경유)임.
- UsrComboBox 컨트롤은 cboValid 1개뿐임. InitControls:146 DataBind 대상은 cboValid 로 봄. 코드 원문 대조 확인 필요.

## 4. 이벤트 배선

| 대상 | 이벤트 | 핸들러 | 배선 위치 | 호출 엔드포인트 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:114 | YesOrNo, CommonDataList |
| cboDivision | SelectedIndexChanged | `ClbDivision_SelectedIndexChanged` | InitEvent:295 | CommonDataList |
| clbPlantSite | SelectedIndexChanged | `ClbPlantSite_SelectedIndexChanged` | InitEvent:296 | CommonDataList |
| clbBuilding | SelectedIndexChanged | `ClbBuilding_SelectedIndexChanged` | InitEvent:297 | CommonDataList |
| clbOperation | SelectedIndexChanged | `ClbOperation_SelectedIndexChanged` | InitEvent:298 | 없음. 처리 내용 확인 필요 |
| spdMain | ActiveSheetChanged | `SpdMain_ActiveSheetChanged` | InitEvent:300 | CommonDataList |
| spdMain | ComboSelChange | `SpdMain_ComboSelChange` | InitEvent:301 | 없음. 처리 내용 확인 필요 |
| spdMain | ClipboardPasted | `SpdMain_ClipboardPasted` | InitEvent:302 | 없음. 처리 내용 확인 필요 |

- 조회 조건 연쇄 갱신 메서드: RefreshPlantSiteByDivision:173, RefreshBuildingByPlantSite:181, RefreshLine:189~192, RefreshtLineByPlantPacker:210~211. 해당 줄은 CString.GetCheckedListValue 로 체크 값(CODE)을 읽음. 각 목록의 데이터 출처 엔드포인트는 Fact Pack 에 없음.
- SpdMain_ActiveSheetChanged 는 시트 이름이 "Plant" 면 ChangeSheet/ChangeActiveSheet(Plant, 312~313), "Packer" 면 ChangeSheet/ChangeActiveSheet(Packer, 322~323) 실행함.

## 5. Grid 구성 방식

구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 항목 | 내용 |
|---|---|
| Spread | spdMain 1개 |
| 코드 생성 시트 | Plant(SpdSheet.shtMain, CreateSpread:255), Packer(SpdSheet.shtPacker, CreateSpread:258). AddSheet 인자 1, 1, 30 |
| 초기 활성 시트 | InitSpread:271~272 ChangeSheet(0) → ChangeActiveSheet(Plant) |
| 시트 초기화 | SetSpreadInit:279~280 Plant 면 ChangeSheet(0)/InitSheet(0), 284~285 그 외 ChangeSheet(1)/InitSheet(1) |
| 메타 컬럼 생성 | SetSpreadInit:287 SpreadInfo.SetSheetHeaderColumn(siMain, 1). 헤더 1행 |
| 메타 테이블 | SCM_MST_SHEET_COLUMNS 43행 (Line Master 17, Plant 17, Packer 9) |
| 코드 표시 변경 | Designer.cs:447~450 ColumnHeaderDefaultEnhanced 스타일 HorizontalAlignment General, NoteIndicatorColor Red, VerticalAlignment General |
| 코드 셀 타입 | Insert_Row:607 Packer 시트이고 잠금 아닐 때 SCM_SITE_ID 컬럼에 SetCellTypeCombo(dtPlantRowIns) |

| 시트 | 연결 규칙 | 메타 컬럼 | 표시 | 숨김 |
|---|---|---:|---:|---:|
| Line Master | 메타 정의만, 코드 미참조 | 17 | 12 | 5 |
| Plant | META+코드연결 | 17 | 12 | 5 |
| Packer | META+코드연결 | 9 | 8 | 1 |

### division별 차이

- 대상 division 14개: 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC.
- 14개 division 표시 컬럼 수 동일함. Line Master 12, Plant 12, Packer 8.
- 코드 분기 division 비교 0건. 분기 조건 판단불가 0건.

## 6. 확인 필요 항목

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | `biz:CommonData.YesOrNo` 호출 SP, 참조 테이블 | Fact Pack 에 SP 없음 |
| 2 | Find_Data 의 Plant/Packer 분기 조건 | flow.csv 에 두 경로만 있음 |
| 3 | Plant 시트 저장 경로 | 저장 SP 는 OSP 1개뿐임. Plant 시트 읽기 전용 여부 미확인 |
| 4 | Line Master 시트 메타 17행 사용 여부 | 코드 참조 0건, 폐기 후보 |
| 5 | SetSheetHeaderColumn:287 이 Plant/Packer 분기 밖인지 | grid_code.csv 시트 힌트 1만 있음 |
| 6 | SpdMain_ComboSelChange, SpdMain_ClipboardPasted, ClbOperation_SelectedIndexChanged 처리 내용 | 엔드포인트 없음 |
| 7 | clbPlantSite, clbBuilding, clbLine 데이터 출처 | Refresh* 메서드 엔드포인트 미추출 |
| 8 | RefreshOperationByBuilding:166 결과를 채우는 컨트롤 | clbOperation 으로 봄. 원문 대조 필요 |
| 9 | 필드 dtYesOrNo:54 실행 시점 | 진입점 미연결로 분류됨 |
| 10 | usrLayoutControl1(657x184) 배치 위치 | parent 없음 |
| 11 | EditButton:376 처리 내용 | GetSheetInfo 호출만 추출됨 |
| 12 | 삭제 처리 | SAVE SP 에 DELETE 문 없음 |
