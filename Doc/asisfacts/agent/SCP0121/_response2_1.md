=== FILE: business_analysis.md ===
# SCP0121 Plan Group Master 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0121 |
| 화면명 | Plan Group Master. 메인 폼 Text 원문 확인 필요 |
| 목적 | Plan Group 마스터 등록·수정(SCP_OPMZ_PLAN_GR_M), Line별 Plan Group 지정 등록·수정·삭제(SCP_OPMZ_PLAN_GR_LINE_M)를 다룸 |
| 폼 | SCP0121_PlanGroupMaster(메인), SCP0121_PlanGroupInfoPopup(Text "Plan Group Info"), SCP0121_OwnerPopup(Text "Multi Owner Set") |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0121_PlanGroupMaster\SCP0121_PlanGroupMaster.csproj, .sln 미등록, current 로 취급함 |
| 엔드포인트 | 7개, 상태 MATCH 7개 |
| 주석 처리 호출 | 0건 |
| 범위 밖 | 메인 폼 조회조건 목록 적재 SP 미확인. 메뉴 위치 확인 필요 |

## 2. 사용자 시나리오

| No | 폼 | 행위 | 처리 | 결과 |
|---:|---|---|---|---|
| 1 | 메인 | 화면 열기 | Form_Load(.ctor:104). 엔드포인트로 이어지는 경로 없음 | 조회조건 목록 데이터 원천 확인 필요 |
| 2 | 메인 | cboDivision 변경 | ClbDivision_SelectedIndexChanged. 갱신 메서드 RefreshOperationByDivision, RefreshPlantIdByDivision, RefreshPlanGroupByDivision 와의 호출 대응 확인 필요 | 하위 목록 갱신 범위 확인 필요 |
| 3 | 메인 | clbPlant, clbBuilding, clbOperation, clbPlanGroup 변경 | ClbPlantSite_SelectedIndexChanged, ClbBuilding_SelectedIndexChanged, ClbOperation_SelectedIndexChanged, ClbPlanGroup_SelectedIndexChanged | RefreshBuildingByPlantId, RefreshLine 호출 대응 확인 필요 |
| 4 | 메인 | FindButton | FindData_PlanGroup:421 → SCP.SCP0121_GET_PLAN_GROUP_LINE | Plan Group Master 시트(ChangeSheet:403)에 결과 표시함 |
| 5 | 메인 | spdMain 붙여넣기 | SpdMain_ClipboardPasted:958. dtPlanGroup 에서 NAME 이 셀 Text 와 같은 행의 CODE 를 읽음 | Plan Group 이름이 CODE 로 바뀜 |
| 6 | 메인 | SaveButton | Save_Data:791 → SCP.SCP0121_SAVE_PLAN_GROUP_LINE → FindData_PlanGroup 재조회 | SCP_OPMZ_PLAN_GR_LINE_M INSERT, UPDATE, DELETE 반영, SCM_SYS_LOG_BATCH 로그 기록함 |
| 7 | 메인 | btnPlanGroupReg 클릭 | BtnPlanGroupReg_Click → GetSearchInfo:169 → SCP.SCP0121_GET_SEARCH_INFO | 뒤이어 Plan Group Info 팝업을 여는지 확인 필요 |
| 8 | Plan Group Info | 팝업 열림 | Form_Load(.ctor:90) → FindData:225 → SCP.SCP0121_GET_PLAN_GROUP_POPUP | PlanGroupInfoPopup 시트에 결과 표시, lblDivision 에 생성자 인자 pDiVTxt 표시함 |
| 9 | Plan Group Info | btnButtonList 저장 | btnButtonList_UsrButtonList_Click_Detected → SaveButton → SaveData:314 → SCP.SCP0121_SAVE_PLAN_GROUP_POPUP → FindData 재조회 | SCP_OPMZ_PLAN_GR_M INSERT, UPDATE, SCP_OPMZ_PLAN_GR_H 이력, SCM_SYS_LOG_BATCH 로그 기록함 |
| 10 | Plan Group Info | spdMain 더블클릭 | SpdMain_CellDoubleClick(InitEvent:164) | Multi Owner Set 팝업 여는지 확인 필요 |
| 11 | Plan Group Info | 팝업 닫기 | SCP0121_PlanGroupInfoPopup_FormClosing | 메인 재조회 여부 확인 필요 |
| 12 | Multi Owner Set | 팝업 열림 | Form_Load → CreateSpread → InitSpread → GetSpdTitle:226 → DM.DMF0000_GET_COMMON_SPREAD_TITLE, Form_Load → GetOwnerData:283 → SCP.SCP0121_GET_OWNER_DATA_POPUP | Owner Base, Owner User 시트 생성 후 사용자 목록 표시함 |
| 13 | Multi Owner Set | txtSearch 입력 후 btnButtonList 또는 FindButton | btnButtonList_UsrButtonList_Click_Detected → GetOwnerData:283 → SCP.SCP0121_GET_OWNER_DATA_POPUP | 사용자 목록 재표시함 |
| 14 | Multi Owner Set | btnRight, btnLeft, spdBase 더블클릭, spdUser 더블클릭 | btnRight_Click, btnLeft_Click, spdBase_CellDoubleClick, spdUser_CellDoubleClick. 엔드포인트 없음. SetTitleSet 420~425 셀 값 대입 | 이동 방향 원문 확인 필요 |
| 15 | Multi Owner Set | spdUser 행 끌어 옮기기 | spdUser_RowDragMove:542, USER_SELECTABLE_FLAG 컬럼 읽음 | 순서 변경 조건 확인 필요 |
| 16 | Multi Owner Set | usrButtonList1 버튼 | usrButtonList1_UsrButtonList_Click_Detected. 엔드포인트 없음 | Plan Group Info OWNER 로 넘기는지 확인 필요 |

## 3. 업무 흐름도

```
[메인 SCP0121_PlanGroupMaster]
1. Form_Load
2. 조회조건 선택: cboDivision → clbOperation, clbPlant → clbBuilding → clbLine, clbPlanGroup
   (각 SelectedIndexChanged → Refresh* 메서드, 대응 확인 필요)
3. FindButton → FindData_PlanGroup → SCP.SCP0121_GET_PLAN_GROUP_LINE → spdMain(Plan Group Master)
4. spdMain 편집, 붙여넣기(SpdMain_ClipboardPasted: NAME → CODE)
5. SaveButton → Save_Data → SCP.SCP0121_SAVE_PLAN_GROUP_LINE → FindData_PlanGroup
6. btnPlanGroupReg → BtnPlanGroupReg_Click → GetSearchInfo → SCP.SCP0121_GET_SEARCH_INFO
   → Plan Group Info 팝업 열기(확인 필요)

[Plan Group Info SCP0121_PlanGroupInfoPopup]
1. Form_Load → FindData → SCP.SCP0121_GET_PLAN_GROUP_POPUP → spdMain(PlanGroupInfoPopup)
2. spdMain 편집, SpdMain_CellDoubleClick → Multi Owner Set 열기(확인 필요)
3. btnButtonList → SaveButton → SaveData → SCP.SCP0121_SAVE_PLAN_GROUP_POPUP → FindData
4. SCP0121_PlanGroupInfoPopup_FormClosing

[Multi Owner Set SCP0121_OwnerPopup]
1. Form_Load → GetSpdTitle → DM.DMF0000_GET_COMMON_SPREAD_TITLE → Owner Base, Owner User 컬럼 생성
2. Form_Load → GetOwnerData → SCP.SCP0121_GET_OWNER_DATA_POPUP
3. txtSearch → btnButtonList → GetOwnerData
4. spdBase ↔ spdUser 이동(btnRight_Click, btnLeft_Click, 더블클릭), spdUser_RowDragMove
5. usrButtonList1 → 반환(확인 필요)
```

