# SCP0031 Global PSI 업무분석서

## 1. 업무 목적, 범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0031 |
| 화면명 | Global PSI. 폼 Text 원문은 "Shipment Plan SEMI"(Designer.cs:938)이고, 메뉴 표시명은 확인 필요 |
| 클래스 | SCP0031_GlobalPSI. 같은 파일에 클래스 SCPPlan 이 있음 |
| 조회 원장 | SCP_ANL_PSI_GLOBAL. SCP0031_GET_GLOBAL_PSI 참조 객체 기준임 |
| 조회 단위 | 품목, From Site, To Site, Measure 행 × 날짜 컬럼. 고정 컬럼 19개(표시 15, 숨김 4), Measure 16행, 날짜 컬럼은 SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행 수만큼 생성함 |
| 범위 | 조회 전용임. 저장, 수정, 삭제 엔드포인트 0건 |
| 엔드포인트 | 4종. `biz:CommonData.CommonDataList`, `SCP.SCP0031_GET_GLOBAL_PSI`, `DM.DM0003_GET_BUCKET_TYPE_CODE`, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| SP | SCP0031_GET_GLOBAL_PSI, DM0003_GET_BUCKET_TYPE_CODE, SCP0009_GET_SHEET_CALENDAR_3SPAN. CommonDataList 는 코드분기 SP 2개(UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP) 중 하나를 호출하며, 어느 SP 인지 확인 필요 |
| 업무 정의 | PSI 산출 기준, 업무 용도 문구는 Fact Pack 에 없음. 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load > InitControls > GetBucketType 이 `DM.DM0003_GET_BUCKET_TYPE_CODE` 호출(805). InitControls > SetChangedControl 이 `biz:CommonData.CommonDataList` code=FromSiteByDivision(425), code=ToSiteByDivision(450) 호출. CreateSpread > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출(827) | Bucket 콤보, From Site 목록, To Site 목록, Global PSI 시트 헤더가 생성됨 |
| 2 | Division 변경 | CboDivision_SelectedIndexChanged > SetChangedControl 이 `biz:CommonData.CommonDataList` 2건 호출 | From Site, To Site 목록 갱신됨 |
| 3 | Plan-date, Plan-type, Seq 변경 | CboPlanDate_SelectedIndexChanged, CboPlanType_SelectedIndexChanged, CboPlanSeq_SelectedIndexChanged 실행. 엔드포인트 추출 없음 | 확인 필요 |
| 4 | 조회 버튼 | FindButton > FindData_Main 이 GetCheckedListValue(532)로 CheckedList CODE 값을 모아 `SCP.SCP0031_GET_GLOBAL_PSI` 호출(575). InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | Global PSI 시트에 결과 표시됨. 두 호출 선후는 확인 필요 |
| 5 | Bucket 변경 | CboBucketType_SelectedIndexChanged > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출. chkAll 체크, siMain != null 이면 SetSpreadColumn 호출(869) | 날짜 헤더 재생성, D_, W_, M_ 컬럼 표시 재적용됨 |
| 6 | ALL 체크 변경 | ChkAll_CheckedChanged > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 날짜 헤더 재생성됨 |
| 7 | Sum 체크 변경 | ChkSum_CheckedChanged 에서 siMain != null 이면 SetSpreadColumn 호출(880). 엔드포인트 없음 | W_, M_ 컬럼 표시 변경됨 |
| 8 | btnMeasure 클릭 | btnMeasure_Click > InitSpread > GetSpdTitle 이 `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` 호출 | 날짜 헤더 재생성됨. 버튼 Text, 용도 확인 필요 |
| 9 | 품목 버튼 클릭 | BtnItem_Id_Click 이 txtItemId.Text = itemId 설정(935) | Material 입력란에 품목 값 들어감. 팝업 화면 확인 필요 |
| 10 | Grid 더블클릭 | SpdMain_CellDoubleClick 실행. 엔드포인트 추출 없음 | 확인 필요 |
| 11 | Grid 스크롤 | SpdMain_TopChange 실행. 엔드포인트 추출 없음 | 확인 필요 |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  ├─ InitControls
  │    ├─ GetBucketType ─────────── DM.DM0003_GET_BUCKET_TYPE_CODE → cboBucketType
  │    └─ SetChangedControl ─────── biz:CommonData.CommonDataList (FromSiteByDivision) → clbFromSite
  │                                 biz:CommonData.CommonDataList (ToSiteByDivision)   → clbToSite
  └─ CreateSpread → InitSpread
       ├─ GetSpdTitle ───────────── SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN → dsSpdTitle
       ├─ SetSheetHeaderColumn ──── SCM_MST_SHEET_COLUMNS 메타 → 고정 컬럼, 헤더 3줄
       ├─ InitSpreadDateColumn ──── dsSpdTitle 행 루프 → 날짜 컬럼
       └─ SetSpreadColumn ───────── cboBucketType, chkSum → D_/W_/M_ 표시

