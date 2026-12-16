=== FILE: business_analysis.md ===
# SSP0046 ShipmentRequest 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SSP0046 |
| 화면명 | ShipmentRequest (Form Text, Designer 1041행) |
| 업무 목적 | Division, Bucket(DAILY, WEEKLY, MONTHLY) 기준 날짜 열로 출하 요청 수량을 조회하고 저장함. 저장 대상 테이블은 DM_PLN_SHIPMENT_REQ, 이력 테이블은 DM_PLN_SHIPMENT_REQ_H임 |
| 메인 화면 | SSP0046_ShipmentRequest (F1 2358줄, F2 1133줄) |
| 팝업 | P1 SSP0046_GetBODItemPrjRoutePopup, P2 SSP0046_ItembyDivisionPopupEx, P3 SSP0046_ProjectbyDivisionPopupEx, P4 SSP0046_TitleSetForm_Popup |
| 엔드포인트 | 19종, 호출 지점 32건 |
| 제외 | 주석 처리 호출 5건은 현행 기능에서 제외함 |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음 |
| .sln 등록 | 미등록. files.csv sln_registered=N이며 current로 취급함 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S-01 | 화면 열기 | Form_Load > InitControls 에서 `biz:CommonData.CommonDataList` [code=MyDivision], [code=Measure] 조회. GetBucketType 에서 `SSP.SSP0046_GET_BUCKET_TYPE_CODE` 호출. CreateSpread > InitSpread > GetSpdTitle 에서 `SSP.SSP0046_GET_SPREAD_TITLE` 호출 | cboDivision, cboBucketType 채움. spdMain 에 Pack Biz, Cell Biz 시트 머리글 생성 |
| S-02 | Division 변경 | cboDivision_SelectedIndexChanged 가 NowGroupID 읽고 InitSpread 재실행. `SSP.SSP0046_GET_SPREAD_TITLE` 호출 | 머리글 다시 만듦 |
| S-03 | Bucket 변경 | cboBucketType_SelectedIndexChanged 가 SetSpreadColumn 실행 뒤 EditButton 호출. `SSP.SSP0002_GET_USER_INFO_LIST` 호출 | D_, W_, M_ 열 표시 전환. 사용자 그룹 확인 |
| S-04 | Sum 체크 변경 | chkSum_CheckedChanged 가 SetSpreadColumn 실행 | M_ 열(DAILY는 W_ 포함) 표시 전환 |
| S-05 | 조회 | FindButton > FindData 에서 [code=Measure] 조회, `SSP.SSP0046_GET_SHIPMENT_REQUEST` 호출, InitSpread > GetSpdTitle 에서 `SSP.SSP0046_GET_SPREAD_TITLE` 호출 | spdMain 에 결과 표시 |
| S-06 | 행 추가 | InsertButton > InsertRow 가 siMain.IsLock(SheetName) == false 일 때 [code=FCST_TYPE], [code=Measure] 조회 | 새 행에 FCST_TYPE, MEASURE 콤보 설정 |
| S-07 | 그리드 콤보 변경 | spdMain_ComboSelChange. END_CUSTOMER 변경 시 FROM_SITE 콤보 다시 채움. FROM_SITE 변경 시 [code=MktFcstEditMeasure] 조회 | FROM_SITE, MEASURE 콤보 목록 바뀜 |
| S-08 | 그리드 값 변경 | dsdmPack.Changed, dsdmCell.Changed > spdMain_Changed 에서 [code=DefaultBucketDay] 조회(1771, 1833행) | 값 반영 방식 확인 필요 |
| S-09 | 저장 | SaveButton > SaveData 에서 `SSP.SSP0046_SAVE_SHIPMENT_REQUEST` 호출 뒤 FindData 재실행 | DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H INSERT 후 재조회 |
| S-10 | 머리글 더블클릭 | spdMain_CellDoubleClick. M_ 머리글은 W_ 열 표시 전환, 보이는 D_ 열 숨김. W_ 머리글은 D_ 열 표시 전환 | 주, 일 열 펼침 또는 접음 |
| S-11 | Project 입력 | btnProject_Click 이 txtProject.Text 에 sProjectCode 넣음 | 여는 팝업 확인 필요 |
| S-12 | Model 입력 | btnItemId_Click 이 txtItemId.Text 에 sItemId 넣음 | 여는 팝업 확인 필요 |
| S-13 | BOD Item 팝업 조회 | P1 Form_Load, FindButton > FindData 에서 `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` 호출 | BOD Item Master 시트 표시 |
| S-14 | Model 팝업 조회 | P2 Form_Load > InitControls 에서 [code=MyDivision], [code=EndCustomerByDivision40] 조회. FindData 에서 `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, GetSpdTitle 에서 `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` 호출 | ItemPopup 시트 표시 |
| S-15 | Model 팝업 Division 변경 | P2 clbDivision_SelectedIndexChanged > GetDivisionbyScmSite 에서 `SSP.SSP0046_GET_SITE_BY_DIVISION` 호출 | clbScmSite 목록 갱신. 갱신 대상 확인 필요 |
| S-16 | Project 팝업 조회 | P3 Form_Load > InitControls 에서 [code=MyDivision] 조회. FindData 에서 `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, GetSpdTitle 에서 `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` 호출 | ProjectPopup 시트 표시 |
| S-17 | 열 설정 팝업 열기 | P4 .ctor > GetTitleSet 에서 `SSP.SSP0046_GET_TITLESET_POPUP` 호출 | spdBase, spdUser 에 시트 0 표시 |
| S-18 | 열 설정 저장 | P4 usrButtonList1_UsrButtonList_Click_Detected > SaveTitleSet 에서 `SSP.SSP0046_SET_TITLESET_POPUP` 호출 | SCM_MST_TITLESET_USER DELETE 후 INSERT |

## 3. 업무 흐름도