## 4. 업무 규칙

| No | 규칙 | 근거 |
|---:|---|---|
| 1 | SP 분기 조건은 SP 본문 미추출로 확인 필요 | endpoints.csv objects 열만 있음 |
| 2 | Plan Group Info 필수 표시 컬럼 4개: Plan Group Name*, Type*, Owner*, Valid*. 검증 위치(FE 또는 SCP0121_SAVE_PLAN_GROUP_POPUP) 확인 필요 | grid_effective.csv 라벨 원문 |
| 3 | 저장 SP 2개가 다건 값을 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 나눔. 구분 문자 확인 필요 | SCP0121_SAVE_PLAN_GROUP_LINE, SCP0121_SAVE_PLAN_GROUP_POPUP objects |
| 4 | 저장 SP 2개가 PR_SCM_SYS_LOG_BATCH 를 호출하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | 같은 출처 |
| 5 | Plan Group 마스터 저장은 INSERT, UPDATE 만 있음. DELETE 없음. VALID_YN 으로 사용 여부를 관리하는지 확인 필요 | SCP0121_SAVE_PLAN_GROUP_POPUP objects |
| 6 | Plan Group 마스터 저장 시 SCP0121_SCP_OPMZ_PLAN_GR_M_HIST 를 호출하고 SCP_OPMZ_PLAN_GR_H 에 INSERT 함 | 같은 출처 |
| 7 | Plan Group 마스터 저장 전 SCP_OPMZ_PLAN_GR_M 를 SELECT 함. 용도 확인 필요 | 같은 출처 |
| 8 | Line별 Plan Group 저장은 SCP_OPMZ_PLAN_GR_LINE_M INSERT, UPDATE, DELETE 3종을 씀. 행 상태 판정 방식 확인 필요 | SCP0121_SAVE_PLAN_GROUP_LINE objects |
| 9 | 메인 저장 후 FindData_PlanGroup, 팝업 저장 후 FindData 로 재조회함 | flow.csv |
| 10 | 메인 Grid 붙여넣기 값은 dtPlanGroup NAME 과 같으면 CODE 로 바꿈. 일치 행이 없을 때 처리 확인 필요 | meta_reads.csv SpdMain_ClipboardPasted:958 |
| 11 | 조회조건 목록은 GetCheckedListValue 로 선택 CODE 를 읽어 하위 목록을 갱신함. RefreshLine 은 다른 목록 4개 값을 읽음(225~228줄) | Fact Pack 4-2 |
| 12 | Owner 후보 조회 SP 가 TB_FX_USERGROUPAUTHEXTENTION 을 참조함. 후보 제한 조건 확인 필요 | SCP0121_GET_OWNER_DATA_POPUP objects |
| 13 | 날짜·버킷 규칙 사실 없음 | Fact Pack 전체 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 테이블 | 쓰기 테이블 | 임시 테이블, 함수, 하위 SP |
|---|---|---|---|---|---|
| DM.DMF0000_GET_COMMON_SPREAD_TITLE | DMF0000_GET_COMMON_SPREAD_TITLE | SCP0121_OwnerPopup.GetSpdTitle:226 | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | FN_GET_DIVISION_YN, STRING_SPLIT |
| SCP.SCP0121_GET_OWNER_DATA_POPUP | SCP0121_GET_OWNER_DATA_POPUP | SCP0121_OwnerPopup.GetOwnerData:283 | TB_FX_USER, SCM_MST_SSO_DEPT_INFO, SCM_MST_SSO_USER_INFO, TB_FX_USERGROUPAUTHEXTENTION | 없음 | STRING_SPLIT, UF_FX_STRING_SPLITFORIN, SPLIT(SELECT 대상으로 추출됨, 확인 필요) |
| SCP.SCP0121_GET_PLAN_GROUP_POPUP | SCP0121_GET_PLAN_GROUP_POPUP | SCP0121_PlanGroupInfoPopup.FindData:225 | SCP_OPMZ_PLAN_GR_M | 없음 | 없음 |
| SCP.SCP0121_SAVE_PLAN_GROUP_POPUP | SCP0121_SAVE_PLAN_GROUP_POPUP | SCP0121_PlanGroupInfoPopup.SaveData:314 | SCP_OPMZ_PLAN_GR_M | SCP_OPMZ_PLAN_GR_M(C, U), SCP_OPMZ_PLAN_GR_H(C), SCM_SYS_LOG_BATCH(C) | PR_SCM_SYS_LOG_BATCH, SCP0121_SCP_OPMZ_PLAN_GR_M_HIST, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| SCP.SCP0121_GET_SEARCH_INFO | SCP0121_GET_SEARCH_INFO | SCP0121_PlanGroupMaster.GetSearchInfo:169 | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 없음 | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| SCP.SCP0121_GET_PLAN_GROUP_LINE | SCP0121_GET_PLAN_GROUP_LINE | SCP0121_PlanGroupMaster.FindData_PlanGroup:421 | SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_MST_LINE_OSP, SCM_MST_SITE | 없음 | #TEMP_PLAN_GROUP_LINE, STRING_SPLIT, LINE_MASTER, DIVISION_INFO(# 없이 추출됨, 확인 필요) |
| SCP.SCP0121_SAVE_PLAN_GROUP_LINE | SCP0121_SAVE_PLAN_GROUP_LINE | SCP0121_PlanGroupMaster.Save_Data:791 | 없음 | SCP_OPMZ_PLAN_GR_LINE_M(C, U, D), SCM_SYS_LOG_BATCH(C) | PR_SCM_SYS_LOG_BATCH, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 6. division·권한별 변형

