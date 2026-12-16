# SCP0124 Plan Group Dashboard 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0124 |
| 폼 클래스 | SCP0124_PlanGroupDashboard |
| 도메인 | SCP |
| 업무 목적 | Plan Group 단위 진행 상태 조회 화면임. 업무 정의 원문 없음, 확인 필요 |
| 범위 | 조회 전용. 저장, 삭제 엔드포인트 0건 |
| 활성 엔드포인트 | 4건 (FoxQuery 2건, biz 2건) |
| 주석 처리 호출 | 0건 |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0124_PlanGroupDashboard\SCP0124_PlanGroupDashboard.csproj, .sln 미등록 |

## 2. 사용자 시나리오

| 순번 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls:135 에서 `biz:CommonData.YesOrNo` 호출, UsrComboBox.DataBind 로 CODE, NAME 바인딩 | Y/N 콤보 목록 채움. 대상 컨트롤은 cboCompleted 후보, 확인 필요 |
| 2 | 화면 열기 | CreateSpread:240 AddSheet, SetSpreadInit:264 SetSheetHeaderColumnSCP | spdMain 에 시트 Plan Group Dashboard 생성, 메타 13개 컬럼 헤더 표시 |
| 3 | Division 변경 | ClbDivision_SelectedIndexChanged 실행 | 핸들러 본문 미확인. `SCP.SCP0121_GET_SEARCH_INFO` 호출 여부 확인 필요 |
| 4 | Plan Group 변경 | CboPlanGroup_SelectedIndexChanged 실행 | 핸들러 본문 미확인 |
| 5 | Period, Plant, Plan Group, Completed 입력 후 조회 | FindButton > FindData_Main:321 에서 `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` 호출. SP SCP0124_GET_PLAN_GROUP_DASHBOARD 실행 | FindData_Main:299 ChangeSheet 로 Plan Group Dashboard 시트에 결과 표시 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls:135 → biz:CommonData.YesOrNo → 콤보 바인딩(CODE, NAME)
  CreateSpread:240 AddSheet("Plan Group Dashboard") → InitSpread:253 ChangeActiveSheet
  → SetSpreadInit:264 SetSheetHeaderColumnSCP(siObj, 1, false, "") → 헤더 13개 컬럼

[조회조건 변경]
  cboDivision 변경 → ClbDivision_SelectedIndexChanged → (본문 미확인)
  cboPlanGroup 변경 → CboPlanGroup_SelectedIndexChanged → (본문 미확인)

[조회]
  FindButton → FindData_Main
  → GetCheckedListValue:301, GetCheckedListValue:304 (CODE 값 연결)
  → FindData_Main:299 ChangeSheet("Plan Group Dashboard")
  → FindData_Main:321 SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD
  → SP SCP0124_GET_PLAN_GROUP_DASHBOARD → spdMain 표시