```
[화면 열기] Form_Load
  → InitControls: MyDivision, Measure 공통코드 → GetBucketType: SSP0046_GET_BUCKET_TYPE_CODE
  → CreateSpread → InitSpread → GetSpdTitle: SSP0046_GET_SPREAD_TITLE
[조회조건 입력] cboDivision, cboBucketType, clbPlantSite, clbSalesSite, clbTeam, clbCustomer, txtProject, txtItemId, chkSum
  → (cboDivision 변경) InitSpread 재실행
  → (cboBucketType 변경) SetSpreadColumn → EditButton → SSP0002_GET_USER_INFO_LIST
[조회] FindButton → FindData: Measure 공통코드 → SSP0046_GET_SHIPMENT_REQUEST → InitSpread → SSP0046_GET_SPREAD_TITLE
[편집] InsertButton → InsertRow(IsLock false) → FCST_TYPE, Measure 공통코드
  → spdMain_ComboSelChange → MktFcstEditMeasure 공통코드
  → spdMain_Changed → DefaultBucketDay 공통코드
[저장] SaveButton → SaveData: SSP0046_SAVE_SHIPMENT_REQUEST → FindData 재조회
[열 설정] P4 .ctor → SSP0046_GET_TITLESET_POPUP → 사용자 편집 → usrButtonList1 → SSP0046_SET_TITLESET_POPUP
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---|---|---|
| R-01 | 행 추가는 siMain.IsLock(SheetName) == false 일 때만 실행함 | InsertRow |
| R-02 | Bucket DAILY: D_, W_ 열 Visible=true(2179행). M_, W_ 열 Visible=chkSum.Checked(2184행). W_ 최종 표시값 실행 확인 필요 | SetSpreadColumn |
| R-03 | Bucket WEEKLY: D_ 숨김(2191행), W_ 표시(2195행), M_ 은 chkSum.Checked 따름(2200행) | SetSpreadColumn |
| R-04 | Bucket MONTHLY: D_, W_ 숨김(2207행), M_ 표시(2211행) | SetSpreadColumn |
| R-05 | 날짜 열 Tag 앞글자 D_(일), W_(주), M_(월). 날짜 열은 `SSP0046_GET_SPREAD_TITLE` 이 SCM_SYS_CALENDAR_M 에서 만듦 | GetSpdTitle 2276행 |
| R-06 | COLUMN_NAME 에 "B_" 가 1번째 글자 뒤에 있으면 열 숨김 | SetSpreadHeaderSpan 343행 |
| R-07 | DAY_CODE SAT 머리글 글자색 Blue, SUN 머리글 Red | SetSpreadHeaderSpan 354행 |
| R-08 | LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 변경 지점마다 머리글 병합, "SUM" 머리글 추가 | SetSpreadHeaderSpan 360~389행 |
| R-09 | END_CUSTOMER 변경 시 FROM_SITE 콤보를 Data.UserSiteByEndCustomer 또는 Data.UserSiteByEndCustomerAuth 로 채움. 선택 조건 확인 필요 | spdMain_ComboSelChange 1175행 |
| R-10 | FROM_SITE 변경 시 MEASURE 콤보를 [code=MktFcstEditMeasure] 로 다시 채움 | spdMain_ComboSelChange 1211~1212행 |
| R-11 | 저장 SP `SSP0046_SAVE_SHIPMENT_REQUEST` 는 SCP_MST_BOD_N_V 를 읽고 DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H 에 INSERT 함. PR_SCM_SYS_LOG_BATCH 로 SCM_SYS_LOG_BATCH 에 기록함 | endpoints.csv 913행 |
| R-12 | 저장 뒤 FindData 로 재조회함 | flow.csv SaveButton > SaveData > FindData |
| R-13 | 조회 SP `SSP0046_GET_SHIPMENT_REQUEST` 는 SCM_MST_TITLESET_USER 에 INSERT 문이 있음. INSERT 조건 확인 필요 | endpoints.csv 624행 |
| R-14 | 열 설정 저장 SP `SSP0046_SET_TITLESET_POPUP` 은 SCM_MST_TITLESET_USER 를 DELETE 후 INSERT 함 | endpoints.csv 509행 |
| R-15 | 열 설정 조회 SP `SSP0046_GET_TITLESET_POPUP` 은 SCM0002_SET_DEFAULT_TITLESET_POPUP 을 EXEC 하고 SCM_MST_TITLESET_USER 에 INSERT 함 | endpoints.csv 243행 |
| R-16 | 필수 입력 머리글은 라벨 끝에 "*" 표시: Division*, FCST Type*, From ( Plant )*, To ( Sales-Site )*, Incoterms*, Trans Mode*, Project Code*, Model*, Measure*, BOD ID*. 저장 전 검증 코드 확인 필요 | SCM_MST_SHEET_COLUMNS 라벨 |
| R-17 | drpPeriod 는 Enabled=false. 기본 기간 산정 방식 확인 필요 | props.csv 517행 |

## 5. 데이터 흐름

| 엔드포인트 | 호출 위치 | SP | 읽기 테이블 | 쓰기 테이블 | 화면설계서 §5 |
|---|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=MyDivision] | F1 InitControls 201, P2 InitControls 223, P3 InitControls 219 | UP_FX_GetCommonDataList | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION | 없음 | A-01, A-24, A-30 |
| `biz:CommonData.CommonDataList` [code=Measure] | F1 InitControls 232, FindData 597, InsertRow 1021 | UP_FX_GetCommonDataList | SCM_MST_SHEET_MEASURE, DM_MST_CUSTOMER_FCST | 없음 | A-01, A-02, A-04 |
| `biz:CommonData.CommonDataList` [code=FCST_TYPE] | F1 InsertRow 1018 | UP_FX_GetCommonDataList, UP_FX_GETCOMMONDATALIST_DM | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | A-04 |
| `biz:CommonData.CommonDataList` [code=MktFcstEditMeasure] | F1 spdMain_ComboSelChange 1211 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_SITE, DM_MST_CUSTOMER_FCST | 없음 | A-16 |
| `biz:CommonData.CommonDataList` [code=DefaultBucketDay] | F1 spdMain_Changed 1771, 1833 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | A-19 |
| `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40] | P2 InitControls 241 | UP_FX_GetCommonDataList | SCM_MST_SITE_ITEM, SCM_MST_SSO_USER_INFO, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | A-24 |
| `SSP.SSP0046_GET_SHIPMENT_REQUEST` | F1 FindData 624 | `SSP0046_GET_SHIPMENT_REQUEST` | TB_FX_USER, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE, DM_PLN_SHIPMENT_REQ, SCM_MST_SITE, SCM_MST_ITEM_SN, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCP_PLAN_VERSION_V, SCP_MST_BOD_N_V, SCP_PLN_SHIPMENT_PLAN_PEGGING, SCP_PLN_SHIPMENT_PLAN, SCM_SYS_CALENDAR_M, SCP_MST_BOD_V, DM_PLN_MKT_FCST, SSP_ANL_SHIP_CONFIRM, SCM_DNM_CELL_INHOUSE_PLAN_SN, SSP_DNM_FP_PLAN_FROZEN, SCP_ANL_PRODUCTION_PLAN, SSP_DNM_STOCK_C, SCM_MST_LOCATION, SCP_MST_FINAL_ITEM, SSP_DNM_ESS_PACKER_STOCK_V | SCM_MST_TITLESET_USER(INSERT) | A-02, A-03 |
| `SSP.SSP0046_SAVE_SHIPMENT_REQUEST` | F1 SaveData 913 | `SSP0046_SAVE_SHIPMENT_REQUEST` | SCP_MST_BOD_N_V, DM_PLN_SHIPMENT_REQ | DM_PLN_SHIPMENT_REQ(INSERT), DM_PLN_SHIPMENT_REQ_H(INSERT), SCM_SYS_LOG_BATCH(INSERT) | A-03 |
| `SSP.SSP0046_GET_SPREAD_TITLE` | F1 GetSpdTitle 2276 | `SSP0046_GET_SPREAD_TITLE` | SCM_MST_SHEET_COLUMNS, SCM_SYS_CALENDAR_M | 없음 | A-01, A-02, A-06, A-07, A-09 |
| `SSP.SSP0046_GET_BUCKET_TYPE_CODE` | F1 GetBucketType 2293 | `SSP0046_GET_BUCKET_TYPE_CODE` | SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | A-01 |
| `SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION` | F1 GetBizTypebyDivision 2305, 진입점 미연결 | `SSP0046_GET_BIZ_TYPE_BY_DIVISION` | DB 에 SP 없음 | 없음 | A-20 |
| `SSP.SSP0002_GET_USER_INFO_LIST` | F1 GetSSPUserCheck 2339 | `SSP0002_GET_USER_INFO_LIST` | SCM_MST_SSO_DEPT_INFO, TB_FX_GROUPINFO, TB_FX_USERGROUPINFO, TB_FX_USER, TB_FX_USERGROUPAUTHEXTENTION | 없음 | A-05, A-12 |
| `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` | P1 FindData 297 | `SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` | SCP_MST_BOD_V, SCP_MST_BOD_ITEM, SCP_MST_BOD, SCM_MST_SITE, SCP_MST_DISTRIBUTION_ROUTE, SCM_MST_SSO_DEPT_INFO | 없음 | A-21, A-22 |
| `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx` | P2 FindData 386 | `SSP0046_GET_ITEM_BY_DIVISION_POPUPEx` | SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_PROJECT, SCM_MST_SITE, DM_MST_ITEM_SINGLE_V, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN | 없음 | A-24, A-25, A-26 |
| `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` | P2 GetSpdTitle 481 | `SSP0046_GET_COMMON_SPREAD_TITLE` | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | A-24, A-25, A-26 |
| `SSP.SSP0046_GET_DIVISION` | P2 GetDivision 559, P3 GetDivision 534, 진입점 미연결 | `SSP0046_GET_DIVISION` | DB 에 SP 없음 | 없음 | A-29, A-34 |
| `SSP.SSP0046_GET_SITE_BY_DIVISION` | P2 GetDivisionbyScmSite 573 | `SSP0046_GET_SITE_BY_DIVISION` | SCM_MST_SITE | 없음 | A-27 |
| `SSP.SSP0046_GET_TEAM_BY_DIVISION` | P2 GetTeambyDivision 590, P3 547, 진입점 미연결 | `SSP0046_GET_TEAM_BY_DIVISION` | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO | 없음 | A-29, A-34 |
| `SSP.SSP0046_GET_CUSTOMER_BY_DIVISION` | P2 GetEndCustomerbyDivision 604, P3 561, 진입점 미연결 | `SSP0046_GET_CUSTOMER_BY_DIVISION` | SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO | 없음 | A-29, A-34 |
| `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX` | P3 FindData 368 | `SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX` | SCM_MST_PROJECT, SCM_MST_DIVISION, SCM_MST_SITE_ITEM, SCM_MST_SITE, SCM_MST_SSO_DEPT_INFO, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | A-30, A-31, A-32 |
| `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` | P3 GetSpdTitle 452 | `SSP0046_GET_COMMON_SPREAD_TITLE_EX` | SCM_MST_TITLESET_USER, SCM_MST_SHEET_COLUMNS | 없음 | A-30, A-31, A-32 |
| `SSP.SSP0046__GET_SITE_BY_DIVISION` | P3 GetScmSitebyDivision 576, 진입점 미연결 | 없음. FoxQuery, DB 둘 다 미등록 | 없음 | 없음 | A-34 |
| `SSP.SSP0046_GET_TITLESET_POPUP` | P4 GetTitleSet 243 | `SSP0046_GET_TITLESET_POPUP` | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER, SCM_MST_SHEET_MEASURE | SCM_MST_TITLESET_USER(INSERT) | A-35 |
| `SSP.SSP0046_SET_TITLESET_POPUP` | P4 SaveTitleSet 509 | `SSP0046_SET_TITLESET_POPUP` | SCM_MST_SHEET_COLUMNS, SCM_MST_TITLESET_USER | SCM_MST_TITLESET_USER(DELETE, INSERT), SCM_SYS_LOG_BATCH(INSERT) | A-38 |

SP 17개: `SSP0046_GET_SHIPMENT_REQUEST`, `SSP0046_SAVE_SHIPMENT_REQUEST`, `SSP0046_GET_SPREAD_TITLE`, `SSP0046_GET_BUCKET_TYPE_CODE`, `SSP0046_GET_BIZ_TYPE_BY_DIVISION`, `SSP0002_GET_USER_INFO_LIST`, `SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP`, `SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP0046_GET_COMMON_SPREAD_TITLE`, `SSP0046_GET_DIVISION`, `SSP0046_GET_SITE_BY_DIVISION`, `SSP0046_GET_TEAM_BY_DIVISION`, `SSP0046_GET_CUSTOMER_BY_DIVISION`, `SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP0046_GET_COMMON_SPREAD_TITLE_EX`, `SSP0046_GET_TITLESET_POPUP`, `SSP0046_SET_TITLESET_POPUP`. DB 미존재 SP는 `SSP0046_GET_DIVISION`, `SSP0046_GET_BIZ_TYPE_BY_DIVISION` 2개임.

## 6. Division·권한별 변형

