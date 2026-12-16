# SCP0110 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0110 |
| 클래스 | SCP0110_GroupModelMapping |
| 폼 Text 원문 | "SCP0110_DemandGroupMaster" (Designer.cs:570) |
| 도메인 | SCP Master |
| 업무 목적 | 그룹 마스터(SCP_MST_ITEM_GROUP)를 관리하고 모델 목록(SCP_MST_ITEM_GROUP_DETAIL)에 그룹을 연결함 |
| 범위 | 그룹 조회·저장, 모델 목록 조회·저장 |
| 범위 밖 | FindData_Main(498)은 진입점에 연결되지 않음. 이관 대상 여부 확인 필요 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 가 DefineProperty 에서 `biz:CommonData.CommonDataList` [code=LineByOperation](152)를, InitControls 에서 `biz:CommonData.CommonDataList` [code=LookupCommon](201)을 호출함. SetChangedControl > RefreshModelList 가 `SCP.SCP0110_GET_MODEL_LIST`(219)를 호출함 | 조회조건 콤보 항목 구성, 모델 목록 조회 |
| S2 | 조회 조건 입력 후 조회 | FindButton > FindData_Main_Sub 가 `SCP.SCP0110_GET_GROUP_MASTER`(397) 다음 `SCP.SCP0110_GET_MODEL_LIST`(434)를 호출함 | spdMain(Group Name), spdSub(Model List) 표시 |
| S3 | 그룹 행 더블클릭 | SpdMain_CellDoubleClick > FindData_Sub 가 `SCP.SCP0110_GET_MODEL_LIST`(573)를 호출함 | spdSub 재조회. 넘기는 키 컬럼 확인 필요 |
| S4 | Project 팝업 버튼 클릭 | btnProject_Click 이 txtProject.Text 에 sProject 를 넣음(988) | Project 조건 채움. 팝업 화면 확인 필요 |
| S5 | Model 팝업 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 sItemId 를 넣음(1010) | Model 조건 채움. 팝업 화면 확인 필요 |
| S6 | 그리드 편집 후 저장 | SaveButton > SaveData 가 `SCP.SCP0110_SAVE_GROUP_MASTER`(733) 다음 `SCP.SCP0110_SAVE_MODEL_LIST`(884)를 호출함. 이어서 RefreshModelList(219), FindData_Main_Sub(397, 434)로 재조회함 | 그룹, 모델 목록 저장 후 재표시 |
| S7 | 편집 버튼 클릭 | EditButton 이 포커스 Spread 가 spdMain 이면 333, spdSub 이면 349 줄에서 GetSheetInfo 로 시트 정보를 얻음 | 편집 대상 시트 결정. 이후 처리 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
   1. DefineProperty    → biz:CommonData.CommonDataList [code=LineByOperation]
   2. InitControls      → biz:CommonData.CommonDataList [code=LookupCommon]
   3. SetChangedControl → RefreshModelList → SCP.SCP0110_GET_MODEL_LIST

[조회]
  FindButton → FindData_Main_Sub
   1. SCP.SCP0110_GET_GROUP_MASTER → spdMain(Group Name)
   2. SCP.SCP0110_GET_MODEL_LIST   → spdSub(Model List)

[상세 조회]
  spdMain 더블클릭 → SpdMain_CellDoubleClick → FindData_Sub
   1. SCP.SCP0110_GET_MODEL_LIST → spdSub(Model List)