[진입점 미연결]
  GetSearchInfo:187 → SCP.SCP0121_GET_SEARCH_INFO → SP SCP0121_GET_SEARCH_INFO
  필드 dtProcessCdAll:46 → biz:CommonData.CommonDataList [code=LookupCommon]
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 | 상태 |
|---:|---|---|---|
| 1 | Period 필수 입력임 | layoutControlItem6 Text "Period*" (Designer.cs:335) | 검증 코드 위치, 메시지 확인 필요 |
| 2 | 체크 목록 선택값을 CODE 기준으로 연결해 SP 에 전달함 | GetCheckedListValue FindData_Main:301, 304 | 대상 컨트롤, 파라미터 순서 확인 필요 |
| 3 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 STRING_SPLIT 를 참조함 | endpoints.csv objects REF:STRING_SPLIT | 분리 대상 파라미터 미확인 |
| 4 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 FN_CHAR_TO_DATE 를 참조함 | endpoints.csv objects REF:FN_CHAR_TO_DATE | 적용 컬럼 미확인 |
| 5 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 SCM_SYS_CALENDAR_M 을 읽음 | endpoints.csv objects | 날짜, 버킷 규칙 미확인 |
| 6 | SP SCP0124_GET_PLAN_GROUP_DASHBOARD 가 #OPMZ_LAST_ACTV_CD 에 넣은 뒤 다시 읽음 | INSERT:#OPMZ_LAST_ACTV_CD, SELECT:#OPMZ_LAST_ACTV_CD | 적재 조건 미확인 |
| 7 | SP SCP0121_GET_SEARCH_INFO 가 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO 에 넣은 뒤 다시 읽음 | endpoints.csv objects | 분기 조건 미확인 |
| 8 | 실 테이블 쓰기 없음 | 두 SP 의 INSERT 대상이 임시 테이블뿐임 | 확인함 |
| 9 | SP 분기 조건 | Fact Pack 에 SP 본문 없음 | 확인 필요 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | 필드 dtProcessCdAll:46 (진입점 미연결) | UP_FX_GetCommonDataList (코드분기, DB 보강) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `biz:CommonData.YesOrNo` | Form_Load > InitControls:135 | 없음 | 없음 (DB 보강 없음) | 없음 |
| `SCP.SCP0121_GET_SEARCH_INFO` | GetSearchInfo:187 (진입점 미연결) | SCP0121_GET_SEARCH_INFO | SCM_MST_DIVISION, SCM_MST_LINE_SN, SCM_MST_FACTORY_SN, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_LINE_OSP, SCM_MST_SITE, SCM_MST_VENDOR, SCP_MST_CAPA_LINE, SCP_OPMZ_PLAN_GR_M, SCM_ADM_LOOKUP_MASTER, SCM_OPERATION_M_SN | 임시 테이블만: #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO |
| `SCP.SCP0124_GET_PLAN_GROUP_DASHBOARD` | FindButton > FindData_Main:321 | SCP0124_GET_PLAN_GROUP_DASHBOARD | SCP_OPMZ_PLAN_GR_ACTV_M, SCP_OPMZ_PLAN_GR_M, SCP_OPMZ_PLAN_CTRL_ACTV_M, SCP_OPMZ_PLAN_CTRL_ACTV_RUN_M, OPMZ_ACTIVITY, SCM_SYS_CALENDAR_M, SCP_OPMZ_PLAN_GR_LINE_M, SCM_ADM_LOOKUP_MASTER_DETAIL | 임시 테이블만: #OPMZ_LAST_ACTV_CD |

엔드포인트 이름은 화면설계서 §5 액션 명세, 단위테스트 근거 열과 같은 이름을 씀.

## 6. division·권한별 변형

| 구분 | 사실 |
|---|---|
| Grid division 차이 | 대상 division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 13개로 같음 |
| 코드 division 분기 | division 비교 분기 0건, 판단불가 분기 0건 |
| Division 조회조건 | cboDivision 변경 시 ClbDivision_SelectedIndexChanged 실행. RefreshPlantIdByDivision:216, RefreshPlanGroupByDivision:225 메서드가 있음. 핸들러와 연결 여부 미확인 |
| 메뉴 권한 | TB_FX_ProgramInfo 1행, TB_FX_MenuItemInfo 1행, TB_FX_GroupMenuAuth 3행. 그룹별 C/R/U/D 값 확인 필요 |
| 코드 기능 | 조회(R) 1건. 생성, 수정, 삭제 호출 0건 |

## 7. 외부 인터페이스

Fact Pack 에 외부 인터페이스 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 확인 방법 |
|---:|---|---|
| 1 | GetSearchInfo:187 호출 진입점 | ClbDivision_SelectedIndexChanged, RefreshPlantIdByDivision, RefreshPlanGroupByDivision 본문 |
| 2 | dtProcessCdAll:46 사용처, LookupCommon 코드값 | 필드 참조 검색 |
| 3 | ClbDivision_SelectedIndexChanged, CboPlanGroup_SelectedIndexChanged 처리 내용 | 핸들러 본문 |
| 4 | InitControls:135 YesOrNo 바인딩 대상 컨트롤 | InitControls 본문 |
| 5 | SCP0124_GET_PLAN_GROUP_DASHBOARD 파라미터 목록, 순서 | FindData_Main 299~321줄, SP 선언부 |
| 6 | Period 필수 검증 메시지 | FindData_Main 본문 |
| 7 | 두 SP 분기 조건, 날짜 규칙 | SP 본문 |
| 8 | Division 조회조건 데이터 출처 | InitControls 본문 |
| 9 | TB_FX_GroupMenuAuth 3행 권한 값 | dbmeta_dbo_TB_FX_GroupMenuAuth.csv |
