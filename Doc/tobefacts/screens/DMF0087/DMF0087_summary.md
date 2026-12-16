# DMF0087 — To-Be Fact Pack 요약

- page_key: `demand/sales-price-scheme` · feature: demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 16 · 엔드포인트 호출 8 (미해결 0, 주석 속 1) · 이벤트 20 · 컴포넌트 사용 42 · 하드코딩 컬럼 1 · 메시지 23
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 1건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/demand/src/pages/sales-price-scheme/components/modals/ProjectInputModal.module.scss | component | 23 |
| features/demand/src/pages/sales-price-scheme/components/modals/ProjectInputModal.tsx | component | 147 |
| features/demand/src/pages/sales-price-scheme/components/modals/SalesPriceSchemeVersionModal.module.scss | component | 23 |
| features/demand/src/pages/sales-price-scheme/components/modals/SalesPriceSchemeVersionModal.tsx | component | 146 |
| features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeForm.tsx | component | 165 |
| features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeGrid.module.scss | component | 7 |
| features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeGrid.tsx | component | 111 |
| features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeModals.tsx | component | 113 |
| features/demand/src/pages/sales-price-scheme/hooks/useProjectInput.ts | hook | 98 |
| features/demand/src/pages/sales-price-scheme/hooks/useSalesPriceSchemeSave.ts | hook | 111 |
| features/demand/src/pages/sales-price-scheme/index.ts | index | 2 |
| features/demand/src/pages/sales-price-scheme/sales-price-scheme.constants.ts | constants | 173 |
| features/demand/src/pages/sales-price-scheme/sales-price-scheme.types.ts | types | 62 |
| features/demand/src/pages/sales-price-scheme/SalesPriceScheme.tsx | page | 279 |
| features/demand/src/pages/sales-price-scheme/useSalesPriceSchemeStore.ts | store | 178 |
| features/demand/src/pages/sales-price-scheme/utils/sales-price-scheme.util.ts | util | 147 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| DMF0087/version//call-proc | hook | 2 | Y | SalesPriceSchemeVersionModal.tsx:35 SalesPriceScheme.tsx:95 |
| (useTabComboQueries) | hook | 2 | Y | SalesPriceSchemeForm.tsx:26 SalesPriceScheme.tsx:84 |
| /DMF0087/main/SAVE/call-proc | http | 1 | Y | useSalesPriceSchemeSave.ts:31 |
| DMF0087/main//call-proc | hook | 1 | Y | SalesPriceScheme.tsx:109 |
| /admin/menu/DMF0087/column | http | 1 | Y | useSalesPriceSchemeStore.ts:112 |
| /admin/menu/DMF0087/search-conditions | http | 1 | Y | useSalesPriceSchemeStore.ts:155 |