| 구분 | 내용 |
|---|---|
| Pack Biz, Cell Biz 열 메타 | 81, 81_HD, 81_HM, 81_ST, 81_UC, 82 6개 division 에 표시 13열. 40, 81_HG, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 8개 division 은 메타 없음. 메타 없는 division 의 화면 동작 확인 필요 |
| Measure 메타 | SCM_MST_SHEET_MEASURE Cell Biz 12건, Pack Biz 10건. 81, 81_HM, 81_ST, 81_UC, 82 5개 division 에 있음. 81_HD 는 열 메타만 있고 Measure 메타 없음 |
| ItemPopup | 14개 division 표시 13열 |
| ProjectPopup | 14개 division 표시 10열 |
| BOD Item Master, 시트 0 | 코드 하드코딩. division 차이 없음 |
| Division 권한 | [code=MyDivision] 이 TB_FX_USERGROUPAUTHEXTENTION 참조함 |
| 사용자 그룹 | NowGroupID 를 F1 cboDivision_SelectedIndexChanged, clbTeam_SelectedIndexChanged, clbCustomer_SelectedIndexChanged, InitControls, InsertRow, spdMain_ComboSelChange 에서 읽음 |
| 편집 권한 | EditButton > GetSSPUserCheck 가 `SSP0002_GET_USER_INFO_LIST` 로 TB_FX_USERGROUPINFO, TB_FX_GROUPINFO 조회함. 판정 결과 반영 위치 확인 필요 |
| Site 권한 | FROM_SITE 콤보 Data.UserSiteByEndCustomer, Data.UserSiteByEndCustomerAuth 2종. 선택 조건 확인 필요 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행 |

## 7. 외부 인터페이스

Fact Pack 에 외부 시스템 인터페이스 사실 없음.

## 8. 미확정·확인 필요

| 번호 | 항목 | 근거 |
|---|---|---|
| Q-01 | `SSP.SSP0046__GET_SITE_BY_DIVISION` 폐기 여부 | P3 576행. FoxQuery, DB 미등록. 진입점 미연결 |
| Q-02 | `SSP0046_GET_DIVISION`, `SSP0046_GET_BIZ_TYPE_BY_DIVISION` DB 미존재 | 호출 메서드 진입점 미연결 |
| Q-03 | 진입점 미연결 메서드 8개 이관 여부 | F1 GetBizTypebyDivision, P2 GetDivision, GetTeambyDivision, GetEndCustomerbyDivision, P3 GetDivision, GetTeambyDivision, GetEndCustomerbyDivision, GetScmSitebyDivision |
| Q-04 | 메인 화면에서 P1~P4 여는 위치 | Fact Pack 에 호출 지점 없음 |
| Q-05 | SaveButton:587 SaveData 가 PersonalSettingPopup.SaveData 로 연결된 건 | F1 SaveData(913행)와 다름 |
| Q-06 | clbPlantSite, clbSalesSite, clbTeam, clbCustomer 데이터 출처 | 엔드포인트 연결 없음 |
| Q-07 | lblItemType("Item Type"), layoutControlItem6, layoutControlItem7, chkETC 연결 컨트롤 | props.csv Control 값 없음 |
| Q-08 | Bucket DAILY 분기 W_ 열 최종 표시값 | 2179, 2184행 |
| Q-09 | MEASURE 콤보 데이터 3종 선택 조건 | 1022, 1212행 |
| Q-10 | spdMain_Changed 의 DefaultBucketDay 사용처 | 1771, 1833행 |
| Q-11 | `SSP0046_GET_SHIPMENT_REQUEST` 의 SCM_MST_TITLESET_USER INSERT 조건 | 조회 SP 안 INSERT |
| Q-12 | DeleteButton 재정의 유무 | Fact Pack 에 없음 |
| Q-13 | L1, L2 legacy 파일과 F1, F2 차이 | L1 8줄, L2 4줄 적음 |

=== FILE: screen_design.md ===
# SSP0046 ShipmentRequest 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SSP0046 |
| 화면명 | ShipmentRequest |
| 메뉴 위치 | 확인 필요 |
| 메인 클래스 | SSP0046_ShipmentRequest |
| 팝업 | P1 SSP0046_GetBODItemPrjRoutePopup, P2 SSP0046_ItembyDivisionPopupEx, P3 SSP0046_ProjectbyDivisionPopupEx, P4 SSP0046_TitleSetForm_Popup |
| Grid 구성 | HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경) |
| 시트 | Pack Biz, Cell Biz(메인), BOD Item Master(P1), ItemPopup(P2), ProjectPopup(P3), 0(P4) |

## 2. 화면 레이아웃

메인 화면에는 SplitContainer 없음. Dock 배치로 상하 분할함. 비율은 95 ÷ (95 + 479), 479 ÷ (95 + 479) 로 계산함.

```
SSP0046_ShipmentRequest (this)
├─ [상 16.6%] usrConditionPanel1  Dock Top, 1284×95, HidePanel          ← 조회조건 영역
│    └─ usrLayoutControl2  Dock Fill, 1284×95 (layoutControlGroup2 1284×95, 3줄)
│        1줄: cboDivision(Division) | cboBucketType(Bucket) | drpPeriod(Period) | ...
│        2줄: clbPlantSite(Plant Site) | clbSalesSite(Sales Site) | clbTeam(Team) | clbCustomer(End Customer)
│        3줄: txtProject + btnProject(Project) | txtItemId + btnItemId(Model) | lblItemType(Item Type) | chkSum(Sum) | btnMeasure | btnColumn(Visible=false)
│        ※ 줄별 배치 순서(Location)는 Fact Pack 에 없음. 줄 배정 확인 필요
├─ [하 83.4%] spdMain  Dock Fill, 1284×479                               ← 그리드 영역
│    ├─ 시트 Pack Biz (헤더 3행)
│    └─ 시트 Cell Biz (헤더 3행)
└─ usrLayoutControl1  Dock Fill, 657×184, parent 없음. 배치 확인 필요
버튼 영역: FindButton, SaveButton, InsertButton, EditButton 은 BaseForm 공통 버튼(화면 컨트롤 아님)
```

```
P1 SSP0046_GetBODItemPrjRoutePopup / P2 SSP0046_ItembyDivisionPopupEx / P3 SSP0046_ProjectbyDivisionPopupEx
├─ [상] usrConditionPanel1  parent this. 크기 확인 필요
│    └─ usrLayoutControl2
│        P1: btnButtonList
│        P2: txtItemID, clbDivision, clbScmSite, txtProject, clbTeam, clbEndCustomer, btnButtonList
│        P3: txtProject, clbDivision, clbTeam, clbEndCustomer, clbSalesSite, btnButtonList
├─ [하] spdMain  parent this (spdMain_Sheet1). 크기 확인 필요
└─ usrLayoutControl1  parent 없음
```

```
P4 SSP0046_TitleSetForm_Popup
├─ splMain  SplitContainer. Orientation, SplitterDistance, Size 는 props.csv 잘린 구간. 확인 필요
│    ├─ [좌] spdBase (spdBase_Sheet1, 시트 0)
│    └─ [우] spdUser (spdUser_Sheet1, 시트 0)
├─ pnlCenter, pnlCenterButton  btnRight, btnLeft
└─ pnlBottom  usrButtonList1, usrButtonList2
※ 컨트롤별 parent 는 controls.csv 잘린 구간. 위 배치 확인 필요
```

## 3. 컨트롤 명세

