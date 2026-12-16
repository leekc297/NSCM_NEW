=== FILE: business_analysis.md ===
# SCP0023 Outsourcing Capacity 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0023 |
| 화면명 | Outsourcing Capacity (Designer.cs:427 this.Text) |
| 도메인 | SCP, Master |
| 대상 데이터 | SCP_MST_OUTSOURCING_CAPA 조회, 저장 |
| 저장 이력 | SCP_MST_OUTSOURCING_CAPA_H, SCM_SYS_LOG_BATCH |
| 업무 목적 | 외주 Capacity 마스터 관리. 업무 정의 원문 없음, 현업 확인 필요 |
| 범위 | 조회 1건, 저장 1건, 조회조건 Plant Site 목록 1건 |
| 범위 밖 | GetSpdTitle(.cs:158) 진입점 미연결로 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls > SetChangedControl 이 `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] 호출함 | Plant Site 목록 표시함 |
| 2 | Division 변경 | CboDivision_SelectedIndexChanged > SetChangedControl 이 `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] 다시 호출함 | 선택한 Division 기준 Plant Site 목록으로 바뀜 |
| 3 | Model 버튼 클릭 | BtnItemId_Click 이 txtItemId.Text 에 sItemId 를 넣음 (.cs:215) | Model 입력칸 채워짐. 팝업 화면ID 확인 필요 |
| 4 | 조회 | FindButton > FindData_Main 이 `SCP.SCP0023_GET_OUTSOURCING_CAPA` 호출함 | 시트 Outsourcing Capacity 에 결과 표시함 |
| 5 | Grid 값 수정 | SpdMain_EditChange, SpdMain_EditModeOff, SpdMain_Changed 발생함 | 서버 호출 없음. 본문 처리 확인 필요 |
| 6 | 저장 | SaveButton > SaveData 가 `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` 호출 뒤 FindData_Main 으로 `SCP.SCP0023_GET_OUTSOURCING_CAPA` 재조회함 | 저장 결과 재표시함 |

## 3. 업무 흐름도

```
[화면 로드] Form_Load
  > InitControls > SetChangedControl
  > biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP]
  > clbPlantSite 목록 채움

[Division 변경] CboDivision_SelectedIndexChanged
  > SetChangedControl
  > biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP]
  > clbPlantSite 목록 다시 채움

[조회] FindButton > FindData_Main
  > SCP.SCP0023_GET_OUTSOURCING_CAPA (SP SCP0023_GET_OUTSOURCING_CAPA)
  > spdMain 시트 Outsourcing Capacity 표시

[저장] SaveButton > SaveData
  > SCP.SCP0023_SAVE_OUTSOURCING_CAPA (SP SCP0023_SAVE_OUTSOURCING_CAPA)
  > FindData_Main > SCP.SCP0023_GET_OUTSOURCING_CAPA 재조회
```

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| 1 | Division 필수 표시 있음 | props.csv Division Text "Division*" (Designer.cs:302) | 필수 검증 코드 확인 필요 |
| 2 | Plant Site 목록은 Division 기준으로 받음 | SetChangedControl:326 GetCheckedListValue, code=PlantSiteByDivisionOSP | 확인함 |
| 3 | 조회 파라미터에 clbPlantSite 체크값 사용함 | FindData_Main:343, FindData_Main:344 GetCheckedListValue (CODE) | 343, 344 각 줄의 파라미터명 확인 필요 |
| 4 | txtNickName 조회 파라미터 전달 여부 | FindData_Main 추출 결과에 없음 | 확인 필요 |
| 5 | Daily Capacity 필수 표시 있음 | SCM_MST_SHEET_COLUMNS daily_capa_qty 라벨 "Daily Capacity*" | 필수 검증 위치 확인 필요 |
| 6 | 저장 뒤 재조회함 | flow.csv SaveButton > SaveData > FindData_Main | 확인함 |
| 7 | 저장은 MERGE 방식임 | SCP0023_SAVE_OUTSOURCING_CAPA MERGE:SCP_MST_OUTSOURCING_CAPA | MERGE 키 컬럼 확인 필요 |
| 8 | 저장 시 이력 남김 | EXEC:PR_SCP_MST_OUTSOURCING_CAPA_HIST, INSERT:SCP_MST_OUTSOURCING_CAPA_H | 이력 적재 조건 확인 필요 |
| 9 | 저장 시 배치 로그 남김 | EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, INSERT:SCM_SYS_LOG_BATCH | 로그 항목 확인 필요 |
| 10 | 저장 파라미터는 구분자 문자열 분해 사용함 | REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL | 구분자, 파라미터 구성 확인 필요 |
| 11 | 조회 SP 는 임시 테이블 2개 사용함 | INSERT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0023_PLANT | 피벗 기준 컬럼 확인 필요 |
| 12 | SP 분기 조건 | Fact Pack 에 SP 본문 없음 | 확인 필요 |
| 13 | 날짜, 버킷 규칙 | Fact Pack 에 없음 | 해당 사실 없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | SetChangedControl:328 | UP_FX_GetCommonDataList 코드 분기 | SCM_MST_SITE | 없음 |
| `SCP.SCP0023_GET_OUTSOURCING_CAPA` | FindData_Main:365 | SCP0023_GET_OUTSOURCING_CAPA | SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OUTSOURCING_CAPA | #TBLDYNAMICPIVOT_SCP0023_NICKITEM, #TBLDYNAMICPIVOT_SCP0023_PLANT (임시) |
| `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` | SaveData:296 | SCP0023_SAVE_OUTSOURCING_CAPA | 확인 필요 | SCP_MST_OUTSOURCING_CAPA (MERGE), SCP_MST_OUTSOURCING_CAPA_H, SCM_SYS_LOG_BATCH |

