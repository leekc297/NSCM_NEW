# SCP0120 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0120 |
| 클래스 | SCP0120_ConstraintMgmt |
| Form Text | "SCP0120_ConstraintMgmt" |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0120_ConstraintMgmt\SCP0120_ConstraintMgmt.csproj. .sln 미등록이라 current 로 취급함 |
| 관리 대상 | Lookup Type 마스터(SCP_OPMZ_LOOKUP_MASTER), Lookup Values 상세(SCP_OPMZ_LOOKUP_MASTER_DETAIL) |
| 범위 | 마스터 조회, 상세 조회, 행 추가, 행 삭제, 마스터 저장, 상세 저장, 저장 후 재조회 |
| 업무 용도 | 클래스명은 ConstraintMgmt 임. Lookup Type 별 업무 용도는 확인 필요 |
| 콤보 원천 | System* 콤보는 SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL 을 읽음. 화면 데이터 테이블(SCP_OPMZ_*)과 다름 |
| 제외 | 783줄 주석 처리 호출 SCM.SCM0003_AFTER_LOOKUP_MASTER_DETAIL 은 현행 기능에서 제외함 |

## 2. 사용자 시나리오

| No | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls:152 가 `biz:CommonData.YesOrNo` 로 UsrComboBox.DataBind 실행함. 필드 초기화식 dtSystem(35줄)이 `biz:CommonData.CommonDataList` [code=LookupCommon], dtYesOrNo(36줄)가 `biz:CommonData.YesOrNo` 를 읽음 | 조회조건 콤보, 그리드 콤보(System*, Valid, Admin*) 목록 준비됨 |
| 2 | Plan Group 목록 표시 | GetPlanGroupByUserID:306 이 `SCP.SCP0121_GET_SEARCH_INFO`(SP SCP0121_GET_SEARCH_INFO) 호출함. NowGroupID 읽음(295줄) | clbPlanGroup 목록 채움. 호출 진입점 확인 필요 |
| 3 | 조회 버튼 | FindButton > FindData_Main:399 가 `SCP.SCP0120_GET_LOOKUP_MASTER` 호출함 | spdMain 시트 Lookup Type 에 마스터 행 표시함 |
| 4 | 마스터 행 더블클릭 | SpdMain_CellDoubleClick > FindData_Sub:438 이 `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` 호출함 | spdSub 시트 Lookup Values 에 상세 행 표시함 |
| 5 | 행 추가, 행 삭제 | EditButton 이 포커스 그리드 이름(spdMain 349줄, spdSub 357줄)으로 GetSheetInfo 호출함. 서버 호출 없음 | 그리드 행 상태만 바뀜 |
| 6 | 저장 버튼 | SaveButton > SaveData 가 마스터 SP 3건(630, 631, 632줄) → 상세 SP 3건(747, 748, 749줄) 순서로 호출함 | DB 반영 후 FindData_Main, FindData_Sub 재조회함 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
    → InitControls:152  biz:CommonData.YesOrNo
    → 필드 dtSystem:35  biz:CommonData.CommonDataList [code=LookupCommon]
    → 필드 dtYesOrNo:36 biz:CommonData.YesOrNo
  GetPlanGroupByUserID:306  SCP.SCP0121_GET_SEARCH_INFO   (호출 시점 확인 필요)

[조회]
  FindButton → FindData_Main:399  SCP.SCP0120_GET_LOOKUP_MASTER → spdMain(Lookup Type)

[상세 조회]
  spdMain 더블클릭 → SpdMain_CellDoubleClick → FindData_Sub:438
    SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL → spdSub(Lookup Values)

[저장]
  SaveButton → SaveData
    1) GetChanges(spdMain, ROW_ID) :634
    2) SCP.SCP0120_SAVE_LOOKUP_MASTER        :630
    3) SCP.SCP0120_DELETE_LOOKUP_MASTER      :631
    4) SCP.SCP0120_SAVE_LOOKUP_MASTER        :632
    5) GetChanges(spdSub, ROW_ID) :751
    6) SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL   :747
    7) SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL :748
    8) SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL   :749
    9) FindData_Main:399 → FindData_Sub:438 재조회