| 컨트롤명 | 소속 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|---|
| usrLayoutControl1 | F1, P1~P3 | UsrLayoutControl | 없음 | Dock Fill, F1 657×184 | 해당 없음 | 없음 | 레이아웃 컨테이너 |
| usrConditionPanel1 | F1, P1~P3 | UsrConditionPanel | 없음 | Dock Top, F1 1284×95, HidePanel | 해당 없음 | 없음 | 조회조건 패널 |
| usrLayoutControl2 | F1, P1~P3 | UsrLayoutControl | "usrLayoutControl2" | Dock Fill, F1 1284×95 | 해당 없음 | 없음 | 조회조건 그리드 레이아웃 |
| btnMeasure | F1 | UsrButton | 없음 | 34×21 | 해당 없음 | btnMeasure_Click | 버튼 |
| cboDivision | F1 | UsrCombo | "Division" | 257×20. MyDivision 첫 값 확인 필요 | 확인 필요 | cboDivision_SelectedIndexChanged | Wijmo ComboBox |
| chkSum | F1 | UsrCheckBox | "Sum" | 70×21. 체크 초기값 확인 필요 | 아님 | chkSum_CheckedChanged | 체크박스 |
| clbPlantSite | F1 | UsrCheckedList | "Plant Site" | 242×21 | 확인 필요 | 없음 | Wijmo MultiSelect |
| btnColumn | F1 | UsrButton | 없음 | 40×21, Visible=false | 해당 없음 | btnColumn_Click | 숨김 버튼. 이관 여부 확인 필요 |
| btnProject | F1 | UsrButton | 없음 | 39×21 | 해당 없음 | btnProject_Click | 팝업 아이콘 버튼 |
| txtProject | F1 | UsrMultiLineEditor | "Project" | 255×21 | 확인 필요 | 없음 | 여러 값 입력 |
| txtProject | P2 | UsrMultiLineEditor | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | 여러 값 입력 |
| txtProject | P3 | TextBox | 확인 필요 | 확인 필요 | 확인 필요 | txtProject_KeyDown | 입력 |
| btnItemId | F1 | UsrButton | 없음 | 37×21 | 해당 없음 | btnItemId_Click | 팝업 아이콘 버튼 |
| cboBucketType | F1 | UsrCombo | "Bucket" | 256×20. 값 DAILY, WEEKLY, MONTHLY | 확인 필요 | cboBucketType_SelectedIndexChanged | Wijmo ComboBox |
| drpPeriod | F1 | UsrDateRangePicker | 확인 필요 | 180×20, Enabled=false | 확인 필요 | 없음 | Wijmo InputDate 2개(비활성) |
| clbSalesSite | F1, P3 | UsrCheckedList | F1 "Sales Site", P3 확인 필요 | F1 242×21 | 확인 필요 | 없음 | Wijmo MultiSelect |
| txtItemId | F1 | UsrMultiLineEditor | "Model" | 255×21 | 확인 필요 | 없음 | 여러 값 입력 |
| clbCustomer | F1 | UsrCheckedList | "End Customer" | 247×21 | 확인 필요 | clbCustomer_SelectedIndexChanged | Wijmo MultiSelect |
| clbTeam | F1, P2, P3 | UsrCheckedList | F1 "Team", P2, P3 확인 필요 | F1 306×21 | 확인 필요 | F1 clbTeam_SelectedIndexChanged | Wijmo MultiSelect |
| spdMain | F1, P1~P3 | FpSpread | 없음 | F1 Dock Fill 1284×479 | 해당 없음 | F1: spdMain_CellDoubleClick, spdMain_ComboSelChange, spdMain_TopChange, spdMain_KeyUp. P1~P3: spdMain_CellDoubleClick | Wijmo FlexGrid |
| spdMain_Sheet1 | F1, P1~P3 | SheetView | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid 시트 |
| btnButtonList | P1~P3 | UsrButtonList | 없음 | 확인 필요 | 해당 없음 | btnButtonList_UsrButtonList_Click_Detected | 팝업 버튼 영역 |
| txtItemID | P2 | TextBox | 확인 필요 | 확인 필요 | 확인 필요 | txtItemID_KeyDown | 입력 |
| clbDivision | P2, P3 | UsrCheckedList | 확인 필요 | MyDivision 목록 | 확인 필요 | P2 clbDivision_SelectedIndexChanged | Wijmo MultiSelect |
| clbScmSite | P2 | UsrCheckedList | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | Wijmo MultiSelect |
| clbEndCustomer | P2, P3 | UsrCheckedList | 확인 필요 | P2 EndCustomerByDivision40 목록 | 확인 필요 | 없음 | Wijmo MultiSelect |
| chkETC | 확인 필요 | UsrCheckBox | 확인 필요 | 확인 필요 | 확인 필요 | 없음 | 체크박스. 소속 확인 필요 |
| usrButtonList2 | P4 | UsrButtonList | 없음 | 확인 필요 | 해당 없음 | 없음 | 확인 필요 |
| usrButtonList1 | P4 | UsrButtonList | 없음 | 확인 필요 | 해당 없음 | usrButtonList1_UsrButtonList_Click_Detected | 저장 버튼 영역 |
| spdBase | P4 | FpSpread | 없음 | 시트 0, Locked=true(190행) 대상 확인 필요 | 해당 없음 | spdBase_CellDoubleClick | Wijmo FlexGrid(좌) |
| spdBase_Sheet1 | P4 | SheetView | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid 시트 |
| spdUser | P4 | FpSpread | 없음 | 시트 0 | 해당 없음 | spdUser_RowDragMove, spdUser_RowDragMoveCompleted, spdUser_CellDoubleClick, spdUser_ButtonClicked | Wijmo FlexGrid(우), 행 끌어 옮기기 |
| spdUser_Sheet1 | P4 | SheetView | 없음 | 확인 필요 | 해당 없음 | 없음 | FlexGrid 시트 |
| btnRight | P4 | Button | 확인 필요 | 확인 필요 | 해당 없음 | btnRight_Click | 이동 버튼 |
| btnLeft | P4 | Button | 확인 필요 | 확인 필요 | 해당 없음 | btnLeft_Click | 이동 버튼 |
| lblItemType | F1 | LayoutControlItem | "Item Type" | 297×24 | 확인 필요 | 없음 | 연결 컨트롤 확인 필요 |

라벨 "Division", "Bucket", "Plant Site" 는 1차 분석서 기준이며 props.csv 원문 줄은 잘린 구간임.

## 4. 그리드 명세

### 4-1. Pack Biz, Cell Biz (F1 spdMain, META+코드연결)

AddSheet(…, 3, 1, 40) F1 263, 268행. 헤더 3행. CreateSheetHeaderColumn F1 280, 284, 304행. 두 시트 열 구성 같음.

| 컬럼 | 헤더 원문 | 타입 | 출처 | 81, 81_HD, 81_HM, 81_ST, 81_UC, 82 | 40, 81_HG, EE 계열 | 편집 |
|---|---|---|---|---|---|---|
| DIVISION_ID | Division* | 확인 필요 | META | 표시(필수) | 메타 없음 | 확인 필요 |
| END_CUSTOMER | End Customer | 콤보 확인 필요 | META | 표시(필수) | 메타 없음 | 변경 시 FROM_SITE 갱신 |
| TEAM_NAME_KO | Team | 확인 필요 | META | 표시(필수) | 메타 없음 | 확인 필요 |
| LAST_UPDATED_BY | Requestor | 확인 필요 | META | 표시(필수) | 메타 없음 | 확인 필요 |
| FCST_TYPE | FCST Type* | 콤보(FCST_TYPE 공통코드) | META + 코드 | 표시(기본) | 메타 없음 | 확인 필요 |
| FROM_SITE | From ( Plant )* | 콤보 | META + 코드 | 표시(기본) | 메타 없음 | 변경 시 MEASURE 갱신 |
| TO_SITE | To ( Sales-Site )* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| INCOTERMS | Incoterms* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| TR_MODE | Trans Mode* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| PROJECT_CODE | Project Code* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| ITEM_ID | Model* | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| NICK_NAME | Nick Name | 확인 필요 | META | 표시(기본) | 메타 없음 | 확인 필요 |
| MEASURE | Measure* | 콤보(Measure, MktFcstEditMeasure) | META + 코드 | 표시(기본) | 메타 없음 | 확인 필요 |
| BOD_ID | BOD ID* | 확인 필요 | META | 숨김 | 메타 없음 | 해당 없음 |
| MEASURE_COLOR | MEASUR_COLOR | 확인 필요 | META | 숨김 | 메타 없음 | 해당 없음 |
| SHIP_FROZEN | SSP0046 | 확인 필요 | META | 숨김 | 메타 없음 | 해당 없음 |
| D_*, W_*, M_* | SCM_SYS_CALENDAR_M 날짜 | 수량 | `SSP0046_GET_SPREAD_TITLE` 결과 | Bucket, Sum 체크 따라 표시 | 확인 필요 | 확인 필요 |

- SCM_MST_SHEET_MEASURE Cell Biz 12건, Pack Biz 10건(81, 81_HM, 81_ST, 81_UC, 82). 81_HD Measure 메타 없음
- COLUMN_NAME 에 "B_" 포함(위치 1 이상) 열 숨김
- DAY_CODE SAT 머리글 Blue, SUN 머리글 Red
- LARGE_CLASS_LABEL_NAME, SMALL_CLASS_LABEL_NAME 기준 머리글 병합, 묶음마다 "SUM" 머리글 1열
- ColumnFooter Visible=true(InitSpreadFooterSum 293행)

### 4-2. BOD Item Master (P1 spdMain, HARDCODED)

AddSheet(…, 2, 1, 30) P1 198행. 24열 중 표시 15열. DAYS_MON~DAYS_SUN 위 "Voyage" 병합 머리글(249행). 14개 division 같음.

| 컬럼 | 헤더 원문 | 타입 | 출처 | 폭 | 표시 | 편집 |
|---|---|---|---|---:|---|---|
| LOCK | LOCK | Text | HARDCODED | 90 | 숨김 | 확인 필요 |
| FROM_SITE | FROM_SITE | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| FROM_DIVISION_ID | FROM_DIVISION_ID | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| FROM_SITE_NAME | From Site | Text | HARDCODED | 140 | 표시 | 확인 필요 |
| TO_SITE | TO_SITE | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| TO_DIVISION_ID | TO_DIVISION_ID | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| TO_SITE_NAME | To Site | Text | HARDCODED | 140 | 표시 | 확인 필요 |
| ITEM_ID | Model | Text | HARDCODED | 150 | 표시 | 확인 필요 |
| PRIORITY | Priority | Text | HARDCODED | 70 | 표시 | 확인 필요 |
| BOD_ID | BOD_ID | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| FROZEN_YYYYMMDD | FROZEN_YYYYMMDD | Text | HARDCODED | 110 | 숨김 | 확인 필요 |
| INCOTERMS | Incoterms | Text | HARDCODED | 70 | 표시 | 확인 필요 |
| TRANSPORT_MODE | Trans Mode | Text | HARDCODED | 70 | 표시 | 확인 필요 |
| BOD_ITEM_VALID | BOD Item Valid | Text | HARDCODED | 60 | 표시 | 확인 필요 |
| DAYS_MON~DAYS_SUN | Mon, Tue, Wed, Thu, Fri, Sat, Sun | Text | HARDCODED | 45 | 표시 | 확인 필요 |
| LEAD_TIME | L/T(Day) | Text | HARDCODED | 90 | 표시 | 확인 필요 |
| END_CUSTOMER | END_CUSTOMER | Text | HARDCODED | 90 | 숨김 | 확인 필요 |
| DEPT_NAME_KO | DEPT_NAME_KO | Text | HARDCODED | 90 | 숨김 | 확인 필요 |

