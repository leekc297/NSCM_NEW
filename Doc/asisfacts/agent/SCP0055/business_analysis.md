# SCP0055 Shipment(Allo) Report 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0055 |
| 화면명 | Shipment(Allo) Report |
| 도메인 | SCP |
| AS-IS 클래스 | SCP0055_Shipment_Allo_Report |
| AS-IS 소스 | SCP0055_Shipment_Allo_Report.cs 1,516줄, SCP0055_Shipment_Allo_Report.Designer.cs 1,448줄, AssemblyInfo.cs 34줄 |
| 업무 목적 | 출하 계획과 실적을 월 단위로 조회하고 비고를 저장함. 업무 정의 원문 확인 필요 |
| 조회 범위 | Operation Group, Division, Plan Date, Gap Date, Period(From~To 월) 기준. Bucket, From Site, Team, Cell Type GR, Model, Nick Name 으로 좁힘 |
| 저장 범위 | SCM_SHIP_ALLO_REPORT 에 UPDATE, INSERT 함. 저장 컬럼 확인 필요 |
| Grid | spdMain, spdGap 2개. 시트명 Shipment(Allo) Report 1개를 두 Grid 가 사용함 |
| 제외 | 주석 처리된 호출 0건 |

## 2. 사용자 시나리오

| 번호 | 행위 | 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls 실행. biz:CommonData.CommonDataList [code=LookupCommon] 1회, DM.DM0003_GET_BUCKET_TYPE_CODE 1회 호출 | 조회조건 콤보, 체크리스트 채움. cboBucketType 에 Bucket 코드 표시 |
| 2 | Team 목록 확인 | RefreshTeam 이 UserInfoContext.Current.NowGroupID 읽음(328, 330줄) | 로그인 그룹 기준 Team 목록 표시. 목록 조건 확인 필요 |
| 3 | 조회조건 변경 | cboDivision, cboOperationGroup, cboPlanDate, cboBucketType, clbTeam 변경 시 핸들러 실행 | 핸들러별 처리는 화면설계서 §5 참조 |
| 4 | 조회 | FindButton > FindData_Main. InitSpreadDateColumn 2회(579줄 spdMain, 582줄 spdGap) 뒤 RefreshGrid(779줄), RefreshNote(1049줄) 실행 | spdMain 에 계획, 실적 수량 표시. 비고 표시 |
| 5 | 비고 입력 후 저장 | SaveButton > SaveData_Main(1274줄) 이 SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN 호출 | SCM_SHIP_ALLO_REPORT UPDATE, INSERT. 이어서 FindData_Main 재실행으로 PLAN, NOTE 재조회 |
| 6 | Grid 더블클릭 | SpdMain_CellDoubleClick 실행 | 동작 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load
    → InitControls
        → biz:CommonData.CommonDataList [code=LookupCommon]   (154줄)
        → GetBucketType → DM.DM0003_GET_BUCKET_TYPE_CODE       (271줄)
        → RefreshOperationGroup / RefreshFromSite / RefreshTeam / RefreshGapDate / RefreshPlanDate
          (GetCheckedListValue 279, 295, 296, 325, 337, 346줄. 데이터 출처 확인 필요)

[조회]
  FindButton
    → FindData_Main
        → InitSpreadDateColumn(spdMain, cboPlanDate 기준)    (579줄)
        → InitSpreadDateColumn(spdGap, cboGapDate 기준)      (582줄)
        → RefreshGrid → SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN   (779줄)
        → RefreshNote → SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE   (1049줄)
    RefreshGridGAP(1136줄), MergeGrid(726, 727줄) 호출 위치 확인 필요

[저장]
  SaveButton
    → SaveData_Main → SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN    (1274줄)
    → FindData_Main → [조회] 2~5단계 반복

