# SCP0030 BOD ITEM 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0030 |
| 클래스 | SCP0030_BOD_ITEM |
| Form Text 원문 | "SCP0030_BOD_ITEM" (Designer.cs:727) |
| 도메인 | SCP Master |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0030_BOD_ITEM\SCP0030_BOD_ITEM.csproj |
| 소스 | SCP0030_BOD_ITEM.cs 1931줄, SCP0030_BOD_ITEM.Designer.cs 793줄, AssemblyInfo.cs 37줄 |
| 시트 | BOD ITEM, Excluded Item (spdMain 1개에 시트 2개) |
| 저장 테이블 | BOD ITEM 시트는 SCP_MST_BOD_ITEM 에 저장함. Excluded Item 시트는 SCP_OPMZ_BOD_EXCLUDED_ITEM 에 저장함 |
| 범위 | 조회 조건 컨트롤 9개, 시트 2개 조회, 시트별 저장, 저장 뒤 같은 시트 재조회 |
| 업무 목적 원문 | 소스, 메타에 업무 설명 문구 없음. 현업 확인 필요 |
| 메뉴 위치 | TB_FX_MenuItemInfo 1행 있음. 메뉴 경로 값 미확인 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | this.Load 에 Form_Load 연결됨(.ctor:159). CreateSpread:340, 341 이 시트 BOD ITEM, Excluded Item 을 추가함. InitSpread:384, 399 가 SetSheetHeaderColumn 으로 메타 헤더를 구성함 | 빈 시트 2개 표시. Form_Load 안 호출 순서 미추출 |
| S2 | Division 선택 변경 | clbDivision.SelectedIndexChanged 에 cboDivision_SelectedIndexChanged 연결됨(InitEvent:178) | 처리 본문 미추출, 확인 필요 |
| S3 | Model 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 sItemId 값을 넣음(SCP0030_BOD_ITEM.cs:1656) | sItemId 값 출처와 팝업 여부 확인 필요 |
| S4 | 조회 | FindButton > FindData_Main 이 `SCP.SCP0030_GET_BOD_ITEM` 호출함(674). FindButton > FindData_Sub 가 `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` 호출함(771) | BOD ITEM, Excluded Item 시트에 결과 표시 |
| S5 | 그리드 편집 | dsdm.Changed, dsdmExcept.Changed 둘 다 spdMain_Change 에 연결됨(InitEvent:185, 192) | 변경 처리 본문 미추출 |
| S6 | 저장 | SaveButton > SaveData_Main 이 `SCP.SCP0030_SAVE_BOD_ITEM` 호출 뒤 FindData_Main 재호출함. SaveButton > SaveData_Sub 가 `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` 호출 뒤 FindData_Sub 재호출함 | 저장한 시트 재조회. 활성 시트 1개만 저장하는지 2개 모두 저장하는지 확인 필요 |
| S7 | 시트 전환 | spdMain.ActiveSheetChanging 에 spdSub_ActiveSheetChanging, ActiveSheetChanged 에 SpdMain_ActiveSheetChanged, SheetTabClick 에 spdMain_SheetTabClick 연결됨 | 처리 본문 미추출 |
| S8 | 셀 더블클릭 | SpdMain_CellDoubleClick 이 dtItem.Rows[0]["OPERATION_GROUP"] 를 읽음(1820) | dtItem 조회 SP, 이후 동작 확인 필요 |
| S9 | 행 추가 | Insert_Row 가 GetCheckedListValue 호출함(582) | 툴바 버튼 연결 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
   → CreateSpread: AddSheet BOD ITEM(1, 1, 35), AddSheet Excluded Item(2, 1, 60)
   → InitSpread: SetSheetHeaderColumn (BOD ITEM 헤더 1행, Excluded Item 헤더 2행)
   Form_Load 와 CreateSpread, InitSpread 사이 호출 순서 미추출

[조회 조건 입력] clbDivision, clbPlanGroup, clbFromSite, clbToSite, clbTransMode, clbIncoterms,
                cboValidYN, txtItemId(+btnItemId), txtNickName

[조회] FindButton
   → FindData_Main → SCP.SCP0030_GET_BOD_ITEM → SCP0030_GET_BOD_ITEM → BOD ITEM 시트
   → FindData_Sub  → SCP.SCP0030_GET_BOD_EXCLUDED_ITEM → SCP0030_GET_BOD_EXCLUDED_ITEM → Excluded Item 시트

[편집] dsdm.Changed / dsdmExcept.Changed → spdMain_Change

[저장] SaveButton
   → SaveData_Main → SCP.SCP0030_SAVE_BOD_ITEM → SCP0030_SAVE_BOD_ITEM → FindData_Main 재조회
   → SaveData_Sub  → SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM → SCP0030_SAVE_BOD_EXCLUDED_ITEM → FindData_Sub 재조회

