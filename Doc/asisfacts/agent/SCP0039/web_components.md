# SCP0039 화면 구성과 React/Wijmo 매핑

## 1. 컨트롤 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | TO-BE 컴포넌트 후보 | 비고 |
|---|---|---|---|---|
| cboDivision | UsrCombo | LayoutControlItem 'Division' Text 미추출, 확인 필요 | Wijmo ComboBox | 160x20. SelectedIndexChanged 연결 |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" | Wijmo MultiSelect | 154x21. SelectedIndexChanged 연결 |
| txtItemId | UsrMultiLineEditor | "Model / Nickname" | 여러 줄 입력 컴포넌트 | 170x21 |
| btnItemId | UsrButton | Text 없음 | 아이콘 버튼 | 30x25. 클릭 시 txtItemId 에 값 채움 |
| btnSearch | UsrButton | "Search" | 조회 버튼 | 100x25 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 조회조건 영역 | Dock Top, HidePanel |
| splitContainer1 | SplitContainer | 없음 | 좌/우 분할 영역 | Dock Fill |
| spdMain | FpSpread | 없음 | Wijmo FlexGrid | Panel1. 시트 'Validation Info' |
| spdProjectRouteInfo | FpSpread | 없음 | Wijmo FlexGrid와 탭 | Panel2. 시트 동적 생성 |
| spdMain_Sheet1, spdUserInfo_Sheet1 | SheetView | 없음 | 없음 | Designer 기본 시트. spdUserInfo_Sheet1 이름이 컨트롤명과 다름 |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl2" 아님, Text 미추출 | 없음 | 657x184, Dock Fill. 화면 배치 위치 확인 필요 |
| emptySpaceItem1~3 | EmptySpaceItem | "emptySpaceItem1" | 여백 | 196x29, 10x29, 10x29 |

## 2. 화면 배치

| 영역 | 속성 | 값 |
|---|---|---|
| 조회조건 | usrConditionPanel1 Dock, Size | Top, 1093x41 |
| 조회조건 행 | layoutControlGroup2 Size | 1093x49 |
| 조회조건 항목 너비 | Division, lciPlanGroup, lblModel, lciBtnItem, lciBtnSearch | 208, 222, 289, 34, 100 |
| 본문 | splitContainer1 Dock, Size | Fill, 1093x533 |
| 분할 방향 | splitContainer1 Orientation | 미지정. WinForms 기본값 Vertical 로 좌/우 분할 |
| 분할 위치 | SplitterDistance | 400 |
| 왼쪽 | spdMain Size | 400x533, 1093 대비 36.6% |
| 오른쪽 | spdProjectRouteInfo Size | 689x533, 1093 대비 63.0% |

- 왼쪽 400 + 오른쪽 689 = 1089. 나머지 4는 분할선 너비임

## 3. 시트별 Grid 컬럼

규칙: SCM_MST_SHEET_COLUMNS 메타 183건 기준. 14개 division 표시 컬럼 동일. 표시는 grid_effective '기본', 숨김은 '숨김' 값임. 컬럼 순서는 메타 정렬 컬럼 확인 필요(아래는 컬럼명 순).

