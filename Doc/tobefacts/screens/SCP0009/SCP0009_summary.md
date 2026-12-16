# SCP0009 — To-Be Fact Pack 요약

- page_key: `supply/shipment-plan-fg` · feature: supply · As-is Fact Pack 있음
- 파일 23 · 엔드포인트 호출 17 (미해결 1, 주석 속 0) · 이벤트 36 · 컴포넌트 사용 44 · 하드코딩 컬럼 12 · 메시지 55
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 12건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/supply/src/pages/shipment-plan-fg/components/modals/FixReasonModal.tsx | component | 79 |
| features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | component | 510 |
| features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | component | 564 |
| features/supply/src/pages/shipment-plan-fg/index.ts | index | 2 |
| features/supply/src/pages/shipment-plan-fg/shipment-plan-fg.columns.ts | other | 77 |
| features/supply/src/pages/shipment-plan-fg/shipment-plan-fg.constants.ts | constants | 184 |
| features/supply/src/pages/shipment-plan-fg/shipment-plan-fg.types.ts | types | 63 |
| features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | page | 782 |
| features/supply/src/pages/shipment-plan-fg/useShipmentPlanFgStore.ts | store | 262 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.buildColumns.test.ts | test | 36 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.buildColumns.ts | util | 44 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.drilldown.test.ts | test | 56 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.drilldown.ts | util | 34 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.editLock.test.ts | test | 229 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.editLock.ts | util | 195 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.test.ts | test | 158 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.ts | util | 153 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.headerMerge.ts | util | 57 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.insert.test.ts | test | 124 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.insert.ts | util | 243 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.save.test.ts | test | 60 |
| features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.save.ts | util | 152 |
| features/supply/src/pages/shipment-plan-fg/__asis-mapping__.md | mapping | 496 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 9 | Y | ShipmentPlanFgForm.tsx:61 ShipmentPlanFgForm.tsx:71 ShipmentPlanFgForm.tsx:80 ShipmentPlanFgForm.tsx:88 ShipmentPlanFgForm.tsx:102 ShipmentPlanFgForm.tsx:106 |
| SCP0009/main//call-proc | hook | 1 | Y | ShipmentPlanFg.tsx:97 |
| SCP0009/calendar//call-proc | hook | 1 | Y | ShipmentPlanFg.tsx:104 |
| {?args.path} | http | 1 | N | ShipmentPlanFg.tsx:206 |
| /SCP0009/saveYn/SEARCH/call-proc | http | 1 | Y | ShipmentPlanFg.tsx:216 |
| /SCP0009/main/RTF_EXECUTION/call-proc | http | 1 | Y | ShipmentPlanFg.tsx:387 |
| /admin/menu/SCP0009/column | http | 1 | Y | useShipmentPlanFgStore.ts:186 |
| /admin/menu/SCP0009/measure | http | 1 | Y | useShipmentPlanFgStore.ts:208 |
| /admin/menu/SCP0009/search-conditions | http | 1 | Y | useShipmentPlanFgStore.ts:239 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| InputField | onChange | <arrow> setReason,e.target.value.replace(/\^/g,'').slice,e.target.value.replace | jsx | features/supply/src/pages/shipment-plan-fg/components/modals/FixReasonModal.tsx | 55 |
| Button | onClick | onClose | jsx | features/supply/src/pages/shipment-plan-fg/components/modals/FixReasonModal.tsx | 63 |
| Button | onClick | <arrow> onConfirm | jsx | features/supply/src/pages/shipment-plan-fg/components/modals/FixReasonModal.tsx | 71 |
| CustomDropdown | onChange | <arrow> onPick,String(picked??'').split(',').filter,String(picked??'').split,String,v.toUpperCase | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 293 |
| CustomDropdown | onChange | <arrow> onPick,String | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 322 |
| SearchArea | onSearch | onSearch | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 333 |
| CustomDropdown | onChange | <arrow> confirmIfDirtyKey(tabDirtyKey(tabId),'search').then,confirmIfDirtyKey,tabDirtyKey,set,String,clearFilters | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 351 |
| InputField | onChange | <arrow> set | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 414 |
| Button | onClick | onProjectSearch | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 410 |
| InputField | onChange | <arrow> set | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 441 |
| Button | onClick | onItemSearch | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 437 |
| PlanVersionCascade | onChange | <arrow> set,getDayRange,dayjs | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 470 |
| PeriodRangePicker | onChange | <arrow> set | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgForm.tsx | 495 |
| g | beginningEdit | beginningEditHandler | addHandler | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 308 |
| g | pastingCell | pastingCellHandler | addHandler | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 318 |
| g | cellEditEnded | cellEditEndedHandler | addHandler | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 339 |
| g | pastedCell | cellEditEndedHandler | addHandler | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 340 |
| g | formatItem | formatItemHandler | addHandler | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 403 |
| g | updatedLayout | applyDrill | addHandler | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 454 |
| g.hostElement | dblclick | dblClickHandler | addEventListener | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 470 |
| g.hostElement | click | clickHandler | addEventListener | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 484 |
| g | updatedLayout | applyHeaderHeight | addHandler | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 539 |
| DataGrid | gotFocus | onFocus | jsx | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 560 |
| ShipmentPlanFgForm | onSearch | handleSearch | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 612 |
| ShipmentPlanFgForm | onChangeBucketType | handleChangeBucketType | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 613 |
| ShipmentPlanFgForm | onItemSearch | <arrow> setOpenItem | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 614 |
| ShipmentPlanFgForm | onProjectSearch | <arrow> setOpenProject | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 615 |
| Checkbox | onChange | <arrow> set | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 657 |
| ShipmentPlanFgGrid | onFocus | <arrow>  | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 686 |
| ShipmentPlanFgGrid | onBodCellClick | handleBodCellClick | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 687 |
| BodMasterModal | onSelect | handleBodSelect | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 706 |
| FixReasonModal | onClose | <arrow> setOpenFixReason | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 727 |
| FixReasonModal | onConfirm | handleFixReasonConfirm | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 727 |
| NewPlanModal | onSaved | handleNewPlanSaved | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 733 |
| ColumnLayoutModal | onSave | handleSaveColumnLayout | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 745 |
| MeasureSelectModal | onApply | <arrow> applyVisibleMeasures,staticMeasures.map,saveTitleSet({menuId:MENU_ID,sheetName:MEASURE_SHEET_NAME,columnType:TITLESET_MEASURE_TYPE,rows:selected.map((name,i)=>({name,sortOrderNo:i+1})),}).then,saveTitleSet,selected.map,setToast | jsx | features/supply/src/pages/shipment-plan-fg/ShipmentPlanFg.tsx | 760 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 7 |
| FormItem | 5 |
| Button | 4 |
| InputField | 3 |
| CustomDropdown | 3 |
| FunctionSearchIcon | 2 |
| CustomDialog | 1 |
| Stack | 1 |
| SearchArea | 1 |
| PlanVersionCascade | 1 |
| PeriodRangePicker | 1 |
| DataGrid | 1 |
| MainTitle | 1 |
| ShipmentPlanFgForm | 1 |
| SubTitle | 1 |
| IcGridColumnSetup | 1 |
| IcMeasureSelect | 1 |
| Checkbox | 1 |
| ShipmentPlanFgGrid | 1 |
| BodMasterModal | 1 |
| MaterialByDivisionModal | 1 |
| ProjectByDivisionModal | 1 |
| FixReasonModal | 1 |
| NewPlanModal | 1 |
| ColumnLayoutModal | 1 |
| MeasureSelectModal | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| toLeafConfig | l.binding | l.header | 90 | l.visible |  |  | object | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 182 |
| leaf | m.binding | m.kind === 'D' ? m.leaf : 'SUM' |  | isDynVisible(m.kind) |  |  | object | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 208 |
| dynCols | c.binding ?? '' |  |  | c.visible |  |  | object | features/supply/src/pages/shipment-plan-fg/components/ShipmentPlanFgGrid.tsx | 466 |
| admin | colNm | colNm |  | display |  |  | meta-map | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.buildColumns.test.ts | 9 |
| buildColumns | c.key | c.header | c.width ?? 100 | c.visible !== false |  |  | meta-map | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.buildColumns.ts | 31 |
| col | DIVISION_ID:DIVISION_ID,END_CUSTOMER:END_CUSTOMER |  |  | visible |  |  | object | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.drilldown.test.ts | 5 |
| columns | MEASURE |  |  | true |  |  | object | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.test.ts | 38 |
| columns | W_20260209 |  |  | true |  |  | object | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.test.ts | 39 |
| columns | D_20260209 |  |  | true |  |  | object | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.test.ts | 40 |
| columns | D_20260210 |  |  | true |  |  | object | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.test.ts | 41 |
| columns | W_20260216 |  |  | true |  |  | object | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.test.ts | 42 |
| columns | D_20260216 |  |  | false |  |  | object | features/supply/src/pages/shipment-plan-fg/utils/shipment-plan-fg.fix.test.ts | 43 |

