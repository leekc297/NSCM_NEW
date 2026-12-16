=== FILE: business_analysis.md ===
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

=== FILE: screen_design.md ===
# SCP0120 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0120 |
| 화면명 | SCP0120_ConstraintMgmt (Form Text 원문) |
| 클래스 | SCP0120_ConstraintMgmt |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음 |
| 구성 | 조회조건 3개, 그리드 2개(spdMain 상단, spdSub 하단) |
| 그리드 구성 방식 | HARDCODED. 메타 행 없음 |

## 2. 화면 레이아웃

분할 트리 (props.csv, controls.csv parent 기준):

```
this  Form  Text "SCP0120_ConstraintMgmt"
└ splitContainer1  SplitContainer  Dock Fill  Size 1162x658
  Orientation Horizontal  SplitterDistance 406
  ├ Panel1  상단  406px  61.7%
  │  ├ usrConditionPanel1  Dock Top  1162x41  Panel1 의 10.1%  UsrPanelType HidePanel
  │  │  └ usrLayoutControl1  Dock Fill  1162x41  Text "usrLayoutControl1"
  │  │     └ layoutControlGroup1  1162x45  (parent 미추출)
  │  │        ├ layoutControlItem2  250x25  Text "Plan Group"   Control = clbPlanGroup 182x21
  │  │        ├ layoutControlItem5  114x25  Text "Valid"        Control = cboValid 80x20
  │  │        ├ layoutControlItem1  326x25  Text "Lookup Type"  Control = txtLookupType 245x20
  │  │        └ emptySpaceItem1     452x25
  │  └ spdMain  Dock Fill  1162x365  Panel1 의 89.9%
  │     └ spdMain_Sheet1  시트 "Lookup Type"
  ├ 분할선  4px  0.6%  (658 - 406 - 248)
  └ Panel2  하단  248px  37.7%
     └ spdSub  Dock Fill  1162x248
        └ spdSub_Sheet1  시트 "Lookup Values"

parent 없음: cboLookupGroup  UsrComboBox  182x20  LayoutControlItem 연결 없음
```

와이어프레임:

```
+--------------------------------------------------------------------------+
| 툴바: FindButton, SaveButton, EditButton  (프레임워크, 라벨, 위치 확인 필요) |
+--------------------------------------------------------------------------+
| Plan Group [clbPlanGroup] | Valid [cboValid] | Lookup Type [txtLookupType] | 빈칸 | 41px
|   250 (21.5%)             |  114 (9.8%)      |  326 (28.1%)                | 452 (38.9%)
+--------------------------------------------------------------------------+
| spdMain  [Lookup Type]                                            365px  |
|                                                                          |
+=========================== 분할선 4px ===================================+
| spdSub   [Lookup Values]                                          248px  |
+--------------------------------------------------------------------------+
```

- 조회조건 좌우 순서는 Designer 선언 순서(clbPlanGroup, cboValid, txtLookupType) 기준임. 좌표 미확인
- 항목 폭 합 1142, 그룹 폭 1162. 차이 20px 는 여백으로 추정하지 않음. 미확인
- layoutControlGroup1 높이 45, usrConditionPanel1 높이 41 로 다름
- 팝업 추출 결과 없음

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 영역(접기 지원 여부 확인 필요) |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl1" | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" | 미확인. 목록 원천 `SCP.SCP0121_GET_SEARCH_INFO` 후보 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboValid | UsrComboBox | "Valid" | 미확인. YesOrNo 바인딩 대상 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtLookupType | UsrTextBox | "Lookup Type" | 없음 | 확인 필요 | 없음 | input text |
| cboLookupGroup | UsrComboBox | 없음 | 미확인 | 확인 필요 | 없음 | 확인 필요. 화면 배치 없음 |
| spdMain | FpSpread | 없음 | 빈 그리드 | 해당없음 | CellDoubleClick → SpdMain_CellDoubleClick(.ctor:129) | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트명 "Lookup Type" | 34컬럼 정의 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spdSub | FpSpread | 없음 | 빈 그리드 | 해당없음 | 없음 | Wijmo FlexGrid |
| spdSub_Sheet1 | SheetView | 시트명 "Lookup Values" | 43컬럼 정의 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |

