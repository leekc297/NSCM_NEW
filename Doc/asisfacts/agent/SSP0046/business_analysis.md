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