### 4-3. ItemPopup (P2 spdMain, META+코드연결, 14개 division 표시 13열)

| 컬럼 | 헤더 원문 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_NAME | Division | META | 표시 |
| DEPT_NAME_KO | Team | META | 표시 |
| END_CUSTOMER | End Customer | META | 표시 |
| PROJECT_CODE | Project Code | META | 표시 |
| PROJECT_NAME | Project | META | 표시 |
| ITEM_ID | Model Code | META | 표시 |
| ITEM_NAME | Model | META | 표시 |
| NICK_NAME | Nick Name | META | 표시 |
| ITEM_TYPE_NAME | Type | META | 표시 |
| ITEM_CLASS_NAME | Module Type | META | 표시 |
| SCM_SITE_ID | Sales Site Code | META | 표시 |
| SITE_DESCRIPTION | Sales Site | META | 표시 |
| CURRENCY | Currency | META | 표시 |
| DIVISION_ID | Division Code | META | 숨김 |
| DEPT_ID | Team Code | META | 숨김 |
| ITEM_TYPE | Type Code | META | 숨김 |

타입, 편집 여부는 메타 CELL_CONTROL_OBJECT_TYPE_CODE 값 확인 필요.

### 4-4. ProjectPopup (P3 spdMain, META+코드연결, 14개 division 표시 10열)

| 컬럼 | 헤더 원문 | 출처 | 표시 |
|---|---|---|---|
| DIVISION_NAME | Division | META | 표시 |
| DEPT_NAME_KO | Team | META | 표시 |
| END_CUSTOMER | End Customer | META | 표시 |
| BIZ_TYPE_NAME | Biz.Type | META | 표시 |
| PROJECT_CODE | Project Code | META | 표시 |
| PROJECT_NAME | Project | META | 표시 |
| PROJECT_OWNER | Owner | META | 표시 |
| PROJECT_STATUS | Status | META | 표시 |
| PROJECT_VER_SEQ | Version Seq | META | 표시 |
| CURRENCY | Currency | META | 표시 |
| BIZ_TYPE | Biz.Type Code | META | 숨김 |
| DEPT_ID | Team Code | META | 숨김 |
| DIVISION_ID | Division Code | META | 숨김 |

### 4-5. 시트 0 (P4 spdBase, spdUser, HARDCODED, 9열)

| 컬럼 | 헤더 원문 | 179~188행 정의 | 197~206행 정의(spdUser) |
|---|---|---|---|
| COLUMN_NAME | ColumnName | Text | Text |
| LARGE_CLASS_LABEL_NAME | LargeClass | Text | Text |
| SMALL_CLASS_LABEL_NAME | SmallClass | Text | Text |
| COLUMN_LABEL_NAME | Column, Measure 구분 머리글 | Text | Text, Locked(208행) |
| SORT_METHOD_CODE | Sort | Text | Text |
| SORT_ORDER_NO | Seq | Num | Num |
| USER_SORT_METHOD_CODE | Sort | Text | Combo, 편집 가능 배경색(209행) |
| SUB_TOTAL_FLAG | Sub Total | Check | Check, 편집 가능 배경색(209행) |
| USER_SELECTABLE_FLAG | USER_SELECTABLE_FLAG | Text | Text |

179~188행 정의는 190행에서 시트 전체 Locked=true. 대상 Spread 확인 필요. COLUMN_LABEL_NAME 헤더 원문은 grid_code.csv 183, 201행 값임.

## 5. 액션 명세

| ID | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---|---|---|---|---|---|
| A-01 | F1 this.Load | Form_Load | InitControls, GetBucketType, CreateSpread > InitSpread > GetSpdTitle | `biz:CommonData.CommonDataList` [code=MyDivision], [code=Measure], `SSP.SSP0046_GET_BUCKET_TYPE_CODE`, `SSP.SSP0046_GET_SPREAD_TITLE` | cboDivision, cboBucketType 채움. Pack Biz, Cell Biz 머리글 생성 |
| A-02 | 조회(BaseForm) | FindButton | FindData > InitSpread > GetSpdTitle | [code=Measure], `SSP.SSP0046_GET_SHIPMENT_REQUEST`, `SSP.SSP0046_GET_SPREAD_TITLE` | spdMain 결과 표시 |
| A-03 | 저장(BaseForm) | SaveButton | SaveData(913행) > FindData | `SSP.SSP0046_SAVE_SHIPMENT_REQUEST`, 이어서 `SSP.SSP0046_GET_SHIPMENT_REQUEST`, `SSP.SSP0046_GET_SPREAD_TITLE` | 저장 뒤 재조회 |
| A-04 | 행 추가(BaseForm) | InsertButton | InsertRow. IsLock(SheetName) == false 일 때만 | [code=FCST_TYPE], [code=Measure] | 새 행 추가 |
| A-05 | 편집(BaseForm) | EditButton | GetSSPUserCheck | `SSP.SSP0002_GET_USER_INFO_LIST` | 사용자 그룹 확인. 반영 위치 확인 필요 |
| A-06 | btnMeasure Click | btnMeasure_Click | InitSpread > GetSpdTitle | `SSP.SSP0046_GET_SPREAD_TITLE` | 머리글 다시 만듦 |
| A-07 | cboDivision 변경 | cboDivision_SelectedIndexChanged | GetCheckedListValue(1103, 1114, 1119행), NowGroupID, InitSpread | `SSP.SSP0046_GET_SPREAD_TITLE` | 머리글 다시 만듦 |
| A-08 | chkSum 변경 | chkSum_CheckedChanged | SetSpreadColumn(2163행) | 없음 | M_ 열 표시 전환 |
| A-09 | btnColumn Click | btnColumn_Click | InitSpread > GetSpdTitle. btnColumn Visible=false | `SSP.SSP0046_GET_SPREAD_TITLE` | 머리글 다시 만듦 |
| A-10 | btnProject Click | btnProject_Click | txtProject.Text = sProjectCode(2115행) | 팝업 연결 확인 필요 | txtProject 값 설정 |
| A-11 | btnItemId Click | btnItemId_Click | txtItemId.Text = sItemId(2141행) | 팝업 연결 확인 필요 | txtItemId 값 설정 |
| A-12 | cboBucketType 변경 | cboBucketType_SelectedIndexChanged | SetSpreadColumn(1153행) > EditButton > GetSSPUserCheck | `SSP.SSP0002_GET_USER_INFO_LIST` | D_, W_, M_ 열 표시 전환 |
| A-13 | clbCustomer 변경 | clbCustomer_SelectedIndexChanged | NowGroupID 읽음(1145행) | 없음 | 갱신 대상 확인 필요 |
| A-14 | clbTeam 변경 | clbTeam_SelectedIndexChanged | NowGroupID 읽음(1133, 1137행) | 없음 | 갱신 대상 확인 필요 |
| A-15 | F1 spdMain 더블클릭 | spdMain_CellDoubleClick | 머리글 M_ 이면 W_ 표시 전환, D_ 숨김. W_ 이면 D_ 표시 전환 | 없음 | 열 펼침, 접음 |
| A-16 | F1 spdMain 콤보 변경 | spdMain_ComboSelChange | END_CUSTOMER 변경 시 FROM_SITE 콤보, FROM_SITE 변경 시 MEASURE 콤보 다시 채움 | [code=MktFcstEditMeasure] | 행 콤보 목록 갱신 |
| A-17 | F1 spdMain 스크롤 | spdMain_TopChange | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-18 | F1 spdMain 키 입력 | spdMain_KeyUp | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-19 | dsdmPack, dsdmCell Changed | spdMain_Changed | 1771, 1833행 공통코드 조회 | [code=DefaultBucketDay] | 반영 방식 확인 필요 |
| A-20 | 진입점 미연결 | GetBizTypebyDivision(2305행) | 호출 경로 없음 | `SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION` | 이관 제외 여부 확인 필요 |
| A-21 | P1 this.Load | Form_Load | FindData | `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` | BOD Item Master 표시 |
| A-22 | P1 btnButtonList | btnButtonList_UsrButtonList_Click_Detected | 조회는 FindButton > FindData. 핸들러 처리 확인 필요 | `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` | BOD Item Master 재조회 |
| A-23 | P1 spdMain 더블클릭 | spdMain_CellDoubleClick | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-24 | P2 this.Load | Form_Load | InitControls, FindData > InitSpread > GetSpdTitle | [code=MyDivision], [code=EndCustomerByDivision40], `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` | ItemPopup 표시 |
| A-25 | P2 btnButtonList | btnButtonList_UsrButtonList_Click_Detected | FindData > InitSpread > GetSpdTitle | `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` | ItemPopup 재조회 |
| A-26 | P2 txtItemID KeyDown | txtItemID_KeyDown | FindButton > FindData | `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` | ItemPopup 재조회. 키 조건 확인 필요 |
| A-27 | P2 clbDivision 변경 | clbDivision_SelectedIndexChanged | GetDivisionbyScmSite | `SSP.SSP0046_GET_SITE_BY_DIVISION` | clbScmSite 갱신 확인 필요 |
| A-28 | P2 spdMain 더블클릭 | spdMain_CellDoubleClick | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-29 | P2 진입점 미연결 | GetDivision(559), GetTeambyDivision(590), GetEndCustomerbyDivision(604) | 호출 경로 없음 | `SSP.SSP0046_GET_DIVISION`, `SSP.SSP0046_GET_TEAM_BY_DIVISION`, `SSP.SSP0046_GET_CUSTOMER_BY_DIVISION` | 이관 제외 여부 확인 필요 |
| A-30 | P3 this.Load | Form_Load | InitControls, FindData > InitSpread > GetSpdTitle | [code=MyDivision], `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` | ProjectPopup 표시 |
| A-31 | P3 btnButtonList | btnButtonList_UsrButtonList_Click_Detected | FindData > InitSpread > GetSpdTitle | `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` | ProjectPopup 재조회 |
| A-32 | P3 txtProject KeyDown | txtProject_KeyDown | FindButton > FindData | `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` | ProjectPopup 재조회. 키 조건 확인 필요 |
| A-33 | P3 spdMain 더블클릭 | spdMain_CellDoubleClick | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-34 | P3 진입점 미연결 | GetDivision(534), GetTeambyDivision(547), GetEndCustomerbyDivision(561), GetScmSitebyDivision(576) | 호출 경로 없음 | `SSP.SSP0046_GET_DIVISION`, `SSP.SSP0046_GET_TEAM_BY_DIVISION`, `SSP.SSP0046_GET_CUSTOMER_BY_DIVISION`, `SSP.SSP0046__GET_SITE_BY_DIVISION` | 이관 제외 여부 확인 필요 |
| A-35 | P4 생성 | .ctor | GetTitleSet | `SSP.SSP0046_GET_TITLESET_POPUP` | spdBase, spdUser 채움 |
| A-36 | P4 this.Load | TitleSetForm_Load | ResetWidth(217~218행) 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-37 | P4 크기 변경 | TitleSetForm_SizeChanged | ResetWidth 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-38 | P4 usrButtonList1 | usrButtonList1_UsrButtonList_Click_Detected | SaveTitleSet. COLUMN_NAME, USER_SORT_METHOD_CODE, SUB_TOTAL_FLAG 전송 | `SSP.SSP0046_SET_TITLESET_POPUP` | SCM_MST_TITLESET_USER 저장 |
| A-39 | P4 spdBase 더블클릭 | spdBase_CellDoubleClick | SetTitleSet(290~411행) 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-40 | P4 spdUser 더블클릭 | spdUser_CellDoubleClick | SetTitleSet 호출 여부 확인 필요 | 없음 | 확인 필요 |
| A-41 | P4 spdUser 행 끌기 | spdUser_RowDragMove | USER_SELECTABLE_FLAG 읽음(630행) | 없음 | 이동 허용 판정 확인 필요 |
| A-42 | P4 spdUser 행 끌기 끝 | spdUser_RowDragMoveCompleted | 본문 동작 확인 필요 | 없음 | 확인 필요 |
| A-43 | P4 spdUser 버튼 | spdUser_ButtonClicked | SUB_TOTAL_FLAG 읽음(592행) | 없음 | 확인 필요 |
| A-44 | P4 btnRight Click | btnRight_Click | SetTitleSet 호출 여부 확인 필요 | 없음 | spdBase → spdUser 이동 확인 필요 |
| A-45 | P4 btnLeft Click | btnLeft_Click | SetTitleSet 호출 여부 확인 필요 | 없음 | spdUser → spdBase 이동 확인 필요 |

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 행 추가 잠금 | siMain.IsLock(SheetName) == true 이면 InsertRow 실행 안 함. 메시지 원문 확인 필요 |
| 필수 머리글 | Division*, FCST Type*, From ( Plant )*, To ( Sales-Site )*, Incoterms*, Trans Mode*, Project Code*, Model*, Measure*, BOD ID*. 저장 전 검증 코드 확인 필요 |
| 메시지 원문 | Fact Pack 에 메시지 원문 없음. 확인 필요 |
| 저장 오류 | SP 오류 처리 방식 확인 필요. SCM_SYS_LOG_BATCH 에 기록함 |