| 항목 | 내용 |
|---|---|
| Grid division 변형 | Plan Group Master 11개, PlanGroupInfoPopup 8개 컬럼이 division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 같음. 선택 컬럼 0개 |
| 코드 division 분기 | 0건. 판단불가 분기 0건 |
| Owner Base, Owner User | SCM_MST_SHEET_COLUMNS 에 SCP0121 행 없음. division 차이 확인 필요 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 버튼 권한 값 확인 필요 |
| 코드 권한 참조 | InitControls:146 에서 FoxUserInfoContext.Current.NowGroupID 읽음. 사용 목적 확인 필요 |
| Owner 후보 범위 | SCP0121_GET_OWNER_DATA_POPUP 이 TB_FX_USERGROUPAUTHEXTENTION 참조함 |

## 7. 외부 인터페이스

| 항목 | 내용 |
|---|---|
| 외부 시스템 호출 | Fact Pack 에 없음 |

## 8. 미확정·확인 필요

| No | 항목 | 근거 |
|---:|---|---|
| 1 | 메인 Form_Load 조회조건 목록 적재 SP | flow.csv 에 메인 Form_Load 경로 없음 |
| 2 | BtnPlanGroupReg_Click 이 SCP0121_GET_SEARCH_INFO 뒤 Plan Group Info 팝업을 여는지, 넘기는 인자(pDiVTxt 외) | flow.csv 는 GetSearchInfo 까지만 있음 |
| 3 | Multi Owner Set 팝업 호출 위치와 반환 형식(OWNER, OWNER_NAME 다건 연결) | PlanGroupInfoPopup.SpdMain_CellDoubleClick 후보, 호출 줄 미추출 |
| 4 | 조회조건 SelectedIndexChanged 핸들러 5개와 Refresh 메서드 5개의 대응 | GetCheckedListValue 호출 줄 184~247 |
| 5 | SP 7개 본문 분기 조건과 필수값 검증 | SP 본문 미추출 |
| 6 | Plan Group 마스터 삭제 방식(VALID_YN 여부) | SAVE_PLAN_GROUP_POPUP 에 DELETE 없음 |
| 7 | Type*(OPMZ_TGT_DIVS_CD) 콤보 코드 원천 | 메타 CELL_COMBO_DATA_TYPE 값 미추출 |
| 8 | SaveData@SaveButton:195 가 PersonalSettingPopup.SaveData 로 매칭된 건 | PlanGroupInfoPopup.SaveData(314줄)와 이름 같음. 파서 오매칭 여부 확인 필요 |
| 9 | dtPlanGroup 데이터 원천 | meta_reads.csv 에 적재 경로 없음 |
| 10 | GET_PLAN_GROUP_LINE 참조 LINE_MASTER, DIVISION_INFO 가 임시 테이블인지 | # 없이 추출됨 |
| 11 | GET_OWNER_DATA_POPUP 참조 SPLIT 이 함수 별칭인지 | SELECT 대상으로 추출됨 |

=== FILE: screen_design.md ===
# SCP0121 Plan Group Master 화면설계서

## 1. 화면 개요

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0121 |
| 명칭 | Plan Group Master. 메인 폼 Text 원문 확인 필요 |
| 메뉴 위치 | 확인 필요(TB_FX_MenuItemInfo 1행 값 미추출) |
| 폼 | SCP0121_PlanGroupMaster(메인), SCP0121_PlanGroupInfoPopup("Plan Group Info"), SCP0121_OwnerPopup("Multi Owner Set") |
| 시트 | Plan Group Master, PlanGroupInfoPopup, Owner Base, Owner User |
| Grid 구성 | META(프레임워크) + 코드 헤더 스타일 변경 |

## 2. 화면 레이아웃

### 2-1. SCP0121_PlanGroupMaster

SplitContainer 없음. 상단 usrConditionPanel1 Dock Top 65px, 하단 spdMain. 폼 높이 미추출로 상하 비율 확인 필요.

```
SCP0121_PlanGroupMaster (폼 크기 확인 필요)
+------------------------------------------------------------------+
| usrConditionPanel1  Dock Top  1093x65  HidePanel                 |
|  usrLayoutControl2  Dock Fill  1093x65                           |
|   layoutControlGroup2 1093x73                                    |
|   높이 25 항목: Division[cboDivision] 200, Plant[clbPlant] 166,  |
|     Building[clbBuilding] 166, Line[clbLine] 167, emptySpaceItem1 174 |
|   높이 28 항목: Plan Group[clbPlanGroup] 200, emptySpaceItem5 699, |
|     lciBtnPlanGroupReg[btnPlanGroupReg " Plan Group Reg."] 174   |
|   layoutControlItem5: Control, Text 미추출(clbOperation 후보)    |
+------------------------------------------------------------------+
| 조회·저장 버튼: FindButton, SaveButton 진입점. 배치 위치 확인 필요 |
+------------------------------------------------------------------+
| spdMain  parent this, Dock, Size 미추출                          |
|  spdMain_Sheet1 / 시트 Plan Group Master (11 컬럼)               |
+------------------------------------------------------------------+
usrLayoutControl1: parent 없음, Dock Fill 657x184. 배치 확인 필요
```

- 항목 좌표 미추출. 높이 25, 28 묶음은 Size 값 기준이며 줄 배치 확인 필요
- layoutControlGroup2 높이 73 이 usrConditionPanel1 높이 65 보다 큼

### 2-2. SCP0121_PlanGroupInfoPopup

SplitContainer 없음. 상 102px(16.7%) : 하 509px(83.3%), Designer 크기 기준.

```
SCP0121_PlanGroupInfoPopup "Plan Group Info"
+------------------------------------------------------------------+
| usrConditionPanel1  Dock Top  1350x102  HidePanel   16.7%        |
|  usrLayoutControl2  Dock Fill 1350x102 / Root 1320x72            |
|   layoutControlItem2[lblDivision 311x22] 317x42                  |
|   emptySpaceItem1 16x42                                          |
|   layoutControlItem3[btnButtonList 951x36] 957x42                |
+------------------------------------------------------------------+
| spdMain  Dock Fill  1350x509                        83.3%        |
|  spdMain_Sheet1 / 시트 PlanGroupInfoPopup (8 컬럼)                |
+------------------------------------------------------------------+
usrLayoutControl1: parent 없음, Dock Fill 657x184. 배치 확인 필요
```

- 항목 좌우 순서는 좌표 미추출로 확인 필요

### 2-3. SCP0121_OwnerPopup

splMain 이 유일한 SplitContainer. Orientation 미설정이며 WinForms 기본값 Vertical 로 좌/우 분할임. Designer SplitterDistance 217 / Size 509x158 기준 좌 42.6%, 우 57.4%(분할선 폭 포함).

상하 배치는 Designer 크기 기준 pnlSearch 35 / splMain 158 / pnlBottom 28 = 221px, 비율 15.8% / 71.5% / 12.7%. Dock 값은 InitControl 174~182줄에서 실행 시 지정함. 실행 시 폼 크기 850x400(InitControl:184).

