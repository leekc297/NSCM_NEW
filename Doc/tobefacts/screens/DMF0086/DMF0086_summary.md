# DMF0086 — To-Be Fact Pack 요약

- page_key: `demand/ampc` · feature: demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 17 · 엔드포인트 호출 10 (미해결 0, 주석 속 1) · 이벤트 22 · 컴포넌트 사용 30 · 하드코딩 컬럼 2 · 메시지 23
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 사용 · 하드코딩 컬럼 정의 2건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/demand/src/pages/ampc/ampc.constants.ts | constants | 135 |
| features/demand/src/pages/ampc/Ampc.tsx | page | 285 |
| features/demand/src/pages/ampc/ampc.types.ts | types | 67 |
| features/demand/src/pages/ampc/components/AmpcForm.tsx | component | 200 |
| features/demand/src/pages/ampc/components/AmpcGrid.module.scss | component | 33 |
| features/demand/src/pages/ampc/components/AmpcGrid.tsx | component | 228 |
| features/demand/src/pages/ampc/components/AmpcModals.tsx | component | 96 |
| features/demand/src/pages/ampc/components/modals/AmpcVersionModal.module.scss | component | 23 |
| features/demand/src/pages/ampc/components/modals/AmpcVersionModal.tsx | component | 146 |
| features/demand/src/pages/ampc/hooks/useAmpcSave.ts | hook | 87 |
| features/demand/src/pages/ampc/index.ts | index | 2 |
| features/demand/src/pages/ampc/useAmpcStore.ts | store | 230 |
| features/demand/src/pages/ampc/utils/ampc.fold.ts | util | 97 |
| features/demand/src/pages/ampc/utils/ampc.grid.ts | util | 71 |
| features/demand/src/pages/ampc/utils/ampc.pivot.ts | util | 95 |
| features/demand/src/pages/ampc/utils/ampc.save.ts | util | 92 |
| features/demand/src/pages/ampc/utils/ampc.util.ts | util | 73 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 2 | Y | Ampc.tsx:77 AmpcForm.tsx:32 |
| DMF0086/version//call-proc | hook | 2 | Y | Ampc.tsx:86 AmpcVersionModal.tsx:35 |
| DMF0086/main//call-proc | hook | 1 | Y | Ampc.tsx:100 |
| DMF0086/main/SPREAD_TITLE_DATE/call-proc | hook | 1 | Y | Ampc.tsx:113 |
| /admin/menu/DMF0086/column | http | 1 | Y | useAmpcStore.ts:137 |
| /admin/menu/DMF0086/measure | http | 1 | Y | useAmpcStore.ts:162 |
| /admin/menu/DMF0086/search-conditions | http | 1 | Y | useAmpcStore.ts:201 |
| /DMF0086/main/SAVE/call-proc | http | 1 | Y | ampc.save.ts:80 |