- SAVE 하위 호출 SP 2개: PR_SCP_MST_OUTSOURCING_CAPA_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN
- STRING_SPLIT 참조 2곳: UP_FX_GetCommonDataList, SCP0023_GET_OUTSOURCING_CAPA. Oracle 전환 대상임
- `biz:CommonData.CommonDataList` [code=SpreadTitle] 는 GetSpdTitle(.cs:158) 진입점 미연결로 표에서 뺌
- FoxQuery 미등록 호출 0건, 주석 처리 호출 0건

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| Grid division 변형 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 13컬럼 동일함 |
| 코드 division 분기 | 없음 |
| 권한 | TB_FX_GroupMenuAuth SCP0023 13행. 그룹별 C/R/U/D 값 확인 필요 |
| 조회조건 저장값 | TB_FX_SearchCondition 26행. 이관 여부 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 사실 없음

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | SCP0023_GET_OUTSOURCING_CAPA, SCP0023_SAVE_OUTSOURCING_CAPA 파라미터, 분기 조건 | SP 본문 미추출 |
| 2 | Fact Pack 4-2 에서 SaveButton:256 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 화면 SaveData(.cs:296) | 파서 이름 충돌 여부 확인 필요 |
| 3 | GetSpdTitle(.cs:158) 호출 경로 | flow.csv unreached |
| 4 | EditButton(.cs:245) 동작 | 엔드포인트 없음 |
| 5 | txtNickName 조회 반영 여부 | FindData_Main 추출 결과 |
| 6 | Model 팝업 화면ID | BtnItemId_Click (.cs:215) |
| 7 | SCM_ADM_LOOKUP_MASTER_DETAIL 1행, SCM_ADM_LOOKUP_MASTER_DETAIL_H 15행 내용 | DB 메타 |
| 8 | 업무 목적 정의 | 현업 확인 필요 |

=== FILE: screen_design.md ===
# SCP0023 Outsourcing Capacity 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0023 |
| 화면명 | Outsourcing Capacity |
| 클래스 | SCP0023_OutsourcingCapacity |
| 메뉴 위치 | 확인 필요 (TB_FX_MenuItemInfo 1행) |
| 프로그램 정보 | TB_FX_ProgramInfo 1행 |
| 화면 유형 | 조회조건 1행 + 단일 Grid |

## 2. 화면 레이아웃

- SplitContainer 없음. 분할은 Dock Top, Dock Fill 2개 영역임
- 높이 기준 602 (48 + 554). 조회조건 8%, Grid 92%
- 조회조건 항목 좌우 순서는 Location 미추출. 아래 순서는 controls.csv 선언 줄 순서이며 화면 순서 확인 필요