```
SCP0121_OwnerPopup "Multi Owner Set"  실행 시 850x400
+------------------------------------------------------------------+
| pnlSearch  Dock Top  687x35                         15.8%        |
|  usrLabel1 "User ID(Name) :" 98x12 | txtSearch 194x21 | btnButtonList 59x25 |
+------------------------------+-----+-----------------------------+
| splMain  Dock Fill 509x158   |     |                    71.5%    |
| Panel1  42.6%                |Panel2  57.4%                      |
|  spdBase  Dock Fill 214x122  | pnlCenter  | spdUser  Dock Fill   |
|   spdBase_Sheet1             | Dock Left  |  224x122             |
|   시트 Owner Base            | 42x101     |  spdUser_Sheet1      |
|                              | pnlCenterButton 42x65 | 시트 Owner User |
|                              |  btnRight 40x26 |                  |
|                              |  btnLeft  40x26 |                  |
+------------------------------+------------+----------------------+
| pnlBottom  Dock Bottom  509x28                      12.7%        |
|  usrButtonList2 Dock Left 188x28 Visible false | usrButtonList1 Dock Right 118x28 |
+------------------------------------------------------------------+
```

| 분할 | 식 | 출처 |
|---|---|---|
| Designer | SplitterDistance 217 | OwnerPopup.Designer.cs:295 |
| 실행 시 1 | this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth)) | InitControl:188 |
| 실행 시 2 | this.Width / iSplitter - ((pnlCenter.Width + splMain.SplitterWidth) / 2) | InitControl:189 |
| 크기 변경 | this.Width / 2 - iWidth2 | ResetWidth:256 |

- iSplitter 값, 188줄과 189줄 선택 조건 확인 필요

## 3. 컨트롤 명세