[진입점 미연결]
   GetSearchInfo(836) → SCP.SCP0130_GET_SEARCH_INFO → SCP0130_GET_SEARCH_INFO
   필드 dtIncoterms(55), dtTransMode(56) → biz:CommonData.CommonDataList [code=LookupCommon]
   필드 dtValidYN(57) → biz:CommonData.YesOrNo
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R01 | 조회 1회에 조회 SP 2개 호출함 | flow.csv FindButton 경로 2건 | 확인함 |
| R02 | 저장 뒤 저장한 시트의 조회 SP 재호출함 | flow.csv SaveData_Main > FindData_Main, SaveData_Sub > FindData_Sub | 확인함 |
| R03 | 다중 선택 조회 조건 값은 GetCheckedListValue 가 메타 컬럼 CODE 로 수집함 | FindData_Main:645, 646, 647, 648, 649, 652 (6건) | 6건과 컨트롤 6개 대응 확인 필요 |
| R04 | Division 값은 getDivision:246 의 GetCheckedListValue 가 수집함 | meta 소비 메서드 표 | SP 인자 전달 여부 확인 필요 |
| R05 | Insert_Row:582 가 GetCheckedListValue 호출함 | meta 소비 메서드 표 | 새 행 기본값 사용 여부 확인 필요 |
| R06 | SCP0030_SAVE_BOD_ITEM 이 SCP_MST_BOD_ITEM 을 MERGE 하고 SCP_MST_BOD_ITEM_H 에 INSERT 함. PR_SCP_MST_BOD_ITEM_HIST 호출함 | endpoints.csv | 이력 기록 조건 미추출 |
| R07 | SCP0030_SAVE_BOD_ITEM 이 SCM_SYS_LOG_BATCH 에 INSERT 하고 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 호출함 | endpoints.csv | 확인함 |
| R08 | SCP0030_SAVE_BOD_EXCLUDED_ITEM 이 SCP_OPMZ_BOD_EXCLUDED_ITEM 을 SELECT, INSERT, UPDATE, DELETE 함. SCM_SYS_LOG_BATCH INSERT, PR_SCM_SYS_LOG_BATCH 호출함 | endpoints.csv | 행 상태별 분기 조건 미추출 |
| R09 | 저장 SP 2개가 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 을 참조함 | endpoints.csv | 인자 형식 확인 필요 |
| R10 | 조회 SP 2개(SCP0030_GET_BOD_ITEM, SCP0030_GET_BOD_EXCLUDED_ITEM)가 STRING_SPLIT 을 참조함 | endpoints.csv | 분리 대상 인자 확인 필요 |
| R11 | SCP0030_GET_BOD_ITEM 이 동적 SQL 을 사용함 | DYNAMIC@SCP0030_GET_BOD_ITEM | 참조 테이블, 조건 분기 미추출 |
| R12 | SP 안 IF, CASE 분기 조건 | 추출 0건 | 확인 필요 |
| R13 | 헤더 끝에 '*' 가 붙은 컬럼은 BOD ITEM 2개(FROM_YYYYMMDD "FROM*", TO_YYYYMMDD "TO*"), Excluded Item 5개(BOD_EX_FROM_YYYYMMDD "From*", BOD_EX_TO_YYYYMMDD "To*", BOD_ID "BOD ID*", DIVISION_ID "Division*", ITEM_ID "Model*")임 | grid_effective.csv | 필수 검증 코드 미추출 |
| R14 | 기간 컬럼은 BOD ITEM FROM_YYYYMMDD, TO_YYYYMMDD 와 숨김 ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, Excluded Item BOD_EX_FROM_YYYYMMDD, BOD_EX_TO_YYYYMMDD 임 | grid_effective.csv | 시작일, 종료일 비교 검증과 기간 겹침 검증 미추출 |
| R15 | 요일 컬럼 DAYS_MON, DAYS_TUE, DAYS_WED, DAYS_THU, DAYS_FRI, DAYS_SAT, DAYS_SUN 7개 있음 | grid_effective.csv | 값 규칙 미추출 |
| R16 | BOD ITEM 메타 숨김 컬럼 5개: MERGE_DATE, ORG_FROM_YYYYMMDD, ORG_TO_YYYYMMDD, RANK, SEQ | grid_effective.csv | 저장 인자 사용 여부 확인 필요 |
| R17 | Excluded Item PRE_KEY_VALUES 가 VISIBLE_FLAG Y 로 등록됨 | grid_effective.csv | 저장 키 용도 여부 확인 필요 |
| R18 | 버킷 규칙 | 추출 0건 | 해당 사실 없음 |

## 5. 데이터 흐름