## 7. 권한(C/R/U/D)

| 구분 | 사실 |
|---|---|
| C | InsertButton 재정의 있음 |
| R | FindButton 재정의 있음 |
| U | SaveButton, EditButton 재정의 있음. EditButton 이 `SSP0002_GET_USER_INFO_LIST` 호출함 |
| D | DeleteButton 재정의 사실 없음. 확인 필요 |
| 메뉴 권한 | TB_FX_GroupMenuAuth 13행 |
| Division | [code=MyDivision] 이 TB_FX_USERGROUPAUTHEXTENTION 참조함 |

## 8. To-Be 전환 메모

| 항목 | AS-IS | To-Be |
|---|---|---|
| 그리드 | FpSpread, 시트 탭 2개(Pack Biz, Cell Biz) | Wijmo FlexGrid, 탭 2개 |
| 머리글 | 헤더 3행, SetSpreadHeaderSpan 병합 | FlexGrid columnHeaders 3행, allowMerging |
| 날짜 열 | Tag D_, W_, M_ 표시 전환 | 열 visible 토글. Bucket, Sum 체크, 머리글 더블클릭 규칙 같게 구현 |
| 합계 | ColumnFooter Visible=true | columnFooters 합계 행 |
| 조회조건 | UsrCheckedList, UsrMultiLineEditor | Wijmo MultiSelect, 여러 값 입력 |
| 임시 테이블 | `SSP0046_GET_SHIPMENT_REQUEST` #TBL_LOC, #TBLDYNAMIC_* 8종, `SSP0046_SAVE_SHIPMENT_REQUEST` #TBLDYNAMIC_SSP0046_SHPIMENTREQ | Oracle GTT 또는 WITH 절 |
| 문자열 분할 | STRING_SPLIT, UF_FX_STRING_SPLIT, UF_FX_STRING_SPLITFORIN | Oracle 분할 함수로 교체 |
| XML 파라미터 | `SSP0046_GET_SITE_BY_DIVISION`, `SSP0046_GET_TEAM_BY_DIVISION`, `SSP0046_GET_CUSTOMER_BY_DIVISION` 의 VALUE, NODES | XMLTABLE |
| 동적 SQL | DYNAMIC@SSP0046_GET_SHIPMENT_REQUEST 피벗 | 날짜 칸 수가 Oracle 1000칸 한도를 넘는지 확인 필요 |
| 미존재 SP | `SSP0046_GET_DIVISION`, `SSP0046_GET_BIZ_TYPE_BY_DIVISION`, `SSP.SSP0046__GET_SITE_BY_DIVISION` | 진입점 미연결. 이관 제외 여부 확인 필요 |

## 9. 미확정

| 번호 | 항목 |
|---|---|
| U-01 | 메뉴 위치 |
| U-02 | P4 splMain Orientation, SplitterDistance, Size 와 P1~P4 컨트롤 크기 |
| U-03 | 조회조건 줄별 배치 순서 |
| U-04 | drpPeriod 라벨, 기본 기간 |
| U-05 | lblItemType, layoutControlItem6, layoutControlItem7, chkETC 연결 |
| U-06 | 메인 화면에서 P1~P4 여는 위치 |
| U-07 | 메타 없는 division 8개 메인 그리드 동작 |
| U-08 | spdMain_TopChange, spdMain_KeyUp, P1~P3 spdMain_CellDoubleClick, P4 핸들러 7개 본문 동작 |
| U-09 | Bucket DAILY W_ 열 최종 표시값 |