```
SCP0023 Form  Text "Outsourcing Capacity"
├─ usrConditionPanel1   Dock Top, 1084 x 48 (8%), HidePanel           [조회조건]
│   └─ usrLayoutControl2   Dock Fill, 1084 x 48
│       └─ layoutControlGroup2   1084 x 49 (parent 미추출)
│           ├─ Division             199 x 29 : cboDivision    144 x 20
│           ├─ layoutControlItem7   222 x 29 : clbPlantSite   163 x 21
│           ├─ emptySpaceItem1      226 x 29 : 여백
│           ├─ lblItemId            177 x 29 : txtItemId      136 x 21
│           ├─ layoutControlItem4    43 x 29 : btnItemId       39 x 25   [팝업 호출]
│           └─ layoutControlItem13  197 x 29 : txtNickName    131 x 25
├─ spdMain              Dock Fill, 1084 x 554 (92%)                   [그리드]
│   └─ spdMain_Sheet1   시트 Outsourcing Capacity
└─ usrButton1           75 x 23, parent 없음 (배치 확인 필요)

[버튼] FindButton, SaveButton, EditButton 은 공통 툴바 메서드. 툴바 위치 확인 필요
[팝업] btnItemId 클릭 시 Model 팝업. 팝업 화면ID 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨 (props.csv Text) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| cboDivision | UsrCombo | "Division*" | 확인 필요 | Y (라벨 *) | SelectedIndexChanged : CboDivision_SelectedIndexChanged | Wijmo ComboBox |
| clbPlantSite | UsrCheckedList | "Plant Site" | Form_Load 시 목록 채움 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | "Model" | 없음 | 확인 필요 | 없음 (BtnItemId_Click 이 값 채움) | 다건 입력 텍스트 |
| btnItemId | UsrButton | 없음 | 없음 | 해당없음 | Click : BtnItemId_Click | 팝업 버튼 |
| txtNickName | TextBox | "Nick Name" | 없음 | 확인 필요 | 없음 | Input |
| spdMain | FpSpread | 없음 | 시트 1개 | 해당없음 | EditModeOff : SpdMain_EditModeOff, EditChange : SpdMain_EditChange | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 없음 | 시트명 Outsourcing Capacity | 해당없음 | dsdmMain Changed : SpdMain_Changed | FlexGrid 데이터 |
| usrButton1 | UsrButton | 없음 | 없음 | 해당없음 | 없음 | 용도 확인 필요 |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 없음 | 해당없음 | 없음 | 여백 |
| this (Form) | Form | "Outsourcing Capacity" | 없음 | 해당없음 | Load : Form_Load | 화면 컨테이너 |

## 4. 그리드 명세

### 시트 Outsourcing Capacity

- 구성 방식 META(프레임워크), 출처 SCM_MST_SHEET_COLUMNS 13행 (PROGRAM_ID SCP0023)
- 생성 순서 CreateSpread:142 AddSheet → InitSpread:165 InitSheet → InitSpread:167 SetSheetHeaderColumn (헤더 1행)
- 헤더 스타일 Designer.cs:393~396 HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General
- 컬럼 순서는 필드명 정렬임. 화면 순서, 폭, 타입은 메타 원문(COLUMN_WIDTH, CELL_CONTROL_OBJECT_TYPE_CODE) 확인 필요

| 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---|---|---|---|---|---|
| capa_order | Daily Capacity Order | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| created_by | Created By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| creation_date | Creation Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| daily_capa_qty | Daily Capacity* | 확인 필요 | META | 14개 division 기본 | 확인 필요 (라벨 *) |
| division_id | Division | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| item_id | Model | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| last_update_date | Last Update Date | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| last_updated_by | Last Updated By | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| nick_name | Nick Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| scm_site_id | Plant Site Code | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| valid_yn | valid_yn | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| vendor_code | Vendor Code | 확인 필요 | META | 14개 division 기본 | 확인 필요 |
| vendor_name | Vendor Name | 확인 필요 | META | 14개 division 기본 | 확인 필요 |

- HARDCODED 컬럼 0개, 코드 숨김 0개

## 5. 액션 명세

| 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|
| 화면 로드 | Form_Load | InitControls > SetChangedControl | `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | clbPlantSite 목록 |
| cboDivision 변경 | CboDivision_SelectedIndexChanged | SetChangedControl | `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | clbPlantSite 목록 갱신 |
| btnItemId 클릭 | BtnItemId_Click | Model 팝업, sItemId 반환 | 없음 | txtItemId.Text (.cs:215) |
| 조회 | FindButton | FindData_Main | `SCP.SCP0023_GET_OUTSOURCING_CAPA` | spdMain 시트 Outsourcing Capacity |
| 저장 | SaveButton | SaveData > FindData_Main | `SCP.SCP0023_SAVE_OUTSOURCING_CAPA`, `SCP.SCP0023_GET_OUTSOURCING_CAPA` | 저장 뒤 spdMain 재조회 |
| 편집 | EditButton | GetSheetInfo (.cs:245) | 없음 | 동작 확인 필요 |
| 셀 편집 종료 | SpdMain_EditModeOff | 본문 미추출 | 없음 | 확인 필요 |
| 셀 값 입력 | SpdMain_EditChange | 본문 미추출 | 없음 | 확인 필요 |
| 데이터 변경 | SpdMain_Changed (dsdmMain Changed) | 본문 미추출 | 없음 | 확인 필요 |

## 6. 검증·메시지

| 대상 | 규칙 | 메시지 원문 |
|---|---|---|
| cboDivision | 라벨 "Division*" 필수 표시 | 미추출, 확인 필요 |
| daily_capa_qty | 라벨 "Daily Capacity*" 필수 표시 | 미추출, 확인 필요 |
| 저장, 조회 오류 | SP 오류 처리 | 미추출, 확인 필요 |

## 7. 권한 (C/R/U/D)

| 근거 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0023 13행. 그룹별 값 확인 필요 |
| 코드 버튼 | FindButton, SaveButton, EditButton 추출됨. 행 추가, 삭제 버튼 추출 없음 |

## 8. To-Be 전환 메모

| AS-IS | TO-BE |
|---|---|
| FpSpread spdMain, SetSheetHeaderColumn 메타 생성 | Wijmo FlexGrid, 컬럼 메타 조회(SCM_MST_SHEET_COLUMNS 이관분) |
| UsrCheckedList clbPlantSite | Wijmo MultiSelect, 체크 CODE 목록 전달 |
| UsrMultiLineEditor txtItemId | 다건 입력 텍스트 + Model 팝업 |
| usrConditionPanel1 HidePanel | 접기 가능 조회조건 패널 |
| STRING_SPLIT (UP_FX_GetCommonDataList, SCP0023_GET_OUTSOURCING_CAPA) | Oracle 분해 방식으로 변경. MSSQL 키워드 잔존 금지 |
| #TBLDYNAMICPIVOT_SCP0023_NICKITEM, #TBLDYNAMICPIVOT_SCP0023_PLANT 임시 테이블 | Oracle GTT 또는 WITH 절로 변경 |
| SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 문자열 배열 저장 | 행 단위 저장 파라미터 구성 확인 필요 |
| MERGE SCP_MST_OUTSOURCING_CAPA | Oracle MERGE 문법으로 변경 |
| 저장 뒤 FindData_Main 재조회 | 저장 성공 뒤 조회 API 재호출 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 조회조건 항목 좌우 순서, layoutControlGroup2 연결 |
| 2 | usrButton1 배치, 용도 |
| 3 | Grid 컬럼 순서, 폭, 타입, 편집 가능 컬럼 |
| 4 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed 본문 |
| 5 | EditButton 동작 |
| 6 | Model 팝업 화면ID |
| 7 | txtNickName 조회 반영 여부 |
| 8 | cboDivision 초기값, 콤보 데이터 출처 |
| 9 | AddSheet 인자 1, 1, 35 의미 (CreateSpread:142) |

=== FILE: unit_test.md ===
# SCP0023 Outsourcing Capacity 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0023-001 | 초기화 | 로그인, SCP0023 메뉴 권한 있음 | 화면 열기 | 없음 | clbPlantSite 에 PlantSiteByDivisionOSP 목록 표시함. spdMain 에 시트 Outsourcing Capacity 헤더 1행 생성함 | Form_Load, `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] |
| TC-SCP0023-002 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | Division 81 → EE | clbPlantSite 목록이 EE 기준으로 바뀜 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0023-003 | 이벤트 | TC-001 완료 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택한 Model 값 들어감. 팝업 화면ID 확인 필요 | BtnItemId_Click |
| TC-SCP0023-004 | 조회 | cboDivision 선택, clbPlantSite 1건 이상 체크 | 조회 버튼 클릭 | Division 81, Plant Site 체크 1건 | spdMain 에 SCP_MST_OUTSOURCING_CAPA 결과 표시함 | FindButton, `SCP.SCP0023_GET_OUTSOURCING_CAPA`, SCP0023_GET_OUTSOURCING_CAPA |
| TC-SCP0023-005 | 조회 | TC-004 조건 | txtItemId 에 Model 입력 뒤 조회 | Model 1건 | 입력 Model 행만 표시함 | FindButton, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-006 | 조회 | TC-004 조건 | txtNickName 입력 뒤 조회 | Nick Name 1건 | 결과 필터 반영 여부를 AS-IS 실행 결과와 대조함. 반영 여부 확인 필요 | FindData_Main, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-007 | 조회 | 데이터 없는 조건 준비 | 조회 버튼 클릭 | 데이터 없는 Model | spdMain 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-008 | 조회 | SP 오류 유도 환경 | 조회 버튼 클릭 | 오류 유도 파라미터 | 오류 메시지 표시함. 메시지 원문 확인 필요 | SCP0023_GET_OUTSOURCING_CAPA |
| TC-SCP0023-009 | 조회 | TC-001 완료 | cboDivision 미선택 상태로 조회 | Division 빈값 | 필수 검증 메시지 표시함. 메시지 원문 확인 필요 | FindButton, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-010 | 그리드 | TC-004 완료 | spdMain 헤더 확인 | 없음 | 13컬럼 표시함: Daily Capacity Order, Created By, Creation Date, Daily Capacity*, Division, Model, Last Update Date, Last Updated By, Nick Name, Plant Site Code, valid_yn, Vendor Code, Vendor Name | 시트 Outsourcing Capacity, SCM_MST_SHEET_COLUMNS |
| TC-SCP0023-011 | division | Division 81, EE 사용자 각 1명 | cboDivision 81, EE 각각 조회 | Division 81, EE | 두 division 표시 컬럼 13개 동일함 | 시트 Outsourcing Capacity, grid_effective.csv |
| TC-SCP0023-012 | 이벤트 | TC-004 완료 | spdMain daily_capa_qty 셀 값 입력 | 100 | SpdMain_EditChange 호출됨. 처리 결과를 AS-IS 와 대조함. 본문 확인 필요 | SpdMain_EditChange |
| TC-SCP0023-013 | 이벤트 | TC-012 진행 중 | 셀 편집 종료 (Enter) | 100 | SpdMain_EditModeOff 호출됨. 처리 결과를 AS-IS 와 대조함. 본문 확인 필요 | SpdMain_EditModeOff |
| TC-SCP0023-014 | 이벤트 | TC-013 완료 | 변경 행 상태 확인 | 없음 | SpdMain_Changed 호출됨. 변경 행 표시를 AS-IS 와 대조함. 본문 확인 필요 | SpdMain_Changed |
| TC-SCP0023-015 | 저장 | TC-013 완료 | 저장 버튼 클릭 | daily_capa_qty 100 | SCP_MST_OUTSOURCING_CAPA 반영됨. 저장 뒤 spdMain 재조회되어 100 표시함 | SaveButton, `SCP.SCP0023_SAVE_OUTSOURCING_CAPA`, SCP0023_SAVE_OUTSOURCING_CAPA, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-016 | 저장 | TC-015 완료 | DB 조회 | 저장한 Model, Plant Site | SCP_MST_OUTSOURCING_CAPA_H 1행 이상, SCM_SYS_LOG_BATCH 1행 이상 추가됨 | SCP0023_SAVE_OUTSOURCING_CAPA |
| TC-SCP0023-017 | 저장 | TC-004 완료, 변경 행 0건 | 저장 버튼 클릭 | 없음 | 처리 결과를 AS-IS 와 대조함. 안내 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` |
| TC-SCP0023-018 | 저장 | daily_capa_qty 빈값 입력 | 저장 버튼 클릭 | daily_capa_qty 빈값 | 필수 검증 메시지 표시함. 검증 위치, 메시지 원문 확인 필요 | `SCP.SCP0023_SAVE_OUTSOURCING_CAPA`, 시트 Outsourcing Capacity |
| TC-SCP0023-019 | 저장 | SP 오류 유도 환경 | 저장 버튼 클릭 | 오류 유도 값 | 오류 메시지 표시함. SCP_MST_OUTSOURCING_CAPA 반영 없음 | SCP0023_SAVE_OUTSOURCING_CAPA |
| TC-SCP0023-020 | 권한 | TB_FX_GroupMenuAuth SCP0023 그룹 사용자 | 화면 열기, 조회, 저장 | 그룹별 사용자 | 조회, 저장 가능 여부가 TB_FX_GroupMenuAuth 13행 값과 일치함. 그룹별 값 확인 필요 | FindButton, SaveButton |

## 제외 항목

| 항목 | 사유 |
|---|---|
| GetSpdTitle, `biz:CommonData.CommonDataList` [code=SpreadTitle] | 진입점 미연결 (flow.csv unreached). 호출 경로 확인 뒤 추가함 |
| EditButton | 엔드포인트 없음. 동작 확인 뒤 추가함 |
| 주석 처리 호출 | 0건 |
