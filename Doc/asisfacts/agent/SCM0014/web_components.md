# SCM0014 화면 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| dCalendar | UsrDateRangePicker3 | Period* | 210x22 | 기간 선택 (시작~종료), 필수 |
| cboDivision | UsrCombo | Division | 167x20 | 콤보 |
| cboResultType | UsrCombo | Result Type | 109x20 | 콤보 |
| txtProject | UsrMultiLineEditor | Project | 100x21 | 여러 줄 입력 |
| btnProjectID | UsrButton | 라벨 없음 | 39x25 | Project 찾기 버튼 |
| txtItemId | UsrMultiLineEditor | Model | 100x21 | 여러 줄 입력 |
| btnItemId | UsrButton | 라벨 없음 | 39x25 | Model 찾기 버튼 |
| txtPlantSite | TextBox | Plant Site | 112x25 | 텍스트 입력 |
| txtSaleSite | TextBox | Sales Site | 122x25 | 텍스트 입력 |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 없음 | 976x613 | Wijmo FlexGrid |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 976x70 | 조회조건 영역, HidePanel 유형 |

- 라벨 출처 LayoutControlItem: lblProject, lblModel, lblCombo, layoutControlItem1, layoutControlItem4, layoutControlItem5, layoutControlItem6
- layoutControlItem2, layoutControlItem3 은 Text 없음
- 빈칸 EmptySpaceItem 3건 (emptySpaceItem1 128x25, emptySpaceItem2 385x25, emptySpaceItem3 10x29)
- usrLayoutControl1 (657x184, Dock Fill) 부모 미확인. 화면 표시 여부 확인 필요

## 2. 화면 배치
- SplitContainer 없음. 분할 컨트롤 없음
- 상단 usrConditionPanel1 Dock Top 높이 70, 하단 spdMain Dock Fill 높이 613
- 상하 비율 70 : 613 (10.2% : 89.8%)
- 조회조건 2줄 배치 (LayoutControlItem 높이 29, 25 두 종류)

## 3. 시트 Validation Shipment Rsult
연결 규칙: META+코드연결. 14개 division 표시 컬럼 25건 동일.

| 순서 | 필드 | 코드 헤더 | 메타 라벨 | 메타 | 코드 | 형식 | 폭 | 정렬 | 상위 헤더 |
|---:|---|---|---|---|---|---|---:|---|---|
| 1 | result_date | Result Date | Result Date | 기본 | 추가 | Date | 80 | Center | 2행 병합 |
| 2 | result_type | Result Type | Result Type | 기본 | 추가 | Text | 90 | Left | 2행 병합 |
| 3 | division_id | Division | Division | 기본 | 추가 | Text | 60 | Center | ERP_Shipment_Performance_Info |
| 4 | shipment_no | Shipment No | Shipment No | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 5 | project_code | Project Code | Project Code | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 6 | item_id | Model | Model | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 7 | plant | Plant | Plant | 기본 | 추가 | Text | 80 | Center | ERP_Shipment_Performance_Info |
| 8 | Trans_Mode | Trans Mode | Trans Mode | 기본 | 추가 | Text | 100 | Center | ERP_Shipment_Performance_Info |
| 9 | operation_group | Operation Group | Operation Group | 기본 | 추가 | Text | 100 | Center | ERP_Shipment_Performance_Info |
| 10 | delivery_qty | Delivery_Qty | Delivery Qty | 기본 | 추가 | Num | 100 | Right | ERP_Shipment_Performance_Info |
| 11 | customer_code | Sold-To | Sold-To | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 12 | shipto_code | Ship-To | Ship-To | 기본 | 추가 | Text | 100 | Left | ERP_Shipment_Performance_Info |
| 13 | incoterms | Incoterms | Incoterms | 기본 | 추가 | Text | 80 | Center | ERP_Shipment_Performance_Info |
| 14 | from_scm_site_id | Plant Site | Plant Site | 기본 | 추가 | Text | 80 | Left | SCM Info |
| 15 | to_scm_site_id | Sales Site | Sales Site | 기본 | 추가 | Text | 140 | Left | SCM Info |
| 16 | bod_lead_time | BOD | BOD | 기본 | 추가 | Text | 80 | Right | SCM Info |
| 17 | plant_issue_date | Plant Isuue Date | Ex-Factory Date | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 18 | pol_atd_date | POL Date | POL Date(Departure) | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 19 | pod_ata_date | POD Date | POD Date(Arrive) | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 20 | f_dest_ata_date | F.Dest Date | F.Dest Date | 숨김 | 추가 | Date | 80 | Center | GTS Info |
| 21 | pod_eta_date | POD Date (ETA) | POD Date (ETA) | 숨김 | 추가 | Date | 80 | Center | GTS Info |
| 22 | f_dest_eta_date | F.Dest Date (ETA) | F.Dest Date (ETA) | 기본 | 추가 | Date | 80 | Center | GTS Info |
| 23 | f_dest_eta_date2 | 없음 | Incoterms       F.Dest Date(ETA) | 기본 | 없음 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 |
| 24 | NICK_NAME | 없음 | Nick Name | 기본 | 없음 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 |
| 25 | pod_atd_date | 없음 | POD Date (Departure) | 기본 | 없음 | 확인 필요 | 확인 필요 | 확인 필요 | 확인 필요 |

- 순서 1~22는 코드 추가 순서임. 23~25 위치는 메타 순서 확인 필요
- 코드 컬럼 22건 Merge 값 FPMerge.Restricted
- 헤더 행 2줄. 상위 헤더 병합 ERP_Shipment_Performance_Info 11열, SCM Info 3열, GTS Info 6열
- 헤더 스타일 ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red (Designer.cs:590~593)
- 메타 숨김 2건(f_dest_ata_date, pod_eta_date)은 코드에서 bVisible true 로 추가함

## 4. 시트 연결 규칙
- 시트 1개. 마스터-디테일 연결 없음
- 셀 클릭, 더블클릭 이벤트 배선 없음
