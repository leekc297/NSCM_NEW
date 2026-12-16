# SCP0114 CAPA LineMaster 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0114 |
| 화면명 | "CAPA LineMaster" (폼 Text 원문) |
| 업무 목적 | Fact Pack 에 목적 문구 없음. 확인 필요 |
| 관리 대상 | Site, Company, Plant, Building, Line 5단계 기준정보. 그리드 헤더 원문 기준임 |
| 대상 테이블 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE |
| AS-IS 본 | Master 본 SCP0114_CAPA_LineMaster.cs 1934줄, Report 본 SCP0114_CAPA_LineMaster.cs 1562줄 |
| 기준 본 | 2개 csproj 가 .sln 미등록임. TB_FX_ProgramInfo 1행이 가리키는 본 확인 필요 |
| 범위 제외 | 주석 처리된 호출 4건(Master 1117, 1129, 1130, 1131줄)은 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 | 본 |
|---:|---|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread 가 Level1~Level5 시트 생성함. dtYesOrNo 가 biz:CommonData.YesOrNo 조회함 | 그리드 5개 빈 상태로 표시함. VALID_YN 콤보 목록 준비됨 | Master, Report |
| S2 | Division 선택 후 조회 버튼 클릭 | FindButton → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER → SCP0114_GET_CAPA_LINE_MASTER | 조회 결과 표시함. 결과가 들어가는 시트 범위 확인 필요 | Master 729줄, Report 442줄 |
| S3 | Division 변경 | cboDivision_SelectedIndexChanged → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회함 | Master, Report |
| S4 | Product Group 라디오 변경 | rgrpSearchLevel_SelectedIndexChanged → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회함 | Master |
| S5 | Level1~Level4 행 더블클릭 | SpdLevel1_CellDoubleClick ~ SpdLevel4_CellDoubleClick → FindData → SCP.SCP0114_GET_CAPA_LINE_MASTER | 재조회함. 넘기는 키 값 미추출 | Master, Report |
| S6 | Level5 행 더블클릭 | SpdLevel5_CellDoubleClick 실행 | 엔드포인트 경로 없음. 처리 확인 필요 | Master, Report |
| S7 | 셀 수정 후 저장 버튼 클릭 | SaveButton → SaveData → SCP.SCP0114_SAVE_CAPA_LINE_MASTER → SCP0114_SAVE_CAPA_LINE_MASTER → FindData | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE 에 INSERT, UPDATE 함. 저장 후 재조회함 | Master 908줄 |
| S8 | 저장 버튼 클릭 | SaveButton → SaveData → SystemManager.UP_FX_SaveMenuItemInfo, SystemManager.UP_FX_DeleteMenuItemInfo → FindData | TB_FX_MENUITEMINFO MERGE, 메뉴 권한 테이블 6개 DELETE 함. 화면 저장 기능인지 확인 필요 | Report 578~580줄 |
| S9 | 그리드에 붙여넣기 | spdLevel1_ClipboardPasted ~ spdLevel5_ClipboardPasted 실행 | 핸들러 본문 미추출 | Master |
| S10 | 셀 값 변경 | spdAssign_Change 실행 | 핸들러 본문 미추출 | Master |
| S11 | 셀 클릭 | spdLevel1_CellClick ~ spdLevel5_CellClick 실행 | 핸들러 본문 미추출 | Report |
| S12 | 그리드 콤보 값 선택 | spdLevel1_ComboSelChange, spdLevel2_ComboSelChange, spdAssign_ComboSelChange 실행. spdAssign_ComboSelChange 1305줄이 _defaultDataModel_Changed 를 연결함 | _defaultDataModel_Changed 가 dtFilterSpread.Rows[0]["NAME"], rows[0]["CODE"] 읽음. 반영 결과 확인 필요 | Report |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
  → CreateSpread: AddSheet Level1, Level2, Level3, Level4, Level5
  → dtYesOrNo: biz:CommonData.YesOrNo

