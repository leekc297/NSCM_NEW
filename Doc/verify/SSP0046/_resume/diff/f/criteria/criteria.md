# SSP0046 기준 원장 (2026-12-03 21:44:02)

- 원장 1380행 → 기준 항목 1280개 · 요소 142개 · 상태 확정 1028 · 대상 아님 229 · 판단 대기 23
- 다른 문서 행 710행: 같은 확인으로 합침 100 · 요소 지정 114 · 화면 전체 239 · 대상 아님(검색 0건 확인) 222 · 판단 대기 22
- TO-BE 룰 결합 375건(인용 불일치로 버림 0) · AS-IS 실측 연결 42건(판단 대기 40) · 사용자의견 고정 0건
- AI 호출 1(기억 38 · 실패 0 · 바꾼 것 없는 호출 0) · 비용 출처 Doc/verify/SSP0046/llm_usage.csv

## 판단 대기(사용자 확인)

| 기준 항목 | 요소 | 규칙 | 확인 | 사유 |
|---|---|---|---|---|
| C-7942c8bee8 | SCREEN | B4 | [DMF0004 결함 유형] Sales Site 그리드 End Customer·Sold to Customer 콤보 | 이 화면 그리드에는 End Customer·Sold to Customer 셀 콤보가 없습니다. · 검색어가 화면에 있음: SOLDTO_CUSTOMER 1곳 |
| C-f4a6a72233 | SCREEN | E4 | [DMF0005 결함 유형] Cust Group-End Customer-Sales Site 관계 · Active 컬럼 | SSP0046 그리드에는 Cust Group 컬럼과 Active 컬럼이 없다. · 검색어가 화면에 있음: ACTIVE_FLAG 2곳 |
| C-71bbcff543 | SCREEN | N1 | [DMF0082 결함 유형] 컬럼셋팅 VERSION 컬럼 · AS FROM SITE 컬럼 | SSP0046에는 DMF0082 컬럼셋팅의 AS FROM SITE 컬럼이 없다. · 검색어가 화면에 있음: AsFromSite 1곳 |
| C-750a36177c | SCREEN | E1 | [DMF0044 결함 유형] 저장 자릿수 · 계산값(RTF×Unit Price) 초과 메시지 | SSP0046 화면에는 RTF×Unit Price 계산 컬럼이 없고, 저장 대상은 일자별 수량 컬럼뿐이다. · 검색어가 화면에 있음: RTF 6곳 |
| C-d65ec8cada | SCREEN | E4 | [DMF0044 결함 유형] 저장 자릿수 · 계산값(RTF×Unit Price) 초과 메시지 | SSP0046 저장 항목은 일자별 Qty이고 RTF×Unit Price 계산값 컬럼은 없다. · 검색어가 화면에 있음: RTF 6곳 |
| C-76e7e44b07 | SCREEN | F1 | [DMF0044 결함 유형] Cell Prod Site 검증 · Application Gr·Country Name | SSP0046 에는 Cell Prod Site·Application Gr·Country Name 컬럼이 없다. · 검색어가 화면에 있음: COUNTRY_NAME 1곳 |
| C-0a2587bbf9 | SCREEN | F1 | [DMF0044 결함 유형] Biz Plan Cutoff Data 저장 값 | SSP0046 에는 Biz Plan Cutoff Data 저장 기능이 없다. · 검색어가 화면에 있음: Cutoff 4곳, CUTOFF 4곳 |
| C-4c9c9dbb95 | SCREEN | G4 | [DMF0042 결함 유형] Ver.Cutoff 팝업 Period·Description·Div/Type 조회조건 | SSP0046 화면에는 Ver.Cutoff 팝업이 없습니다. · 검색어가 화면에 있음: Cutoff 4곳 |
| C-2b1bc98e4f | SCREEN | F1 | [DMF0074 결함 유형] Excel Upload Key 영역·Period From/To 컬럼·Validation 메시지 | SSP0046 AS-IS 소스에는 Excel Upload 기능이 없고 Excel 버튼은 내려받기 용도다. · 검색어가 화면에 있음: Upload 1곳 |
| C-db95b4a773 | SCREEN | E4 | [DMF0021 결함 유형] RTF[R+P] 편집 가능 조건 | SSP0046에는 RTF[R+P] Measure와 Cutoff 상태에 따른 편집 조건이 없다. · 검색어가 화면에 있음: RTF 6곳, Cutoff 4곳 |
| C-335b241852 | SCREEN | B4 | [DMF0082 결함 유형] End Customer 셀 콤보 후보 | 이 화면의 Pack Biz·Cell Biz 그리드 End Customer 컬럼은 FPText 텍스트 셀이라 End Customer 셀 콤보가 없습니다. · 검색어가 화면에 있음: EndCustomer 9곳, END_CUSTOMER 8곳 |
| C-50ece67896 | SCREEN | E4 | [DMF0021 결함 유형] RTF 저장 판가 검증 / Sales Plan Waterfall 동기화 | SSP0046에는 RTF 저장 판가 검증이나 Sales Plan Waterfall 동기화가 없다. · 검색어가 화면에 있음: RTF 6곳 |
| C-ff014c8db6 | SCREEN | F1 | [DMF0021 결함 유형] RTF 저장 판가 검증 / Sales Plan Waterfall 동기화 | 기준 정리 답 없음(AI 꺼짐 또는 실패) — 화면 전체로 둠 |
| C-90e47c80c1 | SCREEN | F1 | [SYS0002 결함 유형] Dept 컬럼 / Use Y/N·Active 헤더 | SSP0046 에는 Dept 입력 컬럼과 Use Y/N·Active 헤더가 없다. · 검색어가 화면에 있음: ACTIVE_FLAG 2곳 |
| C-81e6503ac9 | SCREEN | F6 | [SYS0002 결함 유형] Dept 컬럼 / Use Y/N·Active 헤더 | SSP0046 에는 User 선택 때 SSO DEPT 를 자동으로 넣는 Dept 컬럼도, Use Y/N·Active 헤더도 없다. · 검색어가 화면에 있음: SSO 5곳 |
| C-ca2cd4072e | SCREEN | F1 | [SYS0003 결함 유형] URL-ROUTE_PATH 컬럼 | SSP0046 에는 URL·ROUTE_PATH 컬럼이 없다. · 검색어가 화면에 있음: URL 1곳 |
| C-a0ef3bfa64 | SCREEN | B4 | [DMF0082 결함 유형] Team(DEPT_ID) 셀 콤보 표시값 | 이 화면 메인 그리드에는 Team(DEPT_ID) 셀 콤보가 없고, DEPT_ID 는 Item·Project 팝업의 텍스트 컬럼에만 있습니다. · 검색어가 화면에 있음: DEPT_ID 6곳 |
| C-5503012946 | SCREEN | M3 | [SCP0006 결함 유형] Capa New Model 팝업 조건(Group/Plant) | SSP0046 AS-IS 소스에는 Capa New Model 팝업이 없다. · 검색어가 화면에 있음: Capa 1곳 |
| C-6cecbf9e87 | SCREEN | B4 | [SCP0007 결함 유형] Insert 행 To Site 콤보·City | 이 화면 그리드 To ( Sales-Site )* 컬럼은 FPText 텍스트 셀이라 Insert 행 To Site 콤보와 City 매핑이 없습니다. · 검색어가 화면에 있음: CITY_NAME 1곳 |
| C-1a8e492a19 | SCREEN | MS1 | [DMF0014 결함 일반화] 공용 업로드 창(Upload) 검증 완료 후 저장 전 Cancel · X 닫기 확인창 MSG00684 「취소하시겠습니까?」(AS-IS MSG00195) | SSP0046 AS-IS 소스에는 공용 업로드 창(Upload)을 여는 버튼이 없다. · 검색어가 화면에 있음: MSG00684 1곳, MSG00195 1곳, Upload 1곳 |
| C-dec432640f | SCREEN | MS1 | [DMF0043_01 결함 일반화] Version 팝업 미선택 OK 안내 — 다국어 코드 MSG00701(AS-IS MSG00279) 「버전은 1개만 선택해 주세요.」/「Please select only one ve | SSP0046 AS-IS 소스에는 Version 팝업이 없고 MSG00279 호출도 없다. · 검색어가 화면에 있음: MSG00279 1곳, MSG00701 1곳 |
| C-35c585bcef | SCREEN | E4 | [결함 유형 묶음 E4-G03 · 2건] 수량 입력 시 Unit Price 조건부 필수 | SSP0046에는 수량 입력 시 Unit Price를 조건부 필수로 보는 검증이 없다. · 검색어가 화면에 있음: MKT FCST 1곳 |
| C-31b671f421 | SCREEN | N1 | AS From Site 공란 데이터 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 AS From Site 컬럼이 없다. · 검색어가 화면에 있음: AsFromSite 1곳 |
| 실측 | SP:SQL: SELECT * | - | 실측-파싱 대조 SQL: SELECT * | AS-IS 1회 · TO-BE  · INLINE |
| 실측 | SP:SSP0002_GET_USER_INFO_LIST | - | 실측-파싱 대조 SSP0002_GET_USER_INFO_LIST | AS-IS 0회 · TO-BE  · NOT_CALLED |
| 실측 | SP:SSP0046_GET_BIZ_TYPE_BY_DIVISION | - | 실측-파싱 대조 SSP0046_GET_BIZ_TYPE_BY_DIVISION | AS-IS 0회 · TO-BE  · NOT_CALLED |
| 실측 | SP:SSP0046_GET_SHIPMENT_REQUEST | - | 실측-파싱 대조 SSP0046_GET_SHIPMENT_REQUEST | AS-IS 0회 · TO-BE  · NOT_CALLED |
| 실측 | SP:SSP0046_SAVE_SHIPMENT_REQUEST | - | 실측-파싱 대조 SSP0046_SAVE_SHIPMENT_REQUEST | AS-IS 0회 · TO-BE  · NOT_CALLED |
| 실측 | (요소 없음) | - | 실측-파싱 대조 (선언 ↔ 실측) | AS-IS 35개 · TO-BE  · INFO |
| 실측 | (요소 없음) | - | 실측-파싱 대조 BaseRibbonCtl | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 Change | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 cbo | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 chkAll | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 clb | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 dp1 | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 dp2 | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 dtp | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 lbl | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 panel1 | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 pictureBox1 | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 pnlBaseForm | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 pnlMain | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 statusStripBaseForm | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 textBox1 | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 textBox2 | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 txt | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 txtTextKeyin | AS-IS 있음 · TO-BE  · LIVE_ONLY |
| 실측 | (요소 없음) | - | 실측-파싱 대조 clbTeam | AS-IS Team · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 clbCustomer | AS-IS End Customer · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 drpPeriod | AS-IS Period · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 clbSalesSite | AS-IS Sales Site · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 txtItemId | AS-IS Model · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 txtProject | AS-IS Project · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 btnProject | AS-IS layoutControlItem3 · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 btnItemId | AS-IS layoutControlItem1 · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 clbPlantSite | AS-IS Plant Site · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 cboDivision | AS-IS Div · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 cboBucketType | AS-IS Bucket · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 btnMeasure | AS-IS layoutControlItem4 · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 chkSum | AS-IS layoutControlItem5 · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 btnColumn | AS-IS layoutControlItem2 · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 spdMain/Pack Biz | AS-IS 컬럼 87(보임 72) · 헤더 3단 · 행 0 · 고정 17 · TO-BE  · LIVE |
| 실측 | (요소 없음) | - | 실측-파싱 대조 spdMain/Cell Biz | AS-IS 컬럼 87(보임 72) · 헤더 3단 · 행 0 · 고정 17 · TO-BE  · LIVE |

