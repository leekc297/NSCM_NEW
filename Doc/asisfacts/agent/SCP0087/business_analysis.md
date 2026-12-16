# SCP0087 MDM Class Master 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0087 |
| 화면명 | MDM Class Master (designer.cs:294 `this.Text`) |
| 클래스 | SCP0087_MDMClassMaster |
| 도메인 | SCP Master |
| 대상 테이블 | SCM_MST_ITEM_CLASS_M, SCM_MST_ITEM_CLASS_SN, SCM_SYS_LOG_BATCH |
| 범위 | Class 목록 조회, 행 수정 저장, 저장 로그 기록, 저장 뒤 재조회 |
| 업무 목적 | SCM_MST_ITEM_CLASS_M 의 CLASS_ID별 ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 관리 대상임. 현업 업무 정의는 확인 필요 |
| 제외 | 행 추가, 행 삭제 호출 추출 없음. 기능 존재 여부 확인 필요 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오

| 순번 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 실행 | Form_Load → InitControls:113 → `biz:CommonData.YesOrNo` 호출함 | cboUseFlag 에 YesOrNo 코드 바인딩됨 |
| 2 | 화면 실행 | CreateSpread:118 AddSheet, InitSpread:129 SetSheetHeaderColumn 실행함 | spdMain 에 시트 MDM Class Master 생성, 헤더 2행, 메타 23컬럼 구성됨. CreateSpread 호출 위치 확인 필요 |
| 3 | 조회조건 입력 뒤 조회 버튼 클릭 | FindButton → FindData_Main:216 → `SCP.SCP0087_GET_MDM_CLASS_MASTER` 호출함 | SP SCP0087_GET_MDM_CLASS_MASTER 결과가 spdMain 에 표시됨. 조회조건 전달 여부 확인 필요 |
| 4 | 그리드 값 수정 뒤 저장 버튼 클릭 | SaveButton → SaveData_Main:330 → `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] → `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` 호출함 | SP SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET 가 저장함 |
| 5 | 저장 결과 확인 | SaveData_Main:335 result_code 판정, 343/345 err_code, err_message 읽음 | 오류 코드, 오류 메시지 표시됨. 표시 문구 확인 필요 |
| 6 | 저장 로그 | SaveData_Main → SCM_SYS_LOG_BATCH:395 → `SCP.PR_SCM_SYS_LOG_BATCH` 호출함 | SCM_SYS_LOG_BATCH 에 1행 기록됨 |
| 7 | 저장 뒤 재조회 | SaveData_Main → FindData_Main:216 → `SCP.SCP0087_GET_MDM_CLASS_MASTER` 호출함 | spdMain 갱신됨 |
| 8 | 편집 버튼 클릭 | EditButton:159 GetSheetInfo 호출함 | 엔드포인트 호출 없음. 동작 범위 확인 필요 |

## 3. 업무 흐름도

```
[화면 실행]
  Form_Load
    → InitControls:113 → biz:CommonData.YesOrNo → cboUseFlag 바인딩
    → CreateSpread:118 AddSheet(MDM Class Master) → InitSpread:129 SetSheetHeaderColumn(헤더 2행)

[조회]
  FindButton → FindData_Main
    → ChangeSheet(MDM Class Master) :201
    → SCP.SCP0087_GET_MDM_CLASS_MASTER :216
    → spdMain 표시

[저장]
  SaveButton → SaveData_Main
    → 행 값 수집 :298~305 (CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG, USER_ID, PROGRAM_ID, DEBUG_MODE)
    → biz:AppService.GeneralRunProcedureCustomTable [procedure=SaveMDMClassMaster] :330
    → SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster (SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET)
    → result_code 판정 :335 → 실패 시 err_code :343, err_message :345
    → SCM_SYS_LOG_BATCH :395 → SCP.PR_SCM_SYS_LOG_BATCH
    → FindData_Main :216 → SCP.SCP0087_GET_MDM_CLASS_MASTER 재조회
