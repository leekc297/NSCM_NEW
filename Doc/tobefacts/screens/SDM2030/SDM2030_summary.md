# SDM2030 — To-Be Fact Pack 요약

- page_key: `spms-demand/confirm-spec` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 23 · 엔드포인트 호출 21 (미해결 1, 주석 속 1) · 이벤트 66 · 컴포넌트 사용 36 · 하드코딩 컬럼 0 · 메시지 68
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/confirm-spec/components/doeExcel.ts | component | 108 |
| features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.module.scss | component | 120 |
| features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | component | 903 |
| features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.module.scss | component | 26 |
| features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | component | 360 |
| features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.module.scss | component | 126 |
| features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | component | 261 |
| features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.module.scss | component | 135 |
| features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | component | 635 |
| features/spms-demand/src/pages/confirm-spec/components/useSpecDraft.ts | hook | 49 |
| features/spms-demand/src/pages/confirm-spec/components/YieldSummaryGrid.module.scss | component | 36 |
| features/spms-demand/src/pages/confirm-spec/components/YieldSummaryGrid.tsx | component | 114 |
| features/spms-demand/src/pages/confirm-spec/confirm-spec.constants.ts | constants | 208 |
| features/spms-demand/src/pages/confirm-spec/confirm-spec.types.ts | types | 258 |
| features/spms-demand/src/pages/confirm-spec/ConfirmSpec.module.scss | style | 55 |
| features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | page | 704 |
| features/spms-demand/src/pages/confirm-spec/index.ts | index | 2 |
| features/spms-demand/src/pages/confirm-spec/useConfirmSpecStore.ts | store | 193 |
| features/spms-demand/src/pages/confirm-spec/utils/confirm-spec.api.ts | api | 112 |
| features/spms-demand/src/pages/confirm-spec/utils/confirm-spec.payload.test.ts | test | 112 |
| features/spms-demand/src/pages/confirm-spec/utils/confirm-spec.payload.ts | util | 136 |
| features/spms-demand/src/pages/confirm-spec/utils/confirm-spec.pivot.test.ts | test | 115 |
| features/spms-demand/src/pages/confirm-spec/utils/confirm-spec.pivot.ts | util | 375 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SDM2030/tree//call-proc | hook | 1 | Y | ConfirmSpec.tsx:130 |
| SDM2030/process//call-proc | hook | 1 | Y | ConfirmSpec.tsx:137 |
| SDM2030/build//call-proc | hook | 1 | Y | ConfirmSpec.tsx:145 |
| SDM2030/demand//call-proc | hook | 1 | Y | ConfirmSpec.tsx:152 |
| SDM2030/doeflag//call-proc | hook | 1 | Y | ConfirmSpec.tsx:159 |
| SDM2030/spec//call-proc | hook | 1 | Y | ConfirmSpec.tsx:166 |
| SDM2030/doe//call-proc | hook | 1 | Y | ConfirmSpec.tsx:173 |
| SDM2010/pic/SEARCH/call-proc | callProc | 1 | Y | ConfirmSpec.tsx:548 |
| /admin/menu/SDM2030/column | http | 1 | Y | useConfirmSpecStore.ts:176 |
| /SDM2030/tree\|process\|build\|demand\|doeflag\|spec\|doe\|pic/{btnCd}/call-proc | http | 1 | N | confirm-spec.api.ts:23 |
| SDM2030/spec/SAVE/call-proc | callProc | 1 | Y | confirm-spec.api.ts:50 |
| SDM2030/spec/CONFIRM/call-proc | callProc | 1 | Y | confirm-spec.api.ts:62 |
| SDM2030/spec/CANCEL/call-proc | callProc | 1 | Y | confirm-spec.api.ts:73 |
| SDM2030/spec/SAVESTOCK/call-proc | callProc | 1 | Y | confirm-spec.api.ts:90 |
| SDM2030/doe/SAVEDOE/call-proc | callProc | 1 | Y | confirm-spec.api.ts:111 |
| /SDM2030/tree\|process\|build\|demand\|doeflag\|spec\|doe\|pic/pic/call-proc | propagated | 1 | Y | ConfirmSpec.tsx:548 |
| /SDM2030/tree\|process\|build\|demand\|doeflag\|spec\|doe\|pic/SAVE/call-proc | propagated | 1 | Y | confirm-spec.api.ts:50 |
| /SDM2030/tree\|process\|build\|demand\|doeflag\|spec\|doe\|pic/CONFIRM/call-proc | propagated | 1 | Y | confirm-spec.api.ts:62 |
| /SDM2030/tree\|process\|build\|demand\|doeflag\|spec\|doe\|pic/CANCEL/call-proc | propagated | 1 | Y | confirm-spec.api.ts:73 |
| /SDM2030/tree\|process\|build\|demand\|doeflag\|spec\|doe\|pic/SAVESTOCK/call-proc | propagated | 1 | Y | confirm-spec.api.ts:90 |
| /SDM2030/tree\|process\|build\|demand\|doeflag\|spec\|doe\|pic/SAVEDOE/call-proc | propagated | 1 | Y | confirm-spec.api.ts:111 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| window | keydown | onKey | addEventListener | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 215 |
| window | mouseup | stop | addEventListener | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 263 |
| div | onMouseDown | <arrow> event.preventDefault,finishEdit | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 724 |
| input | onChange | <arrow> patchSelected | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 737 |
| input | onChange | <arrow> patchSelected | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 744 |
| Button | onClick | <arrow> patchSelected | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 754 |
| Button | onClick | <arrow> patchSelected | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 764 |
| Button | onClick | toggleMerge | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 773 |
| Button | onClick | handleExcel | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 784 |
| Button | onClick | handleAddRow | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 790 |
| Button | onClick | handleRemoveRows | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 797 |
| Button | onClick | handleAddColumn | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 806 |
| Button | onClick | handleRemoveColumns | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 814 |
| Button | onClick | handleSave | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 819 |
| div | onKeyDown | handleKeyDown | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 830 |
| div | onCopy | handleCopy | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 831 |
| div | onCut | handleCut | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 832 |
| div | onPaste | handlePaste | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 833 |
| td | onMouseDown | <arrow> handleCellMouseDown | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 875 |
| td | onMouseMove | <arrow> handleCellMouseMove | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 876 |
| td | onDoubleClick | <arrow> startEdit | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 877 |
| td | onBlur | <arrow> handleCellInput,isEditingCell,setEditing | jsx | features/spms-demand/src/pages/confirm-spec/components/DoeSheetPopup.tsx | 881 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 238 |
| g.hostElement | keydown | keyDownCapture | addEventListener | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 306 |
| g | cellEditEnding | editChangeHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 308 |
| g | beginningEdit | beginningEditHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 310 |
| g | pastingCell | beginningEditHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 311 |
| g | pasted | endGateHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 312 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 317 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 348 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 146 |
| g | beginningEdit | cancelEdit | addHandler | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 152 |
| g | pastingCell | cancelEdit | addHandler | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 153 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 162 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 168 |
| SampleBuildHeader | onOpenPicUserPopup | onOpenPicUserPopup | jsx | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 210 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 224 |
| button | onClick | onOpenDoe | jsx | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 253 |
| button | onClick | <arrow> onMoveMgmtNo | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 316 |
| button | onClick | <arrow> onMoveMgmtNo | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 326 |
| Button | onClick | onCancel | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 340 |
| Button | onClick | onSave | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 351 |
| Button | onClick | onConfirm | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 361 |
| input | onFocus | <arrow> setEditingKey | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 420 |
| input | onBlur | <arrow> setEditingKey | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 421 |
| input | onChange | <arrow> onDraftChange,toNumericInput | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 422 |
| input | onChange | <arrow> onDraftChange,toNumericInput | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 572 |
| input | onChange | <arrow> onDraftChange,toNumericInput | jsx | features/spms-demand/src/pages/confirm-spec/components/SpecConfirmPanel.tsx | 585 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/confirm-spec/components/YieldSummaryGrid.tsx | 82 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/confirm-spec/components/YieldSummaryGrid.tsx | 103 |
| SampleStatusTree | onToggleProgress | setInProgressOnly | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 611 |
| SampleStatusTree | onSelectBuild | handleSelectBuild | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 612 |
| SampleStatusTree | onSelectProject | handleSelectProject | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 613 |
| SampleProcessFlow | onTitle | handleTitle | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 622 |
| SampleDemandPanel | onSelectDemand | handleSelectDemand | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 632 |
| SampleDemandPanel | onOpenDoe | handleOpenDoe | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 633 |
| SampleDemandPanel | onOpenPicUserPopup | handlePicUserPopup | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 635 |
| MgmtNoHeader | onMoveMgmtNo | handleMoveMgmtNo | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 646 |
| MgmtNoHeader | onSave | handleSave | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 650 |
| MgmtNoHeader | onConfirm | handleConfirm | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 653 |
| MgmtNoHeader | onCancel | handleCancel | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 656 |
| SpecConfirmPanel | onDraftChange | setSpecDraft | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 677 |
| DoeSheetPopup | onClose | handleCloseDoe | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 688 |
| DoeSheetPopup | onSave | handleSaveDoe | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 692 |
| PicUserPopup | onClose | <arrow> setPicUserOpen | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 698 |
| PicUserPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/confirm-spec/ConfirmSpec.tsx | 699 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 12 |
| GridColGroup | 5 |
| DataGrid | 3 |
| CustomDialog | 1 |
| FileExceldownloadIcon | 1 |
| GridFootnotes | 1 |
| SampleLeftPanel | 1 |
| SampleBuildHeader | 1 |
| FunctionSearchIcon | 1 |
| MainTitle | 1 |
| SampleStatusTree | 1 |
| SampleProcessFlow | 1 |
| SampleDemandPanel | 1 |
| MgmtNoHeader | 1 |
| ProdQtyGrid | 1 |
| YieldSummaryGrid | 1 |
| SpecConfirmPanel | 1 |
| DoeSheetPopup | 1 |
| PicUserPopup | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| LBL01242 | 1 |
| LBL01243 | 1 |
| LBL01244 | 1 |
| LBL01245 | 1 |
| LBL01246 | 1 |
| LBL01247 | 1 |
| LBL01248 | 1 |
| LBL01249 | 1 |
| LBL01250 | 1 |
| LBL01251 | 1 |
| LBL01252 | 1 |
| LBL01254 | 1 |
| LBL01255 | 1 |
| LBL01256 | 1 |
| LBL01257 | 1 |
| LBL01261 | 1 |
| LBL01262 | 1 |
| LBL01263 | 1 |
| LBL01264 | 1 |
| LBL01265 | 1 |
| LBL01266 | 1 |
| LBL01267 | 1 |
| LBL01268 | 1 |
| LBL01269 | 1 |
| LBL01270 | 1 |
| LBL01271 | 1 |
| LBL01272 | 1 |
| LBL01273 | 1 |
| MSG00001 | 1 |
| MSG01034 | 1 |
| MSG01452 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00014 | 1 |
| MSG00703 | 1 |
| MSG01456 | 1 |
| MSG00429 | 1 |
| MSG01460 | 1 |
| MSG01453 | 1 |
| MSG01501 | 1 |
| LBL00395 | 1 |
| LBL01034 | 1 |
| LBL00394 | 1 |
| LBL01042 | 1 |
| LBL01038 | 1 |
| LBL01040 | 1 |
| LBL01045 | 1 |
| LBL01036 | 1 |
| LBL01043 | 1 |
| LBL01039 | 1 |
| LBL01037 | 1 |
| LBL01041 | 1 |
| LBL01139 | 1 |
| LBL01140 | 1 |
| LBL01033 | 1 |
| LBL00346 | 1 |
| LBL01237 | 1 |
| LBL01238 | 1 |
| LBL01239 | 1 |
| LBL01240 | 1 |
| LBL01241 | 1 |
| LBL01025 | 1 |
| LBL01253 | 1 |
| LBL01258 | 1 |
| LBL01259 | 1 |
| LBL01260 | 1 |
| LBL01277 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2030(15), SDM2010(8), SDM2020(6), SDM1020(1), SDM2040(1), SDM1010(1)
- SP/PKG: P_SDM2030_SAVE_SPEC_N_PROD_QTY(6), P_SDM2030_CNF_SPEC_ONLY(6), PKG_SDM2030(5), P_SDM2030_SAVE_OPER_STOCK_QTY(4), P_SDM2030_CANCEL_CNFM_SPEC(4), PKG_SDM2010(4), P_SDM2010_GET_PJT_SAMPLE_BUILD(3), P_SDM2030_GET_DOE_SHEET(3), P_ACTIVE_FLAG(3), P_DPJT_KEY(3), P_DPJT_BUILD_NO(3), P_DPJT_MGMT_NO(3), P_SES_DIVISION_ID(3), P_SES_USER_ID(3), P_SDM2030_SAVE_DOE_SHEET(2), P_SDM2010_GET_PJT_SAMPLE_TREE(1), P_SDM2030_GET_PJT_SAMPLE_DEMAND(1), P_SDM2030_GET_DOE_FLAG(1), P_SDM2030_GET_SPEC_N_PROD_QTY(1), P_SDM2030_SAVE_CNF_PROD_QTY(1), P_AN_1BATCH_TOP(1), P_AN_1BATCH_TOP_USER(1), P_AN_1BATCH_DOWN(1), P_AN_1BATCH_DOWN_USER(1), P_CA_1BATCH_TOT(1), P_CA_1BATCH_TOT_USER(1), P_VER_ID_CDN(1), P_OPERATION_ID(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | e.cell.classList.toggle(styles.gubunCell, inGubunBlock); | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 206 |
| code | console.log('붙여넣기 종료:', e.range); | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 270 |
| code | ev.preventDefault(); | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 296 |
| code | ev.stopPropagation(); | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 297 |
| code | (dataItem as Record<string, unknown>)[binding] = undefined; | features/spms-demand/src/pages/confirm-spec/components/ProdQtyGrid.tsx | 301 |
| code | if (binding === DEMAND_CONFIRM_BINDING && !(g.editRange?.contains(e.row, e.col) ?? false)) { const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.className = styles.checkbox; checkbox.checked = toText(row[D | features/spms-demand/src/pages/confirm-spec/components/SampleDemandPanel.tsx | 125 |
| endpoint | ⭐ Column 동적 fetch (SHEET_COLUMNS — 시트별. 하드코딩 fallback 금지) | features/spms-demand/src/pages/confirm-spec/useConfirmSpecStore.ts | 168 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