```

- 2)~4), 6)~8) 의 호출 줄 순서는 정적 추출 줄 번호 기준임. 변경 행 상태별 호출 분기 조건은 확인 필요
- GetChanges 호출(634, 751줄)과 SP 호출 줄의 실행 선후는 확인 필요

## 4. 업무 규칙

| 규칙ID | 내용 | 근거 |
|---|---|---|
| R01 | 저장 대상은 FPExtensions.GetChanges 가 ROW_ID 로 뽑은 변경 행임 | SaveData:634, SaveData:751 |
| R02 | 마스터 저장 뒤 상세 저장 순서임. 같은 SAVE SP 를 2번 호출함(630/632, 747/749). 신규, 수정 구분 여부 확인 필요 | flow.csv SaveData 630~632, 747~749 |
| R03 | SCP0120_DELETE_LOOKUP_MASTER 가 SCP_OPMZ_LOOKUP_MASTER_DETAIL 을 SELECT, DELETE 하고 SCP_OPMZ_LOOKUP_MASTER 를 DELETE 함. 마스터 삭제 시 상세 행도 지움. SP 안 실행 순서는 확인 필요 | endpoints.csv 631줄 objects |
| R04 | SCP0120_SAVE_LOOKUP_MASTER 가 SCP_OPMZ_LOOKUP_MASTER INSERT/UPDATE, SCP_OPMZ_LOOKUP_MASTER_DETAIL UPDATE, SCP_OPMZ_LOOKUP_MASTER_H INSERT 함. EXEC SCP0120_SCP_OPT_LOOKUP_MASTER_HIST. 상세 UPDATE 컬럼은 확인 필요 | endpoints.csv 630, 632줄 objects |
| R05 | 저장, 삭제 SP 4개(SCP0120_SAVE_LOOKUP_MASTER, SCP0120_DELETE_LOOKUP_MASTER, SCP0120_SAVE_LOOKUP_MASTER_DETAIL, SCP0120_DELETE_LOOKUP_MASTER_DETAIL)가 EXEC PR_SCM_SYS_LOG_BATCH, INSERT SCM_SYS_LOG_BATCH 함 | endpoints.csv objects |
| R06 | 헤더 끝 * 표시 컬럼은 Lookup Type 시트 13개(LOOKUP_TYPE, DESCRIPTION, LOOKUP_GROUP, SEGMENT1~SEGMENT9, SEGMENT10), Lookup Values 시트 1개(LOOKUP_TYPE)임. 저장 전 필수값 검증 코드 추출 결과 없음. 검증 위치(화면, SP) 확인 필요 | grid_code.csv 189~203, 234줄 |
| R07 | 조회 조건 값: clbPlanGroup 체크 CODE(CString.GetCheckedListValue, FindData_Main:382), NowGroupID(FindData_Main:384). SP 파라미터 매핑과 cboValid, txtLookupType 전달 여부는 확인 필요 | Fact Pack 4장, meta_reads.csv |
| R08 | System* 콤보(LOOKUP_GROUP) 목록은 Data.Common(Data.Type.LookupCommon, false, CConstVariable.System) 임. CConstVariable.System 값 미확인 | grid_code.csv 191줄 |
| R09 | Valid(VALID_YN), Admin*(SEGMENT10) 콤보 목록은 Data.Common(Data.Type.YesOrNo, false) 임. 원천 테이블 미확인 | grid_code.csv 192, 203, 244줄 |
| R10 | 상세 조회 시 NowGroupID(483줄), dtPlanGroupAll NAME(512, 516줄)을 읽음. 용도 확인 필요 | meta_reads.csv |
| R11 | FindData_Sub:467 에서 col.Visible = false 설정함. 대상 컬럼 미확인 | props.csv 467줄 |
| R12 | 날짜, 버킷 규칙 추출 결과 없음. 날짜 컬럼은 CREATION_DATE, LAST_UPDATE_DATE(DateTime) 2개씩임 | grid_code.csv 220, 222, 263, 265줄 |
| R13 | division 분기 없음. 분기 조건은 spreadInfo.SheetName 비교 2개뿐임 | grid_code.csv conditions |

## 5. 데이터 흐름

| 엔드포인트 | SP | 호출 위치 | 읽기 테이블 | 쓰기 테이블 | 하위 EXEC |
|---|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | 없음. 코드분기 UP_FX_GetCommonDataList | 필드 dtSystem:35 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| `biz:CommonData.YesOrNo` | 없음 | InitControls:152, 필드 dtYesOrNo:36 | 미확인 | 없음 | 없음 |
| `SCP.SCP0121_GET_SEARCH_INFO` | SCP0121_GET_SEARCH_INFO | GetPlanGroupByUserID:306 | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | 없음 |
| `SCP.SCP0120_GET_LOOKUP_MASTER` | SCP0120_GET_LOOKUP_MASTER | FindData_Main:399 | SCP_OPMZ_LOOKUP_MASTER | 없음 | 없음 |
| `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | SCP0120_GET_LOOKUP_MASTER_DETAIL | FindData_Sub:438 | SCP_OPMZ_LOOKUP_MASTER_DETAIL | 없음 | 없음 |
| `SCP.SCP0120_SAVE_LOOKUP_MASTER` | SCP0120_SAVE_LOOKUP_MASTER | SaveData:630, SaveData:632 | 없음 | SCP_OPMZ_LOOKUP_MASTER(INSERT, UPDATE), SCP_OPMZ_LOOKUP_MASTER_DETAIL(UPDATE), SCP_OPMZ_LOOKUP_MASTER_H(INSERT), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH, SCP0120_SCP_OPT_LOOKUP_MASTER_HIST |
| `SCP.SCP0120_DELETE_LOOKUP_MASTER` | SCP0120_DELETE_LOOKUP_MASTER | SaveData:631 | SCP_OPMZ_LOOKUP_MASTER_DETAIL | SCP_OPMZ_LOOKUP_MASTER_DETAIL(DELETE), SCP_OPMZ_LOOKUP_MASTER(DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH |
| `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | SCP0120_SAVE_LOOKUP_MASTER_DETAIL | SaveData:747, SaveData:749 | 없음 | SCP_OPMZ_LOOKUP_MASTER_DETAIL(INSERT, UPDATE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH |
| `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL` | SCP0120_DELETE_LOOKUP_MASTER_DETAIL | SaveData:748 | 없음 | SCP_OPMZ_LOOKUP_MASTER_DETAIL(DELETE), SCM_SYS_LOG_BATCH(INSERT) | PR_SCM_SYS_LOG_BATCH |

- 엔드포인트 이름은 화면설계서 §5 액션 명세, 단위테스트 근거 열과 같은 이름을 씀
- 활성 엔드포인트 9개, SP 7개임. 주석 처리 호출 1건(783줄)은 집계에서 뺌

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division 분기 | 코드 분기 없음. 메타 테이블에 PROGRAM_ID 행 없음 |
| division별 그리드 | 14개 division(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC)에서 Lookup Type 34컬럼, Lookup Values 43컬럼으로 같음 |
| 사용자 그룹 | NowGroupID 를 GetPlanGroupByUserID:295, FindData_Main:384, FindData_Sub:483 에서 읽음 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 3행. 그룹, C/R/U/D 값 미확인 |
| 코드 권한 분기 | 추출 결과 없음 |
| Admin* 컬럼 | Lookup Type 시트 SEGMENT10 이 YesOrNo 콤보임. 권한 연동 여부 미확인 |

## 7. 외부 인터페이스

외부 시스템 연계 추출 결과 없음. 로그 기록 SP PR_SCM_SYS_LOG_BATCH 는 DB 안 호출임.

## 8. 미확정·확인 필요

| No | 위치 | 내용 |
|---:|---|---|
| 1 | GetPlanGroupByUserID:306 | 진입점 미연결로 분류됨. clbPlanGroup 목록 채우는 호출 시점 확인 필요 |
| 2 | InitControls:152 | YesOrNo DataBind 대상이 cboValid 인지 cboLookupGroup 인지 확인 필요 |
| 3 | SaveData:630, 632 / 747, 749 | 같은 SAVE SP 2번 호출 구분 조건 확인 필요 |
| 4 | SaveData | 마스터, 상세 저장 트랜잭션 단위 확인 필요 |
| 5 | FindData_Main:382, 384 | Plan Group CODE, NowGroupID, cboValid, txtLookupType 의 SP 파라미터 매핑 확인 필요 |
| 6 | SpdMain_CellDoubleClick | FindData_Sub 에 넘기는 키 컬럼 확인 필요 |
| 7 | FindData_Sub:467, 512, 516 | 숨김 대상 컬럼, dtPlanGroupAll 원천과 NAME 용도 확인 필요 |
| 8 | SCP0120_SAVE_LOOKUP_MASTER | SCP_OPMZ_LOOKUP_MASTER_DETAIL UPDATE 조건, 컬럼 확인 필요 |
| 9 | R06 | 필수 표시(*) 컬럼의 검증 위치 확인 필요 |
| 10 | `biz:CommonData.YesOrNo` | 원천 테이블 미확인 |
| 11 | DB 메타 | TB_FX_GroupMenuAuth 3행, TB_FX_SearchCondition 4행, SCM_ADM_LOOKUP_MASTER_DETAIL 1행 값 미확인 |
| 12 | 메뉴 | TB_FX_MenuItemInfo 1행 있음. 메뉴 위치 미확인 |