[조회]
  FindButton | cboDivision_SelectedIndexChanged | rgrpSearchLevel_SelectedIndexChanged(Master)
  | SpdLevel1_CellDoubleClick ~ SpdLevel4_CellDoubleClick
  → cboDivision.GetCheckedListValue(CODE)
  → FindData
  → SCP.SCP0114_GET_CAPA_LINE_MASTER
  → SCP0114_GET_CAPA_LINE_MASTER (SELECT SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE)
  → 그리드 표시

[저장 - Master 본]
  SaveButton
  → SaveData (GetChanges ROW_ID, dr["A"], spreadSeq, RegtUserID)
  → SCP.SCP0114_SAVE_CAPA_LINE_MASTER
  → SCP0114_SAVE_CAPA_LINE_MASTER
     (INSERT/UPDATE SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE, 로그 SCM_SYS_LOG_BATCH)
  → FindData 재조회

[저장 - Report 본]
  SaveButton
  → SaveData 578줄 SystemManager.UP_FX_SaveMenuItemInfo
  → SaveData 579줄 SystemManager.UP_FX_DeleteMenuItemInfo
  → SaveData 580줄 SystemManager.UP_FX_SaveMenuItemInfo
  → FindData 재조회
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| R1 | Division 조회 조건 값은 cboDivision 의 CODE 값임 | GetCheckedListValue 호출: Master FindButton 348, cboDivision_SelectedIndexChanged 1839, rgrpSearchLevel_SelectedIndexChanged 1849 / Report FindButton 331, cboDivision_SelectedIndexChanged 1507 | 다중 선택 여부 확인 필요 |
| R2 | Division 변경 시 재조회함 | cboDivision_SelectedIndexChanged > FindData | 확인됨 |
| R3 | Product Group 변경 시 재조회함 | rgrpSearchLevel_SelectedIndexChanged > FindData | Master 본만 컨트롤 있음. 라디오 항목 미추출 |
| R4 | Level1~Level4 더블클릭 시 재조회함 | SpdLevel1_CellDoubleClick ~ SpdLevel4_CellDoubleClick > FindData | 넘기는 키 값 확인 필요 |
| R5 | Level5 더블클릭은 조회 호출 없음 | SpdLevel5_CellDoubleClick 엔드포인트 경로 없음 | 처리 확인 필요 |
| R6 | 저장 후 재조회함 | SaveButton > SaveData > FindData | 확인됨 |
| R7 | 저장 대상은 변경 행임 | SaveData 581줄 GetChanges 가 ROW_ID 읽음. SaveData 가 dr["A"], spreadSeq, RegtUserID, row["A"] 읽음 | "A" 컬럼 의미 확인 필요 |
| R8 | 필수 입력 표시 헤더: Div*, Site*, Company*, Plant*, Building*, Line*, Valid Y/N*, UseYN* | InitSpread 헤더 원문 | 검증 코드 위치 확인 필요 |
| R9 | SCP0114_SAVE_CAPA_LINE_MASTER 는 INSERT 와 UPDATE 를 둘 다 실행함 | 참조 객체 INSERT:SCP_MST_CAPA_LINE, UPDATE:SCP_MST_CAPA_LINE, INSERT:SCP_MST_CAPA_ELTR_LINE, UPDATE:SCP_MST_CAPA_ELTR_LINE | INSERT, UPDATE 분기 조건 확인 필요 |
| R10 | 저장 SP 가 날짜 함수를 참조함 | REF:FN_WEEKOFDAY_DATE, REF:FN_MULTY_TIME, SELECT:CTE_DATE | 날짜·버킷 규칙 확인 필요 |
| R11 | 저장 SP 가 배열 문자열 분해 함수를 참조함 | REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL | 파라미터 구분자, 형식 확인 필요 |
| R12 | 저장 SP 가 동적 SQL 을 실행함 | EXEC:SP_EXECUTESQL | SQL 원문 확인 필요 |
| R13 | 저장 SP 가 실행 로그를 남김 | EXEC:PR_SCM_SYS_LOG_BATCH, EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, INSERT:SCM_SYS_LOG_BATCH | 확인됨 |
| R14 | 저장 SP 가 공통 룩업을 읽음 | SELECT:SCM_ADM_LOOKUP_MASTER_DETAIL | 룩업 코드 확인 필요 |
| R15 | VALID_YN 콤보 목록은 YesOrNo 공통코드임 | dtYesOrNo, biz:CommonData.YesOrNo | 원천 테이블 확인 필요 |
| R16 | 하위 레벨 시트는 상위 레벨 키 컬럼을 포함함. Master 본은 Level2~Level5 의 상위 키를 숨김 | InitSpread Master 261~335, Report 246~318 | 확인됨 |
| R17 | 행 추가 시 SORT_ORDER 값을 읽음 | InsertRow Master 1212, Report 724 | 진입 버튼 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| biz:CommonData.YesOrNo | 없음. Data.Common → Data.CallBizData | 미추출 | 없음 | Master 89, Report 88 (dtYesOrNo) |
| SCP.SCP0114_GET_CAPA_LINE_MASTER | SCP0114_GET_CAPA_LINE_MASTER | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE | 없음 | Master FindData 729, Report FindData 442 |
| SCP.SCP0114_SAVE_CAPA_LINE_MASTER | SCP0114_SAVE_CAPA_LINE_MASTER | SCM_ADM_LOOKUP_MASTER_DETAIL, CTE_DATE | INSERT, UPDATE SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE / INSERT SCM_SYS_LOG_BATCH | Master SaveData 908 |
| SystemManager.UP_FX_SaveMenuItemInfo | UP_FX_SaveMenuItemInfo | TB_FX_MENUITEMINFO | MERGE TB_FX_MENUITEMINFO | Report SaveData 578, 580 |
| SystemManager.UP_FX_DeleteMenuItemInfo | UP_FX_DeleteMenuItemInfo | 없음 | DELETE TB_FX_MENUTITLEINFO, TB_FX_MENUITEMINFO, TB_FX_USERMENUAUTH, TB_FX_USERMENUAUTHEXTENSION, TB_FX_GROUPMENUAUTH, TB_FX_GROUPMENUAUTHEXTENSION | Report SaveData 579 |