| 시트 | 표시 수 | 표시 컬럼 | 숨김 컬럼 |
|---|---:|---|---|
| BOD | 0 | 없음 | CUSTOMER=Customer, DIVISION_ID=Division, FROM_CITY=From City, FROM_SITE_CODE=From Site, INCOTERMS=Incoterms, PRIORITY=Priority, ROUTE_CNT=Route Count, SAFETY_STOCK=Safety Stock, TO_CITY=To City, TO_SITE_CODE=To Site, TRANSPORT_MODE=Trans Mode, VMI_YN=To Site VMI |
| BOD / BOD Item | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES SITE | 없음 |
| BOM | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT, QTY=QTY, SALES_PLANT_SITE=SALES SITE | PLANT_PER_ITEM=Plant/Item, PROJECT_CODE=Project, SCM_SITE_NAME=Sales Site |
| Capa : Line Assign | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS/LINE, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES/PLANT SITE | 없음 |
| Capa : Tact Time | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| CAPA : Yield (Formation) | 11 | DIVISION_ID=Division, FROM_UI=FROM UI, INCOTERMS_LINE=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, SALES_PLANT_SITE=SALES SITE, YIELD=YIELD (INPUT DATA) | 없음 |
| INTRANSIT INVENTORY | 15 | BOD_ID=BOD, DELIVERY_QTY=QTY, DIVISION_ID=Division, EXFACTORY_DATE=Ex-Factory Date, F_DEST_ETA_DATE=Incoterms    F.Dest Date(ETA), INCOTERMS=INCOTERMS, ITEM_ID=Model, MASTER_INVLD_CD=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PLANT_SITE=PLANT SITE, RESULT_TYPE=RESULT TYPE, SALES_SITE=SALES SITE, SHIPMENT_NO=Shipment No | 없음 |
| Line Assign | 12 | CATEGORY=Category, CHILD_ITEM_ID=Child Item, COMPANY_ID=Company, DESCRIPTION=Description, DIVISION_ID=Division, ITEM_ID=Material, NICK_NAME=Nick Name, OPERATION_ID=Operation ID, PLANT_ID=Plant, PROJECT_CODE=Project Code, SHOP_GROUP_ID=Group, SITE_ID=Site | 없음 |
| Outsourcing Capacity [40] | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| PJT ROUTE (ELEC) | 0 | 없음 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 |
| Plan Group | 9 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS/LINE, ITEM_ID=Model, MASTER_INVLD_MSG=ERROR MESSAGE, NICK_NAME=Nick Name, PLAN_GROUP=PLAN_GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES/PLANT SITE | 없음 |
| Project Route | 10 | DIVISION_ID=Division, INCOTERMS_LINE=INCOTERMS/LINE, MASTER_INVLD_CTN=VALID INFO, MASTER_INVLD_MSG=ERROR MESSAGE, MODEL_ID=Model, NICK_NAME=Nick Name, PLAN_GROUP=Basic Nick/PLAN GROUP, PROJECT_OPERATION=PROJECT/OPERATION ID, QTY=QTY, SALES_PLANT_SITE=SALES/PLANT SITE | ITEM_ID=Model, PLANT_PER_ITEM=Plant/Item, PROJECT_CODE=Project, SCM_SITE_NAME=Sales Site |
| Project Route (Elec) | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| Stock OSP | 10 | DIVISION_ID=Division, SCM_SITE_ID, SITE_DESCRIPTION, W-1_ITEM_COUNT, W-2_ITEM_COUNT, W-3_ITEM_COUNT, W-4_ITEM_COUNT, W0, W0_ITEM_COUNT, W0_LAST_UPDATE_DATE. DIVISION_ID 외 라벨은 컬럼명과 같음 | 없음 |
| Tact Time | 7 | BOM_MIN_DUE_DATE=Due Date, DIVISION_ID=Division, ITEM_ID=Model, MODEL_SITE=Model Site, NICK_NAME=Nick Name, OPERATION_NAME=Operation, PLANT_SITE_NAME=Plant Site | 없음 |
| Tact Time(OSP) [82] | 10 | Capa : Line Assign 과 같은 10개 컬럼, 같은 라벨 | 없음 |
| Validation Info | 9 | CONSTRAINTS01=CONSTRAINTS01, COUNT=Count, IMPACT=Impact, OPEN=Action, PROCEDURE_NAME=PROCEDURE_NAME, PROGRAM_ID=PROGRAM_ID, QUERY=Action, SHEET_NAME=SHEET_NAME, VALIDATION_TYPE=Validation Type | ACTION=Action |

### 3-1. 코드 표시 변경 (Validation Info)

| 조건 | IMPACT | QUERY | OPEN | 위치 |
|---|---|---|---|---|
| IsPopup 아님 | 숨김, 너비 0 | 표시, 너비 70 | 표시, 너비 70 | SetVisibleSheetColumns:463~465 |
| IsPopup | 표시, 너비 70 | 숨김, 너비 0 | 숨김, 너비 0 | SetVisibleSheetColumns:469~471 |

- 메상 표시 9개에서 일반 화면은 IMPACT 를 숨겨 8개, 팝업은 QUERY, OPEN 을 숨겨 7개임
- QUERY, OPEN, ACTION 라벨이 모두 "Action" 원문임

### 3-2. 코드 추가 컬럼
- SetCalendar:1264 가 dtCalendar 행마다 숫자 컬럼 1개 추가. 헤더 YYYYMM_NAME, 필드 YYYYMM, 너비 75, 병합 없음
- 추가 대상 시트 확인 필요. 월 범위는 PERIOD_DEFAULT 의 FROM_VALUE, TO_VALUE(1247, 1248줄)

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 위치 Grid |
|---|---|---|
| Validation Info | META+코드연결. CreateSpread:269 AddSheet, InitSpread:383 메타 헤더 | spdMain |
| 나머지 16개 시트 | 정적 파서 기준 코드 미참조. 시트명이 코드 리터럴로 나오지 않음 | spdProjectRouteInfo 후보 |

- spdProjectRouteInfo 시트는 InsertBaseRow:876 에서 Validation Info 각 행의 VALIDATION_TYPE 값으로 생성함
- 생성 뒤 InitSpread:427 else 분기에서 SetSheetHeaderColumn 으로 메타 헤더를 구성함
- spdMain 셀 클릭(QUERY, OPEN 외)과 FindData 결과 수신 시 같은 이름 시트로 전환함
- 16개 시트명과 SCM_ADM_LOOKUP_MASTER_DETAIL SEGMENT2 값 대조 확인 필요. 표시 컬럼 0개인 BOD, PJT ROUTE (ELEC) 의 사용 여부 확인 필요
