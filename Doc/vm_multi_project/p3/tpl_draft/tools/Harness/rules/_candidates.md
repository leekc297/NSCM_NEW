# 룰 보완 후보 — 2026-10-19 (gap 122화면, 3화면 이상 반복만)

아래는 GAP 에서 MISSING/UNMAPPED 로 반복되는 As-is 요소다. 각 행은 "표준 매핑을 정하면 map_* 에, 의도된 차이면 allowed_gaps 에" 한 줄로 끝난다. 결정 후 `_candidates.csv` 의 해당 행을 대상 CSV 로 옮기면 생성기·검사기가 함께 바뀐다.

## 1. 컨트롤 타입 (map_control.csv 보강 또는 allowed_gaps control_type)

| As-is 타입 | 화면 수 | 건수 | 예 |
|---|---:|---:|---|

## 2. 컨트롤 이름 패턴 (map_field.csv 카탈로그 배정 또는 map_button.csv)

| 이름(숫자 제거) | 타입 | 화면 수 | 예 |
|---|---|---:|---|
| usrButton | UsrButton | 28 | {{screen.DMF0020}} {{screen.DMF0022}} {{screen.SCP0009}} {{screen.SCP0010}} {{screen.SCP0011}} |
| txtRequestor | TextBox/UsrTextBox/UsrMultiLineEditor | 7 | {{screen.SSP0003}} {{screen.SSP0015}} {{screen.SSP0022}} {{screen.SSP0026}} {{screen.SSP0200}} |
| clbLine | UsrCheckedList/UsrCheckedList2 | 6 | {{screen.SCP0002}} {{screen.SCP0020}} {{screen.SCP0024}} {{screen.SCP0049}} {{screen.SCP0108}} |
| cboCellQty | UsrCheckBox | 5 | {{screen.DMF0003}} {{screen.DMF0021}} {{screen.DMF0022}} {{screen.DMF0035}} {{screen.DMF0048}} |
| clbOperation | UsrCheckedList/UsrCheckedList2 | 5 | {{screen.SCP0002}} {{screen.SCP0049}} {{screen.SCP0080}} {{screen.SCP0108}} {{screen.SCP0121}} |
| btnW | UsrButton | 5 | {{screen.SCP0009}} {{screen.SCP0010}} {{screen.SCP0013}} {{screen.SCP0024}} {{screen.SCP0025}} |
| btnItem_Id | UsrButton | 5 | {{screen.SCP0009}} {{screen.SCP0010}} {{screen.SCP0018}} {{screen.SCP0025}} {{screen.SSP0045}} |
| txtItem_Id | UsrMultiLineEditor | 5 | {{screen.SCP0009}} {{screen.SCP0025}} {{screen.SCP0085}} {{screen.SCP0101}} {{screen.SSP0045}} |
| cboPlanType | UsrCombo | 5 | {{screen.SCP0009}} {{screen.SCP0011}} {{screen.SCP0013}} {{screen.SCP0095}} {{screen.SCP0111}} |
| txtSearch | UsrTextBox | 5 | SYS0003 SYS0007 SYS0014 SYS0015 SYS0016 |
| txtVersion | UsrMultiLineEditor | 4 | {{screen.DMF0022}} {{screen.DMF0035}} {{screen.DMF0053}} {{screen.DMF0068}} |
| cboQTY | UsrCombo | 4 | {{screen.DMF0022}} {{screen.DMF0035}} {{screen.DMF0040}} {{screen.DMF0053}} |
| btnButtonList | UsrButtonList | 4 | SCM0002 {{screen.SCP0104}} SYS0013 SYS0017 |
| cboStatus | UsrComboBox/UsrCombo | 4 | {{screen.SCP0006}} {{screen.SSP0200}} {{screen.SSP0201}} {{screen.SSP0202}} |
| clbElecType | UsrCheckedList | 4 | {{screen.SCP0009}} {{screen.SCP0010}} {{screen.SCP0018}} {{screen.SCP0025}} |
| btnWLast | UsrButton | 4 | {{screen.SCP0010}} {{screen.SCP0013}} {{screen.SCP0024}} {{screen.SCP0025}} |
| cboStage | UsrComboBox | 4 | {{screen.SCP0127}} {{screen.SCP0128}} {{screen.SCP0129}} {{screen.SCP0133}} |
| cboChangeType | UsrCombo | 4 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0201}} {{screen.SSP0202}} |
| txtTitle | TextBox | 4 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0201}} {{screen.SSP0202}} |
| txtRequestDeptName | TextBox | 4 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0201}} {{screen.SSP0202}} |
| txtApproval | TextBox | 4 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0201}} {{screen.SSP0202}} |
| txtReasonDetail | TextBox | 4 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0201}} {{screen.SSP0202}} |
| btnRequestor | UsrButton | 4 | {{screen.SSP0015}} {{screen.SSP0022}} {{screen.SSP0026}} {{screen.SSP0060}} |
| clbDivision_ID | UsrCombo | 4 | {{screen.SSP0022}} {{screen.SSP0060}} {{screen.SSP0200}} {{screen.SSP0201}} |
| cboQty | UsrCheckBox | 3 | {{screen.DMF0003}} {{screen.DMF0042}} {{screen.DMF0082}} |
| chkDetail | UsrCheckBox | 3 | {{screen.DMF0004}} {{screen.DMF0005}} {{screen.SCP0101}} |
| clbDivisions | UsrCombo | 3 | {{screen.DMF0006}} {{screen.DMF0007}} {{screen.DMF0020}} |
| clbScmSite | UsrCheckedList | 3 | {{screen.DMF0013}} {{screen.DMF0014}} {{screen.DMF0074}} |
| btmItem | UsrButton | 3 | {{screen.DMF0013}} {{screen.DMF0014}} {{screen.DMF0074}} |
| InternalYN | UsrCheckBox | 3 | {{screen.DMF0021}} {{screen.DMF0022}} {{screen.DMF0048}} |
| btnVersion | UsrButton | 3 | {{screen.DMF0022}} {{screen.DMF0035}} {{screen.DMF0053}} |
| btnSPVer | UsrButton | 3 | {{screen.DMF0044}} {{screen.DMF0049}} {{screen.DMF0068}} |
| clbBuilding | UsrCheckedList/UsrCheckedList2 | 3 | {{screen.SCP0002}} {{screen.SCP0049}} {{screen.SCP0121}} |
| clbTransMode | UsrCheckedList | 3 | {{screen.SCP0005}} {{screen.SCP0028}} {{screen.SCP0030}} |
| btnUnfix | UsrButton | 3 | {{screen.SCP0009}} {{screen.SCP0010}} {{screen.SCP0013}} |
| btnFix | UsrButton | 3 | {{screen.SCP0009}} {{screen.SCP0010}} {{screen.SCP0013}} |
| cboPlanSeq | UsrCombo | 3 | {{screen.SCP0009}} {{screen.SCP0011}} {{screen.SCP0013}} |
| cboElectrode | UsrCheckedList | 3 | {{screen.SCP0011}} {{screen.SCP0013}} {{screen.SCP0024}} |
| formDown | UsrButton | 3 | {{screen.SCP0049}} {{screen.SSP0022}} {{screen.SSP0026}} |
| btnReject | SimpleButton | 3 | {{screen.SSP0003}} {{screen.SSP0202}} SYS0012 |
| btnApproval | SimpleButton | 3 | {{screen.SSP0003}} {{screen.SSP0202}} SYS0012 |
| txtRequest | UsrMultiLineEditor | 3 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0201}} |
| txtRequestNo | TextBox | 3 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0201}} |
| txtAppDeptName | TextBox | 3 | {{screen.SSP0003}} {{screen.SSP0200}} {{screen.SSP0202}} |
| txtLotID | UsrMultiLineEditor | 3 | {{screen.SSP0015}} {{screen.SSP0022}} {{screen.SSP0026}} |

