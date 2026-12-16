# SDM2020 — To-Be Fact Pack 요약

- page_key: `spms-demand/plan-yield` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 20 · 엔드포인트 호출 22 (미해결 2, 주석 속 1) · 이벤트 48 · 컴포넌트 사용 43 · 하드코딩 컬럼 4 · 메시지 40
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 4건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.module.scss | component | 97 |
| features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | component | 459 |
| features/spms-demand/src/pages/plan-yield/components/YieldExcelUploadModal.module.scss | component | 64 |
| features/spms-demand/src/pages/plan-yield/components/YieldExcelUploadModal.tsx | component | 307 |
| features/spms-demand/src/pages/plan-yield/components/YieldFileBox.tsx | component | 324 |
| features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.module.scss | component | 62 |
| features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | component | 494 |
| features/spms-demand/src/pages/plan-yield/index.ts | index | 2 |
| features/spms-demand/src/pages/plan-yield/plan-yield.constants.ts | constants | 183 |
| features/spms-demand/src/pages/plan-yield/plan-yield.types.ts | types | 37 |
| features/spms-demand/src/pages/plan-yield/PlanYield.module.scss | style | 89 |
| features/spms-demand/src/pages/plan-yield/PlanYield.tsx | page | 759 |
| features/spms-demand/src/pages/plan-yield/usePlanYieldStore.ts | store | 179 |
| features/spms-demand/src/pages/plan-yield/utils/plan-yield.api.ts | api | 166 |
| features/spms-demand/src/pages/plan-yield/utils/plan-yield.editLock.test.ts | test | 97 |
| features/spms-demand/src/pages/plan-yield/utils/plan-yield.editLock.ts | util | 183 |
| features/spms-demand/src/pages/plan-yield/utils/plan-yield.excel.ts | util | 273 |
| features/spms-demand/src/pages/plan-yield/utils/plan-yield.payload.test.ts | test | 158 |
| features/spms-demand/src/pages/plan-yield/utils/plan-yield.payload.ts | util | 100 |
| features/spms-demand/src/pages/plan-yield/utils/plan-yield.position.ts | util | 105 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SDM2020/tree//call-proc | hook | 1 | Y | PlanYield.tsx:129 |
| SDM2020/process//call-proc | hook | 1 | Y | PlanYield.tsx:136 |
| SDM2020/build//call-proc | hook | 1 | Y | PlanYield.tsx:143 |
| SDM2020/plant//call-proc | hook | 1 | Y | PlanYield.tsx:152 |
| SDM2020/yield//call-proc | hook | 1 | Y | PlanYield.tsx:159 |
| SDM2010/pic/SEARCH/call-proc | callProc | 1 | Y | PlanYield.tsx:584 |
| /admin/menu/SDM2020/column | http | 1 | Y | usePlanYieldStore.ts:161 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/{btnCd}/call-proc | http | 1 | N | plan-yield.api.ts:20 |
| SDM2020/plant/SAVEPLANT/call-proc | callProc | 1 | Y | plan-yield.api.ts:43 |
| SDM2020/yield/CONFIRM/call-proc | callProc | 1 | Y | plan-yield.api.ts:66 |
| SDM2020/yield/SAVEQTY/call-proc | callProc | 1 | Y | plan-yield.api.ts:77 |
| SDM2020/yield/CANCEL/call-proc | callProc | 1 | Y | plan-yield.api.ts:90 |
| {?yieldFileUrl(YIELD_FILE_BTN.SEARCH)} | http | 1 | N | plan-yield.api.ts:120 |
| SDM2020/yieldFile/SAVE/call-proc | callProc | 1 | Y | plan-yield.api.ts:140 |
| SDM2020/yieldFile/DELETE/call-proc | callProc | 1 | Y | plan-yield.api.ts:156 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/pic/call-proc | propagated | 1 | Y | PlanYield.tsx:584 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/SAVEPLANT/call-proc | propagated | 1 | Y | plan-yield.api.ts:43 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/CONFIRM/call-proc | propagated | 1 | Y | plan-yield.api.ts:66 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/SAVEQTY/call-proc | propagated | 1 | Y | plan-yield.api.ts:77 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/CANCEL/call-proc | propagated | 1 | Y | plan-yield.api.ts:90 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/SAVE/call-proc | propagated | 1 | Y | plan-yield.api.ts:140 |
| /SDM2020/tree\|process\|build\|plant\|yield\|pic\|yieldFile/DELETE/call-proc | propagated | 1 | Y | plan-yield.api.ts:156 |