- 엔드포인트 이름은 화면설계서 §5 액션 명세, 단위테스트 근거 열과 같은 이름을 씀
- Report SaveData 578~580줄 site_kind 는 prop 임

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division | InitSpread 분기는 level 비교만 있음. division 비교 분기 없음 |
| division 컬럼 구성 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 컬럼 구성 같음 |
| 권한 메타 | dbo.TB_FX_GroupMenuAuth 3행. C/R/U/D 값 미추출 |
| 버튼 진입점 | FindButton, SaveButton 2개. 삭제 버튼 진입점 없음 |
| 본별 차이 | Master 본만 SCP.SCP0114_SAVE_CAPA_LINE_MASTER 활성 호출 있음. Report 본은 SystemManager 메뉴 SP 호출 있음 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연동 없음

## 8. 미확정·확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 기준 본 | Master, Report 중 TB_FX_ProgramInfo 1행이 가리키는 본 확인 필요 |
| 2 | Report SaveData 578~580 | SystemManager.UP_FX_SaveMenuItemInfo, SystemManager.UP_FX_DeleteMenuItemInfo 가 화면 저장 기능인지 프레임워크 속성 해석 결과인지 확인 필요 |
| 3 | Report 저장 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER 활성 호출 없음. 저장 대상 확인 필요 |
| 4 | SaveButton 메타 연결 | Master SaveButton 671, Report 388 → PersonalSettingPopup.SaveData 연결은 메서드명 일치 결과임. 화면 SaveData 와 구분 확인 필요 |
| 5 | Report rgrpSearchLevel | flow.csv 에만 진입점 있음. Report controls.csv, events.csv 에 없음 |
| 6 | 더블클릭 조회 조건 | FindData 에 넘기는 키 값 미추출 |
| 7 | SpdLevel5_CellDoubleClick | 엔드포인트 경로 없음 |
| 8 | SP 본문 | SCP0114_GET_CAPA_LINE_MASTER, SCP0114_SAVE_CAPA_LINE_MASTER 분기 조건, 파라미터 미추출 |
| 9 | YesOrNo 원천 | Data.CallBizData 대상 테이블 미추출 |
| 10 | 주석 처리 호출 | Master 1117(commented:EMPTY), 1129, 1130, 1131 제외함 |