## 7. 메시지 코드
| code | count |
|---|---|
| MSG00013 | 1 |
| MSG00096 | 1 |
| MSG01196 | 1 |
| MSG01153 | 1 |
| MSG01059 | 1 |
| MSG01078 | 1 |
| MSG01046 | 1 |
| MSG00683 | 1 |
| MSG01273 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00225 | 1 |
| MSG00165 | 1 |
| MSG01488 | 1 |
| MSG01187 | 1 |
| MSG01135 | 1 |
| MSG00004 | 1 |
| MSG01243 | 1 |
| MSG01075 | 1 |
| MSG01104 | 1 |
| MSG01126 | 1 |
| MSG00001 | 1 |
| MSG00428 | 1 |
| MSG01271 | 1 |
| MSG00672 | 1 |
| MSG00033 | 1 |
| MSG01508 | 1 |
| MSG01509 | 1 |
| LBL00112 | 1 |
| LBL00001 | 1 |
| LBL00027 | 1 |
| LBL00039 | 1 |
| LBL01220 | 1 |
| LBL00040 | 1 |
| LBL00041 | 1 |
| LBL00013 | 1 |
| LBL00022 | 1 |
| LBL00023 | 1 |
| LBL00044 | 1 |
| LBL00038 | 1 |
| LBL00012 | 1 |
| LBL00618 | 1 |
| LBL00710 | 1 |
| LBL00632 | 1 |
| LBL00687 | 1 |
| LBL00309 | 1 |
| LBL00310 | 1 |
| LBL00764 | 1 |
| LBL00765 | 1 |
| LBL00771 | 1 |
| LBL00772 | 1 |
| LBL00627 | 1 |
| LBL00674 | 1 |
| LBL00716 | 1 |
| LBL00111 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SCP0009(10), SCP0013(3), SCP0031(1), SCP0010(1), SCP0025(1), SCM0002(1), SCP0134(1)
- SP/PKG: PKG_SCP0009(9), P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY(5), P_SCP0009_GET_SHEET_CALENDAR_3SPAN(4), P_SCP0009_GET_SHIPMENT_PLAN_FG(3), PKG_COM0000(3), P_BUCKET(3), P_CHK_ALL(2), PKG_SCP0013(2), P_SCP0013_GET_PLAN_SAVE_YN(2), P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET(2), P_ACTIVE_FLAG(2), P_FIX_REASON(1), P_SCP0009_GET_SHIP_PLAN_FG_TITLE_PARAL(1), P_SCP0013_SAVE_YN_GET(1), SCM0001_GET_SCP_DAILY_PLAN_PERIOD(1), P_SCP0009(1), P_SCP0009_FIX_SAVE(1), SCM0001_GET_SCP_DAY_PERIOD(1), P_SCP0009_EXE_RTF(1), P_SCP0009_EXE_RTF_SIMULATION(1), P_ITEM_ID(1), FN_GET_ITEM_LIKE_CONDITION(1), P_TO_PERIOD(1), P_SHEET_NAME(1), P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY_JSON(1), P_SCP0009_SAVE_ANL_SHIP_FG_FIX_DATASET_JSON(1), P_ELECTRODE_TYPE(1), P_YYYYMMDD(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
(없음)

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