| 폼 | 컨트롤명 | 타입 | 라벨(props Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| 메인 | usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel, Dock Top | 해당 없음 | 없음 | 조회조건 영역 |
| 메인 | usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 조회조건 배치 |
| 메인 | usrLayoutControl1 | UsrLayoutControl | 미추출 | Dock Fill, parent 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| 메인 | cboDivision | UsrCombo | 확인 필요(LayoutControlItem 이름 Division, Text 미추출) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbDivision_SelectedIndexChanged | Wijmo ComboBox |
| 메인 | clbPlant | UsrCheckedList2 | "Plant" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbPlantSite_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | clbBuilding | UsrCheckedList2 | "Building" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbBuilding_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | clbOperation | UsrCheckedList2 | 확인 필요(props 잘림) | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbOperation_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | clbLine | UsrCheckedList2 | "Line" | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| 메인 | clbPlanGroup | UsrCheckedList2 | "Plan Group" | 확인 필요 | 확인 필요 | SelectedIndexChanged → ClbPlanGroup_SelectedIndexChanged | Wijmo MultiSelect |
| 메인 | btnPlanGroupReg | UsrButton | " Plan Group Reg." | 120x24 | 해당 없음 | Click → BtnPlanGroupReg_Click | Button |
| 메인 | spdMain | FpSpread | 없음 | 미추출 | 해당 없음 | CellClick → spdMain_CellClick, CellDoubleClick → SpdMain_CellDoubleClick, ClipboardPasted → SpdMain_ClipboardPasted | Wijmo FlexGrid |
| 메인 | spdMain_Sheet1 | SheetView | 시트 Plan Group Master(AddSheet:279) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| 메인 | imageList1 | ImageList | 없음 | 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| Plan Group Info | usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel, Dock Top 1350x102 | 해당 없음 | 없음 | 상단 영역 |
| Plan Group Info | usrLayoutControl2 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill | 해당 없음 | 없음 | 상단 배치 |
| Plan Group Info | usrLayoutControl1 | UsrLayoutControl | 미추출 | Dock Fill, parent 없음 | 해당 없음 | 없음 | 사용 여부 확인 필요 |
| Plan Group Info | lblDivision | Label | pDiVTxt(생성자 인자, .ctor:86) | 메인이 넘긴 값 | 해당 없음 | 없음 | 읽기 전용 텍스트 |
| Plan Group Info | btnButtonList | UsrButtonList | 버튼 구성 확인 필요 | 951x36 | 해당 없음 | UsrButtonList_Click_Detected → btnButtonList_UsrButtonList_Click_Detected | 버튼 영역 |
| Plan Group Info | spdMain | FpSpread | 없음 | Dock Fill 1350x509 | 해당 없음 | CellDoubleClick → SpdMain_CellDoubleClick | Wijmo FlexGrid |
| Plan Group Info | spdMain_Sheet1 | SheetView | 시트 PlanGroupInfoPopup(AddSheet:141) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| Plan Group Info | 폼 this | Form | "Plan Group Info" | 없음 | 해당 없음 | Load → Form_Load, FormClosing → SCP0121_PlanGroupInfoPopup_FormClosing | 팝업 |
| Multi Owner Set | usrLabel1 | UsrLabel | "User ID(Name) :" | 98x12 | 해당 없음 | 없음 | 라벨 |
| Multi Owner Set | txtSearch | UsrTextBox | 없음 | 194x21 | 확인 필요 | 없음 | Wijmo InputMask 또는 input |
| Multi Owner Set | btnButtonList | UsrButtonList | 버튼 구성 확인 필요 | 59x25 | 해당 없음 | UsrButtonList_Click_Detected → btnButtonList_UsrButtonList_Click_Detected | 버튼 영역 |
| Multi Owner Set | spdBase | FpSpread | 없음 | Dock Fill | 해당 없음 | CellDoubleClick → spdBase_CellDoubleClick | Wijmo FlexGrid |
| Multi Owner Set | spdBase_Sheet1 | SheetView | 시트 Owner Base(AddSheet:152) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| Multi Owner Set | spdUser | FpSpread | 없음 | Dock Fill | 해당 없음 | RowDragMove → spdUser_RowDragMove, CellDoubleClick → spdUser_CellDoubleClick, ButtonClicked → spdUser_ButtonClicked | Wijmo FlexGrid |
| Multi Owner Set | spdUser_Sheet1 | SheetView | 시트 Owner User(AddSheet:155) | 없음 | 해당 없음 | 없음 | FlexGrid 컬럼 정의 |
| Multi Owner Set | btnRight | Button | 미추출 | 40x26 | 해당 없음 | Click → btnRight_Click | Button |
| Multi Owner Set | btnLeft | Button | 미추출 | 40x26 | 해당 없음 | Click → btnLeft_Click | Button |
| Multi Owner Set | usrButtonList1 | UsrButtonList | 버튼 구성 확인 필요 | Dock Right 118x28 | 해당 없음 | UsrButtonList_Click_Detected → usrButtonList1_UsrButtonList_Click_Detected | 하단 버튼 영역 |
| Multi Owner Set | usrButtonList2 | UsrButtonList | 없음 | Dock Left 188x28, Visible false | 해당 없음 | 없음 | 구현 제외 후보 |
| Multi Owner Set | splMain | SplitContainer | 없음 | SplitterDistance 217 | 해당 없음 | 없음 | 좌우 분할 레이아웃 |
| Multi Owner Set | 폼 this | Form | "Multi Owner Set" | 850x400 | 해당 없음 | Load → Form_Load, SizeChanged → TitleSetForm_SizeChanged | 팝업 |

## 4. 그리드 명세

타입, 편집 가능 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 미추출로 확인 필요. 표시 순서는 메타 SORT_ORDER_NO 미추출로 확인 필요하며 아래는 COLUMN_NAME 알파벳 순임.

### 4-1. Plan Group Master (메인 spdMain_Sheet1)

메타 생성 SetSheetHeaderColumnSCP@SetSpreadInit:306. 코드 변경 Designer 566~569 헤더 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced.

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | DIVISION_ID | Div. | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 2 | FACTORY_ID | BLD ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 3 | FACTORY_NAME | BLD Name | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 4 | LINE_ID | Line ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 5 | LINE_NAME | Line Name | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 6 | OPERATION_ID | Operation ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 7 | OPMZ_PLAN_GR_ID | Plan Group | 확인 필요. 붙여넣기 NAME → CODE 변환 대상 후보 | META | 14개 division 기본 표시 | 확인 필요 |
| 8 | OPMZ_PLAN_GR_ITEM_ID | Model | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 9 | PLANT_ID | Plant | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 10 | PRE_PLAN_GR_ID | Pre_Plan Group | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 11 | PRE_PLAN_GR_ITEM_ID | Pre_Model | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |

### 4-2. PlanGroupInfoPopup (Plan Group Info spdMain_Sheet1)

메타 생성 SetSheetHeaderColumn@InitSpread:155. 코드 변경 Designer 269~272 헤더 스타일만 있음.

| No | 컬럼 | 헤더 | 타입 | 출처 | division별 표시 | 편집 |
|---:|---|---|---|---|---|---|
| 1 | CREATED_BY | Create User | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 2 | OPMZ_PLAN_GR_DESC | Desc. | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 3 | OPMZ_PLAN_GR_ID | Plan Group ID | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 4 | OPMZ_PLAN_GR_NAME | Plan Group Name* | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 5 | OPMZ_TGT_DIVS_CD | Type* | 확인 필요. 콤보 코드 원천 미확인 | META | 14개 division 기본 표시 | 확인 필요 |
| 6 | OWNER | Owner* | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 7 | OWNER_NAME | Owner Name | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |
| 8 | VALID_YN | Valid* | 확인 필요 | META | 14개 division 기본 표시 | 확인 필요 |

### 4-3. Owner Base, Owner User (Multi Owner Set)

| 항목 | 내용 |
|---|---|
| 컬럼 생성 | CreateSheetHeaderColumn@InitSpread:169, GetSpdTitle 결과(DM.DMF0000_GET_COMMON_SPREAD_TITLE) 사용 |
| 메타 행 | SCM_MST_SHEET_COLUMNS 에 SCP0121 행 없음. 조회 PROGRAM_ID 확인 필요 |
| 코드 참조 컬럼 | UserID, UserName, DEPT_NAME_KO, SORT_ORDER_NO, USER_SELECTABLE_FLAG, USER_NAME_EN(SetTitleSet 420~425), SUB_TOTAL_FLAG(521줄) |

## 5. 액션 명세

| 폼 | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| 메인 | this Load | Form_Load | 초기화(.ctor:104) | 없음 | 조회조건 적재 원천 확인 필요 |
| 메인 | FindButton | 없음(프레임워크 버튼) | FindData_PlanGroup:421 | SCP.SCP0121_GET_PLAN_GROUP_LINE | Plan Group Master 시트 표시 |
| 메인 | SaveButton | 없음(프레임워크 버튼) | Save_Data:791 → FindData_PlanGroup | SCP.SCP0121_SAVE_PLAN_GROUP_LINE → SCP.SCP0121_GET_PLAN_GROUP_LINE | 저장 후 재조회 |
| 메인 | cboDivision SelectedIndexChanged | ClbDivision_SelectedIndexChanged | 하위 목록 갱신, 대응 메서드 확인 필요 | 없음 | 목록 갱신 범위 확인 필요 |
| 메인 | clbOperation SelectedIndexChanged | ClbOperation_SelectedIndexChanged | 대응 메서드 확인 필요 | 없음 | 확인 필요 |
| 메인 | clbPlant SelectedIndexChanged | ClbPlantSite_SelectedIndexChanged | RefreshBuildingByPlantId 대응 확인 필요 | 없음 | 확인 필요 |
| 메인 | clbBuilding SelectedIndexChanged | ClbBuilding_SelectedIndexChanged | 대응 메서드 확인 필요 | 없음 | 확인 필요 |
| 메인 | clbPlanGroup SelectedIndexChanged | ClbPlanGroup_SelectedIndexChanged | 대응 메서드 확인 필요 | 없음 | 확인 필요 |
| 메인 | btnPlanGroupReg Click | BtnPlanGroupReg_Click | GetSearchInfo:169 | SCP.SCP0121_GET_SEARCH_INFO | Plan Group Info 팝업 열기 여부 확인 필요 |
| 메인 | spdMain CellClick | spdMain_CellClick | 추출 없음 | 없음 | 확인 필요 |
| 메인 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | 추출 없음 | 없음 | 확인 필요 |
| 메인 | spdMain ClipboardPasted | SpdMain_ClipboardPasted | dtPlanGroup NAME → CODE 변환(958줄) | 없음 | 셀 값 CODE 로 바뀜 |
| Plan Group Info | this Load | Form_Load | FindData:225 | SCP.SCP0121_GET_PLAN_GROUP_POPUP | PlanGroupInfoPopup 시트 표시 |
| Plan Group Info | btnButtonList | btnButtonList_UsrButtonList_Click_Detected | SaveButton → SaveData:314 → FindData | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP → SCP.SCP0121_GET_PLAN_GROUP_POPUP | 저장 후 재조회 |
| Plan Group Info | spdMain CellDoubleClick | SpdMain_CellDoubleClick | Multi Owner Set 열기 후보 | 없음 | 확인 필요 |
| Plan Group Info | this FormClosing | SCP0121_PlanGroupInfoPopup_FormClosing | 추출 없음 | 없음 | 메인 재조회 여부 확인 필요 |
| Multi Owner Set | this Load | Form_Load | CreateSpread → InitSpread → GetSpdTitle:226, GetOwnerData:283 | DM.DMF0000_GET_COMMON_SPREAD_TITLE, SCP.SCP0121_GET_OWNER_DATA_POPUP | Owner Base, Owner User 컬럼 생성, 목록 표시 |
| Multi Owner Set | FindButton | 없음(버튼 ID) | GetOwnerData:283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | 목록 재표시 |
| Multi Owner Set | btnButtonList | btnButtonList_UsrButtonList_Click_Detected | GetOwnerData:283 | SCP.SCP0121_GET_OWNER_DATA_POPUP | 목록 재표시 |
| Multi Owner Set | this SizeChanged | TitleSetForm_SizeChanged | 추출 없음. ResetWidth:256 호출 여부 확인 필요 | 없음 | splMain 분할 재계산 여부 확인 필요 |
| Multi Owner Set | spdBase CellDoubleClick | spdBase_CellDoubleClick | 추출 없음 | 없음 | 행 이동 여부 확인 필요 |
| Multi Owner Set | spdUser CellDoubleClick | spdUser_CellDoubleClick | 추출 없음 | 없음 | 행 이동 여부 확인 필요 |
| Multi Owner Set | spdUser RowDragMove | spdUser_RowDragMove | USER_SELECTABLE_FLAG 읽음(542줄) | 없음 | 순서 변경 조건 확인 필요 |
| Multi Owner Set | spdUser ButtonClicked | spdUser_ButtonClicked | SUB_TOTAL_FLAG 읽음(521줄) | 없음 | 확인 필요 |
| Multi Owner Set | btnRight Click | btnRight_Click | SetTitleSet 420~425 셀 대입 후보 | 없음 | 이동 방향 확인 필요 |
| Multi Owner Set | btnLeft Click | btnLeft_Click | 추출 없음 | 없음 | 이동 방향 확인 필요 |
| Multi Owner Set | usrButtonList1 | usrButtonList1_UsrButtonList_Click_Detected | 추출 없음 | 없음 | Plan Group Info OWNER 반환 여부 확인 필요 |

## 6. 검증·메시지

| No | 대상 | 내용 |
|---:|---|---|
| 1 | PlanGroupInfoPopup 헤더 * 4개 | Plan Group Name*, Type*, Owner*, Valid*. 검증 코드 위치 확인 필요 |
| 2 | SpdMain_ClipboardPasted | dtPlanGroup 에 NAME 일치 행이 없을 때 FirstOrDefault 결과 처리 확인 필요 |
| 3 | 메시지 원문 | Fact Pack 에 메시지 문자열 없음. 조회 0건, 저장 성공, 저장 오류 메시지 원문 확인 필요 |

## 7. 권한 (C/R/U/D)

| 구분 | 사실 |
|---|---|
| C | SCP_OPMZ_PLAN_GR_M(SCP0121_SAVE_PLAN_GROUP_POPUP), SCP_OPMZ_PLAN_GR_LINE_M(SCP0121_SAVE_PLAN_GROUP_LINE) |
| R | GET SP 5개 |
| U | SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_GR_LINE_M |
| D | SCP_OPMZ_PLAN_GR_LINE_M 만 있음 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 버튼 권한 값 확인 필요 |
| 코드 참조 | InitControls:146 NowGroupID. 사용 목적 확인 필요 |

## 8. To-Be 전환 메모

| No | AS-IS | To-Be 전환 대상 |
|---:|---|---|
| 1 | FpSpread AddSheet + SCM_MST_SHEET_COLUMNS 메타 | Wijmo FlexGrid, 메타 조회로 컬럼 생성함 |
| 2 | UsrCheckedList2 5개 | Wijmo MultiSelect. 상하위 연동은 Refresh 메서드 대응 확인 후 정함 |
| 3 | SpdMain_ClipboardPasted NAME → CODE | FlexGrid 붙여넣기 이벤트에서 같은 변환 구현함 |
| 4 | spdUser_RowDragMove | FlexGrid 행 끌기 허용 설정, USER_SELECTABLE_FLAG 조건 구현함 |
| 5 | splMain SplitContainer | 좌우 분할 레이아웃 42.6% : 57.4%, 실행 시 식은 iSplitter 확인 후 정함 |
| 6 | STRING_SPLIT(DMF0000_GET_COMMON_SPREAD_TITLE, SCP0121_GET_OWNER_DATA_POPUP, SCP0121_GET_PLAN_GROUP_LINE) | Oracle 19c 에 없는 함수. 대체 구현 대상임 |
| 7 | #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO, #TEMP_PLAN_GROUP_LINE | MSSQL 임시 테이블. Oracle GTT 또는 WITH 절 전환 대상임 |
| 8 | UF_FX_STRING_SPLITFORIN, FN_GET_DIVISION_YN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | Oracle 쪽 함수 존재 여부 확인 필요 |
| 9 | PR_SCM_SYS_LOG_BATCH, SCP0121_SCP_OPMZ_PLAN_GR_M_HIST | Oracle 하위 SP 전환 여부 확인 필요 |
| 10 | usrButtonList2 Visible false | 구현 제외 후보 |

## 9. 미확정

| No | 항목 |
|---:|---|
| 1 | 메인 폼 Text, cboDivision, clbOperation 라벨 원문(props.csv 1,397자 잘림) |
| 2 | 메인 spdMain Dock, Size, 상하 비율 |
| 3 | 조회조건 항목 좌표, 줄 배치 |
| 4 | btnButtonList, usrButtonList1 버튼 구성 |
| 5 | Grid 컬럼 타입, 편집 가능 여부, 표시 순서 |
| 6 | Owner Base, Owner User 컬럼 정의 |
| 7 | 팝업 여는 위치(BtnPlanGroupReg_Click, SpdMain_CellDoubleClick)와 반환 값 |
| 8 | 메시지 원문 |

=== FILE: unit_test.md ===
# SCP0121 Plan Group Master 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0121-001 | 초기화 | 메뉴 권한 있는 계정 로그인 | SCP0121 메인 열기 | 없음 | cboDivision, clbPlant, clbBuilding, clbOperation, clbLine, clbPlanGroup, btnPlanGroupReg, spdMain 표시함. 조회조건 목록 적재 원천 확인 필요 | Form_Load(SCP0121_PlanGroupMaster .ctor:104) |
| TC-SCP0121-002 | 초기화 | 메인 열림 | btnPlanGroupReg 클릭해 Plan Group Info 열기(열림 경로 확인 필요) | cboDivision 값 1개 | lblDivision 에 pDiVTxt 표시, spdMain 에 SCP_OPMZ_PLAN_GR_M 조회 결과 표시함 | Form_Load(SCP0121_PlanGroupInfoPopup .ctor:90), SCP.SCP0121_GET_PLAN_GROUP_POPUP, SP SCP0121_GET_PLAN_GROUP_POPUP |
| TC-SCP0121-003 | 초기화 | Plan Group Info 열림 | Multi Owner Set 열기(호출 위치 확인 필요) | 없음 | 폼 850x400, spdBase, spdUser 에 Owner Base, Owner User 시트 생성, 컬럼은 DMF0000 결과로 만듦. 사용자 목록 표시함 | Form_Load(SCP0121_OwnerPopup), DM.DMF0000_GET_COMMON_SPREAD_TITLE, SP DMF0000_GET_COMMON_SPREAD_TITLE, SCP.SCP0121_GET_OWNER_DATA_POPUP |
| TC-SCP0121-004 | 초기화 | Multi Owner Set 열림 | 폼 크기 변경 | 폭 850 → 1000 | spdBase, spdUser 영역 폭 재계산 여부 확인함. ResetWidth:256 식 this.Width / 2 - iWidth2 와 비교함 | TitleSetForm_SizeChanged |
| TC-SCP0121-005 | 조회 | 메인 열림 | cboDivision, clbPlant, clbBuilding, clbOperation, clbLine, clbPlanGroup 선택 후 FindButton | Division 81, 나머지 목록 1개 이상 선택 | Plan Group Master 시트에 SCP_OPMZ_PLAN_GR_LINE_M 결과 표시함 | SCP.SCP0121_GET_PLAN_GROUP_LINE, SP SCP0121_GET_PLAN_GROUP_LINE, FindData_PlanGroup:421 |
| TC-SCP0121-006 | 조회 | 메인 열림 | 결과 없는 조건으로 FindButton | 데이터 없는 clbPlanGroup 값 | spdMain 0행 표시함. 메시지 원문 확인 필요 | SCP.SCP0121_GET_PLAN_GROUP_LINE |
| TC-SCP0121-007 | 조회 | SP 오류 유발 환경 | FindButton | SP 오류 응답 | 오류 메시지 표시, spdMain 기존 값 처리 확인 필요 | SCP.SCP0121_GET_PLAN_GROUP_LINE |
| TC-SCP0121-008 | 조회 | Multi Owner Set 열림 | txtSearch 입력 후 FindButton | 사용자 ID 일부 문자열 | spdBase 에 조건 맞는 사용자 표시함 | SCP.SCP0121_GET_OWNER_DATA_POPUP, SP SCP0121_GET_OWNER_DATA_POPUP, GetOwnerData:283 |
| TC-SCP0121-009 | 조회 | Multi Owner Set 열림 | txtSearch 입력 후 btnButtonList 클릭 | 사용자 이름 문자열 | spdBase 목록 재표시함 | btnButtonList_UsrButtonList_Click_Detected(SCP0121_OwnerPopup), SCP.SCP0121_GET_OWNER_DATA_POPUP |
| TC-SCP0121-010 | 조회 | Multi Owner Set 열림 | 없는 사용자로 btnButtonList 클릭 | 존재하지 않는 ID | spdBase 0행 표시함. 메시지 원문 확인 필요 | SCP.SCP0121_GET_OWNER_DATA_POPUP |
| TC-SCP0121-011 | 조회 | 메인 열림, cboDivision 선택 | btnPlanGroupReg 클릭 | Division 81 | SCP0121_GET_SEARCH_INFO 호출함. Plan Group Info 열림 여부 확인 필요 | BtnPlanGroupReg_Click, SCP.SCP0121_GET_SEARCH_INFO, SP SCP0121_GET_SEARCH_INFO |
| TC-SCP0121-012 | 저장 | TC-005 조회 완료 | spdMain 행 추가, Plan Group 지정 후 SaveButton | OPMZ_PLAN_GR_ID 1건 | SCP_OPMZ_PLAN_GR_LINE_M INSERT, SCM_SYS_LOG_BATCH 로그 기록, Plan Group Master 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE, SP SCP0121_SAVE_PLAN_GROUP_LINE, Save_Data:791 |
| TC-SCP0121-013 | 저장 | TC-005 조회 완료 | 기존 행 OPMZ_PLAN_GR_ID 변경 후 SaveButton | 다른 Plan Group 값 | SCP_OPMZ_PLAN_GR_LINE_M UPDATE 후 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-014 | 저장 | TC-005 조회 완료 | spdMain 행 삭제 후 SaveButton(삭제 조작 방식 확인 필요) | 1행 | SCP_OPMZ_PLAN_GR_LINE_M DELETE 후 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-015 | 저장 | SP 오류 유발 환경 | SaveButton | SP 오류 응답 | 오류 메시지 표시, 재조회 여부 확인 필요 | SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-016 | 저장 | Plan Group Info 열림 | spdMain 신규 행 입력 후 btnButtonList 저장 | Plan Group Name*, Type*, Owner*, Valid* 값 입력 | SCP_OPMZ_PLAN_GR_M INSERT, SCP_OPMZ_PLAN_GR_H 이력, SCM_SYS_LOG_BATCH 로그 기록 후 재조회함 | btnButtonList_UsrButtonList_Click_Detected(SCP0121_PlanGroupInfoPopup), SCP.SCP0121_SAVE_PLAN_GROUP_POPUP, SP SCP0121_SAVE_PLAN_GROUP_POPUP |
| TC-SCP0121-017 | 저장 | Plan Group Info 조회 완료 | 기존 행 OPMZ_PLAN_GR_DESC 변경 후 btnButtonList 저장 | Desc. 변경 | SCP_OPMZ_PLAN_GR_M UPDATE, SCP_OPMZ_PLAN_GR_H 이력 후 SCP.SCP0121_GET_PLAN_GROUP_POPUP 재조회함 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP, SCP.SCP0121_GET_PLAN_GROUP_POPUP |
| TC-SCP0121-018 | 저장 | Plan Group Info 열림 | Plan Group Name* 비우고 btnButtonList 저장 | OPMZ_PLAN_GR_NAME 빈 값 | 저장 차단 여부와 메시지 원문 확인 필요 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP, PlanGroupInfoPopup |
| TC-SCP0121-019 | 저장 | SP 오류 유발 환경 | btnButtonList 저장 | SP 오류 응답 | 오류 메시지 표시함. 메시지 원문 확인 필요 | SCP.SCP0121_SAVE_PLAN_GROUP_POPUP |
| TC-SCP0121-020 | 이벤트 | 메인 열림 | cboDivision 값 변경 | 81 → EE | clbOperation, clbPlant, clbPlanGroup 목록 갱신 여부 확인함 | ClbDivision_SelectedIndexChanged |
| TC-SCP0121-021 | 이벤트 | 메인 열림 | clbOperation 선택 변경 | Operation 1개 | clbLine 목록 갱신 여부 확인함 | ClbOperation_SelectedIndexChanged |
| TC-SCP0121-022 | 이벤트 | 메인 열림 | clbPlant 선택 변경 | Plant 1개 | clbBuilding 목록 갱신 여부 확인함 | ClbPlantSite_SelectedIndexChanged |
| TC-SCP0121-023 | 이벤트 | 메인 열림 | clbBuilding 선택 변경 | Building 1개 | clbLine 목록 갱신 여부 확인함 | ClbBuilding_SelectedIndexChanged |
| TC-SCP0121-024 | 이벤트 | 메인 열림 | clbPlanGroup 선택 변경 | Plan Group 1개 | 연동 동작 확인 필요 | ClbPlanGroup_SelectedIndexChanged |
| TC-SCP0121-025 | 이벤트 | TC-005 조회 완료 | spdMain 셀 클릭 | Plan Group 셀 | 동작 확인 필요 | spdMain_CellClick |
| TC-SCP0121-026 | 이벤트 | TC-005 조회 완료 | 메인 spdMain 셀 더블클릭 | Plan Group 셀 | 동작 확인 필요 | SpdMain_CellDoubleClick(SCP0121_PlanGroupMaster InitEvent:321) |
| TC-SCP0121-027 | 이벤트 | TC-005 조회 완료, dtPlanGroup 적재 | Plan Group 이름 복사 후 spdMain Plan Group 셀에 붙여넣기 | dtPlanGroup NAME 과 같은 문자열 | 셀 값이 dtPlanGroup CODE 로 바뀜 | SpdMain_ClipboardPasted:958 |
| TC-SCP0121-028 | 이벤트 | TC-005 조회 완료 | dtPlanGroup 에 없는 이름 붙여넣기 | 없는 문자열 | 처리 결과 확인 필요(FirstOrDefault 결과 없음) | SpdMain_ClipboardPasted |
| TC-SCP0121-029 | 이벤트 | Plan Group Info 조회 완료 | spdMain Owner* 셀 더블클릭 | OWNER 셀 | Multi Owner Set 열림 여부 확인함 | SpdMain_CellDoubleClick(SCP0121_PlanGroupInfoPopup InitEvent:164) |
| TC-SCP0121-030 | 이벤트 | Plan Group Info 열림 | 팝업 닫기 | 없음 | 메인 Plan Group Master 재조회 여부 확인함 | SCP0121_PlanGroupInfoPopup_FormClosing |
| TC-SCP0121-031 | 이벤트 | TC-008 조회 완료 | spdBase 행 더블클릭 | 사용자 1행 | spdUser 로 행 이동 여부 확인함 | spdBase_CellDoubleClick |
| TC-SCP0121-032 | 이벤트 | spdUser 1행 이상 | spdUser 행 더블클릭 | 사용자 1행 | spdBase 로 행 이동 여부 확인함 | spdUser_CellDoubleClick |
| TC-SCP0121-033 | 이벤트 | spdBase 행 선택 | btnRight 클릭 | 사용자 1행 | 이동 방향 확인, spdUser 에 UserID, UserName, DEPT_NAME_KO, SORT_ORDER_NO, USER_SELECTABLE_FLAG, USER_NAME_EN 값 대입 여부 확인함 | btnRight_Click, SetTitleSet 420~425 |
| TC-SCP0121-034 | 이벤트 | spdUser 행 선택 | btnLeft 클릭 | 사용자 1행 | 이동 방향 확인함 | btnLeft_Click |
| TC-SCP0121-035 | 이벤트 | spdUser 2행 이상 | spdUser 행 끌어 순서 변경 | USER_SELECTABLE_FLAG 값 다른 2행 | USER_SELECTABLE_FLAG 값에 따른 이동 허용 조건 확인함 | spdUser_RowDragMove:542 |
| TC-SCP0121-036 | 이벤트 | spdUser 1행 이상 | spdUser 버튼 셀 클릭 | SUB_TOTAL_FLAG 컬럼 | Owner User 시트에 SUB_TOTAL_FLAG 컬럼 존재 여부, 동작 확인함 | spdUser_ButtonClicked:521 |
| TC-SCP0121-037 | 이벤트 | spdUser 1행 이상 | usrButtonList1 버튼 클릭 | 선택 사용자 2명 | Plan Group Info OWNER, OWNER_NAME 반환 여부와 다건 연결 형식 확인함 | usrButtonList1_UsrButtonList_Click_Detected |
| TC-SCP0121-038 | 그리드 | division 81 계정 | 메인 열기 | 없음 | spdMain 컬럼 11개 표시: DIVISION_ID(Div.), FACTORY_ID(BLD ID), FACTORY_NAME(BLD Name), LINE_ID(Line ID), LINE_NAME(Line Name), OPERATION_ID(Operation ID), OPMZ_PLAN_GR_ID(Plan Group), OPMZ_PLAN_GR_ITEM_ID(Model), PLANT_ID(Plant), PRE_PLAN_GR_ID(Pre_Plan Group), PRE_PLAN_GR_ITEM_ID(Pre_Model). 헤더 NoteIndicatorColor Red | Plan Group Master, SetSheetHeaderColumnSCP@SetSpreadInit:306 |
| TC-SCP0121-039 | 그리드 | division 81 계정 | Plan Group Info 열기 | 없음 | spdMain 컬럼 8개 표시: CREATED_BY(Create User), OPMZ_PLAN_GR_DESC(Desc.), OPMZ_PLAN_GR_ID(Plan Group ID), OPMZ_PLAN_GR_NAME(Plan Group Name*), OPMZ_TGT_DIVS_CD(Type*), OWNER(Owner*), OWNER_NAME(Owner Name), VALID_YN(Valid*) | PlanGroupInfoPopup, SetSheetHeaderColumn@InitSpread:155 |
| TC-SCP0121-040 | 그리드 | Multi Owner Set 열림 | spdBase, spdUser 헤더 확인 | 없음 | 컬럼 목록을 DMF0000 결과와 대조함. SCP0121 메타 행 없음, PROGRAM_ID 확인 필요 | Owner Base, Owner User, DM.DMF0000_GET_COMMON_SPREAD_TITLE |
| TC-SCP0121-041 | division | division 14개 계정 준비 | division 별로 메인 열기 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 에서 spdMain 컬럼 11개 같음 | Plan Group Master, grid_effective.csv |
| TC-SCP0121-042 | division | division 14개 계정 준비 | division 별로 Plan Group Info 열기 | division 14개 | 14개 division 에서 spdMain 컬럼 8개 같음 | PlanGroupInfoPopup, grid_effective.csv |
| TC-SCP0121-043 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 | 그룹별로 메인 열어 FindButton, SaveButton 사용 | 그룹 3개 | 그룹별 버튼 활성 상태를 메타 값과 대조함. 메타 값 확인 필요 | TB_FX_GroupMenuAuth, SCP.SCP0121_SAVE_PLAN_GROUP_LINE |
| TC-SCP0121-044 | 권한 | 그룹 다른 계정 2개 | 메인 열기 | NowGroupID 값 2개 | NowGroupID 값에 따른 화면 차이 확인함 | Form_Load(SCP0121_PlanGroupMaster), InitControls:146 |
| TC-SCP0121-045 | 권한 | TB_FX_USERGROUPAUTHEXTENTION 데이터 있는 계정 | Multi Owner Set 에서 btnButtonList 조회 | 빈 txtSearch | spdBase 후보 사용자 범위를 TB_FX_USERGROUPAUTHEXTENTION 와 대조함 | SCP.SCP0121_GET_OWNER_DATA_POPUP, SP SCP0121_GET_OWNER_DATA_POPUP |