## 대상 아님

| 기준 항목 | 규칙 | 확인 | 근거 |
|---|---|---|---|
| C-c7bf6bd6ce | I1 | SSP0046 시나리오 [자동] CN 언어 조회 건수 총/건 표기 | TO-BE 룰 DD-215: TO-BE: 검사 대상 제외(NA) · 사유 사용자 결정 2026-11-06(SCP0122 CheckList 조치 필요 항목) — 이 항목과 동일 케이스는 대상에서 제외 · CN 언어 조회 건수 총/건 표기는 2026-11-06 사용자 결정으로 검사 대상에서 제외되었습니다. |
| C-126757ff18 | K1 | SSP0046 필터 유지 재조회 | TO-BE 룰 DD-217: TO-BE: 검사 대상 제외(NA) · 사유 사용자 결정 2026-11-06(SCP0016 CheckList 11번) — 공통 기능(공용 DataGrid)이라 화면별 오류 아님 · 재조회 뒤 필터 유지 여부는 공용 DataGrid 공통 기능이므로 SSP0046 화면 검사 대상에서 제외합니다(CR-097 의 건수 일치 기대와 함께 판단해야 합니다). |
| C-f9385d990c | A6 | SSP0046_GET_DIVISION | TO-BE 룰 CR-075: ③ 예외: 그리드에 바인딩되지 않는 룩업·보조 SP(countryCity 등)와 결과 1행 집계 SP(routeCnt)는 대상 아님(NA 사유 기재). · SSP0002_GET_USER_INFO_LIST(EditButton 사용자 권한 확인), SSP0046_GET_DIVISION(진입점이 연결되지 않은 룩업), SSP0046_GET_BUCKET_TYPE_CODE(Bucket 콤보), SSP0046 |
| C-8e63e6e983 | A6 | SSP0046_GET_SITE_BY_DIVISION | TO-BE 룰 CR-075: ③ 예외: 그리드에 바인딩되지 않는 룩업·보조 SP(countryCity 등)와 결과 1행 집계 SP(routeCnt)는 대상 아님(NA 사유 기재). · SSP0002_GET_USER_INFO_LIST(EditButton 사용자 권한 확인), SSP0046_GET_DIVISION(진입점이 연결되지 않은 룩업), SSP0046_GET_BUCKET_TYPE_CODE(Bucket 콤보), SSP0046 |
| C-48a99f7f3b | A6 | SSP0046_GET_BUCKET_TYPE_CODE | TO-BE 룰 CR-075: ③ 예외: 그리드에 바인딩되지 않는 룩업·보조 SP(countryCity 등)와 결과 1행 집계 SP(routeCnt)는 대상 아님(NA 사유 기재). · SSP0002_GET_USER_INFO_LIST(EditButton 사용자 권한 확인), SSP0046_GET_DIVISION(진입점이 연결되지 않은 룩업), SSP0046_GET_BUCKET_TYPE_CODE(Bucket 콤보), SSP0046 |
| C-ab06ff360a | A6 | SSP0002_GET_USER_INFO_LIST | TO-BE 룰 CR-075: ③ 예외: 그리드에 바인딩되지 않는 룩업·보조 SP(countryCity 등)와 결과 1행 집계 SP(routeCnt)는 대상 아님(NA 사유 기재). · SSP0002_GET_USER_INFO_LIST(EditButton 사용자 권한 확인), SSP0046_GET_DIVISION(진입점이 연결되지 않은 룩업), SSP0046_GET_BUCKET_TYPE_CODE(Bucket 콤보), SSP0046 |
| C-e801a14215 | E4 | MSG00251 | TO-BE 룰 CR-103: AS-IS 편집 버튼 경로의 안내 메시지는 TO-BE 에 없어도 정상이다(메시지 유무를 오류로 판정하지 않는다). · MSG00251은 AS-IS EditButton(GetSSPUserCheck 실패)에서만 뜨고 Save 경로에서는 뜨지 않으므로 메시지 유무는 확인하지 않는다. |
| C-4bedc0f7e7 | J4 | Home / Auth Request 메뉴 | Home / Auth Request 메뉴 화면은 SSP0046 AS-IS 소스와 TO-BE 폴더에서 검색되지 않습니다. · 검색어 AuthRequest, Auth Request, AUTH_REQUEST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-560343720f | H6 | From City 검색 버튼 | SSP0046 조회조건에는 From City 검색 버튼이 없다. · 검색어 From City, FromCity, FROM_CITY: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2a4b166821 | A5 | [SYS0002 결함 유형] User 화면 Group 컬럼 | SSP0046 에는 SYS0002 User 화면의 Group 컬럼이 없다. · 검색어 USER_GROUP, Default Group: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d1958bd931 | H1 | [DMF0043 결함 유형] Contribution Version Valid_YN 컬럼 | DMF0043 의 Contribution Version Valid_YN 컬럼은 SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 없고, VALID_YN 은 TO-BE 에서 Sales Site 조회 파라미터 주석으로만 나온다. · 검색어 Contribution Version, CONTRIBUTION, CONTRIB_VER: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d0231d8d13 | B6 | [DMF0043_01 결함 유형] 조회조건 Product Group·Biz Type | SSP0046 조회조건에 Product Group·Biz Type이 없고, Biz Type은 그리드 BIZ_TYPE 컬럼에만 있다. · 검색어 Product Group, PRODUCT_GROUP, clbBizType, cboBizType: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f938362b57 | G2 | [DMF0043_01 결함 유형] 조회조건 Product Group·Biz Type | SSP0046 조회조건에는 Product Group 이 없고, Biz Type 조회 메서드 GetBizTypebyDivision 은 진입점에 연결되지 않아 조회조건으로 쓰이지 않는다. · 검색어 Product Group, PRODUCT_GROUP, clbProductGroup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e885a9d6b6 | B5 | [DMF0007 결함 유형] Measure Combo(LOOKUP CUST_FCST_MEASURE)·DM_MST_CUSTOMER_FCST(_C/_H).MEASURE | CUST_FCST_MEASURE Measure 콤보와 DM_MST_CUSTOMER_FCST 데이터는 DMF0007 요소이며 SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 찾지 못했다. · 검색어 CUST_FCST_MEASURE, DM_MST_CUSTOMER_FCST, Cutomer FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-112f73d3f5 | N1 | [DMF0007 결함 유형] Measure Combo(LOOKUP CUST_FCST_MEASURE)·DM_MST_CUSTOMER_FCST(_C/_H).MEASURE | SSP0046 Measure 콤보는 SSP0046 시트 Measure를 쓰고 CUST_FCST_MEASURE와 DM_MST_CUSTOMER_FCST를 쓰지 않는다. · 검색어 Cutomer FCST, CUST_FCST_MEASURE, DM_MST_CUSTOMER_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-5c041f6a47 | M3 | [DMF0005 결함 유형] Team 팝업 | SSP0046 의 Team 조회조건은 체크 목록(clbTeam)이고 Team 팝업은 없다. · 검색어 TeamPopup, DeptPopup, SSO_DEPT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f78ff05f76 | G5 | [DMF0005 결함 유형] Team 팝업 | 이 화면의 Team 조회조건은 clbTeam 체크 리스트 콤보이고 Team 팝업은 없다. · 검색어 TeamPopup, DeptPopup, SSO_DEPT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-be1a61c6af | F1 | [DMF0005 결함 유형] 하단 Purchase 탭 EDI Incoterms | SSP0046 에는 하단 Purchase 탭과 EDI Incoterms 컬럼이 없고 Incoterms 는 BOD 팝업으로 채우는 그리드 컬럼이다. · 검색어 EDI_INCOTERMS, EDI Incoterms, Purchase: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6047ef9832 | N1 | [DMF0020 결함 유형] Exchange Rate 팝업 · DM_MST_EXCHANGE_RATE | SSP0046에는 Exchange Rate 팝업과 DM_MST_EXCHANGE_RATE 조회가 없다. · 검색어 EXCHANGE_RATE, Exchange Rate, ExchangeRate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-4d6d15f2d0 | J2 | [DMF0020 결함 유형] Price Batch Input 버튼 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에는 Price Batch Input 버튼이 없다. · 검색어 Price Batch Input, PRICE_BATCH, btnPriceBatch: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-09b14a28f3 | K4 | [DMF0020 결함 유형] Price Batch Input 버튼 | SSP0046 버튼 목록에 Price Batch Input 버튼이 없다. · 검색어 Price Batch Input, PriceBatchInput, PRICE_BATCH: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-284c58a846 | G4 | [DMF0068 결함 유형] Main Version 조회조건 크기 · Version 팝업 Description 컬럼 폭 | SSP0046 조회조건에는 Main Version과 Version 팝업이 없습니다. · 검색어 Main Version, MAIN_VERSION, cboVersion: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-568003bbdb | H6 | [DMF0068 결함 유형] Main Version 조회조건 크기 · Version 팝업 Description 컬럼 폭 | SSP0046 조회조건에는 Main Version 조회조건과 Version 팝업이 없다. · 검색어 Main Version, VersionPopup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e25efc9f8a | B2 | [DMF0005 결함 유형] 그리드 Cust Group→End Customer→Sales Site | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 Cust Group 컬럼과 Cust Group→End Customer 연동이 없습니다. · 검색어 CUST_GROUP, Cust Group, CustGroup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-4a5d5fece9 | K1 | [DMF0005 결함 유형] 그리드 Cust Group→End Customer→Sales Site | SSP0046 의 END_CUSTOMER 는 BOD 팝업에서 받아오는 값이고, Cust Group→End Customer→Sales Site 연쇄 선택은 이 화면에 없습니다. · 검색어 CUST_GROUP, Cust Group, CustGroup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-cea4e9bbd4 | C2 | [DMF0005 결함 유형] Cust Group-End Customer-Sales Site 관계 · Active 컬럼 | SSP0046에는 Cust Group 컬럼과 Cust Group-End Customer-Sales Site 관계 저장 기능이 없습니다. · 검색어 CUST_GROUP, Cust Group, CustGroup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-27bc16781a | M1 | [DMF0014 결함 유형] Excel Form 입력 버킷 | SSP0046에는 Excel Form이 없어 입력 버킷과 Main Period 연동을 확인할 대상이 없다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-136c8d724e | M1 | [DMF0014 결함 유형] Excel Form 양식 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 Excel Form 버튼이 없어 데이터 없는 양식 다운로드를 확인할 대상이 없다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-530ece37b8 | C2 | [DMF0003 결함 유형] AS From Site 입력 후 W35~W38 수량 | SSP0046 그리드에는 AS From Site 컬럼이 없습니다(From Site는 FROM_SITE). · 검색어 AS_FROM_SITE, AS From Site: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-4954c4caf6 | A5 | [DMF0082 결함 유형] 컬럼셋팅 VERSION 컬럼 · AS FROM SITE 컬럼 | SSP0046 에 AS FROM SITE 컬럼이 없고, 컬럼셋팅 VERSION 컬럼은 DMF0082 에만 있는 항목이다. · 검색어 AS_FROM_SITE, AS FROM SITE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c476c2dfbf | K2 | [DMF0082 결함 유형] 컬럼셋팅 VERSION 컬럼 · AS FROM SITE 컬럼 | AS FROM SITE 컬럼은 DMF0082 의 컬럼이며, SSP0046 AS-IS 소스와 TO-BE 폴더에서 AS FROM SITE 가 나오지 않는다. · 검색어 AS FROM SITE, AS_FROM_SITE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c95be04da1 | E1 | [DMF0082 결함 유형] MKT_FCST[R+P]·AS_In_Request[R+P]·Unit_Price(LOC) | SSP0046 화면에는 MKT_FCST·AS_In_Request·Unit_Price(LOC) 컬럼이 없다. · 검색어 MKT_FCST, AS_In_Request, Unit_Price: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-8965a58119 | M3 | [DMF0082 결함 유형] Price Batch Input 팝업 Model 조건 · End Customer 병합 | SSP0046 AS-IS 소스에는 Price Batch Input 팝업이 없다. · 검색어 Price Batch, PriceBatch, BatchInput: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-73dd4ba7a3 | H3 | [DMF0082 결함 유형] Price Batch Input 팝업 Model 조건 · End Customer 병합 | Price Batch Input 팝업은 DMF0082 화면의 팝업이고, SSP0046 팝업 목록에는 이 팝업이 없다. · 검색어 Price Batch Input, PriceBatch, PRICE_BATCH: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-ae0270e820 | G4 | [DMF0082 결함 유형] Price Batch Input 팝업 Model 조건 · End Customer 병합 | SSP0046 화면에는 Price Batch Input 팝업이 없습니다. · 검색어 Price Batch, PriceBatch, Batch Input: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-243a79af94 | M3 | [DMF0082 결함 유형] Exchange Rate 팝업 저장 | SSP0046 AS-IS 소스에는 Exchange Rate 팝업 저장 기능이 없다. · 검색어 Exchange Rate, ExchangeRate, EXCH_RATE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c5bb378b93 | F4 | [DMF0082 결함 유형] Exchange Rate 팝업 저장 | SSP0046 에는 Exchange Rate 팝업이 없습니다. · 검색어 Exchange Rate, EXCHANGE_RATE, ExchangeRate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-823f4d84fb | F3 | [DMF0082 결함 유형] Exchange Rate 팝업 저장 | SSP0046 화면 소스에는 Exchange Rate 팝업 저장 기능이 없다. · 검색어 Exchange Rate, EXCHANGE_RATE, ExchangeRate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-9be6b4793a | F1 | [DMF0082 결함 유형] Exchange Rate 팝업 저장 | SSP0046 에는 Exchange Rate 팝업과 그 저장 기능이 없다. · 검색어 EXCHANGE_RATE, Exchange Rate, ExchangeRate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c82a3d2d9e | M2 | [DMF0082 결함 유형] BPS I/F 버튼 · Last Update Date/By 컬럼 | SSP0046 에는 BPS I/F 버튼과 환율 반영 기능이 없습니다. · 검색어 BPS I/F, BPS_IF, ExchangeRate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-828e8cdfe8 | F1 | [DMF0082 결함 유형] BPS I/F 버튼 · Last Update Date/By 컬럼 | SSP0046 화면 소스에는 BPS I/F 버튼과 환율 반영 기능이 없다. · 검색어 BPS, EXCHANGE_RATE, 반영할 환율 정보가 없습니다: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2cc1abf9d0 | A5 | [DMF0082 결함 유형] BPS I/F 버튼 · Last Update Date/By 컬럼 | SSP0046 AS-IS 소스와 TO-BE 폴더에 BPS I/F 버튼과 환율 반영 기능이 없다. · 검색어 BPS, BPS I/F, 반영할 환율 정보가 없습니다: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-dd50eb9013 | A5 | [DMF0082 결함 유형] Measure 셋팅(미사용 Measure · VMI 메저 · MKT FCST AMT) | SSP0046 Measure 에 VMI In Request/Plan/Inv 와 MKT FCST AMT 메저가 없다. · 검색어 VMI, MKT_FCST_AMT, VMI In Request: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-13bdae93b4 | K2 | [DMF0082 결함 유형] Measure 셋팅(미사용 Measure · VMI 메저 · MKT FCST AMT) | VMI Measure 와 MKT FCST AMT Measure 는 DMF0082 의 Measure 이며, SSP0046 AS-IS 소스와 TO-BE 폴더에서 VMI 와 MKT FCST AMT 가 나오지 않는다. · 검색어 VMI In Request, VMI, MKT FCST AMT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-bf5a6a3b44 | N1 | [DMF0082 결함 유형] Measure 셋팅(미사용 Measure · VMI 메저 · MKT FCST AMT) | SSP0046 Measure에는 VMI 메저와 MKT FCST AMT 셋팅이 없다. · 검색어 VMI, MKT FCST AMT, MKT_FCST_AMT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-eda0f6ba15 | B5 | [DMF0082 결함 유형] SCM_FCST·MKT_FCST 편집 구간(GET_ADMIN_GROUP_MEASURE) | SCM_FCST·MKT_FCST Measure 의 시간대별 편집 통제는 DMF0082 기능이며 SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 찾지 못했다. · 검색어 GET_ADMIN_GROUP_MEASURE, SCM_FCST, MKT_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-80c3bfd80d | N1 | [DMF0007 결함 유형] Customer FCST Master 기준정보 | SSP0046은 Customer FCST Master 기준정보를 조회하지 않는다. · 검색어 DM_MST_CUSTOMER_FCST, Customer FCST Master, CUSTOMER_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-912e786516 | A1 | [DMF0007 결함 유형] Customer FCST Master 기준정보 | SSP0046은 Shipment Request 화면이며 Customer FCST Master 기준정보 생성 기능이 검색되지 않는다. · 검색어 Customer FCST Master, CUST_FCST_MASTER, CUSTOMER_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-fdc7103d72 | C2 | [DMF0005 결함 일반화] Sales Company·Sales Plant 셀 | SSP0046 그리드에는 Sales Company·Sales Plant 셀이 없습니다. · 검색어 SALES_COMPANY, SALES_PLANT, Sales Company, Sales Plant: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6cfdd2eb1f | F4 | [DMF0044 결함 유형] 저장 자릿수 · 계산값(RTF×Unit Price) 초과 메시지 | SSP0046 에는 Unit Price 컬럼과 RTF×Unit Price 계산값이 없고, Max 자릿수 저장은 C-0803b2096d 가 이미 확인합니다. · 검색어 UNIT_PRICE, Unit Price, UnitPrice: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-7db3895667 | E4 | [DMF0044 결함 유형] Cell Prod Site 검증 · Application Gr·Country Name | SSP0046에는 Cell Prod Site, Application Gr, Country Name 컬럼이 없다. · 검색어 Prod Site, Application Gr, Country Name: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-65624520c1 | C1 | [DMF0044 결함 유형] 조회조건 Report Type→Data Type | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 Report Type·Data Type 조회조건이 없습니다. · 검색어 REPORT_TYPE, Report Type, cboReportType: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-9fed17ded1 | K4 | [DMF0044 결함 유형] Delete 버튼 | Cutoff Data일 때 Delete 버튼을 숨기는 기능이 SSP0046 AS-IS 소스에는 없고, TO-BE의 cutoff는 신규 행 frozen 일자라서 뜻이 다르다. · 검색어 Cutoff Data, CUTOFF_DATA, CUTOFF_YN: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-dba627b252 | J2 | [DMF0044 결함 유형] Delete 버튼 | SSP0046에는 Cutoff Data 상태에 따라 Delete 버튼을 숨기는 기능이 없고, 신규 행에 오늘+10일 Frozen 잠금만 있다. · 검색어 Cutoff Data, CUTOFF_YN, CUTOFF_STATUS: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-5fc15d17d0 | D2 | [DMF0044 결함 유형] 입력 가능 Measure(Business Plan·Unit Price(LOC)) | SSP0046에는 Business Plan·Unit Price(LOC) Measure가 없다. · 검색어 Business Plan, BIZ_PLAN, UNIT_PRICE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-4604da0314 | G5 | [DMF0044 결함 유형] Version 팝업 Div 조건 | 이 화면에는 Version 조회조건도 Version 팝업도 없다. · 검색어 cboVersion, VersionPopup, lblVersion: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f162d66a69 | E4 | [DMF0005 결함 유형] 하단 Grid Owner 다건 · 상단 더블클릭 하단 조회 | SSP0046 Designer에는 그리드가 spdMain 하나뿐이라 하단 Grid Owner 다건 등록 기능이 없다. · 검색어 spdSub, spdDetail, spdBottom: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-eac95c685a | F1 | [DMF0005 결함 유형] 하단 Grid Owner 다건 · 상단 더블클릭 하단 조회 | SSP0046 화면에는 하단 그리드가 없고 Owner 는 Project 팝업이 넣어 주는 PROJECT_OWNER 표시 컬럼뿐이다. · 검색어 spdDetail, spdBottom, OWNER_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-962e6f237c | C5 | [DMF0005 결함 유형] 하단 Grid Owner 다건 · 상단 더블클릭 하단 조회 | SSP0046 에는 하단 Owner 그리드와 상단 더블클릭 하단 조회 연동이 없다. · 검색어 spdSub, siSub, spdDetail, siDetail: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e32259c753 | E4 | [DMF0042 결함 유형] Exchange Rate Currency · 중복 Keyset 메시지 · Insert 위치 · Delete 버튼 | SSP0046에는 Exchange Rate 그리드와 Keyset 중복 검증이 없다. · 검색어 EXCHANGE_RATE, Exchange Rate, Keyset: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-ba04fdcbda | D6 | [DMF0042 결함 유형] Exchange Rate Currency · 중복 Keyset 메시지 · Insert 위치 · Delete 버튼 | SSP0046 에는 DMF0042 의 Exchange Rate Currency 그리드와 중복 Keyset 검사가 없다. · 검색어 Exchange Rate, EXCHANGE_RATE, Keyset: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6063c3b1a1 | A5 | [DMF0005 결함 유형] Cust Group 조회조건 · Div 파라미터 · 그리드 헤더 | SSP0046 AS-IS 소스와 TO-BE 폴더에 Cust Group 조회조건이 없다. · 검색어 CUST_GROUP, Cust Group: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-4a52e59f97 | G4 | [DMF0005 결함 유형] Cust Group 조회조건 · Div 파라미터 · 그리드 헤더 | SSP0046 조회조건에는 Cust Group이 없습니다. · 검색어 Cust Group, CUST_GROUP, CustGroup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-da2bfc0f2d | G1 | [DMF0005 결함 유형] Cust Group 조회조건 · Div 파라미터 · 그리드 헤더 | SSP0046 조회조건에는 Cust Group 조건이 없습니다. · 검색어 Cust Group, CUST_GROUP, clbCustGroup, custGroup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-062d049b11 | G1 | [DMF0005 결함 유형] Owner 팝업(PKG_COM0000 COM0004/0006) User 조회조건 | SSP0046 에는 Owner 팝업 User 조회조건이 없고, Owner 는 그리드 PROJECT_OWNER 컬럼으로만 나옵니다. · 검색어 PKG_COM0000, COM0004, COM0006, OwnerPopup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-aeea28dda3 | M2 | [DMF0042 결함 유형] Replace 버튼 팝업 Period·조회 | SSP0046 에는 Replace 버튼과 그 팝업(Period 조회)이 없고, 소스의 Replace 는 문자열 치환 함수 호출뿐입니다. · 검색어 btnReplace, Replace 버튼: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e8d2d4b67c | M3 | [DMF0042 결함 유형] Replace 버튼 팝업 Period·조회 | SSP0046 AS-IS 소스에는 Replace 버튼과 Replace 팝업이 없다. · 검색어 btnReplace, ReplacePopup, Replace 팝업: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b11f993225 | G5 | [DMF0042 결함 유형] Ver.Cutoff 팝업 Period·Description·Div/Type 조회조건 | 이 화면에는 Ver.Cutoff 팝업이 없다. · 검색어 VerCutoff, Ver.Cutoff, CutoffPopup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-265b2dab34 | H6 | [DMF0042 결함 유형] Ver.Cutoff 팝업 Period·Description·Div/Type 조회조건 | SSP0046 에는 Ver.Cutoff 팝업과 그 Period·Description 조회조건이 없다. · 검색어 Ver.Cutoff, VerCutoff: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c843fbe8ac | H4 | [DMF0042 결함 유형] Ver.Cutoff 팝업 Period·Description·Div/Type 조회조건 | SSP0046 에는 Ver.Cutoff 팝업이 없다. · 검색어 VerCutoff, Ver.Cutoff, VersionCutoff: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-23c5eec6b8 | M3 | [DMF0044 결함 유형] BP Version 팝업 Version Create | SSP0046 AS-IS 소스에는 BP Version 팝업과 Version Create 기능이 없다. · 검색어 Version Create, btnVersionCreate, BP Version: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-213d56dfda | M2 | [DMF0044 결함 유형] BP Version 팝업 Version Create | SSP0046 에는 BP Version 팝업과 Version Create 버튼이 없습니다. · 검색어 BP Version, btnVersionCreate, Version Create: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-48de425f11 | E4 | [DMF0044 결함 유형] BP Version 팝업 Version Create | SSP0046에는 BP Version 팝업과 Version Create 기능이 없다. · 검색어 Version Create, BP Version, VERSION_CREATE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-048f14574a | F1 | [DMF0044 결함 유형] BP Version 팝업 Version Create | SSP0046 에는 BP Version 팝업과 Version Create 기능이 없다. · 검색어 Version Create, BP Version, CreateVersion: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2236d6ea7f | B3 | [DMF0049 결함 유형] 버전 팝업 Version 목록 정렬 | SSP0046에는 Version 목록 팝업이 없고, 팝업은 Project·Item·BOD Item·TitleSet 팝업뿐입니다. · 검색어 VersionPopup, VERSION_POPUP, VERSION_NAME: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-dc281064f6 | M3 | [DMF0049 결함 유형] 버전 팝업 Version 목록 정렬 | SSP0046 AS-IS 소스에는 버전 팝업이 없다. · 검색어 VersionPopup, cboVersion, VER_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-a4eaa9175a | G4 | [DMF0049 결함 유형] Version 조회조건 선택값 표시 | SSP0046 조회조건에는 Version 조회조건이 없습니다. · 검색어 cboVersion, txtVersion, VERSION_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d2c78b2be5 | G7 | [DMF0049 결함 유형] Version 조회조건 선택값 표시 | 이 화면에는 Version 조회조건이 없다. · 검색어 cboVersion, lblVersion, VersionPopup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-559611b3b4 | G1 | [DMF0020 결함 유형] Biz.Type 조회조건 | SSP0046 에는 Biz.Type 조회조건 컨트롤이 없고, Biz.Type 은 그리드 컬럼과 GetBizTypebyDivision(호출되지 않는 메서드)에만 있습니다. · 검색어 cboBizType, clbBizType, lblBizType, bizTypes: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d17cf123bb | M3 | [DMF0020 결함 유형] Price Batch Input 팝업 Sales Site 조건 | SSP0046 AS-IS 소스에는 Price Batch Input 팝업이 없다. · 검색어 Price Batch, PriceBatch, BatchInput: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2569707dae | F4 | [DMF0014 결함 유형] Excel Upload OK·Customs Handbook/Project/Model 검증 | SSP0046 에는 Excel Upload 기능과 Customs Handbook 항목이 없습니다(TO-BE 공통 버튼 설정 upload: false). · 검색어 Customs Handbook, CUSTOMS_HANDBOOK, ExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f5c7d61dc7 | E3 | [DMF0014 결함 유형] Excel Upload OK·Customs Handbook/Project/Model 검증 | SSP0046 화면에는 Excel 업로드와 Customs Handbook 컬럼이 없다. AS-IS 소스에 Excel 코드가 없고 TO-BE 화면은 upload: false이다. · 검색어 Customs Handbook, CUSTOMS_HANDBOOK, ExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-64dcbd2f6b | M1 | [DMF0014 결함 유형] Excel Upload 수량 미입력 메시지 | SSP0046에는 Excel Upload 기능이 없어 수량 미입력 문구 "Please Input QTY"를 확인할 대상이 없다. · 검색어 ExcelUpload, Please Input QTY, btnExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-435a566b4e | M1 | [DMF0014 결함 일반화] Excel Upload Validation 메시지(Sales Site/Project/Model) | SSP0046에는 Excel Upload 기능이 없어 Sales Site·Project·Model 행별 Validation 메시지를 확인할 대상이 없다. · 검색어 ExcelUpload, btnExcelUpload, UploadValidation: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-838dddc129 | M1 | [DMF0074 결함 유형] Excel Form 양식 헤더 | SSP0046에는 Excel Form 양식이 없어 2단 헤더(병합) 양식을 확인할 대상이 없다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1e7ee1ff49 | M1 | [DMF0074 결함 유형] Excel Upload Key 영역·Period From/To 컬럼·Validation 메시지 | SSP0046에는 Excel Upload 기능이 없고 TO-BE 공통버튼도 upload: false라서 Key·Period From/To 업로드 검증 대상이 없다. · 검색어 ExcelUpload, Period From, btnExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-0a2b3ce632 | M1 | [DMF0082 결함 유형] Excel Form 양식 Bucket | SSP0046에는 Excel Form 양식이 없어 Monthly Bucket·M0~M12 공란을 확인할 대상이 없다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-abc63dc893 | D1 | [DMF0021 결함 유형] ETC 입력 Team·Measure 컬럼 | SSP0046 Measure는 SHIP_REQ·SHIP_PLAN·RTF 계열이며, Sales AMT(LOC) Measure 기반 ETC 입력 기능은 없다. · 검색어 SALES_AMT, Sales AMT(LOC), Sales AMT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b558c773f0 | B4 | [DMF0021 결함 유형] ETC 입력 Team·Measure 컬럼 | 이 화면에는 DMF0021 의 ETC 입력 Team 콤보와 Sales AMT(LOC) 고정 Measure 컬럼이 없습니다. · 검색어 Sales AMT, SALES_AMT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-8b03e9f546 | E3 | [DMF0021 결함 유형] ETC 입력 Team·Measure 컬럼 | SSP0046 화면에는 Measure를 Sales AMT(LOC)로 고정하는 ETC 입력 행이 없다. · 검색어 Sales AMT(LOC), SALES_AMT_LOC, SSPM: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-5dfc7e96a2 | D4 | [DMF0021 결함 유형] ETC 입력 Team·Measure 컬럼 | SSP0046 에는 DMF0021 의 ETC 입력용 Team 컬럼과 Sales AMT(LOC) Measure 가 없다. · 검색어 Sales AMT, SALES_AMT, SSPM: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-366cf5c93f | A1 | [SYS0013 결함 유형] Dynamic Query(ESS KWh 판가 계산 등) | SSP0046 소스와 TO-BE 폴더에서 SYS0013의 Dynamic Query·ESS KWh 판가 계산 기능이 검색되지 않는다. · 검색어 Dynamic Query, DYNAMIC_QUERY, KWh: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-fca18f5af3 | H4 | [SYS0013 결함 유형] Dynamic Query(ESS KWh 판가 계산 등) | SSP0046 에는 Dynamic Query 기능이 없다. · 검색어 DynamicQuery, Dynamic Query, KWh: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b874d01bc2 | F4 | [SYS0013 결함 유형] Dynamic Query(ESS KWh 판가 계산 등) | SSP0046 에는 Dynamic Query 기능이 없습니다. · 검색어 Dynamic Query, DYNAMIC_QUERY, KWh: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1e0f857ffa | F8 | [SYS0012 결함 유형] Request 데이터 Reject Reason·Request Date | SSP0046 에는 Reject Reason 컬럼, Request Date 컬럼, 재요청 처리가 없다. · 검색어 Reject Reason, REJECT_REASON, Request Date, REQUEST_DATE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-75cd729980 | B4 | [SYS0012 결함 유형] Approval Result 조회조건 콤보 | 이 화면 조회조건에는 Approval Result 콤보가 없습니다. · 검색어 Approval Result, APPROVAL_RESULT, cboApproval: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-3503540f3a | B6 | [SYS0012 결함 유형] Approval Result 조회조건 콤보 | SSP0046 조회조건에 Approval Result 콤보가 없다. · 검색어 Approval Result, APPROVAL_RESULT, Requesting: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-210b77fd17 | I2 | [SYS0012 결함 유형] Approval Result 조회조건 콤보 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 Approval 검색 결과가 0건이어서 SSP0046에는 Approval Result 조회조건 콤보가 없습니다. · 검색어 Approval Result, APPROVAL_RESULT, Requesting, Approved: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-80b9da946a | G4 | [DMF0040 결함 유형] Version 조회조건 크기 | SSP0046 조회조건에는 Version 조회조건이 없습니다. · 검색어 cboVersion, txtVersion, VERSION_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-5b2bddf180 | H5 | [DMF0040 결함 유형] Measure Version(A)/Version(B) 명칭 | DMF0040 화면의 버전 비교 Measure 인 Version(A)/Version(B) 가 SSP0046 화면에는 없다. · 검색어 Version(A), Version(B), VERSION_A: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-61fcb95c3e | A9 | [DMF0040 결함 유형] Measure Version(A)/Version(B) 명칭 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 Version(A)/(B) Measure 명칭 기능이 없다. · 검색어 Version(A), Version(B), VERSION_A, VERSION_B: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b65bc095ab | G4 | [DMF0044 결함 유형] Year 조회조건 | SSP0046 조회조건에는 Year 조회조건이 없습니다. · 검색어 cboYear, drpYear, YearPicker: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-90c874978a | G6 | [DMF0044 결함 유형] Year 조회조건 | 이 화면의 기간 조건은 drpPeriod 일자 범위이고 Year 조회조건은 없다. · 검색어 cboYear, lblYear, YEAR_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1b0207bc13 | M3 | [DMF0005 결함 유형] Owner 팝업 사용자 목록 | SSP0046 의 Owner 컬럼은 Project 팝업 결과로 채워지며 별도 Owner 팝업은 없다. · 검색어 OwnerPopup, UserPopup, SSO_USER: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b3bb906789 | B4 | [DMF0005 결함 유형] Owner 팝업 사용자 목록 | 이 화면에는 Owner 사용자 선택 팝업이 없습니다. · 검색어 OwnerPopup, btnOwner, SCM_ADM_USER_M: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e593637c8a | G4 | [DMF0040 결함 유형] Ver. 조회조건 기본값 | SSP0046 조회조건에는 Ver. 조회조건이 없습니다. · 검색어 cboVersion, txtVersion, VERSION_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2db3758220 | G6 | [DMF0040 결함 유형] Ver. 조회조건 기본값 | 이 화면에는 Ver. 조회조건이 없다. · 검색어 cboVersion, lblVersion, VersionPopup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-10b7fa3f20 | D2 | [DMF0082 결함 유형] Current 버전 입력 Measure(MKT_FCST·SCM_FCST·Unit Price·AS_In_Req·VMI_In_Req)·AS From Site 콤보 | SSP0046에는 MKT_FCST·SCM_FCST·Unit Price·AS_In_Req·VMI_In_Req Measure가 없다. · 검색어 AS_In_Req, VMI_In_Req, MKT_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-56c88aac7e | J3 | [DMF0082 결함 유형] Current 버전 입력 Measure(MKT_FCST·SCM_FCST·Unit Price·AS_In_Req·VMI_In_Req)·AS From Site 콤보 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에는 MKT_FCST·SCM_FCST·AS_In_Req·VMI_In_Req Measure와 AS From Site 콤보가 없다. · 검색어 AS_In_Req, VMI_In_Req, MKT_FCST, GET_ADMIN_GROUP_MEASURE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-8e6359929d | B5 | [DMF0082 결함 유형] Current 버전 입력 Measure(MKT_FCST·SCM_FCST·Unit Price·AS_In_Req·VMI_In_Req)·AS From Site 콤보 | AS_In_Req·VMI_In_Req Measure 와 GET_ADMIN_GROUP_MEASURE 통제는 DMF0082 기능이며 SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 찾지 못했다. · 검색어 AS_In_Req, VMI_In_Req, GET_ADMIN_GROUP_MEASURE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-740f6d329c | B4 | [DMF0082 결함 유형] Current 버전 입력 Measure(MKT_FCST·SCM_FCST·Unit Price·AS_In_Req·VMI_In_Req)·AS From Site 콤보 | AS_In_Req·VMI_In_Req Measure 와 GET_ADMIN_GROUP_MEASURE 통제는 DMF0082 기능이며 SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 찾지 못했다. · 검색어 AS_In_Req, VMI_In_Req, GET_ADMIN_GROUP_MEASURE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-497f142efe | N1 | [DMF0082 결함 유형] MKT_FCST↔Unit Price(LOC) 조건부 필수·Plant Site ID | SSP0046에는 MKT_FCST와 Unit Price(LOC) 조건부 필수 입력이 없다. · 검색어 UNIT_PRICE_LOC, Unit Price, UnitPrice: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-89860aa3c5 | F1 | [DMF0082 결함 유형] MKT_FCST↔Unit Price(LOC) 조건부 필수·Plant Site ID | SSP0046 에는 MKT_FCST 와 Unit Price(LOC) 사이의 조건부 필수 검증이 없다. · 검색어 UNIT_PRICE_LOC, Unit Price(LOC), MKT_FCST_PRICE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-a7002a04fc | M3 | [DMF0082 결함 일반화] Exchange Rate 팝업(Save 건수·Close/재오픈·BPS I/F) | SSP0046 AS-IS 소스에는 Exchange Rate 팝업이 없다. · 검색어 Exchange Rate, ExchangeRate, EXCH_RATE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-0d1365e133 | F2 | [DMF0082 결함 일반화] Exchange Rate 팝업(Save 건수·Close/재오픈·BPS I/F) | SSP0046 화면 소스에는 Exchange Rate 팝업이 없다. · 검색어 Exchange Rate, EXCHANGE_RATE, ExchangeRate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d097494a99 | M2 | [DMF0082 결함 일반화] Exchange Rate 팝업(Save 건수·Close/재오픈·BPS I/F) | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에는 Exchange Rate 팝업과 BPS I/F 버튼이 없습니다. · 검색어 ExchangeRate, Exchange Rate, BPS I/F: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1196595f6e | M4 | [DMF0082 결함 일반화] Exchange Rate 팝업(Save 건수·Close/재오픈·BPS I/F) | SSP0046 AS-IS 소스에는 Exchange Rate 팝업을 여는 코드가 없다. · 검색어 ExchangeRate, Exchange Rate, EXCHANGE_RATE, BPS: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-68539db8a7 | D2 | [DMF0021 결함 유형] RTF[R+P] 편집 가능 조건 | SSP0046의 RTF Measure는 편집 대상이 아니며, Cutoff 상태에 따라 RTF[R+P]를 편집하는 기능은 없다. · 검색어 RTF[R+P], GET_ADMIN_GROUP_MEASURE, 수정불가: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-9ed8274fc5 | J3 | [DMF0021 결함 유형] RTF[R+P] 편집 가능 조건 | SSP0046은 Measure 값 RTF를 행 배경색에만 쓰며, Cutoff 상태로 RTF[R+P] 편집을 막는 기능이 없다. · 검색어 RTF[R+P], GET_ADMIN_GROUP_MEASURE, CUTOFF_STATUS: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-01c8bf2fc2 | E4 | [DMF0021 결함 유형] Text 필수 Validation·ETC 수정 저장 | SSP0046에는 FCST Type=ETC일 때 필수가 되는 Text 컬럼이나 ETC 테이블 저장 경로가 없다. · 검색어 ETC_TEXT, FCST_TEXT, ETC 테이블: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-186396efce | F1 | [DMF0021 결함 유형] Text 필수 Validation·ETC 수정 저장 | SSP0046 저장 파라미터(SaveData)에는 Text 컬럼과 ETC 테이블 갱신이 없고 FCST Type 은 콤보 값으로만 저장된다. · 검색어 ETC_TEXT, ETC_REMARK, MKT_FCST_ETC: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6bfc1b9f33 | B5 | [DMF0082 결함 유형] AS From Site 활성·콤보, Measure 후보 | AS From Site 컬럼과 SCM_FCST Measure 는 DMF0082 요소이며 SSP0046 그리드 컬럼 목록에 없다. · 검색어 AS_FROM_SITE, AS From Site, SCM_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d4f205eeeb | J3 | [DMF0082 결함 유형] AS From Site 활성·콤보, Measure 후보 | SSP0046에는 AS From Site 콤보가 없고, From 컬럼은 From ( Plant ) 하나다. · 검색어 AS From Site, AS_FROM_SITE, SCM_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-3c3439c183 | M3 | [DMF0082 결함 유형] Excel Form 팝업 Search | SSP0046 AS-IS 소스에는 Excel Form 팝업이 없고, Excel 버튼은 그리드 내보내기 버튼이다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2f79caac6b | M1 | [DMF0082 결함 유형] Excel Form 팝업 Search | SSP0046에는 Excel Form 팝업이 없어 팝업 Search 조회를 확인할 대상이 없다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d156134410 | B4 | [DMF0082 결함 유형] Customs Handbook 콤보 후보 | 이 화면에는 Customs Handbook 콤보가 없습니다. · 검색어 Customs Handbook, CUSTOMS_HANDBOOK: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-8269e5f9e9 | B4 | [DMF0035 결함 유형] Version 조회조건 | 이 화면 조회조건에는 Version 콤보가 없습니다. · 검색어 cboVersion, lblVersion, clbVersion: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b2a9c2b748 | M3 | [DMF0035 결함 유형] Version 조회조건 | SSP0046 조회조건에는 Version 조건이 없다. · 검색어 cboVersion, VersionCombo, PLAN_VERSION: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-0f29523ecd | F1 | [DMF0082 결함 유형] Unit Price(LOC) 저장 | SSP0046 은 일자별 출하 요청 수량만 저장하고 Unit Price(LOC) 컬럼과 그 저장 기능이 없다. · 검색어 UNIT_PRICE_LOC, Unit Price(LOC), UNIT_PRICE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-5500fa1e81 | F6 | [DMF0082 결함 유형] Unit Price(LOC) 저장 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 Unit Price(LOC) 컬럼이 없다. · 검색어 Unit Price, UNIT_PRICE, PRICE_LOC: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e091a37d8c | F7 | [DMF0021 결함 유형] RTF 저장 판가 검증 / Sales Plan Waterfall 동기화 | SSP0046 은 RTF Measure 를 보여주기만 하고, 판가 검증과 Sales Plan Waterfall 연동 기능이 없다. · 검색어 Sales Plan Waterfall, SALES_PRICE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-a47b65aa08 | G4 | [DMF0035 결함 유형] Plan Type 조회조건 위치 | SSP0046 조회조건에는 Plan Type이 없습니다. · 검색어 Plan Type, PLAN_TYPE, cboPlanType: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e12c15fe96 | H6 | [DMF0005 결함 유형] Team 팝업 조건(Team ID/Team Name) | SSP0046 Team 조회조건은 Division 기준 콤보이고 Team ID/Team Name 조건을 가진 Team 팝업이 없다. · 검색어 TeamPopup, DeptPopup, Team ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-80c11b83e7 | B4 | [DMF0005 결함 유형] Sales Plant 셀 콤보(3050 Plant) | 이 화면 그리드에는 Sales Plant 셀 콤보가 없습니다. · 검색어 Sales Plant, SALES_PLANT, cboSalesPlant: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e54b789ba1 | G1 | [SYS0002 결함 유형] Active 조회조건(ALL)·User Group 다중선택 | SSP0046 조회조건에는 Active·User Group 조건이 없습니다. · 검색어 cboActive, clbUserGroup, User Group, USER_GROUP_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e15c16badc | G2 | [SYS0002 결함 유형] Active 조회조건(ALL)·User Group 다중선택 | SSP0046 조회조건에는 Active 와 User Group 이 없다. · 검색어 User Group, USER_GROUP, clbUserGroup, cboActive: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2e706dc45d | F4 | [SYS0002 결함 유형] Active 조회조건(ALL)·User Group 다중선택 | SSP0046 조회조건에는 Active(ALL)와 User Group 다중선택이 없습니다. · 검색어 User Group, USER_GROUP, UserGroup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-abb21dbab9 | K2 | [DMF0035 결함 유형] Measure 명칭 MKT FCST[R+P] | Measure 명칭 MKT FCST[R+P] 는 DMF0035 의 Measure 이며, SSP0046 AS-IS 소스와 TO-BE 폴더에서 R+P 가 나오지 않는다. · 검색어 MKT FCST[R+P], R+P, MKT_FCST_RP: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-cd415ee27e | H5 | [DMF0035 결함 유형] Measure 명칭 MKT FCST[R+P] | Measure 명칭 MKT FCST[R+P] 는 DMF0035 메저셋팅 화면의 Measure 이고, SSP0046 Shipment Request 화면의 Measure 컬럼에서는 쓰지 않는다. · 검색어 MKT FCST[R+P], R+P, MKT_FCST_RP: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6fc5d98213 | H8 | [SYS0012 결함 유형] Request Date 컬럼 | SSP0046 요소 목록에 Request Date 컬럼이 없고, AS-IS 소스와 TO-BE 폴더에서도 REQUEST_DATE 가 검색되지 않는다. · 검색어 REQUEST_DATE, Request Date, RequestDate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-09011b7203 | D1 | [SYS0002 결함 유형] Dept 컬럼 / Use Y/N·Active 헤더 | 사용자 선택 시 SSO DEPT 자동 세팅과 Use Y/N 헤더는 SYS0002 사용자 관리 기능이며, SSP0046에는 없다. · 검색어 USE_YN, Use Y/N, SSO_DEPT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-0d26e57a0f | C3 | [SYS0002 결함 유형] Dept 컬럼 / Use Y/N·Active 헤더 | SSP0046 에는 사용자 선택 시 SSO DEPT 를 세팅하는 Dept 컬럼과 Use Y/N·Active 헤더가 없다. · 검색어 USE_YN, Use Y/N, ACTIVE_YN: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e1837affe1 | H3 | [SYS0002 결함 유형] Dept 컬럼 / Use Y/N·Active 헤더 | SSP0046 그리드에는 User 선택 시 SSO DEPT를 자동으로 채우는 동작과 Use Y/N·Active 헤더 병합이 없다. · 검색어 Use Y/N, USE_YN, USE_FLAG: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-45cd4f220c | H5 | [SYS0002 결함 유형] Dept 컬럼 / Use Y/N·Active 헤더 | SYS0002 사용자 관리 화면의 Dept 입력 컬럼과 Use Y/N 병합 헤더가 SSP0046 화면에는 없다. · 검색어 Use Y/N, USE_YN, SSO DEPT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d6cda15b74 | A5 | [SYS0014 결함 유형] Email 컬럼 | SSP0046 AS-IS 소스와 TO-BE 폴더에 Email 컬럼이 없다. · 검색어 EMAIL, E-Mail: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1a79b51ccb | M3 | [SYS0014 결함 유형] User 팝업(User Info) | SSP0046 AS-IS 소스에는 User 팝업 호출이 없다. · 검색어 UserPopup, User Info, SCM_ADM_USER_M: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d06e2904f1 | F1 | [SYS0014 결함 유형] Division 시트 저장(JV Planner) | SSP0046 에는 JV Planner Division 시트 저장이 없다. · 검색어 JV Planner, JV_PLANNER, JvPlanner: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b0e843301c | F6 | [SYS0014 결함 유형] Division 시트 저장(JV Planner) | SSP0046 은 일별 Shipment Request 시트 하나를 저장하고 JV Planner 의 Division 시트가 없다. · 검색어 JV Planner, JV_PLANNER, JvPlanner: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f8486822cb | B4 | [SYS0010 결함 유형] System 컬럼 입력 방식 | System 컬럼 Lookup 콤보는 SYS0010 화면 요소이며 SSP0046 그리드 컬럼 목록에 없다. · 검색어 SYSTEM_LOOKUP, SYS0010: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-adbca3ae54 | A5 | [SYS0003 결함 유형] URL-ROUTE_PATH 컬럼 | SSP0046 에 URL-ROUTE_PATH 입력 컬럼이 없다. · 검색어 ROUTE_PATH, Route Path: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-9ba69cf86f | D1 | [SYS0003 결함 유형] URL-ROUTE_PATH 컬럼 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 URL·ROUTE_PATH 컬럼이 없다. · 검색어 ROUTE_PATH, routePath, Route Path: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-7ca6c0bd41 | B6 | [SYS0005 결함 유형] Schema 조회조건 | SSP0046 조회조건에 Schema가 없다. · 검색어 Schema, SCHEMA_NAME, cboSchema: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-63e3466e81 | G2 | [SYS0005 결함 유형] Schema 조회조건 | SSP0046 조회조건에는 Schema 가 없다. · 검색어 Schema, SCHEMA_NAME, cboSchema: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d9cc560ee8 | G1 | [SYS0005 결함 유형] Schema 조회조건 | SSP0046 조회조건에는 Schema 조건이 없습니다. · 검색어 cboSchema, clbSchema, SCHEMA_NAME: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b4cb42cb9b | B6 | [SYS0006 결함 유형] API Type 조회조건 | SSP0046 조회조건에 API Type이 없다. · 검색어 API Type, API_TYPE, cboApiType: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1ffe55498b | B4 | [SYS0006 결함 유형] API Type 조회조건 | API Type 조회조건은 SYS0006 화면 요소이며 SSP0046 조회조건 목록에 없다. · 검색어 API_TYPE, API Type, apiType: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-db8d5b6562 | B1 | [SYS0006 결함 유형] API Type 조회조건 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 API Type 조회조건이 없다. · 검색어 API Type, API_TYPE, ApiType: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6efbce9b68 | B4 | [SYS0016 결함 유형] Module 조회조건·Insert Module 콤보 / Sub Module 조회조건 / 라벨 / Active / Notice Content / 팝업 타이틀 | 이 화면에는 Module·Sub Module 조회조건과 Notice Content 가 없습니다. · 검색어 Sub Module, Notice Content, cboModule: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f158e9d156 | B6 | [SYS0016 결함 유형] Module 조회조건·Insert Module 콤보 / Sub Module 조회조건 / 라벨 / Active / Notice Content / 팝업 타이틀 | SSP0046에는 Module 조회조건, Insert Module 콤보, Notice Content 입력이 없다. · 검색어 Notice Content, NOTICE_CONTENT, Sub Module: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-0533d8b9ac | G4 | [SYS0016 결함 유형] Module 조회조건·Insert Module 콤보 / Sub Module 조회조건 / 라벨 / Active / Notice Content / 팝업 타이틀 | SSP0046 화면에는 Module·Sub Module 조회조건과 Notice Content가 없습니다. · 검색어 SUB_MODULE, Sub Module, NOTICE_CONTENT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-edf84f5250 | H5 | [SYS0016 결함 유형] Module 조회조건·Insert Module 콤보 / Sub Module 조회조건 / 라벨 / Active / Notice Content / 팝업 타이틀 | SYS0016 공지 화면의 Module·Sub Module 조회조건과 Notice Content 가 SSP0046 화면에는 없다. · 검색어 Sub Module, Notice Content, NOTICE_CONTENT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-459391b82d | D4 | [SYS0016 결함 유형] Module 조회조건·Insert Module 콤보 / Sub Module 조회조건 / 라벨 / Active / Notice Content / 팝업 타이틀 | SSP0046 에는 SYS0016 의 Module·Sub Module 조회조건과 Notice Content 가 없다. · 검색어 Sub Module, SUB_MODULE, Notice Content: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-82548bf294 | H6 | [SYS0016 결함 유형] Module 조회조건·Insert Module 콤보 / Sub Module 조회조건 / 라벨 / Active / Notice Content / 팝업 타이틀 | SSP0046 에는 Module·Sub Module 조회조건과 Notice Content 입력이 없다. · 검색어 Notice, Sub Module, SubModule: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-5da591b8b7 | K5 | [SYS0016 결함 유형] Module 조회조건·Insert Module 콤보 / Sub Module 조회조건 / 라벨 / Active / Notice Content / 팝업 타이틀 | SSP0046에는 Module/Sub Module 조회조건과 Notice Content 입력이 없다. · 검색어 Notice Content, NOTICE_CONTENT, Sub Module, SUB_MODULE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c8155f9d6b | B6 | [SYS0017 결함 유형] Module / Sub Module 조회조건 | SSP0046 조회조건은 Division·Team·End Customer·Sales Site·Plant Site·Bucket이고 Module·Sub Module 조회조건이 없다. · 검색어 Sub Module, SUB_MODULE, clbModule: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-69f0b5a912 | G4 | [SYS0017 결함 유형] Module / Sub Module 조회조건 | SSP0046 조회조건에는 Module·Sub Module이 없습니다. · 검색어 SUB_MODULE, Sub Module, cboModule: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-9acaa5b979 | B4 | [DMF0005 결함 유형] 하단 그리드 Sales Company/Sales Plant 콤보 | 이 화면에는 하단 그리드도, Sales Company·Sales Plant 콤보도 없습니다. · 검색어 Sales Company, SALES_COMPANY, Sales Plant: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e0faf42907 | C2 | [DMF0005 결함 유형] 하단 그리드 Sales Company/Sales Plant 콤보 | SSP0046 그리드에는 Sales Company·Sales Plant 컬럼이 없습니다. · 검색어 SALES_COMPANY, SALES_PLANT, Sales Company, Sales Plant: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-de2ade363e | B3 | [SYS0010 결함 유형] 메인화면 System admin 정보(SYSTEM_ADM Lookup) | SSP0046에는 메인화면 System admin 정보(SYSTEM_ADM Lookup) 표시 기능이 없습니다. · 검색어 SYSTEM_ADM, System admin, SystemAdmin: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-604defaa8b | E4 | [DMF0004 결함 유형] Customer 탭 Sold to/Ship to 저장 검증 | SSP0046에는 Customer 탭과 Sold to/Ship to 저장 검증이 없다. · 검색어 Sold to, SOLD_TO, NERP_CONV_MASTER: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-a29ee538ac | F7 | [DMF0020 결함 유형] Unit Price(LOC) → Sales Price 연동 | SSP0046 에는 Unit Price(LOC) 입력과 Sales Price 연동이 없다. · 검색어 Unit Price, UNIT_PRICE, SALES_PRICE, Sales Price: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-787264741f | F1 | [DMF0020 결함 유형] Unit Price(LOC) → Sales Price 연동 | SSP0046 에는 Unit Price(LOC) 입력과 Sales Price 연동 기능이 없다. · 검색어 UNIT_PRICE_LOC, Sales Price, SALES_PRICE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d3c959aa50 | B5 | [SYS0012 결함 유형] 권한 신청 가능 Group 목록 | 권한 신청 Group 목록은 SYS0012 기능이며 SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 찾지 못했다. · 검색어 REQ_NO_DISPLAY, 권한 신청: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-3718b50ac6 | F8 | [SYS0011 결함 유형] Approval Date 컬럼 | SSP0046 에는 Approval Date 컬럼과 승인 절차가 없다. · 검색어 Approval Date, APPROVAL_DATE, Approval: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-240eb393ac | F1 | [SYS0011 결함 유형] Approval Date 컬럼 | SSP0046 에는 Approval Date 컬럼과 Request 승인 흐름이 없다. · 검색어 APPROVAL_DATE, Approval Date, ApprovalDate: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-ba8e13c86a | C5 | [SYS0017 결함 유형] Mail Setup 탭 사용자 좌/우 그리드 | SSP0046 에는 Mail Setup 탭과 사용자 좌/우 그리드가 없다. · 검색어 Mail Setup, MAIL_, spdUserLeft, spdUserRight: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c4343d0f9c | F1 | [SYS0017 결함 유형] Mail Setup 탭 사용자 좌/우 그리드 | SSP0046 화면에는 Mail Setup 탭과 사용자 좌/우 그리드가 없고 그리드는 spdMain 하나뿐이다. · 검색어 Mail Setup, MAIL_USER, spdUserLeft: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-dc1881b407 | F5 | [SYS0017 결함 유형] Mail Setup 탭 사용자 좌/우 그리드 | SSP0046 에는 Mail Setup 탭과 사용자 좌/우 그리드가 없습니다. · 검색어 Mail Setup, MAIL_SETUP, MailSetup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-fbec03a8c9 | H4 | [DMF0035 결함 유형] Version 조회조건 돋보기 버튼 | SSP0046 조회조건에는 Version 칸과 Version 돋보기 버튼이 없다. · 검색어 cboVersion, txtVersion, VERSION_ID: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2356ba8aa7 | C1 | [DMF0035 결함 유형] Version 조회조건 기본값 | SSP0046 조회조건에는 Version 콤보가 없고 컬럼 PROJECT_VER_SEQ(Version Seq)만 있습니다. · 검색어 cboVersion, PLAN_VERSION, Current Version: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-180e8a26bf | F7 | [DMF0021 결함 유형] RTF[R+P] → DM_PLN_MKT_FCST / DM_PLN_MKT_FCST_C 연동 | SSP0046 저장 SP 는 DM_PLN_SHIPMENT_REQ·DM_PLN_SHIPMENT_REQ_H 에만 쓰고 DM_PLN_MKT_FCST 에는 연동하지 않는다. · 검색어 DM_PLN_MKT_FCST, MKT_FCST, RTF[R+P]: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-973ec28279 | F1 | [DMF0021 결함 유형] RTF[R+P] → DM_PLN_MKT_FCST / DM_PLN_MKT_FCST_C 연동 | SSP0046 에서 RTF 는 표시 전용 Measure 이고 DM_PLN_MKT_FCST 로 연동하는 저장이 없다. · 검색어 DM_PLN_MKT_FCST_C, Demand Plan Waterfall, RTF[R+P]: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-565b2468b6 | I2 | [SCP0028 결함 유형] Lot Size<Increment 검증 메시지 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 Lot Size·Increment 검색 결과가 0건이어서 SSP0046에는 Lot Size<Increment 검증 메시지가 없습니다. · 검색어 LotSize, LOT_SIZE, Increment, Lot Size: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-da8b530a64 | I1 | [SCP0028 결함 유형] Lot Size<Increment 검증 메시지 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에서 Lot Size·Increment 검색 결과가 0건이어서 SSP0046에는 Lot Size<Increment 검증 메시지가 없습니다. · 검색어 LotSize, LOT_SIZE, Increment, Lot Size: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-caa0715f12 | E4 | [SCP0028 결함 유형] Lot Size<Increment 검증 메시지 | SSP0046에는 Lot Size와 Increment 컬럼이 없다. · 검색어 LOT_SIZE, Lot Size, Increment: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6c06b3c071 | A1 | [SCP0006 결함 유형] BOM Explosion Plant Assign(MCCH125020A1/MACH125020A1) | SSP0046 AS-IS 소스와 TO-BE 폴더에서 BOM Explosion·Plant Assign 기능이 검색되지 않는다. · 검색어 BOM Explosion, Plant Assign, BOM_EXPLOSION: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-0162985f75 | N1 | [SCP0006 결함 유형] BOM Explosion Plant Assign(MCCH125020A1/MACH125020A1) | SSP0046에는 BOM Explosion Plant Assign 기능이 없다. · 검색어 Plant Assign, PLANT_ASSIGN, BOM_EXPLOSION: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-cd9a093f69 | D3 | [SCP0006 결함 유형] Plant Assign 그리드 색상 | SSP0046 에는 SCP0006 의 Plant Assign 그리드가 없고, AS-IS·TO-BE 소스에서 Plant Assign 을 찾지 못했다. · 검색어 Plant Assign, PLANT_ASSIGN, PlantAssign: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-db00f8fc00 | H2 | [SCP0006 결함 유형] Plant Assign 그리드 색상 | 이 화면에는 Plant Assign 그리드가 없습니다. · 검색어 Plant Assign, PlantAssign, PLANT_ASSIGN: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-8f57e5bc0d | G5 | [SCP0006 결함 유형] Capa New Model 팝업 조건(Group/Plant) | 이 화면에는 Capa New Model 팝업이 없다. · 검색어 CapaNewModel, NewModelPopup, Capa New Model: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-84bbbc77c2 | B4 | [SCP0007 결함 유형] To Site 조회조건 콤보 | 이 화면 조회조건에는 To Site 콤보가 없고, To Site 는 그리드 텍스트 컬럼으로만 있습니다. · 검색어 clbToSite, cboToSite, lblToSite: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-9d01a09027 | M1 | [DMF0014 결함 일반화] 공용 업로드 창(Upload) 검증 완료 후 저장 전 Cancel · X 닫기 확인창 MSG00684 「취소하시겠습니까?」(AS-IS MSG00195) | SSP0046에는 공용 업로드 창이 없어 저장 전 Cancel·X 닫기 확인창(MSG00684)을 확인할 대상이 없다. · 검색어 ExcelUpload, btnExcelUpload, UploadPopup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-4e045040e5 | M1 | [DMF0074 결함 일반화] 공용 Excel Upload 창 2단계 — Upload(검사 · 분류) → OK(저장) · 오류 1건 이상이면 저장 차단 MSG00657 | SSP0046에는 공용 Excel Upload 창이 없어 Upload(검사)→OK(저장) 2단계 차단을 확인할 대상이 없다. · 검색어 ExcelUpload, btnExcelUpload, UploadPopup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-28e15ed89b | A2 | [결함 유형 묶음 A2-G02 · 2건] Category 코드 컬럼(CATEGORY_ID) 숨김 | SSP0046 그리드 컬럼 목록에 CATEGORY_ID·CATEGORY_DESC 컬럼이 없다. · 검색어 CATEGORY_ID, CATEGORY_DESC: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-469819a3df | A5 | [결함 유형 묶음 A5-G01 · 2건] Main 그리드 Sub Module 컬럼(SUB_MODULE_CODE) | SSP0046 Main 그리드에 Sub Module 컬럼(SUB_MODULE_CODE)이 없다. · 검색어 SUB_MODULE_CODE, Sub Module: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-326334c975 | A5 | [결함 유형 묶음 A5-G02 · 2건] Category 코드 컬럼(CATEGORY_ID) 숨김 | SSP0046 그리드에 Category 코드 컬럼(CATEGORY_ID·CATEGORY_DESC)이 없다. · 검색어 CATEGORY_ID, CATEGORY_DESC: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-a78f96ac7f | A5 | [결함 유형 묶음 A5-G08 · 2건] Plan Type별 제외 컬럼(Cust Group Dtl 등) | SSP0046 에는 Plan Type 구분과 Cust Group Dtl 컬럼이 없다. · 검색어 CUST_GROUP_DTL, Cust Group Dtl, PLAN_TYPE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-5afe3d8cfe | A5 | [결함 유형 묶음 A5-G09 · 2건] Div 40 Report 컬럼 표시 | SSP0046 에 Cell Prod. Site (S&OP Report) 컬럼과 Sold-to Cust(Report) 컬럼이 없다. · 검색어 Cell Prod, Sold-to Cust, S&OP Report: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-3ebc1795c0 | B4 | [결함 유형 묶음 B4-G01 · 3건] 저장 · Sales Site 조회조건 콤보 | SSP0046 의 Save 는 Shipment Request 저장이며 신규 Sales Site 를 등록하는 기능이 없다. · 검색어 SAVE_SALES_SITE, SCM_MST_SALES_SITE, SalesSiteSave: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2f0d2d3324 | C5 | [결함 유형 묶음 C5-G01 · 2건] 사용자 좌/우 그리드 더블클릭 추가/제거 | SSP0046 에는 사용자를 더블클릭으로 추가/제거하는 좌/우 그리드가 없다. · 검색어 spdUserLeft, spdUserRight, Mail Setup: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d38793ceea | D2 | [결함 유형 묶음 D2-G01 · 2건] MKT_FCST·SCM_FCST 편집 권한(GET_ADMIN_GROUP_MEASURE) | SSP0046에는 MKT_FCST·SCM_FCST Measure와 GET_ADMIN_GROUP_MEASURE 편집 권한 판정이 없다. · 검색어 MKT_FCST, SCM_FCST, GET_ADMIN_GROUP_MEASURE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-bd343fa067 | D2 | [결함 유형 묶음 D2-G02 · 3건] Bucket 유형별 Measure 편집 구간 | SSP0046의 Bucket 유형별 편집 구간은 Ship Req 기준이며, MKT_FCST·SCM_FCST·Unit Price(LOC) Measure는 없다. · 검색어 MKT_FCST, SCM_FCST, Unit Price(LOC): AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-43525e645f | D4 | [결함 유형 묶음 D4-G01 · 2건] 하단 메시지설정 탭의 Insert(행추가) | SSP0046 에는 하단 메시지설정 탭이 없고, AS-IS·TO-BE 소스에서도 찾지 못했다. · 검색어 메시지설정, Message Setting, MESSAGE_SET: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-874aadaef1 | D5 | [결함 유형 묶음 D5-G01 · 2건] 코드성 컬럼의 셀 입력 방식(Menu Type·Auth Unit·System) | SSP0046 에는 Menu Type·Auth Unit·System 코드성 컬럼이 없다. · 검색어 Menu Type, MENU_TYPE, AUTH_UNIT: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f5686bef84 | E4 | [결함 유형 묶음 E4-G01 · 2건] Excel Upload Validation 메시지(행·항목별) | SSP0046 AS-IS에는 Excel Upload 경로가 없고 TO-BE도 upload:false로 설정되어 있다. · 검색어 ExcelUpload, Excel Upload, ImportExcel: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e269153b66 | E4 | [결함 유형 묶음 E4-G02 · 2건] 판가(Unit Price) 미입력 Validation 오탐 | SSP0046에는 판가(Unit Price) 입력과 판가 미입력 검증이 없다. · 검색어 UNIT_PRICE, Unit Price: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-c31966349c | F1 | [결함 유형 묶음 F1-G02 · 2건] 수량·Unit Price(LOC) 입력 행 저장 Validation | SSP0046 화면 소스에는 Unit Price(LOC) 판가 컬럼과 판가 미입력 Validation 이 없다. · 검색어 UNIT_PRICE, Unit Price: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-e66eedf372 | F1 | [결함 유형 묶음 F1-G04 · 2건] 사용자 우측 그리드(allReceiver) 추가 후 Save | SSP0046 에는 사용자 우측 그리드(allReceiver)가 없다. · 검색어 allReceiver, Receiver, RECEIVER: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1f6ca2ced4 | F4 | [결함 유형 묶음 F4-G01 · 2건] SQL View 버튼(VIEW) 클릭 | SSP0046 화면 요소 목록에 SQL View(VIEW) 버튼이 없습니다. · 검색어 SQL View, SQLVIEW, SqlView: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-0a1786425c | G5 | [결함 유형 묶음 G5-G01 · 3건] 팝업 Period 기본값(메인 Period 연동) | Project, Item, BOD 팝업 중 어느 것도 Period 조건을 받지 않는다(BOD 팝업은 p_division_id, p_item_id, p_from_site 만 받는다). · 검색어 popPeriod, PopupPeriod, drpPopPeriod: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-ee238978e1 | G5 | [결함 유형 묶음 G5-G02 · 2건] 팝업 Spread 기간 컬럼 생성 | 이 화면의 팝업은 기간 조건이 없고 기간 Spread 컬럼도 만들지 않는다. · 검색어 PopupPeriod, popPeriod, PopupSpreadTitle: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-d1af334df1 | H4 | [결함 유형 묶음 H4-G02 · 2건] Version 팝업(VERSION Modal) 레이아웃 | SSP0046 에는 Version 팝업(VERSION Modal)이 없다. · 검색어 VersionPopup, VersionModal, VERSION Modal: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b73e9588d2 | H4 | [결함 유형 묶음 H4-G03 · 2건] 좌/우 사용자 영역 높이 | SSP0046 은 그리드 하나로 된 화면이고 좌/우 사용자 영역과 하단 탭이 없다. · 검색어 splitContainer, TabControl, ultraTabControl: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-2f3be58648 | H5 | [결함 유형 묶음 H5-G01 · 2건] Version·Plan Type 조회조건 라벨 명칭 | SSP0046 조회조건에는 Version 조건과 Waterfall Type 조건이 없다. · 검색어 Waterfall, Plan Type, cboVersion: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-6d67ed79df | J3 | [결함 유형 묶음 J3-G01 · 2건] MKT_FCST·SCM_FCST Measure 편집 구간(GET_ADMIN_GROUP_MEASURE) | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에는 MKT_FCST·SCM_FCST Measure와 GET_ADMIN_GROUP_MEASURE 룩업이 없다. · 검색어 GET_ADMIN_GROUP_MEASURE, MKT_FCST, SCM_FCST: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-b011581f34 | M1 | [결함 유형 묶음 M1-G01 · 2건] Excel Form 버튼 클릭 동작 | SSP0046에는 Excel Form 버튼이 없어 클릭 시 양식 바로 다운로드 동작을 확인할 대상이 없다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-89d2a96d31 | M1 | [결함 유형 묶음 M1-G07 · 2건] Excel Upload 후 OK 저장·DB 반영 | SSP0046에는 Excel Upload 창이 없어 업로드 후 OK 저장·DB 반영을 확인할 대상이 없다. · 검색어 ExcelUpload, Customs Handbook, btnExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f749c8e0ce | M1 | [결함 유형 묶음 M1-G09 · 2건] Excel Upload 헤더·컬럼명 불일치 검증 | SSP0046에는 Excel Upload 기능이 없어 헤더명 불일치 차단과 첨부 파일 1개 제한을 확인할 대상이 없다. · 검색어 ExcelUpload, Invalid Column Header Title, btnExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-dec4424ee6 | M2 | [결함 유형 묶음 M2-G01 · 2건] SQL View 버튼(VIEW) 클릭 결과 | SSP0046 의 버튼 목록(BUTTONLIST·COLUMN·DELETE·EXCEL·INSERT·ITEMID·LEFT·MEASURE·PROJECT·RESET·RIGHT·SAVE·SEARCH)에 SQL View(VIEW) 버튼이 없습니다. · 검색어 SQL View, SqlView, btnView: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-38136a0e2a | M3 | [결함 유형 묶음 M3-G01 · 2건] SQL 버튼 팝업 쿼리 저장 | SSP0046 AS-IS 소스에는 SQL 버튼과 SQL 팝업이 없다. · 검색어 btnSql, SqlPopup, SQL 팝업: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1c346c2b29 | M3 | [결함 유형 묶음 M3-G04 · 2건] 팝업 Period 기간별 월 컬럼 생성·조회 | SSP0046 팝업(Project·Model·BOD Route·Title Set)에는 Period 조건으로 월 컬럼을 만드는 팝업이 없다. · 검색어 PeriodPopup, 팝업 Period, GetPeriodColumn: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-fb0a986426 | N1 | Company 컬럼 공란 데이터 | SSP0046 AS-IS 소스와 TO-BE 화면 폴더에 Company 컬럼이 없다. · 검색어 COMPANY_CODE, COMPANY_NAME, Company Code: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-eb83a4b3e4 | M1 | Excel Upload 컬럼명 검증 메시지 · 파일 첨부 개수 | SSP0046에는 Excel Upload 기능이 없어 파일 1개 선택 제한과 컬럼명 불일치 문구를 확인할 대상이 없다. · 검색어 ExcelUpload, Invalid Column Header Title, btnExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-ac8cb5bcd5 | M1 | Excel Upload 헤더 검증 메시지 | SSP0046에는 Excel Upload 기능이 없어 "Invalid Column Header Title" 헤더 검증 문구를 확인할 대상이 없다. · 검색어 ExcelUpload, Invalid Column Header Title, btnExcelUpload: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-87b507ccaa | M1 | Excel Upload Validation 메시지(Sales Site/Project/Model) | SSP0046에는 Excel Upload 기능이 없어 행·항목별 Validation 원인 메시지를 확인할 대상이 없다. · 검색어 ExcelUpload, btnExcelUpload, UploadValidation: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-1d6a1c3db0 | M3 | Exchange Rate 팝업(Save 건수·Close/재오픈·BPS I/F) | SSP0046 AS-IS 소스에는 Exchange Rate 팝업 호출이 없고, 이 화면의 팝업은 Project·Model·BOD Route·Title Set 뿐이다. · 검색어 Exchange Rate, ExchangeRate, EXCH_RATE: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-12f81722da | C5 | 다중 그리드 더블클릭 연동 | SSP0046 의 그리드는 spdMain 하나뿐이라 다중 그리드 더블클릭 연동이 없다. · 검색어 spdSub, siSub, spdDetail, siDetail: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-4a0a10434e | M1 | Excel Form 버튼 | SSP0046 AS-IS·TO-BE 어디에도 Excel Form 버튼이 없어 팝업·양식 다운로드 동작을 확인할 대상이 없다. · 검색어 ExcelForm, Excel Form, btnExcelForm: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
| C-f8c74c68b1 | A5 | 그리드 행 선택용 체크 컬럼(AS-IS CHK 컬럼 + 머리글 전체 체크) | SSP0046 AS-IS 그리드 컬럼에는 CHK 행 선택 컬럼이 없고(chkSum 은 조회조건 Sum 체크박스), TO-BE 화면 폴더에도 머리글 전체 선택기가 없다. · 검색어 "CHK", DefColumns.CHK, headerCheckbox, checkboxSelection: AS-IS 화면 소스·TO-BE 화면 폴더 24개 파일·요소 목록 0건 |