- 폼 이벤트 Load → Form_Load(.ctor:128)
- 컨트롤 이름은 단위테스트 절차 열에서 그대로 씀

## 4. 그리드 명세

공통: 출처 HARDCODED(InitSpread), 병합 FPMerge.None, division 14개 같은 정의임. 컬럼별 잠금(Locked) 설정 추출 결과 없음. 편집 열은 미확인으로 적음.

### 4-1. Lookup Type (spdMain, InitSpread 188~222줄)

| No | 줄 | 컬럼 | 헤더 | 타입 | 폭 | 정렬 | 출처 | division별 표시 | 편집 |
|---:|---:|---|---|---|---:|---|---|---|---|
| 1 | 188 | LOOKUP_TYPE_KEY | Lookup TypeKey | Text | 160 | | HARDCODED | 14개 숨김 | 미확인 |
| 2 | 189 | LOOKUP_TYPE | Lookup Type* | Text | 160 | | HARDCODED | 14개 표시 | 미확인 |
| 3 | 190 | DESCRIPTION | Description* | Text | 220 | | HARDCODED | 14개 표시 | 미확인 |
| 4 | 191 | LOOKUP_GROUP | System* | Combo(dtSystem) | 80 | Center | HARDCODED | 14개 표시 | 미확인 |
| 5 | 192 | VALID_YN | Valid | Combo(dtYesOrNo) | 50 | Center | HARDCODED | 14개 표시 | 미확인 |
| 6 | 193 | SEGMENT1 | Segment1* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 7 | 194 | SEGMENT2 | Segment2* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 8 | 195 | SEGMENT3 | Segment3* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 9 | 196 | SEGMENT4 | Segment4* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 10 | 197 | SEGMENT5 | Segment5* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 11 | 198 | SEGMENT6 | Segment6* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 12 | 199 | SEGMENT7 | Segment7* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 13 | 200 | SEGMENT8 | Segment8* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 14 | 201 | SEGMENT9 | Segment9* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 15 | 203 | SEGMENT10 | Admin* | Combo(dtYesOrNo) | 50 | Center | HARDCODED | 14개 표시 | 미확인 |
| 16 | 204 | ATTRIBUTE1 | Attribute1 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 17 | 205 | ATTRIBUTE2 | Attribute2 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 18 | 206 | ATTRIBUTE3 | Attribute3 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 19 | 207 | ATTRIBUTE4 | Attribute4 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 20 | 208 | ATTRIBUTE5 | Attribute5 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 21 | 209 | ATTRIBUTE6 | Attribute6 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 22 | 210 | ATTRIBUTE7 | Attribute7 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 23 | 211 | ATTRIBUTE8 | Attribute8 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 24 | 212 | ATTRIBUTE9 | Attribute9 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 25 | 213 | ATTRIBUTE10 | Attribute10 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 26 | 214 | ATTRIBUTE11 | Attribute11 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 27 | 215 | ATTRIBUTE12 | Attribute12 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 28 | 216 | ATTRIBUTE13 | Attribute13 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 29 | 217 | ATTRIBUTE14 | Attribute14 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 30 | 218 | ATTRIBUTE15 | Attribute15 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 31 | 219 | CREATED_BY | Created By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 32 | 220 | CREATION_DATE | Creation Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |
| 33 | 221 | LAST_UPDATED_BY | Last Updated By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 34 | 222 | LAST_UPDATE_DATE | Last Update Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |

- 정의 34개, bVisible true 33개, false 1개(LOOKUP_TYPE_KEY)
- dtSystem = Data.Common(Data.Type.LookupCommon, false, CConstVariable.System), dtYesOrNo = Data.Common(Data.Type.YesOrNo, false)

### 4-2. Lookup Values (spdSub, InitSpread 234~279줄)