=== FILE: unit_test.md ===
# SSP0046 ShipmentRequest 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SSP0046-001 | 초기화 | SSP0046 메뉴 권한 있는 사용자 로그인 | 화면 열기 | 없음 | cboDivision 에 MyDivision 목록, cboBucketType 에 DAILY, WEEKLY, MONTHLY 표시. spdMain 에 Pack Biz, Cell Biz 시트 생성 | Form_Load, `biz:CommonData.CommonDataList` [code=MyDivision], [code=Measure], `SSP.SSP0046_GET_BUCKET_TYPE_CODE`, `SSP0046_GET_BUCKET_TYPE_CODE`, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-002 | 초기화 | 화면 열림 | drpPeriod, btnColumn 상태 확인 | 없음 | drpPeriod Enabled=false, btnColumn 화면에 보이지 않음 | props.csv 358, 517행 |
| TC-SSP0046-003 | 조회 | DM_PLN_SHIPMENT_REQ 데이터 있는 division 81 | cboDivision 81, cboBucketType DAILY 선택 뒤 조회 | Division 81, Bucket DAILY | spdMain 에 결과 표시. 날짜 열 머리글 생성 | FindButton, `SSP.SSP0046_GET_SHIPMENT_REQUEST`, `SSP0046_GET_SHIPMENT_REQUEST`, `SSP.SSP0046_GET_SPREAD_TITLE`, `SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-004 | 조회 | 조건에 맞는 데이터 없음 | txtItemId 에 없는 모델 입력 뒤 조회 | Model 없는 값 | spdMain 0행. 메시지 원문 확인 필요 | `SSP.SSP0046_GET_SHIPMENT_REQUEST` |
| TC-SSP0046-005 | 조회 | DB 연결 끊김 또는 SP 오류 발생 상태 | 조회 | Division 81 | 오류 메시지 표시, spdMain 기존 값 유지 여부 확인 | `SSP.SSP0046_GET_SHIPMENT_REQUEST` |
| TC-SSP0046-006 | 조회 | 조회 전 SCM_MST_TITLESET_USER 에 사용자 행 없음 | 조회 | Division 81 | SCM_MST_TITLESET_USER INSERT 조건 확인 필요. 조회 전후 행 수 기록 | `SSP0046_GET_SHIPMENT_REQUEST` |
| TC-SSP0046-007 | 저장 | 조회 결과 있음, 날짜 열 수량 1건 수정 | 저장 | 수정 수량 1건 | DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H INSERT, SCM_SYS_LOG_BATCH 기록. 저장 뒤 재조회 | SaveButton, `SSP.SSP0046_SAVE_SHIPMENT_REQUEST`, `SSP0046_SAVE_SHIPMENT_REQUEST` |
| TC-SSP0046-008 | 저장 | 필수 머리글 Model* 빈 행 있음 | 저장 | ITEM_ID 빈값 | 저장 오류 또는 검증 메시지. 메시지 원문 확인 필요 | `SSP.SSP0046_SAVE_SHIPMENT_REQUEST`, 시트 Pack Biz |
| TC-SSP0046-009 | 저장 | SP 오류 발생 상태 | 저장 | 수정 1건 | 오류 메시지 표시, DM_PLN_SHIPMENT_REQ 변경 0건 | `SSP.SSP0046_SAVE_SHIPMENT_REQUEST` |
| TC-SSP0046-010 | 이벤트 | 시트 잠금 아님 | 행 추가 | 없음 | 새 행 추가, FCST_TYPE, MEASURE 콤보 목록 표시 | InsertButton, `biz:CommonData.CommonDataList` [code=FCST_TYPE], [code=Measure] |
| TC-SSP0046-011 | 이벤트 | siMain.IsLock(SheetName) == true | 행 추가 | 없음 | 행 추가 안 됨 | InsertButton, InsertRow |
| TC-SSP0046-012 | 권한 | 사용자 그룹 SSP 편집 그룹 | 편집 버튼 클릭 | 없음 | 사용자 그룹 조회. 편집 가능 상태 반영 확인 | EditButton, `SSP.SSP0002_GET_USER_INFO_LIST`, `SSP0002_GET_USER_INFO_LIST` |
| TC-SSP0046-013 | 권한 | 사용자 그룹 편집 그룹 아님 | 편집 버튼 클릭 | 없음 | 편집 제한 동작 확인 필요 | EditButton, `SSP.SSP0002_GET_USER_INFO_LIST` |
| TC-SSP0046-014 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | spdMain 머리글 다시 만듦 | btnMeasure_Click, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-015 | 이벤트 | 화면 열림 | cboDivision 값을 81 → 82 로 변경 | Division 82 | 머리글 다시 만듦 | cboDivision_SelectedIndexChanged, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-016 | 이벤트 | 조회 결과 있음, Bucket WEEKLY | chkSum 체크 → 해제 | Sum 체크 | 체크 시 M_ 열 표시, 해제 시 숨김 | chkSum_CheckedChanged |
| TC-SSP0046-017 | 이벤트 | btnColumn Visible=false | 코드상 btnColumn 클릭 경로 확인 | 없음 | 화면 노출 없음. 호출 시 머리글 재생성 | btnColumn_Click, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-018 | 이벤트 | 화면 열림 | btnProject 클릭 | 팝업 선택값 | txtProject 에 sProjectCode 값 설정. 여는 팝업 확인 필요 | btnProject_Click |
| TC-SSP0046-019 | 이벤트 | 화면 열림 | btnItemId 클릭 | 팝업 선택값 | txtItemId 에 sItemId 값 설정. 여는 팝업 확인 필요 | btnItemId_Click |
| TC-SSP0046-020 | 그리드 | 조회 결과 있음 | cboBucketType DAILY 선택 | Bucket DAILY | D_ 열 표시. W_, M_ 열은 chkSum 따름. W_ 최종값 기록 | cboBucketType_SelectedIndexChanged, `SSP.SSP0002_GET_USER_INFO_LIST` |
| TC-SSP0046-021 | 그리드 | 조회 결과 있음 | cboBucketType WEEKLY 선택 | Bucket WEEKLY | D_ 숨김, W_ 표시, M_ 은 chkSum 따름 | cboBucketType_SelectedIndexChanged |
| TC-SSP0046-022 | 그리드 | 조회 결과 있음 | cboBucketType MONTHLY 선택 | Bucket MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged |
| TC-SSP0046-023 | 이벤트 | 화면 열림 | clbCustomer 선택 변경 | End Customer 1건 선택 | 갱신 대상 컨트롤 확인 필요. 오류 없음 | clbCustomer_SelectedIndexChanged |
| TC-SSP0046-024 | 이벤트 | 화면 열림 | clbTeam 선택 변경 | Team 1건 선택 | 갱신 대상 컨트롤 확인 필요. 오류 없음 | clbTeam_SelectedIndexChanged |
| TC-SSP0046-025 | 그리드 | 조회 결과 있음, Bucket MONTHLY | spdMain M_ 머리글 더블클릭 | M_ 열 1개 | W_ 열 표시 전환, 보이는 D_ 열 숨김 | spdMain_CellDoubleClick, 시트 Pack Biz |
| TC-SSP0046-026 | 그리드 | W_ 열 표시 상태 | spdMain W_ 머리글 더블클릭 | W_ 열 1개 | D_ 열 표시 전환 | spdMain_CellDoubleClick, 시트 Cell Biz |
| TC-SSP0046-027 | 그리드 | 행 추가 상태 | spdMain END_CUSTOMER 콤보 변경 | End Customer 1건 | FROM_SITE 콤보 목록 다시 채움 | spdMain_ComboSelChange |
| TC-SSP0046-028 | 그리드 | END_CUSTOMER 선택됨 | spdMain FROM_SITE 콤보 변경 | From Site 1건 | MEASURE 콤보 목록 다시 채움 | spdMain_ComboSelChange, `biz:CommonData.CommonDataList` [code=MktFcstEditMeasure] |
| TC-SSP0046-029 | 그리드 | 조회 결과 100행 이상 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요. 오류 없음 | spdMain_TopChange |
| TC-SSP0046-030 | 그리드 | 조회 결과 있음 | spdMain 셀 선택 뒤 키 입력 | 키 입력 | 동작 확인 필요. 오류 없음 | spdMain_KeyUp |
| TC-SSP0046-031 | 그리드 | Pack Biz 시트 조회 결과 있음 | 날짜 열 수량 변경 | 수량 10 | DefaultBucketDay 공통코드 조회. 반영 결과 기록 | spdMain_Changed, `biz:CommonData.CommonDataList` [code=DefaultBucketDay], 시트 Pack Biz |
| TC-SSP0046-032 | 그리드 | Cell Biz 시트 조회 결과 있음 | 날짜 열 수량 변경 | 수량 10 | DefaultBucketDay 공통코드 조회. 반영 결과 기록 | spdMain_Changed, 시트 Cell Biz |
| TC-SSP0046-033 | 그리드 | Division 81 | Pack Biz 시트 열 확인 | 없음 | 표시 13열(DIVISION_ID~MEASURE), BOD_ID, MEASURE_COLOR, SHIP_FROZEN 숨김 | 시트 Pack Biz, SCM_MST_SHEET_COLUMNS |
| TC-SSP0046-034 | 그리드 | Division 81 | Cell Biz 시트 열 확인 | 없음 | 표시 13열, 숨김 3열 | 시트 Cell Biz, SCM_MST_SHEET_COLUMNS |
| TC-SSP0046-035 | 그리드 | 조회 기간에 토, 일 포함 | 머리글 색 확인 | 없음 | SAT Blue, SUN Red. COLUMN_NAME "B_" 포함 열 숨김. ColumnFooter 표시 | SetSpreadHeaderSpan, 시트 Pack Biz |
| TC-SSP0046-036 | 조회 | 진입점 미연결 | 화면 전체 기능 실행 중 호출 로그 확인 | 없음 | 호출 0건 | GetBizTypebyDivision, `SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION`, `SSP0046_GET_BIZ_TYPE_BY_DIVISION` |
| TC-SSP0046-037 | 초기화 | P1 열림 | P1 화면 열기 | 없음 | BOD Item Master 시트 조회 결과 표시 | Form_Load(P1), `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP`, `SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` |
| TC-SSP0046-038 | 조회 | P1 열림 | btnButtonList 조회 클릭 | 없음 | 재조회. 핸들러 처리 경로 확인 | btnButtonList_UsrButtonList_Click_Detected(P1), `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` |
| TC-SSP0046-039 | 조회 | P1 조건에 맞는 BOD 없음 | P1 조회 | 없는 조건 | spdMain 0행 | `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` |
| TC-SSP0046-040 | 이벤트 | P1 조회 결과 있음 | spdMain 행 더블클릭 | 1행 | 동작 확인 필요 | spdMain_CellDoubleClick(P1), 시트 BOD Item Master |
| TC-SSP0046-041 | 그리드 | P1 조회 결과 있음 | 열 확인 | 없음 | 24열 중 표시 15열. DAYS_MON~DAYS_SUN 위 "Voyage" 병합 | 시트 BOD Item Master |
| TC-SSP0046-042 | 초기화 | P2 열림 | P2 화면 열기 | 없음 | clbDivision MyDivision 목록, clbEndCustomer 목록 표시. ItemPopup 조회 | Form_Load(P2), `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40], `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE`, `SSP0046_GET_COMMON_SPREAD_TITLE` |
| TC-SSP0046-043 | 조회 | P2 열림 | txtItemID 에 모델 입력 뒤 키 입력 | 모델 코드 | ItemPopup 재조회. 키 조건 확인 필요 | txtItemID_KeyDown, `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx` |
| TC-SSP0046-044 | 조회 | P2 열림 | btnButtonList 조회 클릭 | 없음 | ItemPopup 재조회 | btnButtonList_UsrButtonList_Click_Detected(P2), `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` |
| TC-SSP0046-045 | 이벤트 | P2 열림 | clbDivision 선택 변경 | Division 81 | clbScmSite 목록 갱신 확인 | clbDivision_SelectedIndexChanged, `SSP.SSP0046_GET_SITE_BY_DIVISION`, `SSP0046_GET_SITE_BY_DIVISION` |
| TC-SSP0046-046 | 이벤트 | P2 조회 결과 있음 | spdMain 행 더블클릭 | 1행 | 동작 확인 필요 | spdMain_CellDoubleClick(P2), 시트 ItemPopup |
| TC-SSP0046-047 | 그리드 | P2 조회 결과 있음 | 열 확인 | 없음 | 표시 13열, DIVISION_ID, DEPT_ID, ITEM_TYPE 숨김 | 시트 ItemPopup |
| TC-SSP0046-048 | 조회 | P2 조건에 맞는 모델 없음 | P2 조회 | 없는 모델 | spdMain 0행 | `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx` |
| TC-SSP0046-049 | 조회 | 진입점 미연결 | P2, P3 전체 기능 실행 중 호출 로그 확인 | 없음 | 호출 0건 | `SSP.SSP0046_GET_DIVISION`, `SSP0046_GET_DIVISION`, `SSP.SSP0046_GET_TEAM_BY_DIVISION`, `SSP0046_GET_TEAM_BY_DIVISION`, `SSP.SSP0046_GET_CUSTOMER_BY_DIVISION`, `SSP0046_GET_CUSTOMER_BY_DIVISION` |
| TC-SSP0046-050 | 초기화 | P3 열림 | P3 화면 열기 | 없음 | clbDivision MyDivision 목록 표시. ProjectPopup 조회 | Form_Load(P3), `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX`, `SSP0046_GET_COMMON_SPREAD_TITLE_EX` |
| TC-SSP0046-051 | 조회 | P3 열림 | txtProject 에 프로젝트 입력 뒤 키 입력 | 프로젝트 코드 | ProjectPopup 재조회. 키 조건 확인 필요 | txtProject_KeyDown, `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX` |
| TC-SSP0046-052 | 조회 | P3 열림 | btnButtonList 조회 클릭 | 없음 | ProjectPopup 재조회 | btnButtonList_UsrButtonList_Click_Detected(P3), `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` |
| TC-SSP0046-053 | 이벤트 | P3 조회 결과 있음 | spdMain 행 더블클릭 | 1행 | 동작 확인 필요 | spdMain_CellDoubleClick(P3), 시트 ProjectPopup |
| TC-SSP0046-054 | 그리드 | P3 조회 결과 있음 | 열 확인 | 없음 | 표시 10열, BIZ_TYPE, DEPT_ID, DIVISION_ID 숨김 | 시트 ProjectPopup |
| TC-SSP0046-055 | 조회 | P3 SP 오류 발생 상태 | P3 조회 | 프로젝트 코드 | 오류 메시지 표시 | `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX` |
| TC-SSP0046-056 | 조회 | 진입점 미연결 | P3 전체 기능 실행 중 호출 로그 확인 | 없음 | 호출 0건. FoxQuery, DB 미등록 | GetScmSitebyDivision, `SSP.SSP0046__GET_SITE_BY_DIVISION` |
| TC-SSP0046-057 | 초기화 | P4 생성 | P4 열기 | 없음 | spdBase, spdUser 에 시트 0 표시. 열 너비 조정 확인 | .ctor, TitleSetForm_Load, `SSP.SSP0046_GET_TITLESET_POPUP`, `SSP0046_GET_TITLESET_POPUP` |
| TC-SSP0046-058 | 이벤트 | P4 열림 | 창 크기 변경 | 너비 +200 | 열 너비 재조정 확인 | TitleSetForm_SizeChanged |
| TC-SSP0046-059 | 저장 | P4 spdUser 열 순서 변경 | usrButtonList1 저장 클릭 | SUB_TOTAL_FLAG 1건 체크 | SCM_MST_TITLESET_USER DELETE 후 INSERT, SCM_SYS_LOG_BATCH 기록 | usrButtonList1_UsrButtonList_Click_Detected, `SSP.SSP0046_SET_TITLESET_POPUP`, `SSP0046_SET_TITLESET_POPUP` |
| TC-SSP0046-060 | 저장 | P4 SP 오류 발생 상태 | usrButtonList1 저장 클릭 | 없음 | 오류 메시지 표시, SCM_MST_TITLESET_USER 변경 0건 | `SSP.SSP0046_SET_TITLESET_POPUP` |
| TC-SSP0046-061 | 이벤트 | P4 열림 | spdBase 행 더블클릭 | 1행 | spdUser 로 이동 여부 확인 | spdBase_CellDoubleClick, 시트 0 |
| TC-SSP0046-062 | 이벤트 | P4 열림 | spdUser 행 더블클릭 | 1행 | spdBase 로 이동 여부 확인 | spdUser_CellDoubleClick, 시트 0 |
| TC-SSP0046-063 | 이벤트 | spdUser 에 USER_SELECTABLE_FLAG N 행 있음 | spdUser 행 끌기 | N 행 1건 | 이동 허용 판정 확인 | spdUser_RowDragMove |
| TC-SSP0046-064 | 이벤트 | spdUser 2행 이상 | spdUser 행 끌어 놓기 | 1행 | SORT_ORDER_NO 갱신 여부 확인 | spdUser_RowDragMoveCompleted |
| TC-SSP0046-065 | 이벤트 | spdUser 행 있음 | spdUser SUB_TOTAL_FLAG 체크 클릭 | 체크 | SUB_TOTAL_FLAG 값 변경 | spdUser_ButtonClicked |
| TC-SSP0046-066 | 이벤트 | spdBase 행 선택 | btnRight 클릭 | 1행 | spdBase → spdUser 이동 확인 | btnRight_Click |
| TC-SSP0046-067 | 이벤트 | spdUser 행 선택 | btnLeft 클릭 | 1행 | spdUser → spdBase 이동 확인 | btnLeft_Click |
| TC-SSP0046-068 | 그리드 | P4 열림 | 시트 0 열 확인 | 없음 | 9열. spdUser COLUMN_LABEL_NAME Locked, USER_SORT_METHOD_CODE 콤보, SUB_TOTAL_FLAG 체크 | 시트 0, InitSheet |
| TC-SSP0046-069 | division | Division 40 사용자 | 화면 열기 뒤 조회 | Division 40 | Pack Biz, Cell Biz 메타 없음. 화면 동작 기록. ItemPopup 13열, ProjectPopup 10열 | 시트 Pack Biz, 시트 Cell Biz, division 40 |
| TC-SSP0046-070 | division | Division 81 사용자 | 조회 | Division 81 | Pack Biz, Cell Biz 13열. Measure 메타 Cell Biz 12건, Pack Biz 10건 | 시트 Pack Biz, 시트 Cell Biz, division 81 |
| TC-SSP0046-071 | division | Division 81_HD 사용자 | 조회 | Division 81_HD | 13열 표시. Measure 메타 없음. MEASURE 콤보 상태 기록 | 시트 Pack Biz, division 81_HD |
| TC-SSP0046-072 | division | Division 81_HG 사용자 | 조회 | Division 81_HG | Pack Biz, Cell Biz 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division 81_HG |
| TC-SSP0046-073 | division | Division 81_HM 사용자 | 조회 | Division 81_HM | 13열, Measure 메타 있음 | 시트 Pack Biz, division 81_HM |
| TC-SSP0046-074 | division | Division 81_ST 사용자 | 조회 | Division 81_ST | 13열, Measure 메타 있음 | 시트 Cell Biz, division 81_ST |
| TC-SSP0046-075 | division | Division 81_UC 사용자 | 조회 | Division 81_UC | 13열, Measure 메타 있음 | 시트 Pack Biz, division 81_UC |
| TC-SSP0046-076 | division | Division 82 사용자 | 조회 | Division 82 | 13열, Measure 메타 있음 | 시트 Cell Biz, division 82 |
| TC-SSP0046-077 | division | Division EE 사용자 | 조회 | Division EE | Pack Biz, Cell Biz 메타 없음. 화면 동작 기록 | 시트 Pack Biz, division EE |
| TC-SSP0046-078 | division | Division EE_HD 사용자 | 조회 | Division EE_HD | 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division EE_HD |
| TC-SSP0046-079 | division | Division EE_HG 사용자 | 조회 | Division EE_HG | 메타 없음. 화면 동작 기록 | 시트 Pack Biz, division EE_HG |
| TC-SSP0046-080 | division | Division EE_HM 사용자 | 조회 | Division EE_HM | 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division EE_HM |
| TC-SSP0046-081 | division | Division EE_ST 사용자 | 조회 | Division EE_ST | 메타 없음. 화면 동작 기록 | 시트 Pack Biz, division EE_ST |
| TC-SSP0046-082 | division | Division EE_UC 사용자 | 조회 | Division EE_UC | 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division EE_UC |
| TC-SSP0046-083 | 권한 | TB_FX_USERGROUPAUTHEXTENTION 에 Division 81 권한만 있는 사용자 | 화면 열기 | 없음 | cboDivision 목록에 권한 있는 division 만 표시 | `biz:CommonData.CommonDataList` [code=MyDivision] |
| TC-SSP0046-084 | 권한 | TB_FX_GroupMenuAuth 에 SSP0046 권한 없는 그룹 사용자 | 메뉴 접근 | 없음 | 화면 접근 제한 확인 | TB_FX_GroupMenuAuth 13행 |