## 3. procedures.d.ts 등재 시트
| sheet | request_keys | response_cursors | sp_hints |
|---|---|---|---|
| main | divisionId versionNo fromYyyymm toYyyymm deptId endCustomer projectCode aplCel itemType bizType levelTp itemId measure yyyymm qty | o_rc1 | PKG_DMF0086 P_DMF0086_GET_AMPC P_DMF0086_GET_PERIOD P_DMF0086_SAVE_AMPC P_DMF0086_GET_VERSION DMF0002_GET_TITLESET_POPUP |
| version | divisionId | o_rc1 | PKG_DMF0086 P_DMF0086_GET_AMPC P_DMF0086_GET_PERIOD P_DMF0086_SAVE_AMPC P_DMF0086_GET_VERSION DMF0002_GET_TITLESET_POPUP |
| titleSet | programId sheetName columnType divisionId | o_rc1 | PKG_DMF0086 P_DMF0086_GET_AMPC P_DMF0086_GET_PERIOD P_DMF0086_SAVE_AMPC P_DMF0086_GET_VERSION DMF0002_GET_TITLESET_POPUP |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| AmpcForm | onSearch | handleSearch | jsx | features/demand/src/pages/ampc/Ampc.tsx | 218 |
| AmpcForm | onOpenVersion | <arrow> setOpenVersion | jsx | features/demand/src/pages/ampc/Ampc.tsx | 218 |
| AmpcModals | onColumnSettingSaved | <arrow> clearGrid,queryClient.invalidateQueries,fetchGridLayout | jsx | features/demand/src/pages/ampc/Ampc.tsx | 272 |
| AmpcModals | onVersionSelected | <arrow> setSearchParams | jsx | features/demand/src/pages/ampc/Ampc.tsx | 277 |
| CustomDropdown | onChange | <arrow> onPick,String(picked??'').split(',').filter,String(picked??'').split,String | jsx | features/demand/src/pages/ampc/components/AmpcForm.tsx | 80 |
| SearchArea | onSearch | onSearch | jsx | features/demand/src/pages/ampc/components/AmpcForm.tsx | 97 |
| CustomDropdown | onChange | <arrow> setSearchParams,String | jsx | features/demand/src/pages/ampc/components/AmpcForm.tsx | 110 |
| VersionField | onOpenPopup | onOpenVersion | jsx | features/demand/src/pages/ampc/components/AmpcForm.tsx | 129 |
| PeriodField | onChange | <arrow> setSearchParams | jsx | features/demand/src/pages/ampc/components/AmpcForm.tsx | 136 |
| CustomDropdown | onChange | <arrow> String,BUCKET_CODES.has,setSearchParams | jsx | features/demand/src/pages/ampc/components/AmpcForm.tsx | 149 |
| ProjectField | onChange | <arrow> setSearchParams | jsx | features/demand/src/pages/ampc/components/AmpcForm.tsx | 171 |
| g | formatItem | formatHandler | addHandler | features/demand/src/pages/ampc/components/AmpcGrid.tsx | 180 |
| g | beginningEdit | beginningEdit | addHandler | features/demand/src/pages/ampc/components/AmpcGrid.tsx | 181 |
| g | pastingCell | pastingCell | addHandler | features/demand/src/pages/ampc/components/AmpcGrid.tsx | 182 |
| g | loadedRows | applyFold | addHandler | features/demand/src/pages/ampc/components/AmpcGrid.tsx | 183 |
| g | scrollPositionChanged | onScroll | addHandler | features/demand/src/pages/ampc/components/AmpcGrid.tsx | 184 |
| g.hostElement | click | onToggleClick | addEventListener | features/demand/src/pages/ampc/components/AmpcGrid.tsx | 185 |
| ColumnLayoutModal | onSave | <arrow> settings.filter,saveTitleSet({menuId:MENU_ID,sheetName:SHEETS.MAIN,columnType:TITLESET_COLUMN_TYPE,rows:visible.map((s,i)=>({name:s.COLUMN_NAME,sortOrderNo:i+1,colWidth:s.COL_WIDTH,cellColor:s.CELL_COLOR,textColor:s.TEXT_COLOR,})),}).then,saveTitleSet,visible.map,showAlert,t | jsx | features/demand/src/pages/ampc/components/AmpcModals.tsx | 65 |
| Button | onClick | modalClose | jsx | features/demand/src/pages/ampc/components/modals/AmpcVersionModal.tsx | 129 |
| Button | onClick | handleOk | jsx | features/demand/src/pages/ampc/components/modals/AmpcVersionModal.tsx | 138 |
| grid | loadedRows | reassert | addHandler | features/demand/src/pages/ampc/utils/ampc.grid.ts | 64 |
| grid | updatedLayout | reassert | addHandler | features/demand/src/pages/ampc/utils/ampc.grid.ts | 65 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 3 |
| FormItem | 3 |
| CustomDropdown | 3 |
| ProgressIndicator | 2 |
| DataGrid | 2 |
| Button | 2 |
| MainTitle | 1 |
| AmpcForm | 1 |
| SubTitle | 1 |
| IcGridColumnSetup | 1 |
| AmpcGrid | 1 |
| AmpcModals | 1 |
| SearchArea | 1 |
| VersionField | 1 |
| PeriodField | 1 |
| ProjectField | 1 |
| ColumnLayoutModal | 1 |
| AmpcVersionModal | 1 |
| CustomDialog | 1 |
| ResultArea | 1 |
| ControlConfirmIcon | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| columns | c.key | label | c.width | true |  |  | meta-map | features/demand/src/pages/ampc/components/modals/AmpcVersionModal.tsx | 53 |
| buildPeriodColumns | periodBindingOf(String(r.YYYYMM)) | String(r.COL_LABEL ?? r.YYYYMM) | Number(r.COLUMN_WIDTH) \|\| 80 | true |  | DataType.Number | object | features/demand/src/pages/ampc/utils/ampc.pivot.ts | 81 |

## 7. 메시지 코드
| code | count |
|---|---|
| LBL00606 | 3 |
| MSG00001 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00097 | 1 |
| MSG00108 | 1 |
| MSG00137 | 1 |
| LBL01354 | 1 |
| LBL01355 | 1 |
| LBL00605 | 2 |
| LBL00112 | 1 |
| LBL00001 | 1 |
| LBL00710 | 1 |
| LBL00044 | 1 |
| LBL00080 | 1 |
| LBL01340 | 1 |
| LBL00068 | 1 |
| LBL00085 | 1 |
| LBL00674 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: DMF0086(6), DMF0083(2), DMF0042(1)
- SP/PKG: PKG_DMF0086(9), P_DMF0086_GET_AMPC(2), P_DMF0086_GET_PERIOD(2), P_DMF0086_GET_VERSION(2), P_DMF0086_SAVE_AMPC(2)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | main / SAVE 직접 호출 — 저장 인자가 CLOB 이라 공용 useProcMutation({ data: rows })로는 값이 실리지 않는다 | features/demand/src/pages/ampc/utils/ampc.save.ts | 75 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