```

- 저장 단계 안 세 호출(저장 SP, 로그, 재조회)의 실행 순서는 줄 번호만 추출됨. 순서 확인 필요
- result_code 실패 시 로그, 재조회 실행 여부 확인 필요

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | Use Flag 조회조건 선택값은 공통코드 YesOrNo 목록임 | InitControls:113, `biz:CommonData.YesOrNo`, UsrComboBox.DataBind CODE, NAME |
| R2 | 저장 시 행마다 CLASS_ID, ITEM_TYPE, PROCESS_GROUP, PROCESS_DETAIL, USE_FLAG 5개 그리드 값과 USER_ID, PROGRAM_ID, DEBUG_MODE 3개 값을 SP 로 넘김 | SaveData_Main:298~305 |
| R3 | 저장 성공 판정 컬럼은 result_code 임. 성공 값 확인 필요 | SaveData_Main:335 |
| R4 | 저장 실패 시 err_code, err_message 를 읽음 | SaveData_Main:343, 345 |
| R5 | 저장 SP 가 SCM_MST_ITEM_CLASS_M 을 읽고 별칭 A 대상을 UPDATE 함. 별칭 A 테이블 확인 필요 | endpoints.csv objects |
| R6 | 저장 SP 안에서 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 하고 SCM_SYS_LOG_BATCH 에 INSERT 함 | endpoints.csv objects |
| R7 | 화면 코드가 저장 뒤 PR_SCM_SYS_LOG_BATCH 를 별도 호출함. R6 로그와 중복 기록 여부 확인 필요 | SCM_SYS_LOG_BATCH:395 |
| R8 | 조회 SP SCP0087_GET_MDM_CLASS_MASTER 안에 INSERT:SCM_MST_ITEM_CLASS_M 있음. 실행 조건 확인 필요 | endpoints.csv objects |
| R9 | 조회 SP 가 SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_CLASS_M 을 읽음. 조인 조건 확인 필요 | endpoints.csv objects |
| R10 | 필수 입력값 검증 코드 추출 없음. 확인 필요 | Fact Pack 4장, 11장 |
| R11 | 날짜, 버킷 규칙 추출 없음 | Fact Pack 전체 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 | 쓰기 | 화면 반영 |
|---|---|---|---|---|---|
| `biz:CommonData.YesOrNo` | InitControls:113 | 없음 | 공통코드 YesOrNo (CODE, NAME) | 없음 | cboUseFlag |
| `SCP.SCP0087_GET_MDM_CLASS_MASTER` | FindData_Main:216 | SCP0087_GET_MDM_CLASS_MASTER | SCM_MST_ITEM_CLASS_SN, SCM_MST_ITEM_CLASS_M | SCM_MST_ITEM_CLASS_M (INSERT, 조건 확인 필요) | spdMain 시트 MDM Class Master |
| `biz:AppService.GeneralRunProcedureCustomTable` [procedure=SaveMDMClassMaster] | SaveData_Main:330 | 없음 (아래 행으로 연결) | 없음 | 없음 | 없음 |
| `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` | SaveData_Main:330 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET | SCM_MST_ITEM_CLASS_M | 별칭 A (UPDATE), SCM_SYS_LOG_BATCH (INSERT), PR_SCM_SYS_LOG_BATCH_CALL_TRAN (EXEC) | result_code, err_code, err_message |
| `SCP.PR_SCM_SYS_LOG_BATCH` | SCM_SYS_LOG_BATCH:395 | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH (INSERT) | 없음 |

- `biz:AppService.GeneralRunProcedureCustomTable` 와 `SCP\Master\SCP0087_MDMClassMaster#SaveMDMClassMaster` 는 SaveData_Main:330 호출 1건을 Biz 메서드와 procedure 키 두 단계로 추출한 결과임
- 경유 경로: DataNoSql.ExcuteProcedure > DataService.CommonRunProcedure > DataService.CommonRunProcedure2 > DataService._innerRunProcedureCustomTable
- 그리드 컬럼 메타 출처는 SCM_MST_SHEET_COLUMNS 23행임 (InitSpread:129 SetSheetHeaderColumn)

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 표시 컬럼 23개로 같음 |
| 코드 division 분기 | 0건 |
| 권한 메타 | TB_FX_GroupMenuAuth 6행. 그룹별 C/R/U/D 값 확인 필요 |
| 메뉴, 프로그램 등록 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 코드 권한 분기 | 0건 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 인터페이스 없음

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | txtClassId, txtClassName, cboUseFlag 값의 SCP0087_GET_MDM_CLASS_MASTER 파라미터 전달 여부 | FindData_Main 파라미터 추출 없음 |
| 2 | SCP0087_GET_MDM_CLASS_MASTER 안 INSERT:SCM_MST_ITEM_CLASS_M 실행 조건 | endpoints.csv |
| 3 | SCP0087_SAVE_MDM_CLASS_MASTER_ROW_DATASET UPDATE:A 별칭 A 대상 테이블 | endpoints.csv |
| 4 | 저장 SP 행 단위 반복 호출 여부 | SaveData_Main:298~305, 330 |
| 5 | result_code 성공 값, 실패 시 메시지 문구 | SaveData_Main:335~345 |
| 6 | SaveData_Main 안 저장, 로그, 재조회 실행 순서 | 줄 번호 330, 395, 216 |
| 7 | 화면 PR_SCM_SYS_LOG_BATCH 호출과 SP 안 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 로그 중복 여부 | 4장 R6, R7 |
| 8 | EditButton:159 동작 범위 | GetSheetInfo 호출 1건 |
| 9 | TB_FX_GroupMenuAuth 6행 권한 값 | Fact Pack 8장 |
| 10 | TB_FX_SearchCondition SCP0087 1행 내용 | Fact Pack 8장 |
| 11 | 행 추가, 행 삭제 기능 유무 | 추출 없음 |
