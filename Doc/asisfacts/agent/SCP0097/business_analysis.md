# SCP0097 SCP BOM(Elec) 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0097 |
| 화면 제목 | "SCP BOM(Elec)" (Designer.cs:375 Form Text 원문) |
| 도메인 | SCP Master |
| 클래스 | SCP0097_SCP_BOM_Elec |
| 업무 목적 | Division, Parent Item, Child Item 조건으로 SCP_MST_BOM_ELEC 를 조회하고 Grid 에서 고친 행을 SCP_MST_BOM_ELEC 에 저장함 |
| 범위 | 조회 1건(SCP.SCP0097_GET_SCP_BOM_ELEC), 저장 1건(SCP.SCP0097_SAVE_SCP_BOM_ELEC) |
| 범위 밖 | 삭제 전용 엔드포인트 없음. 외부 시스템 연계 없음 |
| 업무 담당 부서, 사용 주기 | 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:176 에서 시트 "SCP BOM Elec" 생성, SetSpreadInit:197 에서 메타 헤더 생성. OnShown:585 에서 NowGroupID, USER_ID 읽음 | 빈 Grid 와 13개 컬럼 헤더 표시함 |
| S2 | Division* 선택 | ClbDivision_SelectedIndexChanged 실행 | 처리 내용 확인 필요 |
| S3 | Parent Item, Child Item 입력 | txtParentID, txtChildID 여러 줄 입력 | 다건 입력 구분자 확인 필요 |
| S4 | 조회 버튼 | FindButton > Find_Data > FindData_Main. FindData_Main:289 GetCheckedListValue, :292 ChangeSheet(SpdSheet.shtMain), :307 SCP.SCP0097_GET_SCP_BOM_ELEC 호출 | SCP0097_GET_SCP_BOM_ELEC 결과를 spdMain 에 표시함 |
| S5 | Grid 셀 수정, 붙여넣기 | SpdMain_EditChange, SpdMain_Changed, SpdMain_ClipboardPasted 실행 | 변경 행 표시 방식 확인 필요 |
| S6 | 저장 버튼 | SaveButton > SaveData_Main. SaveData_Main:401 SCP.SCP0097_SAVE_SCP_BOM_ELEC 호출, :427 dtErr.Rows[0]["ERR_MESSAGE"] 읽음 | SCP_MST_BOM_ELEC MERGE 반영. FindData_Main 재조회함 |
| S7 | 편집 버튼 | EditButton:250 GetSheetInfo, :253 GetCheckedListValue 호출 | 엔드포인트 호출 없음. 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load → CreateSpread(AddSheet "SCP BOM Elec") → InitSpread(ChangeSheet 0, ChangeActiveSheet) → SetSpreadInit(SetSheetHeaderColumn, 헤더 1행) → OnShown(NowGroupID, USER_ID)
      ↓
[조회조건 입력] cboDivision → txtParentID → txtChildID
      ↓
[조회] FindButton → Find_Data → FindData_Main → SCP.SCP0097_GET_SCP_BOM_ELEC → SCP0097_GET_SCP_BOM_ELEC → spdMain 표시
      ↓
[Grid 수정] SpdMain_EditChange / SpdMain_Changed / SpdMain_ClipboardPasted
      ↓
[저장] SaveButton → SaveData_Main → SCP.SCP0097_SAVE_SCP_BOM_ELEC → SCP0097_SAVE_SCP_BOM_ELEC
      ↓