| No | 줄 | 컬럼 | 헤더 | 타입 | 폭 | 정렬 | 출처 | division별 표시 | 편집 |
|---:|---:|---|---|---|---:|---|---|---|---|
| 1 | 234 | LOOKUP_TYPE | Lookup Type* | Text | 160 | | HARDCODED | 14개 표시 | 미확인 |
| 2 | 235 | SEGMENT1 | Segment1 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 3 | 236 | SEGMENT2 | Segment2 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 4 | 237 | SEGMENT3 | Segment3 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 5 | 238 | SEGMENT4 | Segment4 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 6 | 239 | SEGMENT5 | Segment5 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 7 | 240 | SEGMENT6 | Segment6 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 8 | 241 | SEGMENT7 | Segment7 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 9 | 242 | SEGMENT8 | Segment8 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 10 | 243 | SEGMENT9 | Segment9 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 11 | 244 | VALID_YN | Valid | Combo(dtYesOrNo) | 50 | Center | HARDCODED | 14개 표시 | 미확인 |
| 12 | 245 | ATTRIBUTE1 | Attribute1 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 13 | 246 | ATTRIBUTE2 | Attribute2 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 14 | 247 | ATTRIBUTE3 | Attribute3 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 15 | 248 | ATTRIBUTE4 | Attribute4 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 16 | 249 | ATTRIBUTE5 | Attribute5 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 17 | 250 | ATTRIBUTE6 | Attribute6 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 18 | 251 | ATTRIBUTE7 | Attribute7 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 19 | 252 | ATTRIBUTE8 | Attribute8 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 20 | 253 | ATTRIBUTE9 | Attribute9 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 21 | 254 | ATTRIBUTE10 | Attribute10 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 22 | 255 | ATTRIBUTE11 | Attribute11 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 23 | 256 | ATTRIBUTE12 | Attribute12 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 24 | 257 | ATTRIBUTE13 | Attribute13 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 25 | 258 | ATTRIBUTE14 | Attribute14 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 26 | 259 | ATTRIBUTE15 | Attribute15 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 27 | 260 | DISPLAY_SEQ | Display Seq | Text | 60 | Center | HARDCODED | 14개 표시 | 미확인 |
| 28 | 261 | DESCRIPTION | Description | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 29 | 262 | CREATED_BY | Created By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 30 | 263 | CREATION_DATE | Creation Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |
| 31 | 264 | LAST_UPDATED_BY | Last Updated By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 32 | 265 | LAST_UPDATE_DATE | Last Update Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |
| 33 | 267 | SEGMENT10 | Segment10 | Text | 0 | | HARDCODED | 14개 표시(폭 0) | 미확인 |
| 34 | 270 | SEGMENT1_KEY | Segment1 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 35 | 271 | SEGMENT2_KEY | Segment2 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 36 | 272 | SEGMENT3_KEY | Segment3 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 37 | 273 | SEGMENT4_KEY | Segment4 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 38 | 274 | SEGMENT5_KEY | Segment5 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 39 | 275 | SEGMENT6_KEY | Segment6 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 40 | 276 | SEGMENT7_KEY | Segment7 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 41 | 277 | SEGMENT8_KEY | Segment8 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 42 | 278 | SEGMENT9_KEY | Segment9 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 43 | 279 | SEGMENT10_KEY | Segment10 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |

- 정의 43개, bVisible true 33개(SEGMENT10 폭 0 포함), false 10개(SEGMENT1_KEY~SEGMENT10_KEY)
- LOOKUP_GROUP, LOOKUP_TYPE_KEY 컬럼 없음. SEGMENT1~SEGMENT9 헤더에 * 없음
- grid_effective.csv 의 Lookup Values 라벨 열에 Segment1*, Description*, Admin* 가 있음. grid_code.csv 원문(235, 261, 267줄)은 Segment1, Description, Segment10 이라 grid_code.csv 를 따름
- grid_effective.csv 컬럼 수 34, 43 은 bVisible false 컬럼을 포함한 정의 수임
- FindData_Sub:467 col.Visible = false 로 추가 숨김함. 대상 미확인
- 컬럼 헤더 스타일: Designer 116~119, 344~347줄 Parent ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red, 정렬 General

## 5. 액션 명세