| 액션(화면설계서 §5) | 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 하위 SP |
|---|---|---|---|---|---|---|
| A02 | `biz:CommonData.CommonDataList` [code=LookupCommon] | 필드 dtIncoterms:55, dtTransMode:56 (2회) | UP_FX_GetCommonDataList (DB 보강, 코드 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| A03 | `biz:CommonData.YesOrNo` | 필드 dtValidYN:57 (1회) | 없음 | 미추출 | 없음 | 없음 |
| A04 | `SCP.SCP0130_GET_SEARCH_INFO` | GetSearchInfo:836 | SCP0130_GET_SEARCH_INFO | SCP_OPMZ_PLAN_GR_M, SCM_MST_SITE, SCM_MST_SITE_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_OPMZ_VIRTUAL_BOM, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| A07, A09 | `SCP.SCP0030_GET_BOD_ITEM` | FindData_Main:674 | SCP0030_GET_BOD_ITEM | 동적 SQL 안 테이블 미추출 | 없음 | 없음 |
| A08, A10 | `SCP.SCP0030_GET_BOD_EXCLUDED_ITEM` | FindData_Sub:771 | SCP0030_GET_BOD_EXCLUDED_ITEM | SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCP_OPMZ_BOD_EXCLUDED_ITEM, SCP_MST_FINAL_ITEM | 없음 | 없음 |
| A09 | `SCP.SCP0030_SAVE_BOD_ITEM` | SaveData_Main:987 | SCP0030_SAVE_BOD_ITEM | 미추출 | MERGE SCP_MST_BOD_ITEM, INSERT SCP_MST_BOD_ITEM_H, INSERT SCM_SYS_LOG_BATCH | PR_SCP_MST_BOD_ITEM_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN |
| A10 | `SCP.SCP0030_SAVE_BOD_EXCLUDED_ITEM` | SaveData_Sub:1168 | SCP0030_SAVE_BOD_EXCLUDED_ITEM | SCP_OPMZ_BOD_EXCLUDED_ITEM | INSERT, UPDATE, DELETE SCP_OPMZ_BOD_EXCLUDED_ITEM, INSERT SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH |

- FoxQuery 등록 엔드포인트 5건 MATCH, biz 2건 BIZ_MATCH, 미등록 0건
- 주석 처리된 호출 0건

## 6. division·권한별 변형

| 항목 | 사실 |
|---|---|
| division 목록 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| BOD ITEM 표시 컬럼 | division 14개 모두 32개 |
| Excluded Item 표시 컬럼 | division 14개 모두 14개 |
| 메타 DIVISION_ID 분기 | 0건 |
| 코드 division 분기 | 0건 |
| SP division 분기 | 미추출 |
| TB_FX_GroupMenuAuth | 12행, 그룹별 권한 값 미확인 |
| TB_FX_ProgramInfo | 1행 |
| 코드 권한 분기 | 0건 |
| 기타 메타 | TB_FX_SearchCondition 72행, TB_FX_Favorite 15행, SCM_ADM_DB_SCRIPT_BACKUP 129행 |

## 7. 외부 인터페이스

추출 사실에 외부 시스템 호출 없음. 저장 SP 2개가 SCM_SYS_LOG_BATCH 에 기록함. 이 테이블의 외부 연계 여부 미확인.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | GetSearchInfo 호출 시점과 SCP0130_GET_SEARCH_INFO 결과 반영 컨트롤 | flow.csv unreached |
| 2 | dtIncoterms, dtTransMode, dtValidYN 바인딩 컨트롤 | 필드 선언 55~57줄만 추출 |
| 3 | SCP0030_GET_BOD_ITEM 동적 SQL 참조 테이블, 반환 컬럼 | DYNAMIC@SCP0030_GET_BOD_ITEM |
| 4 | FindData_Main 645~652줄 GetCheckedListValue 6건과 컨트롤 대응 | 줄 번호만 추출 |
| 5 | SaveButton 1회에 SaveData_Main, SaveData_Sub 호출 조건 | flow.csv 경로 2건 |
| 6 | SpdMain_CellDoubleClick 의 dtItem 조회 SP, OPERATION_GROUP 사용처 | meta_reads.csv 1820줄 |
| 7 | btnItemId_Click 의 sItemId 출처 | props.csv 1656줄 |
| 8 | 시트 전환 핸들러 3개, cboDivision_SelectedIndexChanged, SpdMain_CellClick, SpdMain_TopChange 본문 | 배선만 추출 |
| 9 | 헤더 '*' 컬럼 7개 필수 검증 위치(화면 또는 SP) | 검증 코드 미추출 |
| 10 | 저장 SP 2개 인자 형식(SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL) | endpoints.csv REF |
| 11 | TB_FX_GroupMenuAuth 12행 C/R/U/D 값 | 행 수만 추출 |
| 12 | 업무 목적, 메뉴 경로 | 소스, 메타에 없음 |
