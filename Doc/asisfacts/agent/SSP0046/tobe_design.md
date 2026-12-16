# SSP0046 TO-BE 설계 입력

## 1. 조회조건

| 라벨 원문 | AS-IS 컨트롤 | 입력 형태 | 데이터 출처 | 비고 |
|---|---|---|---|---|
| Division | cboDivision | 단일 선택 | biz:CommonData.CommonDataList [code=MyDivision] | 변경 시 Grid 머리글 다시 만듦 |
| Bucket | cboBucketType | 단일 선택 | SSP0046_GET_BUCKET_TYPE_CODE | DAILY, WEEKLY, MONTHLY. 변경 시 열 표시 바꾸고 EditButton 호출 |
| Period | drpPeriod | 기간 | 없음 | Enabled=false. 기본값 산정 확인 필요 |
| Plant Site | clbPlantSite | 다중 선택 | 확인 필요 | |
| Sales Site | clbSalesSite | 다중 선택 | 확인 필요 | |
| Team | clbTeam | 다중 선택 | 확인 필요 | 변경 이벤트 있음 |
| End Customer | clbCustomer | 다중 선택 | 확인 필요 | 변경 이벤트 있음 |
| Project | txtProject, btnProject | 여러 값 입력 + 팝업 | 팝업 연결 확인 필요 | |
| Model | txtItemId, btnItemId | 여러 값 입력 + 팝업 | 팝업 연결 확인 필요 | |
| Item Type | lblItemType | 확인 필요 | 확인 필요 | 연결 컨트롤 확인 필요 |
| Sum | chkSum | 체크 | 없음 | 합계 열 M_, W_ 표시 |

조회조건 저장 메타 TB_FX_SearchCondition 91행 있음.

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 진입점 | 호출 SP, 코드 | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls, CreateSpread | MyDivision, Measure 공통코드, SSP0046_GET_BUCKET_TYPE_CODE, SSP0046_GET_SPREAD_TITLE | 초기 콤보 조회 1건, 머리글 조회 1건 |
| 조회 | FindButton > FindData | Measure 공통코드, SSP0046_GET_SHIPMENT_REQUEST, SSP0046_GET_SPREAD_TITLE | 메인 조회 1건, 머리글 조회 1건 |
| 저장 | SaveButton > SaveData | SSP0046_SAVE_SHIPMENT_REQUEST, 이어서 FindData | 저장 1건, 저장 뒤 재조회 |
| 행 추가 | InsertButton > InsertRow | FCST_TYPE, Measure 공통코드 | 행 콤보 조회. 시트 잠금 아닐 때만 실행 |
| 편집 | EditButton > GetSSPUserCheck | SSP0002_GET_USER_INFO_LIST | 사용자 권한 조회 1건 |
| Division 변경 | cboDivision_SelectedIndexChanged | SSP0046_GET_SPREAD_TITLE | 머리글 재조회 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | SSP0002_GET_USER_INFO_LIST | 열 표시 전환은 화면 처리 |
| Measure 버튼 | btnMeasure_Click | SSP0046_GET_SPREAD_TITLE | 머리글 재조회 |
| Grid 콤보 변경 | spdMain_ComboSelChange | MktFcstEditMeasure 공통코드, UserSiteByEndCustomer 계열 | 행 단위 콤보 조회 |
| Grid 값 변경 | spdMain_Changed | DefaultBucketDay 공통코드 | 공통코드 조회 |
| 머리글 더블클릭 | spdMain_CellDoubleClick | 없음 | 화면 처리 |
| Project 팝업 | P3 Form_Load, FindData | MyDivision 공통코드, SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX, SSP0046_GET_COMMON_SPREAD_TITLE_EX | 팝업 조회 |
| Model 팝업 | P2 Form_Load, FindData | MyDivision, EndCustomerByDivision40 공통코드, SSP0046_GET_ITEM_BY_DIVISION_POPUPEx, SSP0046_GET_COMMON_SPREAD_TITLE, SSP0046_GET_SITE_BY_DIVISION | 팝업 조회 |
| BOD Item 팝업 | P1 Form_Load, FindData | SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | 팝업 조회 |
| 열 설정 팝업 열기 | P4 .ctor > GetTitleSet | SSP0046_GET_TITLESET_POPUP | 열 설정 조회 |
| 열 설정 저장 | P4 usrButtonList1 > SaveTitleSet | SSP0046_SET_TITLESET_POPUP | 열 설정 저장 |

