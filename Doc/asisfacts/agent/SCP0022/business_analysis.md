# SCP0022 Formation 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0022 |
| 화면명 | Formation (폼 Text "Formation", Designer.cs:477) |
| 폼 클래스 | SCP0022_Formation |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0022_Formation\SCP0022_Formation.csproj |
| 관리 대상 | Material, Plant Site 단위 Formation L/T와 수율(LT_FORMATION, ADD_LT_FORMATION, FORMATION_YIELD, CHAR_YIELD, SSP_MODIFY_YIELD, FORMATION_TOTAL_YIELD) |
| 기간 예외 | Formation Except 시트: 기간(formation_start_date ~ formation_end_date)별 수율 예외값. Formation Except LT 시트: 기간별 L/T 예외값 |
| 업무 목적 원문 | Fact Pack 에 없음. 확인 필요 |
| 범위 | 시트 3개(Formation, Formation Except, Formation Except LT), 활성 엔드포인트 6개, 이벤트 핸들러 12개 |
| 범위 제외 | 1753줄 주석 처리된 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출 1건. 현행 호출은 1767줄 |

## 2. 사용자 시나리오

| No | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:272, 276, 277 에서 시트 3개 생성, InitSpread:304, 320, 335 에서 SetSheetHeaderColumn 으로 메타 헤더 적용 | spdMain 에 Formation, spdExcept 에 Formation Except, Formation Except LT 탭 표시 |
| S2 | Division 선택 | CboDivision_SelectedIndexChanged 실행 | 처리 내용 미추출. 확인 필요 |
| S3 | Plant Site 체크, Material 입력 | clbPlantSite 값은 GetCheckedListValue 로 CODE 목록을 읽음 | 조회 조건 준비 |
| S4 | Material 옆 btnItemId 클릭 | btnItemId_Click 실행 | 1892줄에서 txtItemId.Text 에 itemId 입력. 팝업 화면ID 미추출 |
| S5 | 조회(FindButton) | FindData_Main:1690, FindData_Except:1767, FindData_ExceptLT:1817 호출. 651~666줄에서 ChangeSheet, ChangeActiveSheet 로 하단 탭 전환 | 3개 시트에 조회 결과 표시. 3개를 한 번에 부르는지 분기 조건 미추출 |
| S6 | Formation 시트 수정 후 저장(SaveButton) | SaveData_Main:845 에서 `SCP.SCP0022_SAVE_Formation` 호출 | SCP0022_SAVE_FORMATION 저장 뒤 FindData_Main 재조회 |
| S7 | Formation Except 시트 수정 후 저장 | SaveExcept:955 에서 `SCP.SCP0022_SAVE_FORMATION_EXCEPT` 호출. 오류 시 1020줄 dtErr.Rows[0]["ERR_MESSAGE"] 읽음 | SCP0022_SAVE_FORMATION_EXCEPT 저장 뒤 FindData_Except 재조회 |
| S8 | Formation Except LT 시트 수정 후 저장 | SaveExceptLT:1097 에서 `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` 호출. 오류 시 1161줄 ERR_MESSAGE 읽음 | SCP0022_SAVE_FORMATION_EXCEPT_LT 저장 뒤 FindData_ExceptLT 재조회 |
| S9 | 하단 탭 전환 | SpdExcept_ActiveSheetChanging, SpdExcept_ActiveSheetChanged 실행 | 처리 내용 미추출. 확인 필요 |
| S10 | 편집(EditButton) | 722줄 spdMain, 736줄 `_sActiveSheetName == "Formation Except"`, 745줄 `_sActiveSheetName == "Formation Except LT"` 조건으로 GetSheetInfo 호출 | 활성 Spread, 활성 시트 기준 편집 대상 결정 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
  → CreateSpread: AddSheet Formation(272), Formation Except(276), Formation Except LT(277)
  → InitSpread: SetSheetHeaderColumn(304, 320, 335) ← SCM_MST_SHEET_COLUMNS 55행