[결과 확인] ERR_MESSAGE 확인 → FindData_Main 재조회
```

저장 뒤 재조회가 저장 성공일 때만 실행되는지 확인 필요.

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | Division 은 필수 표시 라벨임 | layoutControlItem1 Text "Division*" | 화면 코드 검증 로직 확인 필요 |
| R2 | 조회 SP 가 입력 문자열을 STRING_SPLIT 으로 나눔 | SCP0097_GET_SCP_BOM_ELEC 참조 객체 REF:STRING_SPLIT | 나누는 대상 파라미터와 구분자 확인 필요 |
| R3 | 조회 SP 는 SCP_MST_BOM_ELEC 와 SCM_MST_ITEM_SN 을 읽음 | SELECT:SCP_MST_BOM_ELEC, SELECT:SCM_MST_ITEM_SN | 조인 조건 확인 필요 |
| R4 | 저장 SP 는 입력 문자열을 UF_FX_STRING_SPLIT 으로 나눠 #SPLIT_DATA 에 넣음 | REF:UF_FX_STRING_SPLIT, INSERT:#SPLIT_DATA | 파라미터 구성 확인 필요 |
| R5 | 저장 SP 는 #SCP0097_SAVE_SCP_BOM_ELEC 임시 테이블을 만들고 MERGE 로 SCP_MST_BOM_ELEC 에 반영함 | CREATE, INSERT, SELECT:#SCP0097_SAVE_SCP_BOM_ELEC, MERGE:SCP_MST_BOM_ELEC | MERGE 안 삭제 분기 유무 확인 필요 |
| R6 | 저장 SP 는 실행 로그를 남김 | EXEC:PR_SCM_SYS_LOG_BATCH, INSERT:SCM_SYS_LOG_BATCH | 로그 PROGRAM_NAME 값 확인 필요 |
| R7 | 저장 결과로 ERR_MESSAGE 컬럼 결과셋을 받음 | SaveData_Main:427 dtErr.Rows[0]["ERR_MESSAGE"] | 오류 판정 조건, 메시지 문구 확인 필요 |
| R8 | 저장 뒤 조회를 다시 실행함 | flow.csv SaveButton > SaveData_Main > FindData_Main | 실행 조건 확인 필요 |
| R9 | EditButton 은 fps 가 null 이 아니고 fps.Name == "spdMain", spdMain.ActiveSheetIndex == 0 일 때 GetSheetInfo 를 부름 | grid_code.csv EditButton:250 조건 원문 | 이후 처리 확인 필요 |
| R10 | 날짜, 버킷 규칙 | Fact Pack 에 없음 | 해당없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 임시 객체, 함수 |
|---|---|---|---|---|---|
| SCP.SCP0097_GET_SCP_BOM_ELEC | FindData_Main:307 | SCP0097_GET_SCP_BOM_ELEC | SCP_MST_BOM_ELEC, SCM_MST_ITEM_SN | 없음 | STRING_SPLIT |
| SCP.SCP0097_SAVE_SCP_BOM_ELEC | SaveData_Main:401 | SCP0097_SAVE_SCP_BOM_ELEC | #SPLIT_DATA, #SCP0097_SAVE_SCP_BOM_ELEC | SCP_MST_BOM_ELEC (MERGE), SCM_SYS_LOG_BATCH (INSERT) | UF_FX_STRING_SPLIT, PR_SCM_SYS_LOG_BATCH |

엔드포인트 2건 상태 MATCH. DB 보강 정보 없음.

## 6. division, 권한별 변형

| 항목 | 내용 |
|---|---|
| Grid division 변형 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 13개 동일함 |
| 코드 division 분기 | 0건 |
| 메타 | SCM_MST_SHEET_COLUMNS PROGRAM_ID SCP0097 13행. 필수 0, 기본 13, 선택 0 |
| 권한 메타 | TB_FX_GroupMenuAuth 4행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 권한 값 확인 필요 |
| 사용자 정보 | OnShown:585 에서 NowGroupID, USER_ID 사용함 |

## 7. 외부 인터페이스

Fact Pack 에 외부 인터페이스 없음.

## 8. 미확정, 확인 필요

| 번호 | 항목 | 확인 대상 |
|---:|---|---|
| 1 | Division 필수 검증 위치와 메시지 | FindData_Main 본문, SCP0097_GET_SCP_BOM_ELEC |
| 2 | Parent Item, Child Item 다건 입력 구분자 | txtParentID, txtChildID 값 전달 코드, STRING_SPLIT 인자 |
| 3 | 저장 대상 행 선정 기준, 파라미터 구성 | SaveData_Main 본문, UF_FX_STRING_SPLIT 인자 |
| 4 | MERGE 안 삭제 처리 유무 | SCP0097_SAVE_SCP_BOM_ELEC 본문 |
| 5 | 저장 뒤 재조회 조건 | SaveData_Main 본문 |
| 6 | 이벤트 핸들러 8개 처리 내용 (SpdMain_ActiveSheetChanged 제외) | 각 핸들러 본문 |
| 7 | EditButton 동작 | EditButton:250~253 이후 본문 |
| 8 | GetCheckedListValue 대상 컨트롤 | DefineProperty:106, EditButton:253, FindData_Main:289 |
| 9 | GET 결과 컬럼과 메타 13컬럼 일치 여부 | SCP0097_GET_SCP_BOM_ELEC 실행 결과 |
| 10 | dsdmMain 객체 정체 | 선언 위치 |
| 11 | 그룹별 C/R/U/D 값 | TB_FX_GroupMenuAuth 4행 |
| 12 | 메뉴 위치 | TB_FX_MenuItemInfo 1행 값 |