진입점 미연결 메서드 7개가 호출하는 SSP0046_GET_DIVISION, SSP0046_GET_TEAM_BY_DIVISION, SSP0046_GET_CUSTOMER_BY_DIVISION, SSP0046__GET_SITE_BY_DIVISION, SSP0046_GET_BIZ_TYPE_BY_DIVISION은 API 후보에서 뺌. 제외 확정은 확인 필요.

## 3. Division별 Grid 변형

| Division | Pack Biz, Cell Biz | ItemPopup | ProjectPopup | Measure 메타 |
|---|---|---|---|---|
| 81, 81_HM, 81_ST, 81_UC, 82 | 표시 13열 | 13열 | 10열 | Cell Biz 12건, Pack Biz 10건 |
| 81_HD | 표시 13열 | 13열 | 10열 | 없음 |
| 40, 81_HG, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 메타 없음 | 13열 | 10열 | 없음 |

- 메타 없는 8개 division에서 메인 Grid 동작은 확인 필요
- 날짜 열 수는 SSP0046_GET_SPREAD_TITLE 결과에 따라 바뀜
- BOD Item Master(표시 15열), 시트 0(9열)은 division 차이 없음

## 4. 권한 (C/R/U/D) 관련 사실

| 구분 | 사실 |
|---|---|
| R | FindButton 재정의 있음 |
| C | InsertButton 재정의 있음. InsertRow는 siMain.IsLock(SheetName) == false 조건에서만 행 추가함 |
| U | SaveButton, EditButton 재정의 있음. EditButton이 SSP0002_GET_USER_INFO_LIST로 사용자 그룹 확인함 |
| D | DeleteButton 재정의 사실 없음. 확인 필요 |
| 메뉴 권한 메타 | TB_FX_GroupMenuAuth 13행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| Division 권한 | MyDivision 공통코드가 TB_FX_USERGROUPAUTHEXTENTION 참조함 |
| Site 권한 | FROM_SITE 콤보가 Data.UserSiteByEndCustomer 또는 Data.UserSiteByEndCustomerAuth 사용. 선택 조건 확인 필요 |
| 사용자 그룹 | NowGroupID를 F1 13곳, P2 5곳, P3 4곳에서 읽음 |
| 잠금 열 | BOD Item Master에 LOCK 열 있음(숨김) |

## 5. 미확정 사항

| 번호 | 항목 |
|---|---|
| 1 | 메인 화면에서 P1~P4 팝업 여는 위치 |
| 2 | Plant Site, Sales Site, Team, End Customer 조회조건 데이터 출처 |
| 3 | Item Type 조회조건 컨트롤, layoutControlItem6, layoutControlItem7, chkETC 연결 |
| 4 | Period 라벨, 기본 기간 산정 방식 |
| 5 | 진입점 미연결 메서드 7개, DB 미존재 SP 3개 이관 제외 여부 |
| 6 | 메타 없는 division 8개의 메인 Grid 동작 |
| 7 | Bucket DAILY 분기 W_ 열 최종 표시값 |
| 8 | MEASURE, FROM_SITE 콤보 데이터 선택 조건 |
| 9 | DeleteButton 유무 |
| 10 | SSP0046_GET_SHIPMENT_REQUEST의 SCM_MST_TITLESET_USER INSERT 조건 |
| 11 | P4 시트 0 179~188행 정의 대상 Spread, splMain 분할 값 |
| 12 | spdMain_TopChange, spdMain_KeyUp 본문 동작 |
| 13 | SaveButton:587 SaveData가 PersonalSettingPopup.SaveData로 해석된 건 |