[조회]
  조회조건 입력(cboDivision, clbPlantSite, txtItemId)
  → FindButton
  → FindData_Main(1690)     → SCP.SCP0022_GET_FORMATION           → SCP0022_GET_FORMATION           → spdMain(Formation)
  → FindData_Except(1767)   → SCP.SCP0022_GET_FORMATION_EXCEPT    → SCP0022_GET_FORMATION_EXCEPT    → spdExcept(Formation Except)
  → FindData_ExceptLT(1817) → SCP.SCP0022_GET_FORMATION_EXCEPT_LT → SCP0022_GET_FORMATION_EXCEPT_LT → spdExcept(Formation Except LT)
  → ChangeSheet, ChangeActiveSheet(651~666)

[저장]
  그리드 수정(SpdMain_EditChange, SpdMain_EditModeOff, SpdMain_Changed / SpdExcept_EditChange, SpdExcept_EditModeOff, SpdExcept_Changed)
  → SaveButton
  → SaveData_Main(845)  → SCP.SCP0022_SAVE_Formation           → SCP0022_SAVE_FORMATION           → FindData_Main 재조회
  → SaveExcept(955)     → SCP.SCP0022_SAVE_FORMATION_EXCEPT    → SCP0022_SAVE_FORMATION_EXCEPT    → ERR_MESSAGE 확인(1020) → FindData_Except 재조회
  → SaveExceptLT(1097)  → SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT → SCP0022_SAVE_FORMATION_EXCEPT_LT → ERR_MESSAGE 확인(1161) → FindData_ExceptLT 재조회