[진입점 미연결]
  SCM_SYS_LOG_BATCH → SCP.PR_SCM_SYS_LOG_BATCH               (1431줄)
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R1 | 라벨 끝 '*' 표시 조건 5개: Operation Group*, Division*, Plan Date*, Gap Date*, Period*. 코드 필수 검증 여부 확인 필요 | props.csv Text 829, 844, 870, 1012, 1078줄 |
| R2 | 월 컬럼은 Period 시작월부터 dtTo 까지 1개월씩 만듦(while dtCurrent <= dtTo) | InitSpreadDateColumn 200~239줄 |
| R3 | dtBase 보다 이전 월은 컬럼 1개, 헤더 2행 'Result' | 200, 203, 204줄 |
| R4 | dtBase 보다 이후 월은 컬럼 1개, 헤더 2행 'Plan' | 209, 212, 213줄 |
| R5 | dtBase 와 같은 월은 컬럼 3개, 헤더 2행 'Result', 'Plan', 'Total'. 헤더 1행 3칸 병합 | 218~239줄 |
| R6 | 월 컬럼 헤더 1행 형식 yy/MM, 필드명 형식 yyMM, 폭 70 | 200, 209, 218, 225, 232줄 |
| R7 | spdMain 월 컬럼은 cboPlanDate 기준, spdGap 월 컬럼은 cboGapDate 기준 | FindData_Main 579, 582줄 |
| R8 | 고정 하드코딩 컬럼 SUBTOTAL(헤더 '소계'), GAP, 비고. 헤더 2행 병합 | 247~263줄 |
| R9 | 비고는 텍스트, 폭 200, 좌측 정렬, 최대 500자 | 261줄 |
| R10 | PLAN 결과 테이블이 4개 이상일 때만 SUBTOTAL 컬럼 폭을 내용에 맞춤(GetPreferredWidth + 10) | RefreshGrid 983줄 |
| R11 | spdMain, spdGap 의 0번 ~ DEPT_NAME 컬럼 폭을 내용에 맞춤 | MergeGrid 726, 727줄 |
| R12 | Team 목록은 로그인 사용자 NowGroupID 로 결정함 | RefreshTeam 328, 330줄 |
| R13 | dtBase 값 출처 확인 필요. 기준월 3컬럼 필드명이 정적 추출 기준 3개 모두 yyMM 형식으로 같음. 원문 확인 필요 | grid_code.csv 218, 225, 232줄 |
| R14 | SP 입력 파라미터, 분기 조건 원문 미확인. SP 본문 확인 필요 | Fact Pack 에 파라미터 없음 |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 위치 |
|---|---|---|---|---|
| biz:CommonData.CommonDataList | UP_FX_GetCommonDataList(code=LookupCommon 분기) | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | InitControls 154줄 |
| DM.DM0003_GET_BUCKET_TYPE_CODE | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | GetBucketType 271줄 |
| SCP.SCP0055_GET_SHIPMENT_ALLO_PLAN | SCP0055_GET_SHIPMENT_ALLO_PLAN | SCM_SYS_CALENDAR_M, TEMP_PLAN, SCP_PLAN_VERSION_V, SCM_MST_SITE, SCM_MST_ITEM_SN, SCP_ANL_SHIPMENT_PLAN_FG, SCP_MST_FINAL_ITEM, SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCP_ANL_SHIPMENT_PLAN_SEMI, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_DNM_EXFACTORY_RESULT, SSP_ANL_SHIP_CONFIRM | 임시 테이블 10개만 씀: #TMP_SCP0055_PLAN_FG, #TMP_SCP0055_PLAN_SEMI, #TMP_SCP0055_PLAN, #TMP_SCP0055_PLAN_TOTAL, #TMP_SCP0055_RESULT1, #TMP_SCP0055_RESULT2, #TMP_SCP0055_RESULT11, #TMP_SCP0055_RESULT22, #TMP_SCP0055_RESULT3, #TMP_SCP0055_PLAN_RESULT | RefreshGrid 779줄 |
| SCP.SCP0055_GET_SHIPMENT_ALLO_NOTE | SCP0055_GET_SHIPMENT_ALLO_NOTE | SCM_SHIP_ALLO_REPORT | 없음 | RefreshNote 1049줄 |
| SCP.SCP0055_SAVE_SHIPMENT_ALLO_PLAN | SCP0055_SAVE_SHIPMENT_ALLO_PLAN | 없음 | SCM_SHIP_ALLO_REPORT(UPDATE, INSERT) | SaveData_Main 1274줄 |
| SCP.PR_SCM_SYS_LOG_BATCH | PR_SCM_SYS_LOG_BATCH | 없음 | SCM_SYS_LOG_BATCH(INSERT) | SCM_SYS_LOG_BATCH 1431줄, 진입점 미연결 |

- SCP0055_GET_SHIPMENT_ALLO_PLAN 이 STRING_SPLIT 을 참조함. Oracle 전환 대상임
- TEMP_PLAN 은 '#' 없이 SELECT 대상으로 추출됨. 실테이블, CTE 여부 확인 필요
- RefreshGrid 가 결과 행에서 읽는 컬럼 8개: SITE_NAME, SITE_ID, EXTRA_SPEC, NICK_NAME, DEPT_ID, DEPT_NAME, YYYYMMDD, QTY(822~918줄)
- PLAN 결과 테이블 4개 각각의 용도 확인 필요

## 6. division·권한별 변형

| 구분 | 사실 |
|---|---|
| division | 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 고정 컬럼 9개로 같음. 메타 DIVISION_ID 분기 0건, 코드 division 분기 0건 |
| 월 컬럼 | Period, dtBase 로 개수 결정. division 영향 없음 |
| Team 목록 | NowGroupID 기준으로 달라짐 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 11행. C/R/U/D 값 확인 필요 |
| 버튼 메서드 | FindButton, SaveButton, EditButton(502줄). Delete 메서드 0건 |
| OnShown | 1458줄에서 NowGroupID, USER_ID 읽음. 권한 판정 사용 여부 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 사실 없음

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SCM_SYS_LOG_BATCH(1431줄) 호출 진입점 | flow.csv unreached |
| 2 | 콤보 데이터 출처: Operation Group, Division, Plan Date, Gap Date, Cell Type GR, From Site, Team | 엔드포인트는 LookupCommon 1건만 추출됨 |
| 3 | dtBase 출처, 기준월 3컬럼 필드명 | grid_code.csv 218~236줄 |
| 4 | PLAN 결과 테이블 4개 구성 | RefreshGrid 983줄 |
| 5 | 메타 FROM_SITE, TEAM_NAME 과 결과 SITE_NAME, DEPT_NAME 매핑 | meta_reads.csv |
| 6 | spdGap 데이터 채움 SP, GAP 계산식 | RefreshGridGAP 1136줄 |
| 7 | 저장 대상 컬럼, UPDATE/INSERT 분기 조건 | SP 원문 미확인 |
| 8 | 필수 조건 검증 메시지 원문 | Fact Pack 에 메시지 없음 |
| 9 | 배선 없는 메서드 CboPlanType_SelectedIndexChanged(474줄), chkSum_CheckedChanged(1366줄) | events.csv 배선 없음 |
| 10 | TB_FX_SearchCondition 190행 기본값 반영 항목 | dbmeta 파일 |