[조건 입력] cboDivision 변경 → SetChangedControl → CommonDataList 2건 재호출
            cboPlanDate / cboPlanType / cboPlanSeq 변경 → 엔드포인트 미추출(확인 필요)

[조회] FindButton → FindData_Main
  ├─ GetCheckedListValue(532) → CODE 값
  ├─ SCP.SCP0031_GET_GLOBAL_PSI → 결과 바인딩
  └─ InitSpread → SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN → 헤더 재생성

[표시 변경] cboBucketType 변경 / chkAll 변경 / btnMeasure 클릭 → InitSpread → SCP0009
            chkSum 변경 → SetSpreadColumn (엔드포인트 없음)
```

## 4. 업무 규칙

| 번호 | 구분 | 규칙 | 근거 |
|---:|---|---|---|
| R01 | 필수값 | 라벨 끝에 "*" 가 붙은 조건 5개임. Division*, Period*, Plan-date*, Plan-type*, Seq* | props.csv Text 695, 873, 743, 755, 769 |
| R02 | 검증 | 필수값 미입력 검증 코드, 메시지 원문 추출 0건. 확인 필요 | Fact Pack 7장 0건 |
| R03 | 조회 파라미터 | FindData_Main 이 GetCheckedListValue 로 CheckedList 의 CODE 값을 모아 넘김. 대상 컨트롤, 파라미터 이름 확인 필요 | FindData_Main:532 |
| R04 | Site 목록 | From Site, To Site 목록 조회에 UserInfoContext.Current.NowGroupID 를 넘김. 코드분기 SP 가 TB_FX_USERGROUPAUTHEXTENTION 을 읽음 | SetChangedControl:425, 450 |
| R05 | 날짜 컬럼 생성 | SCP0009_GET_SHEET_CALENDAR_3SPAN 결과 행마다 컬럼 1개 추가함. COLUMN_NAME 안 "B_" 위치 > 0 이면 텍스트 컬럼, 폭 0, 숨김. 그 외는 숫자 컬럼, 폭 70, 표시 | InitSpreadDateColumn:282, 286 |
| R06 | 요일 색 | DAY_CODE = "SAT" 이면 글자색 Blue, "SUN" 이면 Red | InitSpreadDateColumn:290 |
| R07 | 헤더 병합 | 헤더 0줄은 LARGE_CLASS_LABEL_NAME, 1줄은 SMALL_CLASS_LABEL_NAME 값이 바뀌는 지점마다 병합함. 대분류, 소분류 구간 시작 컬럼에 "SUM" 헤더를 넣음 | InitSpreadDateColumn:296~324 |
| R08 | Bucket DAILY | D_ 컬럼 표시. M_ 컬럼은 chkSum.Checked 값. W_ 컬럼은 357줄 true 설정 뒤 361줄 chkSum.Checked 로 다시 설정됨. 최종 값 실행 확인 필요 | SetSpreadColumn:357, 361 |
| R09 | Bucket WEEKLY | D_ 숨김, W_ 표시, M_ 은 chkSum.Checked 값 | SetSpreadColumn:366, 369, 373 |
| R10 | Bucket MONTHLY | D_, W_ 숨김, M_ 표시 | SetSpreadColumn:378, 382 |
| R11 | Bucket 변경 연동 | chkAll.Checked 이고 siMain != null 일 때 SetSpreadColumn 호출 | CboBucketType_SelectedIndexChanged:869 |
| R12 | Sum 연동 | siMain != null 일 때 SetSpreadColumn 호출 | ChkSum_CheckedChanged:880 |
| R13 | 합계 | Set_SumValues 가 결과의 measure 컬럼을 기준으로 합계 처리함. 합계 규칙 확인 필요 | Set_SumValues:634 |
| R14 | 기간 | SCPPlan.GetPeriodRange 가 HORIZON_END_DATE, DIFF_WEEK 를 읽음. Period 기본값과 연결 여부 확인 필요 | cs:1062~1063 |
| R15 | SP 분기 | SCP0031_GET_GLOBAL_PSI 는 동적 SQL(DYNAMIC@SCP0031_GET_GLOBAL_PSI)과 임시 테이블 9종을 씀. SP 내부 분기 조건은 본문 미포함으로 확인 필요 | endpoints.csv 575 |
| R16 | 버킷 코드 | cboBucketType 값은 DM0003_GET_BUCKET_TYPE_CODE 가 SCM_ADM_LOOKUP_MASTER_DETAIL 에서 읽음. 코드값 DAILY, WEEKLY, MONTHLY 는 SetSpreadColumn 비교값 기준임 | GetBucketType:805, SetSpreadColumn:357~382 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=FromSiteByDivision] | SetChangedControl:425 | 코드분기 UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP. 호출 SP 확인 필요 | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION. STRING_SPLIT 참조 | 없음 |
| `biz:CommonData.CommonDataList` [code=ToSiteByDivision] | SetChangedControl:450 | 위와 같음 | SCM_MST_SITE, TB_FX_USERGROUPAUTHEXTENTION. STRING_SPLIT 참조 | 없음 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | GetBucketType:805 | DM0003_GET_BUCKET_TYPE_CODE | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | GetSpdTitle:827 | SCP0009_GET_SHEET_CALENDAR_3SPAN | SCM_SYS_CALENDAR_M | 없음 |
| `SCP.SCP0031_GET_GLOBAL_PSI` | FindData_Main:575 | SCP0031_GET_GLOBAL_PSI | SCP_ANL_PSI_GLOBAL, SCM_MST_TITLESET_USER, SCM_SYS_CALENDAR_M, SCM_MST_ITEM_SN, SCM_MST_SHEET_MEASURE, SCP_ANL_WORKING_TIME, SCP_ANL_TACT_TIME, SCM_DNM_PRODUCT_RESULT_V, SCP_MST_FINAL_ITEM, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, SCM_DNM_EXFACTORY_RESULT, DM_PLN_SALES_PLAN_RESULT, SCM_MST_DIVISION. FN_GET_DIVISION_DIV, UF_FX_STRING_SPLIT, STRING_SPLIT 참조 | 임시 테이블 9종만 씀. #TBLDYNAMICPIVOT_SCP0031, _NICKITEM, _RANK, _ITEM, _MEASURE, _RESULT, _TEMP, _LOAD, _FNL. UPDATE:A 대상 별칭 A 의 테이블 확인 필요 |

- 화면설계서 §5 액션 명세와 단위테스트 근거 열은 위 엔드포인트 이름을 그대로 씀
- 주석 처리된 호출 0건

## 6. Division, 권한별 변형

| 구분 | 내용 |
|---|---|
| 대상 division | 14개. 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC |
| SCM_MST_SHEET_COLUMNS | 14개 division 기본 15 / 선택 0 |
| SCM_MST_SHEET_MEASURE | 14개 division 기본 16 / 선택 0 |
| 최종 표시 컬럼 | 14개 division 15개. 차이 없음 |
| 코드 분기 | division 비교 분기 0건 |
| SP 내부 division 처리 | SCP0031_GET_GLOBAL_PSI 가 FN_GET_DIVISION_DIV, SCM_MST_DIVISION 을 참조함. 분기 내용 확인 필요 |
| 권한 | 조회(R)만 있음. TB_FX_GroupMenuAuth 12행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행. 그룹별 권한 값 확인 필요 |
| 사용자 그룹 | From Site, To Site 목록은 NowGroupID 기준 TB_FX_USERGROUPAUTHEXTENTION 으로 거름 |
| 조회조건 저장 | TB_FX_SearchCondition 873행, TB_FX_Favorite 85행, SCM_MST_TITLESET_USER 128행 있음. TO-BE 반영 여부 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연계 호출 0건

## 8. 미확정, 확인 필요

| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | 메뉴 표시명. 폼 Text "Shipment Plan SEMI" 와 화면명 Global PSI 다름 | Designer.cs:938 |
| 2 | Plan-date, Plan-type, Seq 콤보 데이터 SP, 연쇄 갱신 순서 | RefreshPlanDate:390, RefreshPlanType:397~398, RefreshPlanSeq:407~409 |
| 3 | CommonDataList 코드분기 호출 SP | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP |
| 4 | SCP0031_GET_GLOBAL_PSI 파라미터 목록, 내부 분기 조건, UPDATE:A 대상 | SP 본문 미포함 |
| 5 | FindData_Main 에서 SCP0031, SCP0009 호출 선후 | FindData_Main:575, InitSpread |
| 6 | Period 기본값, GetPeriodRange 호출 SP, 사용처 | cs:1062~1063 |
| 7 | btnMeasure Text, 용도 | Designer.cs:399, 405 |
| 8 | BtnItem_Id_Click 팝업 화면 | cs:935 |
| 9 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 | InitEvent:331, 337 |
| 10 | Set_SumValues 합계 규칙 | cs:634 |
| 11 | Measure 16행 명칭, 순서, MEASURE_COLOR 값 | SCM_MST_SHEET_MEASURE CSV 원문 미포함 |
| 12 | DAILY 에서 W_ 컬럼 최종 표시값 | SetSpreadColumn:357, 361 |
| 13 | 필수값 검증 메시지 원문 | 추출 0건 |
| 14 | 업무 정의, PSI 산출 기준 | Fact Pack 없음 |