## 3. 이벤트 (map_event.csv 또는 allowed_gaps event)

| 타깃.이벤트 | 화면 수 | 예 |
|---|---:|---|
| layoutControlItem.Click | 3 | {{screen.DMF0021}} {{screen.DMF0042}} {{screen.DMF0048}} |

## 4. SP 계열 (allowed_gaps endpoint — 공통 SP 는 콤보/메타/권한으로 대체되는 것이 보통)

| SP 패턴 | 화면 수 | 예 SP |
|---|---:|---|
| [statement] | 6 | [statement] |
| SCM_{{screenPrefix.SSP}}_ANL_SHIP_ERP_ERROR_CONFIRM | 6 | SCM_{{screenPrefix.SSP}}_ANL_SHIP_ERP_ERROR_CONFIRM |
| *_GET_SHEET_CALENDAR_3SPAN | 5 | {{screen.SCP0009}}_GET_SHEET_CALENDAR_3SPAN |
| SCM_{{screenPrefix.SSP}}_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM | 5 | SCM_{{screenPrefix.SSP}}_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM |
| PR_GET_DAY_RANGE | 4 | PR_GET_DAY_RANGE |
| *_GET_QTY_TYPE_CODE | 4 | {{screen.DMF0003}}_GET_QTY_TYPE_CODE |
| *_GET_{{screenPrefix.SCP}}_DAILY_PLAN_PERIOD | 4 | SCM0001_GET_{{screenPrefix.SCP}}_DAILY_PLAN_PERIOD |
| PR_{{screenPrefix.SSP}}_ANL_SHIP_CONFIRM_CHG_BATCH | 4 | PR_{{screenPrefix.SSP}}_ANL_SHIP_CONFIRM_CHG_BATCH |
| *_GET_SALES_SITE_CUSTOMER_DATA | 3 | {{screen.DMF0004}}_GET_SALES_SITE_CUSTOMER_DATA DM0004_GET_SALES_SITE_CUSTOMER_DATA |
| *_GET_LAST_PLAN_VERSION | 3 | {{screen.SCP0011}}_GET_LAST_PLAN_VERSION |
| *_GET_SHEET_CALENDAR_3SPAN_ISO | 3 | {{screen.SCP0009}}_GET_SHEET_CALENDAR_3SPAN_ISO |
| *_GET_LOOKUP_MASTER_DETAIL | 3 | SCM0003_GET_LOOKUP_MASTER_DETAIL {{screen.SCP0120}}_GET_LOOKUP_MASTER_DETAIL |
| *_GET_{{screenPrefix.SSP}}_PLAN_PROCESSING_CHECK | 3 | {{screen.SSP0003}}_GET_{{screenPrefix.SSP}}_PLAN_PROCESSING_CHECK |
| *_GET_ERP_SO_NO_CNT | 3 | {{screen.SSP0021}}_GET_ERP_SO_NO_CNT {{screen.SSP0060}}_GET_ERP_SO_NO_CNT {{screen.SSP0201}}_GET_ERP_SO_NO_CNT |
| *_GET_SHIPMENT_STATUS | 3 | {{screen.SSP0021}}_GET_SHIPMENT_STATUS {{screen.SSP0060}}_GET_SHIPMENT_STATUS {{screen.SSP0201}}_GET_SHIPMENT_STATUS |
| UP_FX_GetGroupInfoList | 3 | UP_FX_GetGroupInfoList |