## 3. procedures.d.ts 등재 시트
| sheet | request_keys | response_cursors | sp_hints |
|---|---|---|---|
| tree | sesDivisionId | data | PKG_SDM2020 P_SDM2020_GET_PJT_SAMPLE_TREE P_SDM2020_GET_PJT_YIELD P_SDM2020_SAVE_PJT_SAMPLE_BUILD P_OPERATION_ID P_SDM2020_SAVE_PJT_YIELD |
| process | dpjtCode dpjtBuildNo sesDivisionId | data | PKG_SDM2020 P_SDM2020_GET_PJT_SAMPLE_TREE P_SDM2020_GET_PJT_YIELD P_SDM2020_SAVE_PJT_SAMPLE_BUILD P_OPERATION_ID P_SDM2020_SAVE_PJT_YIELD |
| build | dpjtCode dpjtBuildNo sesDivisionId | data plant | PKG_SDM2020 P_SDM2020_GET_PJT_SAMPLE_TREE P_SDM2020_GET_PJT_YIELD P_SDM2020_SAVE_PJT_SAMPLE_BUILD P_OPERATION_ID P_SDM2020_SAVE_PJT_YIELD |
| yield | dpjtCode dpjtBuildNo operationGroup mgmtType sesDivisionId | data | PKG_SDM2020 P_SDM2020_GET_PJT_SAMPLE_TREE P_SDM2020_GET_PJT_YIELD P_SDM2020_SAVE_PJT_SAMPLE_BUILD P_OPERATION_ID P_SDM2020_SAVE_PJT_YIELD |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 252 |
| g | beginningEdit | beginningEditHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 271 |
| g | pastingCell | beginningEditHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 272 |
| g | beginningEdit | plantEditStartHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 301 |
| g | cellEditEnded | plantEditEndedHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 302 |
| g | cellEditEnded | mtrlEditEndedHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 327 |
| g | selectionChanged | selectionHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 340 |
| g | loadedRows | loadedRowsHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 357 |
| Button | onClick | onSave | jsx | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 391 |
| SampleBuildHeader | onOpenPicUserPopup | onOpenPicUserPopup | jsx | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 403 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 422 |
| FileUploader | onFileChange | <arrow> setFiles,resetResult | jsx | features/spms-demand/src/pages/plan-yield/components/YieldExcelUploadModal.tsx | 237 |
| Button | onClick | handleApply | jsx | features/spms-demand/src/pages/plan-yield/components/YieldExcelUploadModal.tsx | 251 |
| Button | onClick | handleClose | jsx | features/spms-demand/src/pages/plan-yield/components/YieldExcelUploadModal.tsx | 255 |
| grid | formatItem | formatFileCell | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldFileBox.tsx | 123 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/plan-yield/components/YieldFileBox.tsx | 257 |
| Button | onClick | <arrow> handleDownload | jsx | features/spms-demand/src/pages/plan-yield/components/YieldFileBox.tsx | 279 |
| Button | onClick | <arrow> fileInput.current?.click | jsx | features/spms-demand/src/pages/plan-yield/components/YieldFileBox.tsx | 292 |
| Button | onClick | <arrow> handleDelete | jsx | features/spms-demand/src/pages/plan-yield/components/YieldFileBox.tsx | 303 |
| input | onChange | <arrow> Array.from,handlePickFiles | jsx | features/spms-demand/src/pages/plan-yield/components/YieldFileBox.tsx | 312 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 302 |
| g | beginningEdit | beginningEditHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 315 |
| g | pastingCell | beginningEditHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 316 |
| g | prepareCellForEdit | prepareEditHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 360 |
| g | cellEditEnding | editEndingHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 361 |
| g | pastingCell | pastingHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 362 |
| g | gettingCellClipString | clipStringHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 363 |
| g | cellEditEnded | versionEditedHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 384 |
| g | cellEditEnded | yieldEditedHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 404 |
| g | pastedCell | yieldEditedHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 405 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 435 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 441 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/plan-yield/components/YieldLossGrid.tsx | 482 |
| SampleStatusTree | onToggleProgress | setInProgressOnly | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 646 |
| SampleStatusTree | onSelectBuild | handleSelectBuild | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 647 |
| SampleStatusTree | onSelectProject | handleSelectProject | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 648 |
| SampleProcessFlow | onTitle | handleTitle | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 657 |
| RequestPlantPanel | onSave | handleSavePlant | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 669 |
| RequestPlantPanel | onSelectRow | handleSelectPlantRow | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 670 |
| RequestPlantPanel | onOpenPicUserPopup | handlePicUserPopup | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 672 |
| Button | onClick | handleConfirmYield | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 684 |
| Button | onClick | handleCancelYield | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 690 |
| Button | onClick | <arrow> setUploadOpen | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 700 |
| Button | onClick | handleExcelDownload | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 711 |
| YieldExcelUploadModal | onClose | <arrow> setUploadOpen | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 744 |
| YieldExcelUploadModal | onApply | applyUploadUpdates | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 747 |
| PicUserPopup | onClose | <arrow> setPicUserOpen | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 753 |
| PicUserPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 754 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 10 |
| DataGrid | 4 |
| FormItem | 4 |
| TextField | 3 |
| Label | 2 |
| SampleLeftPanel | 1 |
| SampleBuildHeader | 1 |
| CustomDialog | 1 |
| ProgressIndicator | 1 |
| FileUploader | 1 |
| ControlConfirmIcon | 1 |
| DownloadIcon | 1 |
| ClipIcon | 1 |
| TrashIcon | 1 |
| GridFootnotes | 1 |
| MainTitle | 1 |
| SampleStatusTree | 1 |
| SampleProcessFlow | 1 |
| RequestPlantPanel | 1 |
| FileUploadIcon | 1 |
| FileExceldownloadIcon | 1 |
| YieldLossGrid | 1 |
| YieldFileBox | 1 |
| YieldExcelUploadModal | 1 |
| PicUserPopup | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| ERROR_COLUMNS | EXCEL_ROW | Row | 70 | true |  |  | meta-shape | features/spms-demand/src/pages/plan-yield/components/YieldExcelUploadModal.tsx | 49 |
| ERROR_COLUMNS | MESSAGE | Error | 520 | true |  |  | meta-shape | features/spms-demand/src/pages/plan-yield/components/YieldExcelUploadModal.tsx | 58 |
| getUploadColumns | column.binding | toText(column.header) |  |  |  |  | object | features/spms-demand/src/pages/plan-yield/PlanYield.tsx | 463 |
| toUploadColumns | c.binding | normalizeHeader(c.header) |  |  |  |  | object | features/spms-demand/src/pages/plan-yield/utils/plan-yield.excel.ts | 103 |