## 3. procedures.d.ts 등재 시트
| sheet | request_keys | response_cursors | sp_hints |
|---|---|---|---|
| main | divisionId versionNo deptId endCustomer projectCode itemId aplCel scmSiteId incoterms fcstType currency domExp bsPrc prcIcr ampcShrAmt sw metalItpr dutyItpr whCst dtbnCst etcCst etcRsn camrDty1 camrDty2 camrDty3 camrDty4 camrDty5 camrDty6 camrDty7 camrDty8 camrDty9 camrDty10 | o_rc1 | PKG_DMF0087 P_DMF0087_GET_SCMA P_DMF0087_SAVE_SCMA P_DMF0087_GET_VERSION DMF0002_GET_TITLESET_POPUP |
| version | divisionId | o_rc1 | PKG_DMF0087 P_DMF0087_GET_SCMA P_DMF0087_SAVE_SCMA P_DMF0087_GET_VERSION DMF0002_GET_TITLESET_POPUP |
| titleSet | programId sheetName columnType divisionId | o_rc1 | PKG_DMF0087 P_DMF0087_GET_SCMA P_DMF0087_SAVE_SCMA P_DMF0087_GET_VERSION DMF0002_GET_TITLESET_POPUP |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| InputField | onChange | <arrow> setValues | jsx | features/demand/src/pages/sales-price-scheme/components/modals/ProjectInputModal.tsx | 115 |
| Button | onClick | modalClose | jsx | features/demand/src/pages/sales-price-scheme/components/modals/ProjectInputModal.tsx | 130 |
| Button | onClick | handleApply | jsx | features/demand/src/pages/sales-price-scheme/components/modals/ProjectInputModal.tsx | 139 |
| Button | onClick | modalClose | jsx | features/demand/src/pages/sales-price-scheme/components/modals/SalesPriceSchemeVersionModal.tsx | 129 |
| Button | onClick | handleOk | jsx | features/demand/src/pages/sales-price-scheme/components/modals/SalesPriceSchemeVersionModal.tsx | 138 |
| CustomDropdown | onChange | <arrow> onPick,String(picked??'').split(',').filter,String(picked??'').split,String | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeForm.tsx | 67 |
| SearchArea | onSearch | onSearch | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeForm.tsx | 84 |
| CustomDropdown | onChange | <arrow> setSearchParams,String | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeForm.tsx | 97 |
| VersionField | onOpenPopup | onOpenVersion | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeForm.tsx | 115 |
| ProjectField | onChange | <arrow> setSearchParams | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeForm.tsx | 131 |
| InputField | onChange | <arrow> setSearchParams | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeForm.tsx | 148 |
| g | formatItem | formatHandler | addHandler | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeGrid.tsx | 78 |
| g | cellEditEnded | recalcAt | addHandler | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeGrid.tsx | 79 |
| g | pastedCell | recalcAt | addHandler | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeGrid.tsx | 80 |
| ColumnLayoutModal | onSave | <arrow> settings.filter,saveTitleSet({menuId:MENU_ID,sheetName:SHEETS.MAIN,columnType:TITLESET_COLUMN_TYPE,rows:visible.map((s,i)=>({name:s.COLUMN_NAME,sortOrderNo:i+1,colWidth:s.COL_WIDTH,cellColor:s.CELL_COLOR,textColor:s.TEXT_COLOR,})),}).then,saveTitleSet,visible.map,showAlert,t | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeModals.tsx | 74 |
| ProjectInputModal | onApply | projectInput.onApply | jsx | features/demand/src/pages/sales-price-scheme/components/SalesPriceSchemeModals.tsx | 108 |
| SalesPriceSchemeForm | onSearch | handleSearch | jsx | features/demand/src/pages/sales-price-scheme/SalesPriceScheme.tsx | 214 |
| SalesPriceSchemeForm | onOpenVersion | <arrow> setOpenVersion | jsx | features/demand/src/pages/sales-price-scheme/SalesPriceScheme.tsx | 214 |
| SalesPriceSchemeModals | onColumnSettingSaved | <arrow> clearGrid,queryClient.invalidateQueries,fetchGridLayout | jsx | features/demand/src/pages/sales-price-scheme/SalesPriceScheme.tsx | 266 |
| SalesPriceSchemeModals | onVersionSelected | <arrow> setSearchParams | jsx | features/demand/src/pages/sales-price-scheme/SalesPriceScheme.tsx | 271 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 7 |
| FormItem | 5 |
| Button | 4 |
| InputField | 3 |
| CustomDialog | 2 |
| ControlConfirmIcon | 2 |
| ProgressIndicator | 2 |
| DataGrid | 2 |
| CustomDropdown | 2 |
| ResultArea | 1 |
| SearchArea | 1 |
| VersionField | 1 |
| ProjectField | 1 |
| ColumnLayoutModal | 1 |
| SalesPriceSchemeVersionModal | 1 |
| ProjectInputModal | 1 |
| MainTitle | 1 |
| SalesPriceSchemeForm | 1 |
| SubTitle | 1 |
| IcGridColumnSetup | 1 |
| SalesPriceSchemeGrid | 1 |
| SalesPriceSchemeModals | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| columns | c.key | label | c.width | true |  |  | meta-map | features/demand/src/pages/sales-price-scheme/components/modals/SalesPriceSchemeVersionModal.tsx | 53 |

## 7. 메시지 코드
| code | count |
|---|---|
| LBL00674 | 1 |
| LBL00606 | 3 |
| LBL00112 | 1 |
| LBL00001 | 1 |
| LBL00044 | 1 |
| LBL00080 | 1 |
| LBL00618 | 1 |
| LBL01340 | 1 |
| MSG00001 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00097 | 1 |
| MSG00137 | 1 |
| MSG01082 | 1 |
| MSG01520 | 1 |
| LBL01373 | 1 |
| LBL01218 | 1 |
| LBL00617 | 1 |
| LBL00605 | 2 |

## 8. 주석 속 As-is 참조
- 화면ID: DMF0087(4), DMF0086(1)
- SP/PKG: PKG_DMF0087(5), P_DMF0087_SAVE_SCMA(3), P_DMF0087_GET_VERSION(2), P_DMF0087_GET_SCMA(2), P_DMF0087_CUTOFF_SCMA(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | main / SAVE 직접 호출 — 저장 인자가 CLOB 이라 공용 useProcMutation({ data: rows })로는 값이 실리지 않는다 | features/demand/src/pages/sales-price-scheme/hooks/useSalesPriceSchemeSave.ts | 26 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