## 5. 공통 SP 단건 (여러 화면이 같은 SP 를 호출 — 공통 콤보/권한 후보)

| SP | 화면 수 |
|---|---:|
| [statement] | 6 |
| SCM_{{screenPrefix.SSP}}_ANL_SHIP_ERP_ERROR_CONFIRM | 6 |
| {{screen.SCP0009}}_GET_SHEET_CALENDAR_3SPAN | 5 |
| SCM_{{screenPrefix.SSP}}_DELETE_SHIPMENT_REQUEST_DRAFTING_BY_CONFIRM | 5 |
| PR_GET_DAY_RANGE | 4 |
| {{screen.DMF0003}}_GET_QTY_TYPE_CODE | 4 |
| SCM0001_GET_{{screenPrefix.SCP}}_DAILY_PLAN_PERIOD | 4 |
| PR_{{screenPrefix.SSP}}_ANL_SHIP_CONFIRM_CHG_BATCH | 4 |
| {{screen.SCP0011}}_GET_LAST_PLAN_VERSION | 3 |
| {{screen.SCP0009}}_GET_SHEET_CALENDAR_3SPAN_ISO | 3 |
| {{screen.SSP0003}}_GET_{{screenPrefix.SSP}}_PLAN_PROCESSING_CHECK | 3 |
| UP_FX_GetGroupInfoList | 3 |