```

SaveButton 이 3개 저장을 한 번에 실행하는지, 변경된 시트만 실행하는지 분기 조건 미추출.

## 4. 업무 규칙

| No | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | Division 은 필수 조회조건임 | 라벨 원문 "Division*" (Designer.cs:299) | 라벨 표시 확인. 미입력 검증 코드 미추출 |
| R2 | Plant Site 조건은 체크한 항목의 CODE 목록으로 넘김 | GetCheckedListValue 호출 FindData_Main:1672, 1673, FindData_Except:1736, 1737, FindData_ExceptLT:1801, 1802, SetChangedControl:1656 | 확인 |
| R3 | 조회 SP 3종은 다건 조건을 STRING_SPLIT 으로 분리함 | SCP0022_GET_FORMATION, SCP0022_GET_FORMATION_EXCEPT, SCP0022_GET_FORMATION_EXCEPT_LT 참조 객체 REF:STRING_SPLIT | 분리 대상 파라미터 미추출 |
| R4 | 저장 SP 3종은 배열 파라미터를 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 로 분리함 | SAVE SP 3종 참조 객체 | 구분자 형식 미추출 |
| R5 | 저장 SP 3종은 SCM_MST_SITE, SCM_MST_PLANT_SN 을 읽어 임시 테이블(VIRTUAL_SITE)에 넣은 뒤 대상 테이블에 MERGE 함 | SAVE SP 3종 참조 객체 | Virtual Site 전개 조건 미추출 |
| R6 | SCP0022_SAVE_FORMATION 은 DELETE 가 없음. MERGE, INSERT, UPDATE 만 있음 | SCP0022_SAVE_FORMATION 참조 객체 | 확인 |
| R7 | SCP0022_SAVE_FORMATION_EXCEPT, SCP0022_SAVE_FORMATION_EXCEPT_LT 는 DELETE 가 있음 | DELETE:SCP_MST_FORMATION_EXCEPT, DELETE:SCP_OPMZ_MST_FORMATION_EXCEPT_LT | 화면 삭제 동작 미추출 |
| R8 | 저장 시 이력 테이블(_H)에 INSERT 하고 HIST SP 를 실행함 | SCP_MST_FORMATION_H + PR_SCP_MST_FORMATION_HIST, SCP_MST_FORMATION_EXCEPT_H + PR_SCP_MST_FORMATION_EXCEPT_HIST, SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H + PR_SCP_MST_FORMATION_EXCEPT_LT_HIST | 확인 |
| R9 | 저장 시 SCM_SYS_LOG_BATCH 에 로그를 남기고 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 실행함 | SAVE SP 3종 참조 객체 | 확인 |
| R10 | 저장 뒤 같은 시트를 다시 조회함 | flow.csv SaveData_Main > FindData_Main, SaveExcept > FindData_Except, SaveExceptLT > FindData_ExceptLT | 확인 |
| R11 | Formation Except, Formation Except LT 저장 오류는 SP 반환 ERR_MESSAGE 로 표시함 | SaveExcept:1020, SaveExceptLT:1161 | 표시 방법 미추출 |
| R12 | Formation 저장 오류 처리는 ERR_MESSAGE 읽기가 없음 | meta_reads.csv 2행에 SaveData_Main 없음 | 확인 필요 |
| R13 | Formation Except 입력 필수 컬럼: formation_start_date, formation_end_date, formation_yield, CHAR_YIELD | 메타 라벨 "Start Date*", "End Date*", "Formation Yield(%)*", "Characteristic Yield(%)*" | 라벨 표시 확인. 검증 코드 미추출 |
| R14 | Formation Except LT 입력 필수 컬럼: formation_start_date, formation_end_date, LT_FORMATION | 메타 라벨 "Start Date*", "End Date*", "Foramtion L/T (Days)*" | 라벨 표시 확인. 검증 코드 미추출 |
| R15 | 기간 예외 시트 2개는 원래 키(ORG_DIVISION_ID, ORG_PLANT_SITE_ID, ORG_ITEM_ID, ORG_FORMATION_START_DATE, ORG_FORMATION_END_DATE)를 행에 함께 가짐 | grid_effective.csv | 키 변경 저장 처리 방식 미추출 |
| R16 | 기간 겹침 검사, 시작일 ≤ 종료일 검사 | Fact Pack 에 없음 | 확인 필요 |
| R17 | 날짜 버킷(주, 월) 규칙 | Fact Pack 에 없음 | 해당 사실 없음 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 메서드:줄 | SP | 읽기 | 쓰기 | 내부 실행 SP, 함수 |
|---|---|---|---|---|---|
| `SCP.SCP0022_GET_FORMATION` | FindData_Main:1690 | SCP0022_GET_FORMATION | SCM_MST_ITEM_SN, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SITE_ITEM_PRIORITY, SCM_MST_FINAL_ITEM_V, SCP_MST_FORMATION, SSP_MST_MODEL_USER, SCM_MST_SSO_USER_INFO, SCM_MST_SITE | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0022_GET_FORMATION_EXCEPT` | FindData_Except:1767 | SCP0022_GET_FORMATION_EXCEPT | SCP_MST_FORMATION, SCP_MST_FORMATION_EXCEPT, SCM_MST_SITE, SCM_MST_ITEM_SN | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0022_GET_FORMATION_EXCEPT_LT` | FindData_ExceptLT:1817 | SCP0022_GET_FORMATION_EXCEPT_LT | SCP_MST_FORMATION, SCP_OPMZ_MST_FORMATION_EXCEPT_LT, SCM_MST_SITE, SCM_MST_ITEM_SN | 없음 | FN_GET_SCM_SITE_DESCRIPTION, FN_GET_ITEM_NICKNAME, STRING_SPLIT |
| `SCP.SCP0022_SAVE_Formation` | SaveData_Main:845 | SCP0022_SAVE_FORMATION | SCM_MST_SITE, SCM_MST_PLANT_SN, SCP_MST_FORMATION | MERGE/INSERT/UPDATE SCP_MST_FORMATION, INSERT SCP_MST_FORMATION_H, INSERT SCM_SYS_LOG_BATCH, 임시 #SCP_MST_FORMATION_VIRTUAL_SITE | PR_SCP_MST_FORMATION_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT` | SaveExcept:955 | SCP0022_SAVE_FORMATION_EXCEPT | SCM_MST_SITE, SCM_MST_PLANT_SN, SCP_MST_FORMATION_EXCEPT | MERGE/INSERT/UPDATE/DELETE SCP_MST_FORMATION_EXCEPT, INSERT SCP_MST_FORMATION_EXCEPT_H, INSERT SCM_SYS_LOG_BATCH, 임시 #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE, #SCP_MST_FORMATION_EXECPT_VIRTUAL_SITE_TO_DELETE | PR_SCP_MST_FORMATION_EXCEPT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |
| `SCP.SCP0022_SAVE_FORMATION_EXCEPT_LT` | SaveExceptLT:1097 | SCP0022_SAVE_FORMATION_EXCEPT_LT | SCM_MST_SITE, SCM_MST_PLANT_SN, SCP_OPMZ_MST_FORMATION_EXCEPT_LT | MERGE/INSERT/UPDATE/DELETE SCP_OPMZ_MST_FORMATION_EXCEPT_LT, INSERT SCP_OPMZ_MST_FORMATION_EXCEPT_LT_H, INSERT SCM_SYS_LOG_BATCH, 임시 #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL, #SCP_MST_FORMATION_EXECPT_LT_VIRTUAL_TO_DEL | PR_SCP_MST_FORMATION_EXCEPT_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