| No | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---:|---|---|---|---|---|
| 1 | this.Load | Form_Load | InitControls:152 에서 UsrComboBox.DataBind | `biz:CommonData.YesOrNo` | 조회조건 콤보 목록. 대상 컨트롤 확인 필요 |
| 2 | 필드 초기화 dtSystem:35 | 진입점 미연결 | Data.Common LookupCommon | `biz:CommonData.CommonDataList` [code=LookupCommon] | spdMain System* 콤보 목록 |
| 3 | 필드 초기화 dtYesOrNo:36 | 진입점 미연결 | Data.Common YesOrNo | `biz:CommonData.YesOrNo` | spdMain Valid, Admin* 콤보, spdSub Valid 콤보 목록 |
| 4 | 호출 시점 확인 필요 | GetPlanGroupByUserID | NowGroupID 읽고 조회 | `SCP.SCP0121_GET_SEARCH_INFO` | clbPlanGroup 목록 |
| 5 | 툴바 조회 | FindButton | FindData_Main:399 | `SCP.SCP0120_GET_LOOKUP_MASTER` | spdMain(Lookup Type) 바인딩 |
| 6 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | FindData_Sub:438 | `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | spdSub(Lookup Values) 바인딩 |
| 7 | 툴바 편집 | EditButton | 포커스 그리드 spdMain(349줄), spdSub(357줄) GetSheetInfo | 없음 | 행 추가, 삭제 표시 |
| 8 | 툴바 저장 | SaveButton | SaveData:630 마스터 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` | SCP_OPMZ_LOOKUP_MASTER 반영 |
| 9 | 툴바 저장 | SaveButton | SaveData:631 마스터 삭제 | `SCP.SCP0120_DELETE_LOOKUP_MASTER` | SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL 삭제 |
| 10 | 툴바 저장 | SaveButton | SaveData:632 마스터 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` | SCP_OPMZ_LOOKUP_MASTER 반영 |
| 11 | 툴바 저장 | SaveButton | SaveData:747 상세 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | SCP_OPMZ_LOOKUP_MASTER_DETAIL 반영 |
| 12 | 툴바 저장 | SaveButton | SaveData:748 상세 삭제 | `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL` | SCP_OPMZ_LOOKUP_MASTER_DETAIL 삭제 |
| 13 | 툴바 저장 | SaveButton | SaveData:749 상세 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | SCP_OPMZ_LOOKUP_MASTER_DETAIL 반영 |
| 14 | 저장 후 | SaveData | FindData_Main:399 → FindData_Sub:438 | `SCP.SCP0120_GET_LOOKUP_MASTER`, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | spdMain, spdSub 재조회 |

- FindButton, SaveButton, EditButton 은 += 배선 없음. 프레임워크 툴바 진입점임
- 주석 처리 호출(783줄)은 액션에서 제외함

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | Lookup Type 시트 헤더 * 13개, Lookup Values 시트 1개 |
| 필수값 검증 코드 | 추출 결과 없음. 확인 필요 |
| 메시지 원문 | 추출 결과 없음. 확인 필요 |
| 저장 대상 | GetChanges(ROW_ID) 변경 행 |
| 변경 없음 저장 | 동작 확인 필요 |

## 7. 권한 (C/R/U/D)

| 항목 | 내용 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0120 3행. 그룹별 C/R/U/D 값 미확인 |
| TB_FX_SearchCondition | 4행. 저장 조회조건 값 미확인 |
| TB_FX_Favorite | 1행 |
| 코드 권한 분기 | 추출 결과 없음 |
| 사용자 그룹 | NowGroupID 3곳(295, 384, 483줄) |

## 8. To-Be 전환 메모

| No | AS-IS | To-Be |
|---:|---|---|
| 1 | splitContainer1 상하 406:248 | 상하 분할 레이아웃. 상단 61.7%, 하단 37.7% |
| 2 | clbPlanGroup UsrCheckedList2 | Wijmo MultiSelect. 체크 CODE 목록을 조회 파라미터로 넘김 |
| 3 | spdMain, spdSub FpSpread | Wijmo FlexGrid 2개. 하드코딩 컬럼 77개를 컬럼 메타로 등록할지 결정 필요 |
| 4 | bVisible false 컬럼 11개 | FlexGrid 컬럼 visible false |
| 5 | Lookup Values SEGMENT10 폭 0 | 표시, 숨김 결정 필요 |
| 6 | GetChanges ROW_ID | FlexGrid CollectionView 추가, 수정, 삭제 행 추적으로 바꿈 |
| 7 | 마스터 SP 3건 → 상세 SP 3건 개별 호출 | 저장 API 트랜잭션 단위 결정 필요 |
| 8 | SCP0121_GET_SEARCH_INFO 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | Oracle 19c 에 # 임시 테이블 없음. GTT 또는 WITH 절로 변환 |
| 9 | dbo 메타 테이블 | Oracle 스키마 메타로 이관. 대상 스키마 확인 필요 |
| 10 | 헤더 * 표시 | 필수 컬럼 표시와 저장 전 검증 위치 결정 필요 |
| 11 | cboLookupGroup 배치 없음 | 용도 확인 뒤 이관 여부 결정 |

## 9. 미확정

| No | 내용 |
|---:|---|
| 1 | 메뉴 위치, 툴바 버튼 라벨 |
| 2 | 조회조건 좌우 순서(좌표 미확인) |
| 3 | YesOrNo DataBind 대상(cboValid, cboLookupGroup) |
| 4 | clbPlanGroup 목록 로드 시점(GetPlanGroupByUserID) |
| 5 | 더블클릭 시 상세 조회 키 컬럼 |
| 6 | FindData_Sub:467 숨김 대상 컬럼 |
| 7 | 컬럼별 편집 가능 여부 |
| 8 | SaveButton:369 이 PersonalSettingPopup.SaveData 로도 연결됨. 화면 SaveData(630~749줄)와 같은 메서드인지 확인 필요 |

=== FILE: unit_test.md ===
# SCP0120 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0120-001 | 초기화 | SCP0120 메뉴 권한 있는 계정 로그인 | 화면 열기 | 없음 | Form_Load 실행, InitControls 에서 YesOrNo 콤보 바인딩함. cboValid 목록 표시 여부 확인 필요 | Form_Load, InitControls:152, `biz:CommonData.YesOrNo` |
| TC-SCP0120-002 | 초기화 | 화면 열림 | spdMain 행 추가 후 System* 셀 콤보 펼치기 | 없음 | LookupCommon(CConstVariable.System) 목록 표시함 | `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList, Lookup Type |
| TC-SCP0120-003 | 초기화 | 화면 열림 | spdMain Valid, Admin* 셀, spdSub Valid 셀 콤보 펼치기 | 없음 | YesOrNo 목록 표시함. 값 목록 확인 필요 | `biz:CommonData.YesOrNo`, Lookup Type, Lookup Values |
| TC-SCP0120-004 | 초기화 | 화면 열림 | clbPlanGroup 목록 펼치기 | 로그인 NowGroupID | SCP0121_GET_SEARCH_INFO 결과로 목록 채움. 호출 시점 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO, GetPlanGroupByUserID:306 |
| TC-SCP0120-005 | 그리드 | 화면 열림 | spdMain 컬럼 헤더 확인 | 없음 | 표시 33개, LOOKUP_TYPE_KEY 숨김. 헤더 원문과 폭이 화면설계서 §4-1 과 일치함 | Lookup Type, spdMain_Sheet1, InitSpread 188~222 |
| TC-SCP0120-006 | 그리드 | 화면 열림 | spdSub 컬럼 헤더 확인 | 없음 | 표시 33개(SEGMENT10 폭 0 포함), SEGMENT1_KEY~SEGMENT10_KEY 숨김. LOOKUP_GROUP 없음 | Lookup Values, spdSub_Sheet1, InitSpread 234~279 |
| TC-SCP0120-007 | 그리드 | 화면 열림 | spdMain, spdSub 헤더 끝 * 확인 | 없음 | Lookup Type 13개(Lookup Type*, Description*, System*, Segment1*~Segment9*, Admin*), Lookup Values 1개(Lookup Type*) | Lookup Type, Lookup Values, grid_code.csv |
| TC-SCP0120-008 | 조회 | SCP_OPMZ_LOOKUP_MASTER 에 행 있음 | clbPlanGroup 체크, cboValid 선택, txtLookupType 입력 후 조회 버튼 | Plan Group 1건, Valid Y, Lookup Type 기존 값 | spdMain 에 조건 맞는 행 표시함. SP 결과 건수와 그리드 행 수 일치함 | FindButton, FindData_Main:399, `SCP.SCP0120_GET_LOOKUP_MASTER`, SCP0120_GET_LOOKUP_MASTER |
| TC-SCP0120-009 | 조회 | 화면 열림 | txtLookupType 에 없는 값 입력 후 조회 버튼 | Lookup Type ZZZ_NONE | spdMain 0행. 메시지 원문 확인 필요 | `SCP.SCP0120_GET_LOOKUP_MASTER`, Lookup Type |
| TC-SCP0120-010 | 조회 | SP 오류 유도 환경(권한 회수 등) | 조회 버튼 | 정상 조건 | 오류 표시, spdMain 갱신 없음. 메시지 원문 확인 필요 | `SCP.SCP0120_GET_LOOKUP_MASTER`, SCP0120_GET_LOOKUP_MASTER |
| TC-SCP0120-011 | 이벤트 | TC-008 조회 결과 있음 | spdMain 행 더블클릭 | 상세 있는 마스터 행 | spdSub 에 해당 Lookup Type 상세 표시함. 넘기는 키 컬럼 확인 필요 | SpdMain_CellDoubleClick, FindData_Sub:438, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL`, SCP0120_GET_LOOKUP_MASTER_DETAIL, Lookup Values |
| TC-SCP0120-012 | 이벤트 | 상세 없는 마스터 행 있음 | spdMain 행 더블클릭 | 상세 0건 마스터 행 | spdSub 0행 | SpdMain_CellDoubleClick, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` |
| TC-SCP0120-013 | 이벤트 | 조회 결과 있음 | spdMain 포커스 후 편집 버튼, spdSub 포커스 후 편집 버튼 | 없음 | 포커스 그리드에만 행 추가, 삭제 표시함. 서버 호출 없음 | EditButton:349, EditButton:357, Lookup Type, Lookup Values |
| TC-SCP0120-014 | 저장 | 화면 열림 | spdMain 행 추가, 필수 컬럼 입력 후 저장 버튼 | LOOKUP_TYPE TEST_LT01, DESCRIPTION, System*, Segment1*~Segment9*, Admin* Y | SCP_OPMZ_LOOKUP_MASTER INSERT, SCP_OPMZ_LOOKUP_MASTER_H INSERT, SCM_SYS_LOG_BATCH INSERT. 재조회 후 spdMain 에 TEST_LT01 표시함 | SaveButton, SaveData:630, SaveData:632, `SCP.SCP0120_SAVE_LOOKUP_MASTER`, SCP0120_SAVE_LOOKUP_MASTER |
| TC-SCP0120-015 | 저장 | TEST_LT01 있음 | spdMain DESCRIPTION 수정 후 저장 버튼 | DESCRIPTION 변경값 | SCP_OPMZ_LOOKUP_MASTER UPDATE, 이력 INSERT. SCP_OPMZ_LOOKUP_MASTER_DETAIL UPDATE 여부 확인 필요 | `SCP.SCP0120_SAVE_LOOKUP_MASTER`, SCP0120_SAVE_LOOKUP_MASTER, SCP0120_SCP_OPT_LOOKUP_MASTER_HIST |
| TC-SCP0120-016 | 저장 | TEST_LT01 과 상세 2행 있음 | spdMain TEST_LT01 행 삭제 후 저장 버튼 | 없음 | SCP_OPMZ_LOOKUP_MASTER_DETAIL 2행, SCP_OPMZ_LOOKUP_MASTER 1행 삭제함. 재조회 후 spdMain, spdSub 에 없음 | SaveData:631, `SCP.SCP0120_DELETE_LOOKUP_MASTER`, SCP0120_DELETE_LOOKUP_MASTER |
| TC-SCP0120-017 | 저장 | TEST_LT01 상세 조회됨 | spdSub 행 추가, 값 입력 후 저장 버튼 | LOOKUP_TYPE TEST_LT01, SEGMENT1 값, VALID_YN Y, DISPLAY_SEQ 1 | SCP_OPMZ_LOOKUP_MASTER_DETAIL INSERT, SCM_SYS_LOG_BATCH INSERT. 재조회 후 spdSub 표시함 | SaveData:747, SaveData:749, `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL`, SCP0120_SAVE_LOOKUP_MASTER_DETAIL, Lookup Values |
| TC-SCP0120-018 | 저장 | TEST_LT01 상세 1행 있음 | spdSub ATTRIBUTE1 수정 후 저장 버튼 | ATTRIBUTE1 변경값 | SCP_OPMZ_LOOKUP_MASTER_DETAIL UPDATE 함 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL`, SCP0120_SAVE_LOOKUP_MASTER_DETAIL |
| TC-SCP0120-019 | 저장 | TEST_LT01 상세 1행 있음 | spdSub 행 삭제 후 저장 버튼 | 없음 | SCP_OPMZ_LOOKUP_MASTER_DETAIL 1행 삭제, SCM_SYS_LOG_BATCH INSERT | SaveData:748, `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL`, SCP0120_DELETE_LOOKUP_MASTER_DETAIL |
| TC-SCP0120-020 | 저장 | spdMain, spdSub 각 1행 수정 | 저장 버튼 | 마스터 1행, 상세 1행 변경 | 마스터 SP → 상세 SP 순서로 호출, 저장 후 spdMain, spdSub 재조회함 | SaveData, FindData_Main:399, FindData_Sub:438, `SCP.SCP0120_GET_LOOKUP_MASTER`, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` |
| TC-SCP0120-021 | 저장 | 조회 결과 있음, 변경 없음 | 저장 버튼 | 없음 | GetChanges 0건. SP 호출 여부와 메시지 확인 필요 | SaveData:634, SaveData:751, `SCP.SCP0120_SAVE_LOOKUP_MASTER` |
| TC-SCP0120-022 | 저장 | 필수 컬럼 비운 신규 행 | spdMain 행 추가, Description* 비우고 저장 버튼 | DESCRIPTION 빈 값 | 검증 위치(화면, SP)와 메시지 확인 필요. DB 반영 없음 기대 여부 확인 필요 | `SCP.SCP0120_SAVE_LOOKUP_MASTER`, Lookup Type |
| TC-SCP0120-023 | 저장 | SP 오류 유도(키 중복 등) | spdMain 중복 LOOKUP_TYPE 행 추가 후 저장 버튼 | 기존 LOOKUP_TYPE 값 | 오류 표시. 앞서 실행된 SP 반영 여부(트랜잭션 단위) 확인 필요 | `SCP.SCP0120_SAVE_LOOKUP_MASTER`, SCP0120_SAVE_LOOKUP_MASTER |
| TC-SCP0120-024 | division | division 40, 81, EE 계정 각 1개 | 각 계정으로 화면 열고 spdMain, spdSub 헤더 확인 | division 40, 81, EE | 3개 division 에서 Lookup Type 34, Lookup Values 43 정의로 같음 | Lookup Type, Lookup Values, grid_effective.csv |
| TC-SCP0120-025 | 권한 | TB_FX_GroupMenuAuth 3행 값 확인 후 그룹별 계정 준비 | 그룹별 계정으로 화면 열기, 조회, 저장 | 그룹 3개 | 그룹별 C/R/U/D 값대로 버튼 활성. 값 미확인이라 기대값 확인 필요 | TB_FX_GroupMenuAuth, FindButton, SaveButton |

- 주석 처리 호출(783줄)은 테스트 케이스에서 제외함
- TEST_LT01 은 시험용 키임. 시험 후 SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL 행 삭제 필요
