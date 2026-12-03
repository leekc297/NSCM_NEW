# SSP0046 — To-Be Fact Pack 요약

- page_key: `demand/shipment-request-ssp0046` · feature: demand · As-is Fact Pack 있음
- 파일 22 · 엔드포인트 호출 14 (미해결 0, 주석 속 5) · 이벤트 31 · 컴포넌트 사용 40 · 하드코딩 컬럼 18 · 메시지 42
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 사용 · 하드코딩 컬럼 정의 18건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.module.scss | component | 25 |
| features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | component | 241 |
| features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | component | 385 |
| features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | component | 1138 |
| features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestModals.tsx | component | 283 |
| features/demand/src/pages/shipment-request-ssp0046/index.ts | index | 2 |
| features/demand/src/pages/shipment-request-ssp0046/shipment-request.constants.ts | constants | 184 |
| features/demand/src/pages/shipment-request-ssp0046/shipment-request.types.ts | types | 74 |
| features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.module.scss | style | 75 |
| features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | page | 629 |
| features/demand/src/pages/shipment-request-ssp0046/useShipmentRequestStore.ts | store | 528 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.api.ts | api | 152 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.bohFrontFill.ts | util | 52 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.division.ts | util | 20 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.editLock.ts | util | 253 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.gridCombos.ts | util | 15 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.merge.ts | util | 194 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.recalc.ts | util | 141 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.save.ts | util | 140 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.searchCombos.ts | util | 103 |
| features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.validate.ts | util | 218 |
| features/demand/src/pages/shipment-request-ssp0046/__asis-mapping__.md | mapping | 164 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SCP0030/bodPopup//call-proc | hook | 1 | Y | BodItemRouteModal.tsx:105 |
| (useTabComboQueries) | hook | 3 | Y | ShipmentRequestForm.tsx:87 ShipmentRequestGrid.tsx:411 ShipmentRequestSsp0046.tsx:74 |
| (useTabLookupQueries) | hook | 1 | Y | ShipmentRequestForm.tsx:105 |
| SSP0046/Pack Biz//call-proc | hook | 1 | Y | ShipmentRequestSsp0046.tsx:116 |
| SSP0046/Cell Biz//call-proc | hook | 1 | Y | ShipmentRequestSsp0046.tsx:123 |
| SSP0046/spreadTitle//call-proc | hook | 2 | Y | ShipmentRequestSsp0046.tsx:136 ShipmentRequestSsp0046.tsx:143 |
| /admin/menu/SSP0046/column | http | 1 | Y | useShipmentRequestStore.ts:350 |
| /admin/menu/SSP0046/measure | http | 1 | Y | useShipmentRequestStore.ts:379 |
| SSP0046/titleSet/SEARCH/call-proc | http | 1 | Y | useShipmentRequestStore.ts:396 |
| /admin/menu/SSP0046/search-conditions | http | 1 | Y | useShipmentRequestStore.ts:505 |
| /SSP0046/Pack Biz\|Cell Biz/SAVE/call-proc | http | 1 | Y | shipment-request.api.ts:112 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| Button | onClick | handleSubmit | jsx | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 226 |
| Button | onClick | modalClose | jsx | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 233 |
| CustomDropdown | onChange | <arrow> onPick,String(picked??'').split(',').filter,String(picked??'').split,String | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 174 |
| SearchArea | onSearch | onSearch | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 191 |
| CustomDropdown | onChange | <arrow> String,confirmIfDirtyKey(tabDirtyKey(tabId),'search').then,confirmIfDirtyKey,tabDirtyKey,setDivision,onDivisionChange | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 210 |
| PeriodField | onChange | <arrow> set | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 244 |
| ProjectField | onChange | <arrow> set | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 255 |
| InputField | onFocus | <arrow>  | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 305 |
| InputField | onBlur | <arrow> setItemText,sc.itemIds.join | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 308 |
| InputField | onChange | <arrow> setItemText,set,v.split(',').map(s=>s.trim()).filter,v.split(',').map,v.split,s.trim | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 312 |
| Button | onClick | <arrow> setOpenItem | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 287 |
| CustomDropdown | onChange | <arrow> onBucketChange | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestForm.tsx | 373 |
| g | formatItem | formatHandler | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 662 |
| g | beginningEdit | beginningEditHandler | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 720 |
| g | pastingCell | beginningEditHandler | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 722 |
| g | cellEditEnded | cellEditEndedHandler | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 842 |
| g | pastedCell | pastedCellHandler | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 850 |
| g.hostElement | dblclick | dblclickHandler | addEventListener | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 895 |
| g | scrollPositionChanged | handleScrollInvalidate | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 899 |
| g | updatedLayout | applyHeaderHeight | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 967 |
| g | updatedLayout | applyDynVisibility | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 1015 |
| g | updatedLayout | applyFooterSum | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 1061 |
| f | filterApplied | onFilterApplied | addHandler | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 1105 |
| ColumnLayoutModal | onSave | <arrow> onSettingChanged,applyColumnLayout,settings.map,settings.filter,saveTitleSet({menuId:MENU_ID,sheetName:activeSheet,columnType:TITLESET_COLUMN_TYPE,rows:visible.map((s,i)=>({name:s.COLUMN_NAME,sortOrderNo:i+1,colWidth:s.COL_WIDTH,cellColor:s.CELL_COLOR,textColor:s.TEXT_COLOR,})),}).then,saveTitleSet | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestModals.tsx | 213 |
| MeasureSelectModal | onApply | <arrow> onSettingChanged,applyVisibleMeasures,staticMeasures.map,saveTitleSet({menuId:MENU_ID,sheetName:activeSheet,//Measure개인화—폭/색은대상이아니라미전달(빈값으로저장됨).columnType:TITLESET_MEASURE_TYPE,rows:selected.map((name,i)=>({name,sortOrderNo:i+1})),}).then,saveTitleSet,selected.map | jsx | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestModals.tsx | 259 |
| ShipmentRequestGrid | onPopupCellDblClick | handlePopupCellDblClick | jsx | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 531 |
| ShipmentRequestForm | onSearch | handleSearch | jsx | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 546 |
| ShipmentRequestForm | onDivisionChange | handleDivisionChange | jsx | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 547 |
| ShipmentRequestForm | onBucketChange | handleBucketChange | jsx | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 548 |
| ShipmentRequestModals | onClose | <arrow> ({PROJECT:setOpenProject,BOD:setOpenBod,ITEM:setOpenItem,COLUMN:setOpenColumnSetting,MEASURE:setOpenMeasureSelect,})[key] | jsx | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 601 |
| ShipmentRequestModals | onSettingChanged | handleSettingChanged | jsx | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 624 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 4 |
| FormItem | 4 |
| Button | 3 |
| CustomDropdown | 3 |
| DataGrid | 2 |
| MaterialByDivisionModal | 2 |
| TabItem | 2 |
| CustomDialog | 1 |
| ProgressIndicator | 1 |
| ResultArea | 1 |
| ControlConfirmIcon | 1 |
| SearchArea | 1 |
| PeriodField | 1 |
| ProjectField | 1 |
| InputField | 1 |
| FunctionSearchIcon | 1 |
| ProjectByDivisionModal | 1 |
| BodItemRouteModal | 1 |
| ColumnLayoutModal | 1 |
| MeasureSelectModal | 1 |
| IcMeasureSelect | 1 |
| ShipmentRequestGrid | 1 |
| MainTitle | 1 |
| ShipmentRequestForm | 1 |
| SubTitle | 1 |
| TabWrapper | 1 |
| ShipmentRequestModals | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| POPUP_COLUMNS | FROM_SITE_NAME | From Site | 150 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 60 |
| POPUP_COLUMNS | TO_SITE_NAME | To Site | 150 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 61 |
| POPUP_COLUMNS | ITEM_ID | Model | 130 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 62 |
| POPUP_COLUMNS | PRIORITY | Priority | 70 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 63 |
| POPUP_COLUMNS | INCOTERMS | Incoterms | 80 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 64 |
| POPUP_COLUMNS | TRANSPORT_MODE | Trans Mode | 90 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 65 |
| POPUP_COLUMNS | BOD_ITEM_VALID | BOD Item Valid | 90 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 66 |
| POPUP_COLUMNS | DAYS_MON | Mon | 45 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 67 |
| POPUP_COLUMNS | DAYS_TUE | Tue | 45 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 68 |
| POPUP_COLUMNS | DAYS_WED | Wed | 45 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 69 |
| POPUP_COLUMNS | DAYS_THU | Thu | 45 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 70 |
| POPUP_COLUMNS | DAYS_FRI | Fri | 45 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 71 |
| POPUP_COLUMNS | DAYS_SAT | Sat | 45 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 72 |
| POPUP_COLUMNS | DAYS_SUN | Sun | 45 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 73 |
| POPUP_COLUMNS | LEAD_TIME | L/T(Day) | 80 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 74 |
| POPUP_COLUMNS | FROM_YYYYMMDD | From | 100 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 75 |
| POPUP_COLUMNS | TO_YYYYMMDD | To | 100 | true |  |  | meta-shape | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 76 |
| mainDynamicColumns | m.binding | m.kind === 'D' ? m.leaf \|\| m.small \|\| 'SUM' : 'SUM' | 90 | true |  |  | object | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 456 |

## 7. 메시지 코드
| code | count |
|---|---|
| LBL00682 | 2 |
| LBL00683 | 2 |
| LBL00684 | 2 |
| LBL00112 | 2 |
| LBL00001 | 2 |
| LBL00044 | 1 |
| LBL00080 | 1 |
| LBL00011 | 1 |
| LBL00012 | 1 |
| LBL00618 | 1 |
| LBL00022 | 1 |
| LBL00710 | 1 |
| LBL00711 | 1 |
| LBL00764 | 1 |
| LBL00765 | 1 |
| MSG00097 | 1 |
| MSG00429 | 1 |
| MSG00113 | 1 |
| MSG00085 | 1 |
| MSG00227 | 1 |
| MSG00002 | 1 |
| MSG00004 | 1 |
| MSG00137 | 1 |
| MSG00703 | 1 |
| MSG00618 | 1 |
| MSG01075 | 1 |
| MSG01126 | 1 |
| MSG01196 | 1 |
| LBL00027 | 1 |
| LBL00669 | 1 |
| LBL00664 | 1 |
| LBL00674 | 1 |
| LBL00716 | 1 |
| LBL00627 | 1 |
| MSG00014 | 1 |
| LBL00310 | 2 |

## 8. 주석 속 As-is 참조
- 화면ID: DMF0045(40), SCP0030(18), DMF0046(15), SSP0046(14), SCM0002(8), DMF0047(8), DMF0021(7), DMF0003(5), SSP0045(4), SSP0014(2), COM0013(2), SYS0004(2), SCM0001(2), DMF0020(2), DMF0040(1), SCP0002(1)
- SP/PKG: P_CREATED_BY(8), P_DMF0045_GET_SPREAD_TITLE(5), P_DMF0045_GET_SHIPMENT_REQUEST(4), P_DIVISION_ID(3), P_DMF0045_SAVE_SHIPMENT_REQUEST(3), P_SCP0030_GET_BOD_POPUP(2), PKG_SSP0046(2), P_SHEET_NAME(2), P_PROJECT_CODE(2), P_ITEM_ID(2), P_TRANSPORT_MODE(2), PKG_SCP0030(1), PKG_SCM0002(1), P_SCM0002_GET_BODITEM_FOR_SUPPLY_POPUP(1), PKG_NSCM_UI_COM_MENU(1), PR_GET_SHEET_COLUMN_LIST(1), DM0003_GET_BUCKET_TYPE_CODE(1), P_SSP0046_GET_SHIPMENT_REQUEST(1), P_SSP0046_SAVE_SHIPMENT_REQUEST(1), P_SSP0046_GET_SPREAD_TITLE(1), PR_GET_PROC_INFO_LIST(1), DMF0045_GET_PLANT_SHIP_FROZEN(1), PKG_DMF0045(1), P_TEAM_ID(1), P_CUSTOMER(1), P_SCM_SITE_ID(1), P_PLANT_SITE_ID(1), P_FROM_YYYYMMDD(1), P_TO_YYYYMMDD(1), P_START_DT(1), P_END_DT(1), DMF0002_GET_TITLESET_POPUP(1), P_ACTIVE_FLAG(1), P_FROM_SITE(1), P_TO_SITE(1), P_INCOTERMS(1), P_FCST_TYPE(1), P_BOD_ID(1), P_MEASURE(1), P_YYYYMMDD(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | 롤백: BOD_SRC_MENU 를 MENU_ID 로 되돌리고, 하드코딩 POPUP_COLUMNS 를 admin 메타 fetch(popupColumns)로 | features/demand/src/pages/shipment-request-ssp0046/components/modals/BodItemRouteModal.tsx | 54 |
| code | 벗기면 원복: visibleColumns.map(c => ({ ...c, visible: true, display: true })). | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 240 |
| code | 개인화 색 (ColumnLayoutModal 저장값) — 정적 컬럼만 (동적 기간 컬럼은 위에서 return). | features/demand/src/pages/shipment-request-ssp0046/components/ShipmentRequestGrid.tsx | 616 |
| endpoint | mount 시 1회 admin 메타 fetch (동적 속성관리 baseline) + persist 된 이전 filters 무효화 + | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 184 |
| jsx | AS-IS FpSpread SheetView(spdMain 2시트) 등가 — Pack Biz / Cell Biz 시트 탭. 캡션 = 배포 SHEET_NAME 리터럴(다국어 키 없음). 탭 전환 = handleSheetChange(시트 스왑 + 편집추적 초기화). [ROLLBACK:dmf0045-tab-grid-remount-flicker · 2026-10-29] ────────────────────────────────── 종 | features/demand/src/pages/shipment-request-ssp0046/ShipmentRequestSsp0046.tsx | 564 |
| code | 저장된 컬럼 개인화(titleSet) 복원 — fetchStaticColumns 가 await 후 메타에 적용. | features/demand/src/pages/shipment-request-ssp0046/useShipmentRequestStore.ts | 120 |
| endpoint | master hook §2.3 "UI 생성의 동적 속성관리" — Column 동적 fetch (SHEET_COLUMNS, division 서버 필터). | features/demand/src/pages/shipment-request-ssp0046/useShipmentRequestStore.ts | 342 |
| endpoint | master hook §5 — Measure 동적 fetch (SHEET_MEASURE — Measure Select 팝업 대상) | features/demand/src/pages/shipment-request-ssp0046/useShipmentRequestStore.ts | 376 |
| endpoint | — useTabComboQueries(CMBO 경로)가 아니라 useTabLookupQueries(LOOKUP 경로)로 조회해야 한다. | features/demand/src/pages/shipment-request-ssp0046/utils/shipment-request.searchCombos.ts | 79 |

## 10. __asis-mapping__.md 상태
- 구현: 48
- 제외: 3
- 해당없음: 29
| design_id | summary | reason | status |
|---|---|---|---|
| D00-1-008 | §1 chkSum / UsrCheckBox | AS-IS layoutControlItem5 가 HiddenItems(designer.cs:161) → 화면 미노출 | 제외 |
| D00-1-010 | §1 clbDivision / LayoutControlItem | WinForms designer 레이아웃 아티팩트(clbDivision 는 Division 라벨/그룹 컨테이너) — TO-BE 무관 | 해당없음 |
| D00-1-014 | §1 components / System.ComponentModel.Container | WinForms designer 아티팩트(IContainer) — TO-BE 무관 | 해당없음 |
| D00-1-016 | §1 emptySpaceItem1 / EmptySpaceItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-017 | §1 emptySpaceItem12 / EmptySpaceItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-018 | §1 emptySpaceItem2 / EmptySpaceItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-019 | §1 emptySpaceItem3 / EmptySpaceItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-020 | §1 emptySpaceItem6 / EmptySpaceItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-021 | §1 emptySpaceItem8 / EmptySpaceItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-022 | §1 imageList1 / System.Windows.Forms.ImageList | WinForms designer 아티팩트(아이콘 리소스 컨테이너) — TO-BE 무관 | 해당없음 |
| D00-1-023 | §1 layoutControlGroup1 / LayoutControlGroup | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-024 | §1 layoutControlGroup2 / LayoutControlGroup | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-025 | §1 layoutControlItem1 / LayoutControlItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-026 | §1 layoutControlItem2 / LayoutControlItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-027 | §1 layoutControlItem3 / LayoutControlItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-028 | §1 layoutControlItem4 / LayoutControlItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-029 | §1 layoutControlItem5 / LayoutControlItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-030 | §1 layoutControlItem6 / LayoutControlItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-031 | §1 layoutControlItem7 / LayoutControlItem | WinForms designer 레이아웃 아티팩트 — TO-BE 무관 | 해당없음 |
| D00-1-032 | §1 lblBucket / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label(Form.tsx:265)로 흡수 | 해당없음 |
| D00-1-033 | §1 lblCustomer / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label 로 흡수 | 해당없음 |
| D00-1-034 | §1 lblItemType / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label 로 흡수 | 해당없음 |
| D00-1-035 | §1 lblModel / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label 로 흡수 | 해당없음 |
| D00-1-036 | §1 lblPlantSite / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label 로 흡수 | 해당없음 |
| D00-1-037 | §1 lblProject / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label 로 흡수 | 해당없음 |
| D00-1-038 | §1 lblSalesSite / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label 로 흡수 | 해당없음 |
| D00-1-039 | §1 lblTeam / LayoutControlItem | WinForms 레이아웃 라벨 아티팩트 — TO-BE 는 FormItem label 로 흡수 | 해당없음 |
| D00-1-041 | §1 spdMain_Sheet1 / SheetView | FpSpread 디자이너 SheetView 아티팩트 — TO-BE 는 단일 FlexGrid(spdMain=D00-1-040)로 흡수, 시트 2종은 activeSheet 상태(store) | 해당없음 |
| D00-1-045 | §1 usrLayoutControl1 / UsrLayoutControl | WinForms 레이아웃 컨테이너 아티팩트 — TO-BE 는 SearchArea/Grid layout(D00-1-044)으로 흡수 | 해당없음 |
| D00-1-046 | §1 usrLayoutControl2 / UsrLayoutControl | WinForms 레이아웃 컨테이너 아티팩트 — TO-BE 는 SearchArea/Grid layout 으로 흡수 | 해당없음 |
| D00-2-001 | §2 btnColumn / Click | AS-IS layoutControlItem2 가 HiddenItems + btnColumn.Visible=false(designer.cs:161,358) → 화면 미노출 | 제외 |
| D00-2-007 | §2 chkSum / CheckedChanged | AS-IS chkSum 미노출이라 토글 불가 → 미체크 거동 고정 | 제외 |