- 엔드포인트 키 `SCP.SCP0022_SAVE_Formation` 은 대소문자를 섞어 씀. SP 명은 SCP0022_SAVE_FORMATION 임
- UPDATE:TG, DELETE:TG 는 MERGE 대상 별칭 TG 임
- Formation Except LT 대상 테이블은 SCP_OPMZ_MST_FORMATION_EXCEPT_LT 이고 접두어가 다른 2개 테이블(SCP_MST_*)과 다름

## 6. Division, 권한별 변형

| 항목 | 사실 |
|---|---|
| Division 종류 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14종) |
| 표시 컬럼 수 | Formation 15, Formation Except 14, Formation Except LT 19. 14종 같음 |
| Division 분기 코드 | 0건 |
| 선택(USER_SELECTABLE) 컬럼 | 0건 |
| 메뉴 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 그룹 권한 | TB_FX_GroupMenuAuth 13행. 그룹별 C/R/U/D 값 미추출 |
| 조회조건 저장값 | TB_FX_SearchCondition 66행, TB_FX_Favorite 52행 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 호출 사실 없음. SCM_SYS_LOG_BATCH 기록과 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 실행은 DB 내부 처리임. PR_SCM_SYS_LOG_BATCH_CALL_TRAN 이 외부 연계를 부르는지 미확인.

## 8. 미확정, 확인 필요

| No | 항목 | 확인 방법 |
|---:|---|---|
| 1 | FindButton, SaveButton 이 3개 시트를 한 번에 처리하는지, 활성 시트 또는 변경 시트만 처리하는지 | FindButton(651~666줄 포함), SaveButton 본문 분기 확인 |
| 2 | SaveData_Main 저장 오류 표시 방법 | SaveData_Main 845줄 이후 본문 확인 |
| 3 | btnItemId_Click 이 여는 품목 선택 팝업 화면ID | btnItemId_Click 본문 확인 |
| 4 | CboDivision_SelectedIndexChanged 가 clbPlantSite 목록을 다시 읽는지 | 핸들러 본문 확인 |
| 5 | 필수(*) 컬럼 검증, 기간 겹침, 시작일 ≤ 종료일 검사 위치 | SpdExcept_EditModeOff, SpdExcept_Changed, SaveExcept, SaveExceptLT, SAVE SP 본문 확인 |
| 6 | Formation Except, Formation Except LT 행 삭제 방법 | SP 에 DELETE 있음. 화면 삭제 버튼, 삭제 표시 방식 미추출 |
| 7 | Formation Except LT 의 plant_site_id, ORG_* 5컬럼 표시 여부 | 메타상 기본 표시. Formation Except 는 같은 6컬럼 숨김. AS-IS 실행 화면 대조 |
| 8 | 저장 SP Virtual Site 전개 조건 | SAVE SP 3종 원문 확인 |
| 9 | 1753줄 주석 처리된 `SCP.SCP0022_GET_FORMATION_EXCEPT` 호출 | 현행 기능에서 제외함. 주석 사유 확인 |
| 10 | TB_FX_GroupMenuAuth 13행 C/R/U/D 값 | 메타 원문 조회 |
