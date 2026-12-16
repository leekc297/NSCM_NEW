# SCP0002 Line Master 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0002 |
| 클래스 | SCP0002_LineMaster |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0002_LineMaster\SCP0002_LineMaster.csproj |
| 조회 대상 | Plant 탭은 SCM_MST_LINE_SN 기준 라인 조회, Packer 탭은 SCM_MST_LINE_OSP 조회 |
| 저장 대상 | SCM_MST_LINE_OSP 1개 테이블. 이력 SCM_MST_LINE_OSP_H 기록 |
| 범위 포함 | 조회 조건 연쇄 갱신, Plant 탭 조회, Packer 탭 조회, Packer 행 추가, Packer 저장, 저장 뒤 재조회 |
| 범위 제외 | Line Master 시트. 메타 17행만 있고 코드 미참조 |
| 주석 처리 호출 | 0건 |
| 업무 목적 원문 | Fact Pack 에 업무 설명 없음. 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load → InitControls:146 에서 `biz:CommonData.YesOrNo` 를 cboValid 에 바인딩함. InitControls → SetChangedControl → RefreshOperationByBuilding:166 에서 `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] 호출함 | Plant 탭 활성(InitSpread:271~272). 조회 조건 목록 채움 |
| S2 | Division 변경 | ClbDivision_SelectedIndexChanged → SetChangedControl → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` 재호출. 결과 반영 컨트롤 확인 필요 |
| S3 | Plant Site 변경 | ClbPlantSite_SelectedIndexChanged → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` 재호출 |
| S4 | Building 변경 | ClbBuilding_SelectedIndexChanged → RefreshOperationByBuilding | `biz:CommonData.CommonDataList` 재호출 |
| S5 | Operation 변경 | ClbOperation_SelectedIndexChanged | 엔드포인트 호출 0건. 처리 내용 확인 필요 |
| S6 | 탭 전환 | SpdMain_ActiveSheetChanged. 시트명 "Plant" 면 ChangeSheet/ChangeActiveSheet(Plant), "Packer" 면 ChangeSheet/ChangeActiveSheet(Packer) 실행함. SetChangedControl → RefreshOperationByBuilding 호출함 | 활성 시트 전환. `biz:CommonData.CommonDataList` 재호출 |
| S7 | Plant 탭 조회 | FindButton → Find_Data → FindData_Plant:468 → `SCP.SCP0002_GET_LINE_MASTER` | Plant 시트 결과 표시 |
| S8 | Packer 탭 조회 | FindButton → Find_Data → Find_Packer:544 → `SCP.SCP0002_GET_LINE_MASTER_OSP` | Packer 시트 결과 표시 |
| S9 | Packer 행 추가 | Insert_Row:607. siMain 잠금 아님, 활성 시트 Packer 일 때 SCM_SITE_ID 셀을 콤보(dtPlantRowIns)로 바꿈 | 새 행 SCM_SITE_ID 콤보 선택. 행 추가 버튼 이름 확인 필요 |
| S10 | 그리드 콤보 선택 | SpdMain_ComboSelChange | 처리 내용 확인 필요 |
| S11 | 그리드 붙여넣기 | SpdMain_ClipboardPasted | 처리 내용 확인 필요 |
| S12 | 저장 | SaveButton → Save_Data:674 → `SCP.SCP0002_SAVE_LINE_MASTER_OSP` → Find_Data 재호출 | SCM_MST_LINE_OSP 반영, 재조회 결과 표시 |
| S13 | 편집 | EditButton:376. spdMain.ActiveSheetIndex 가 0 이 아닐 때 GetSheetInfo 호출 | 이후 처리 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → InitControls: cboValid ← biz:CommonData.YesOrNo
  → SetChangedControl → RefreshOperationByBuilding ← biz:CommonData.CommonDataList [code=LocationGroupByCapa]
  → InitSpread: Plant 탭 활성

[조회 조건 선택] cboDivision → clbPlantSite → clbBuilding → clbOperation → clbLine, cboValid
  (Refresh* 메서드 이름 기준 순서. 호출 순서 원문 확인 필요)

[탭 전환] SpdMain_ActiveSheetChanged → Plant / Packer 전환 → CommonDataList 재호출

[조회] FindButton → Find_Data
  → Plant 탭: FindData_Plant → SCP.SCP0002_GET_LINE_MASTER
  → Packer 탭: Find_Packer → SCP.SCP0002_GET_LINE_MASTER_OSP
  (Find_Data 분기 조건 확인 필요)

[편집] Packer 탭 행 추가(Insert_Row) → 셀 수정 → 붙여넣기(SpdMain_ClipboardPasted)

[저장] SaveButton → Save_Data → SCP.SCP0002_SAVE_LINE_MASTER_OSP → Find_Data 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R1 | 화면 시작 활성 시트는 Plant 임 | InitSpread:271~272 |
| R2 | sheetName 이 "Plant" 면 ChangeSheet(0), InitSheet(0). 그 외는 ChangeSheet(1), InitSheet(1) 임 | SetSpreadInit:279~285 |
| R3 | 메타 헤더 1행 생성함. SetSheetHeaderColumn(siMain, 1) | SetSpreadInit:287 |
| R4 | 탭 전환 분기는 ActiveSheet.SheetName 값 "Plant", "Packer" 2개임 | SpdMain_ActiveSheetChanged:312~323 |
| R5 | 행 추가 조건은 siMain != null, siMain.IsLock(siMain.SheetName) == false, 활성 시트 "Packer" 임 | Insert_Row:607 |
| R6 | Packer 새 행 SCM_SITE_ID 콤보는 CODE, NAME 컬럼 사용함 | Insert_Row:598~599 |
| R7 | 탭 전환 시 조회 조건 목록은 CODE, NAME 컬럼으로 바꿈 | SetChangedControl_Osp:245~246 |
| R8 | 조회 조건 체크 값은 CODE 컬럼 읽음 | GetCheckedListValue 173, 181, 189~192, 210~211 |
| R9 | 저장 SP 는 SCP0002_SAVE_LINE_MASTER_OSP 1개임. Plant 탭 저장 SP 없음 | endpoints.csv Save_Data:674 |
| R10 | 저장 SP 가 SCM_MST_LINE_OSP 를 UPDATE, INSERT 하고 SCM_MST_LINE_OSP_H 에 이력 INSERT 함 | endpoints.csv |
| R11 | 저장 SP 가 PR_SCM_SYS_LOG_BATCH 를 호출해 SCM_SYS_LOG_BATCH 에 로그 INSERT 함 | endpoints.csv |
| R12 | 저장 SP 에 DELETE 문 없음. 행 삭제 처리 방식 확인 필요 | endpoints.csv |
| R13 | 저장 뒤 Find_Data 재호출함 | flow.csv SaveButton 경로 |
| R14 | EditButton 은 spdMain != null 이고 ActiveSheetIndex != 0 일 때 GetSheetInfo 호출함 | EditButton:376 |
| R15 | 그리드 필수 판정은 USER_SELECTABLE_FLAG='N' 임. 메타 시트 3개 선택 컬럼 0건 | grid_rule 규칙 |
| R16 | SP 내부 분기 조건, 조회 조건 필수값, 입력값 검증, 날짜 및 버킷 규칙은 Fact Pack 에 없음 | 확인 필요 |

## 5. 데이터 흐름 표

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 핸들러, 버튼 |
|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | 확인 필요 | 확인 필요 | 없음 | Form_Load → InitControls:146, 필드 dtYesOrNo:54 |
| `biz:CommonData.CommonDataList` [code=LocationGroupByCapa] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_OPERATION_SN. REF STRING_SPLIT | 없음 | Form_Load, ClbDivision_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged, ClbBuilding_SelectedIndexChanged, SpdMain_ActiveSheetChanged |
| `SCP.SCP0002_GET_LINE_MASTER` | SCP0002_GET_LINE_MASTER | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_MST_FACTORY_SN, SCM_MST_OPERATION_SN, SCM_MST_DIVISION. REF FN_GET_DIVISION_NAME, FN_GET_SCM_SITE_DESCRIPTION, STRING_SPLIT | 없음 | FindButton → FindData_Plant:468, SaveButton 뒤 재조회 |
| `SCP.SCP0002_GET_LINE_MASTER_OSP` | SCP0002_GET_LINE_MASTER_OSP | SCM_MST_LINE_OSP, SCM_MST_SITE. REF STRING_SPLIT | 없음 | FindButton → Find_Packer:544, SaveButton 뒤 재조회 |
| `SCP.SCP0002_SAVE_LINE_MASTER_OSP` | SCP0002_SAVE_LINE_MASTER_OSP | REF SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | UPDATE SCM_MST_LINE_OSP, INSERT SCM_MST_LINE_OSP, INSERT SCM_MST_LINE_OSP_H, INSERT SCM_SYS_LOG_BATCH (EXEC PR_SCM_SYS_LOG_BATCH) | SaveButton → Save_Data:674 |

## 6. division, 권한별 변형

| 구분 | 사실 |
|---|---|
| 대상 division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| 표시 컬럼 수 | 14개 division 동일함. Line Master 12, Plant 12, Packer 8 |
| 코드 분기 | division 변수 비교 0건 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행. C/R/U/D 값 미추출, 확인 필요 |
| 메뉴 등록 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 사용자 저장값 | TB_FX_SearchCondition 98행, SCM_MST_TITLESET_USER 12행, TB_FX_Favorite 7행 |

## 7. 외부 인터페이스

Fact Pack 추출 0건.

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| Q1 | `biz:CommonData.YesOrNo` SP, 참조 테이블 | endpoints.csv SP 빈칸 |
| Q2 | Find_Data 의 FindData_Plant, Find_Packer 분기 조건 | flow.csv 경로 2개만 있음 |
| Q3 | Plant 탭 편집, 저장 가능 여부 | 저장 SP OSP 1개 |
| Q4 | Packer 행 삭제 처리 | 저장 SP DELETE 0건 |
| Q5 | RefreshOperationByBuilding:166 결과 반영 컨트롤 | 원문 대조 필요 |
| Q6 | clbPlantSite, clbBuilding, clbLine 목록 데이터 출처 | Refresh* 메서드 엔드포인트 미추출 |
| Q7 | ClbOperation_SelectedIndexChanged, SpdMain_ComboSelChange, SpdMain_ClipboardPasted 처리 내용 | 엔드포인트 0건 |
| Q8 | 필드 dtYesOrNo:54 실행 시점 | 진입점 미연결 |
| Q9 | EditButton:376 이후 처리 | GetSheetInfo 호출만 추출 |
| Q10 | Line Master 메타 17행 폐기 여부 | 코드 참조 0건 |
| Q11 | SP 내부 분기, 필수값, 검증 규칙 | SP 본문 미추출 |
| Q12 | 업무 목적 원문 | Fact Pack 에 없음 |
