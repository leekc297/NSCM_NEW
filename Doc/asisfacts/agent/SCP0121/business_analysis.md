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
