# SCP0097 Oracle 전환 분석

## 1. 호출 SP 인벤토리

| SP | 엔드포인트 | 호출 위치 | 참조 테이블 | EXEC 체인 | 함수, 임시 객체 |
|---|---|---|---|---|---|
| SCP0097_GET_SCP_BOM_ELEC | SCP.SCP0097_GET_SCP_BOM_ELEC | FindData_Main:307 | SCM_MST_ITEM_SN (SELECT), SCP_MST_BOM_ELEC (SELECT) | 없음 | STRING_SPLIT |
| SCP0097_SAVE_SCP_BOM_ELEC | SCP.SCP0097_SAVE_SCP_BOM_ELEC | SaveData_Main:401 | SCP_MST_BOM_ELEC (MERGE), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH | UF_FX_STRING_SPLIT, #SCP0097_SAVE_SCP_BOM_ELEC, #SPLIT_DATA |

### SCP0097_SAVE_SCP_BOM_ELEC 처리 순서 (추출 객체 순서 기준)

1. CREATE #SCP0097_SAVE_SCP_BOM_ELEC
2. INSERT #SPLIT_DATA (UF_FX_STRING_SPLIT 사용)
3. INSERT #SCP0097_SAVE_SCP_BOM_ELEC (SELECT #SPLIT_DATA)
4. MERGE SCP_MST_BOM_ELEC (SELECT #SCP0097_SAVE_SCP_BOM_ELEC)
5. EXEC PR_SCM_SYS_LOG_BATCH → INSERT SCM_SYS_LOG_BATCH

- 순서는 objects 열 나열 순서로 정리함. SP 본문 줄 순서 대조는 확인 필요.
- 화면이 결과셋 dtErr 에서 ERR_MESSAGE 를 읽음 (SaveData_Main:427).

## 2. 공통코드 분기

- code=X 형태 공통코드 분기 0건.
- GetCheckedListValue 가 CODE 컬럼을 읽음 (DefineProperty:106, EditButton:253, FindData_Main:289). 코드 원천 테이블은 확인 필요.

## 3. FoxQuery 미등록, 직접호출 SP

| 구분 | 건수 | 비고 |
|---|---:|---|
| FoxQuery 미등록 | 0 | 엔드포인트 2건 MATCH |
| 직접호출 SP | 0 | |
| 주석 처리됨 | 0 | |

## 4. Oracle 전환 확인 포인트

| 번호 | 대상 | 내용 | 근거 |
|---:|---|---|---|
| 1 | SCP0097_GET_SCP_BOM_ELEC | STRING_SPLIT 사용. MSSQL 전용 함수라 Oracle 에서 다른 방식으로 바꿔야 함. 분리 대상 파라미터 확인 필요 | REF:STRING_SPLIT |
| 2 | SCP0097_SAVE_SCP_BOM_ELEC | 사용자 함수 UF_FX_STRING_SPLIT 의 Oracle 대응 객체 존재 여부 확인 필요 | REF:UF_FX_STRING_SPLIT |
| 3 | SCP0097_SAVE_SCP_BOM_ELEC | 로컬 임시 테이블 2개(#SCP0097_SAVE_SCP_BOM_ELEC, #SPLIT_DATA). GTT 또는 컬렉션으로 바꿔야 함 | CREATE, INSERT, SELECT # 객체 |
| 4 | SCP0097_SAVE_SCP_BOM_ELEC | MERGE SCP_MST_BOM_ELEC. MSSQL MERGE 의 WHEN NOT MATCHED BY SOURCE, OUTPUT 절 사용 여부 미확인 | MERGE:SCP_MST_BOM_ELEC |
| 5 | SCP0097_SAVE_SCP_BOM_ELEC | 오류 메시지 결과셋(ERR_MESSAGE)을 Oracle 에서 OUT 커서 또는 OUT 변수로 돌려줘야 함 | SaveData_Main:427 |
| 6 | PR_SCM_SYS_LOG_BATCH | 로그 SP 의 Oracle 전환 여부 확인 필요 | EXEC:PR_SCM_SYS_LOG_BATCH |
| 7 | 테이블 | SCM_MST_ITEM_SN, SCP_MST_BOM_ELEC, SCM_SYS_LOG_BATCH 의 Oracle 존재, 컬럼 일치 여부 확인 필요 | 참조 객체 |
| 8 | GET 결과 컬럼 | 메타 13컬럼(SCM_MST_SHEET_COLUMNS)과 GET SP 결과 컬럼 대조 미실행 | grid 단계 미실행 |

## 5. 난이도 근거

| SP | 전환 항목 수 | 항목 |
|---|---:|---|
| SCP0097_GET_SCP_BOM_ELEC | 1 | STRING_SPLIT 1건 |
| SCP0097_SAVE_SCP_BOM_ELEC | 5 | 임시 테이블 2개, UF_FX_STRING_SPLIT 1건, MERGE 1건, 결과셋 반환 1건 |

- 난이도 등급은 SP 본문 미확인이라 정하지 않음. 위 항목 수만 근거로 둠.

## 6. DB 메타 행

| 메타 테이블 | 행 수 |
|---|---:|
| dbo.SCM_MST_SHEET_COLUMNS | 13 |
| dbo.SCM_ADM_DB_SCRIPT_BACKUP | 4 |
| dbo.TB_FX_GroupMenuAuth | 4 |
| dbo.TB_FX_Favorite | 2 |
| dbo.TB_FX_MenuItemInfo | 1 |
| dbo.TB_FX_ProgramInfo | 1 |

- SCM_ADM_DB_SCRIPT_BACKUP 4행의 대상 객체는 확인 필요.