## 7. 메시지 코드
| code | count |
|---|---|
| MSG00001 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00014 | 1 |
| MSG00703 | 1 |
| MSG01024 | 1 |
| MSG01025 | 1 |
| MSG01026 | 1 |
| LBL01164 | 1 |
| LBL01166 | 1 |
| LBL01165 | 1 |
| MSG00113 | 1 |
| MSG00659 | 1 |
| MSG00658 | 1 |
| MSG00657 | 1 |
| MSG00152 | 1 |
| MSG00618 | 1 |
| MSG01032 | 1 |
| MSG01453 | 1 |
| LBL00873 | 1 |
| LBL01025 | 1 |
| LBL01026 | 1 |
| LBL01027 | 1 |
| LBL00395 | 1 |
| LBL01034 | 1 |
| LBL01031 | 1 |
| LBL01032 | 1 |
| LBL01033 | 1 |
| LBL01035 | 1 |
| LBL01204 | 1 |
| LBL00346 | 1 |
| LBL00759 | 1 |
| LBL00716 | 1 |
| LBL00394 | 1 |
| LBL00754 | 1 |
| LBL00755 | 1 |
| LBL00756 | 1 |
| LBL00757 | 1 |
| LBL00758 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2020(22), SDM2010(7), DMF0014(3), DMF0044(2), SDM5010(1)
- SP/PKG: PKG_SDM2020(14), PKG_SDM2010(5), P_SDM2020_SAVE_PJT_SAMPLE_BUILD(4), P_OPERATION_ID(4), P_SDM2020_SAVE_PJT_YIELD(3), PKG_SDM2030(3), P_SDM2030_SAVE_CNF_PROD_QTY(3), P_SDM2020_CANCEL_PJT_YIELD(3), P_SDM2020_GET_PJT_SAMPLE_BUILD(3), P_OPERATION_GROUP(3), P_MGMT_TYPE(3), P_DPJT_BUILD_NO(3), P_SES_DIVISION_ID(3), P_SDM2020_GET_PJT_YIELD(2), PKG_SPL1010(2), P_PLANT_ID(2), P_DPJT_KEY(2), P_SDM2010_GET_PJT_SAMPLE_TREE(1), P_SDM2020_GET_PJT_YIELD_PLANT(1), PKG_SDM2020_YIELD(1), P_DPJT_CODE(1), P_CONFIRM_FLAG(1), P_MTRL_TYPE(1), P_SDM2020_GET_YIELD_FILE(1), P_SDM2020_SAVE_YIELD_FILE(1), P_SDM2020_DELETE_YIELD_FILE(1), P_SPL1010_GET_ATCH_FILE(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | if (ctrlType === 'FPCheckBox') { e.cell.classList.remove('wj-cell-editable'); const all = sourceRows(); const idx = all.indexOf(rowItem); if (!isFirstRowOfGroup(all, idx)) { e.cell.textContent = ''; return; } renderCheckboxCell(e.cell, toTe | features/spms-demand/src/pages/plan-yield/components/RequestPlantPanel.tsx | 220 |
| endpoint | ⭐ master hook §2.3 — Column 동적 fetch (SHEET_COLUMNS — 시트별. 하드코딩 fallback 금지) | features/spms-demand/src/pages/plan-yield/usePlanYieldStore.ts | 154 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