[저장]
  SaveButton → SaveData
   1. SCP.SCP0110_SAVE_GROUP_MASTER
   2. SCP.SCP0110_SAVE_MODEL_LIST
   3. RefreshModelList  → SCP.SCP0110_GET_MODEL_LIST
   4. FindData_Main_Sub → SCP.SCP0110_GET_GROUP_MASTER → SCP.SCP0110_GET_MODEL_LIST
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | 조회는 그룹(`SCP0110_GET_GROUP_MASTER`) 다음 모델 목록(`SCP0110_GET_MODEL_LIST`) 순서로 호출함 | FindData_Main_Sub 397, 434 |
| R2 | 저장은 그룹(`SCP0110_SAVE_GROUP_MASTER`) 다음 모델 목록(`SCP0110_SAVE_MODEL_LIST`) 순서로 호출하고 재조회함 | SaveData 733, 884, flow.csv |
| R3 | 저장 전 dtGroupMaster 행의 CODE, NAME 을 읽음 | SaveData 674, 675 |
| R4 | 저장 전 dtModelListAll 행의 PROJECT_CODE, GROUP_ID 를 읽음 | SaveData 849, 850 |
| R5 | R3, R4 값의 검증 조건, 오류 메시지 | 확인 필요 |
| R6 | Group Name 시트 GROUP_NAME 라벨 "Group Name*", OPERATION_GROUP 라벨 "Operation Group*" 에 "*" 표시 있음. 필수 검증 연결 여부 확인 필요 | grid_effective.csv |
| R7 | `SCP0110_SAVE_GROUP_MASTER` 는 SCP_MST_ITEM_GROUP 에 SELECT, UPDATE, INSERT, DELETE 를 하고 SCP_MST_ITEM_GROUP_DETAIL 에 UPDATE 를 함. DETAIL UPDATE 조건 확인 필요 | endpoints.csv |
| R8 | `SCP0110_SAVE_MODEL_LIST` 는 SCP_MST_ITEM_GROUP_DETAIL 에 SELECT, UPDATE 만 함. INSERT, DELETE 문 없음 | endpoints.csv |
| R9 | 저장 SP 2개는 PR_SCM_SYS_LOG_BATCH 를 호출하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv |
| R10 | 저장 SP 2개는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함. 구분자 문자열 파라미터 형식 확인 필요 | endpoints.csv |
| R11 | `SCP0110_GET_MODEL_LIST` 는 STRING_SPLIT 을 참조함. 다건 입력 조건(txtProject, txtItemId) 분리 여부 확인 필요 | endpoints.csv |
| R12 | 조회조건 체크 목록 값은 GetCheckedListValue 로 CODE 를 읽음. 호출 위치 DefineProperty:151, RefreshModelList:212, InitSpread:283·284, FindData_Main_Sub:382·383, FindData_Sub:558. 대상 컨트롤 확인 필요 | Fact Pack §4-2 |
| R13 | 날짜, 버킷 규칙 없음 | Fact Pack 에 날짜 조건 없음 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 | 쓰기 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LineByOperation] | UP_FX_GetCommonDataList (코드 분기) | DefineProperty:152 | SCM_MST_LINE_SN, SCM_MST_SITE, SCM_ADM_LOOKUP_MASTER_DETAIL, STRING_SPLIT 참조 | 없음 |
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList (코드 분기) | InitControls:201 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0110_GET_GROUP_MASTER` | SCP0110_GET_GROUP_MASTER | FindData_Main_Sub:397 | SCP_MST_ITEM_GROUP | 없음 |
| `SCP.SCP0110_GET_MODEL_LIST` | SCP0110_GET_MODEL_LIST | RefreshModelList:219, FindData_Main_Sub:434, FindData_Sub:573 | SCP_MST_ITEM_GROUP_DETAIL, SCP_MST_ITEM_GROUP, SCP_MST_FINAL_ITEM, SCM_MST_PROJECT, STRING_SPLIT 참조 | 없음 |
| `SCP.SCP0110_SAVE_GROUP_MASTER` | SCP0110_SAVE_GROUP_MASTER | SaveData:733 | SCP_MST_ITEM_GROUP | SCP_MST_ITEM_GROUP(UPDATE, INSERT, DELETE), SCP_MST_ITEM_GROUP_DETAIL(UPDATE), SCM_SYS_LOG_BATCH(INSERT), PR_SCM_SYS_LOG_BATCH 호출 |
| `SCP.SCP0110_SAVE_MODEL_LIST` | SCP0110_SAVE_MODEL_LIST | SaveData:884 | SCP_MST_ITEM_GROUP_DETAIL | SCP_MST_ITEM_GROUP_DETAIL(UPDATE), SCM_SYS_LOG_BATCH(INSERT), PR_SCM_SYS_LOG_BATCH 호출 |

FindData_Main:498 의 `SCP.SCP0110_GET_GROUP_MASTER` 호출은 진입점이 없어 현행 흐름에서 뺌.

## 6. division, 권한별 변형

| 구분 | 내용 |
|---|---|
| division 분기 코드 | 0건 |
| Group Name 시트 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 5개로 같음. PRE_KEY_VALUES 숨김 |
| Model List 시트 | 14개 division 표시 컬럼 5개로 같음 |
| 메뉴 권한 | dbo.TB_FX_GroupMenuAuth 4행 있음. 그룹별 C/R/U/D 값 확인 필요 |
| 메뉴, 프로그램 등록 | dbo.TB_FX_MenuItemInfo 1행, dbo.TB_FX_ProgramInfo 1행, dbo.TB_FX_Favorite 1행 |
| 조회조건 저장 | dbo.TB_FX_SearchCondition 6행. 컬럼값 확인 필요 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 연계 없음. PR_SCM_SYS_LOG_BATCH 는 내부 로그 기록 SP 임.

## 8. 미확정, 확인 필요

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | SP 4개(`SCP0110_GET_MODEL_LIST`, `SCP0110_GET_GROUP_MASTER`, `SCP0110_SAVE_GROUP_MASTER`, `SCP0110_SAVE_MODEL_LIST`) 입력 파라미터 | SP 원문 |
| 2 | 저장 파라미터 구분자 형식(SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL) | SaveData 본문, SP 원문 |
| 3 | `SCP0110_SAVE_GROUP_MASTER` 의 DELETE 조건, SCP_MST_ITEM_GROUP_DETAIL UPDATE 조건 | SP 원문 |
| 4 | SaveData 검증 규칙, 메시지 원문 | SaveData 674~884 본문 |
| 5 | FindData_Main(498) 이관 여부 | 사용자 결정 |
| 6 | SaveButton:362 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 화면 SaveData 로 연결함. 파서 매칭 오류 여부 | 소스 대조 |
| 7 | SpdMain_CellDoubleClick 이 FindData_Sub 로 넘기는 키 컬럼 | FindData_Sub 본문 |
| 8 | btnProject, btnItemId 팝업 화면ID | btnProject_Click, btnItemId_Click 본문 |
| 9 | 콤보 소스 LineByOperation, LookupCommon 과 cboDivision, cboOperationGroup 연결 | DefineProperty, InitControls 본문 |
| 10 | 메뉴 권한 4행의 C/R/U/D 값 | TB_FX_GroupMenuAuth 조회 |
| 11 | 행 추가, 삭제 버튼 존재 여부 | FindButton, SaveButton, EditButton 외 버튼 미확인 |
