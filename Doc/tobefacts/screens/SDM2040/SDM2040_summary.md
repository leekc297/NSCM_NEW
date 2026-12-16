# SDM2040 — To-Be Fact Pack 요약

- page_key: `spms-demand/confirm-qty` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 13 · 엔드포인트 호출 13 (미해결 1, 주석 속 1) · 이벤트 27 · 컴포넌트 사용 15 · 하드코딩 컬럼 0 · 메시지 16
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.module.scss | component | 29 |
| features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | component | 499 |
| features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.module.scss | component | 70 |
| features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | component | 187 |
| features/spms-demand/src/pages/confirm-qty/confirm-qty.constants.ts | constants | 143 |
| features/spms-demand/src/pages/confirm-qty/confirm-qty.types.ts | types | 109 |
| features/spms-demand/src/pages/confirm-qty/ConfirmQty.module.scss | style | 99 |
| features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | page | 489 |
| features/spms-demand/src/pages/confirm-qty/index.ts | index | 2 |
| features/spms-demand/src/pages/confirm-qty/useConfirmQtyStore.ts | store | 162 |
| features/spms-demand/src/pages/confirm-qty/utils/confirm-qty.api.ts | api | 55 |
| features/spms-demand/src/pages/confirm-qty/utils/confirm-qty.payload.test.ts | test | 87 |
| features/spms-demand/src/pages/confirm-qty/utils/confirm-qty.payload.ts | util | 111 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SDM2040/tree//call-proc | hook | 1 | Y | ConfirmQty.tsx:94 |
| SDM2040/process//call-proc | hook | 1 | Y | ConfirmQty.tsx:101 |
| SDM2040/build//call-proc | hook | 1 | Y | ConfirmQty.tsx:109 |
| SDM2040/demand//call-proc | hook | 1 | Y | ConfirmQty.tsx:116 |
| SDM2040/qty//call-proc | hook | 1 | Y | ConfirmQty.tsx:123 |
| SDM2010/pic/SEARCH/call-proc | callProc | 1 | Y | ConfirmQty.tsx:326 |
| /admin/menu/SDM2040/column | http | 1 | Y | useConfirmQtyStore.ts:145 |
| /SDM2040/tree\|process\|build\|demand\|qty\|pic/{btnCd}/call-proc | http | 1 | N | confirm-qty.api.ts:21 |
| SDM2040/qty/CONFIRM/call-proc | callProc | 1 | Y | confirm-qty.api.ts:44 |
| SDM2040/qty/CANCEL/call-proc | callProc | 1 | Y | confirm-qty.api.ts:54 |
| /SDM2040/tree\|process\|build\|demand\|qty\|pic/pic/call-proc | propagated | 1 | Y | ConfirmQty.tsx:326 |
| /SDM2040/tree\|process\|build\|demand\|qty\|pic/CONFIRM/call-proc | propagated | 1 | Y | confirm-qty.api.ts:44 |
| /SDM2040/tree\|process\|build\|demand\|qty\|pic/CANCEL/call-proc | propagated | 1 | Y | confirm-qty.api.ts:54 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 259 |
| g | prepareCellForEdit | editDataHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 285 |
| g | beginningEdit | beginningEditHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 295 |
| g | pastingCell | beginningEditHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 296 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 302 |
| g | cellEditEnding | editChangeHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 376 |
| g | pasted | endGateHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 437 |
| g | cellEditEnded | eolSyncHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 445 |
| g | pastedCell | eolSyncHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 446 |
| g | pastingCell | linePasteGateHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 458 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 489 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | 102 |
| g | beginningEdit | cancelEdit | addHandler | features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | 108 |
| g | pastingCell | cancelEdit | addHandler | features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | 109 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | 115 |
| SampleBuildHeader | onOpenPicUserPopup | onOpenPicUserPopup | jsx | features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | 146 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | 160 |
| SampleStatusTree | onToggleProgress | setInProgressOnly | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 388 |
| SampleStatusTree | onSelectBuild | handleSelectBuild | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 389 |
| SampleStatusTree | onSelectProject | handleSelectProject | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 390 |
| SampleProcessFlow | onTitle | handleTitle | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 399 |
| SampleDemandPanel | onOpenPicUserPopup | handlePicUserPopup | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 408 |
| Button | onClick | handleConfirm | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 433 |
| Button | onClick | handleCancel | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 444 |
| Button | onClick | handleExcel | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 456 |
| PicUserPopup | onClose | <arrow> setPicUserOpen | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 483 |
| PicUserPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 484 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 3 |
| DataGrid | 2 |
| SampleLeftPanel | 1 |
| SampleBuildHeader | 1 |
| MainTitle | 1 |
| SampleStatusTree | 1 |
| SampleProcessFlow | 1 |
| SampleDemandPanel | 1 |
| FileExceldownloadIcon | 1 |
| ProdQtyGrid | 1 |
| YieldSummaryGrid | 1 |
| PicUserPopup | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| MSG01034 | 1 |
| MSG01452 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00014 | 1 |
| MSG00703 | 1 |
| MSG00429 | 1 |
| MSG01453 | 1 |
| MSG01499 | 1 |
| LBL01034 | 1 |
| LBL00394 | 1 |
| LBL01042 | 1 |
| LBL01146 | 1 |
| LBL01159 | 1 |
| LBL01033 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2030(13), SDM2040(11), SDM2010(6), SDM2020(4), SDM1010(1)
- SP/PKG: PKG_SDM2010(5), P_DPJT_KEY(4), P_DPJT_BUILD_NO(4), PKG_SDM2040(4), PKG_SDM2030(3), P_SDM2040_GET_TOTAL_PROD_QTY(3), P_SDM2010_GET_PJT_SAMPLE_BUILD(3), P_SDM2040_CNFM_TOTAL_PROD_QTY(3), P_SDM2040_CANCEL_CNFM_QTY(3), P_SDM2030_GET_PJT_SAMPLE_DEMAND(2), P_ACTIVE_FLAG(2), P_SES_DIVISION_ID(2), P_SDM2010_GET_PJT_SAMPLE_TREE(1), P_SDM2030_GET_SPEC_N_PROD_QTY(1), FN_GET_PROCESS_RUN_FLAG(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | e.cell.classList.toggle(styles.gubunCell, inGubunBlock); | features/spms-demand/src/pages/confirm-qty/components/ProdQtyGrid.tsx | 201 |
| code | const clampedRate = Math.max(0, Math.min(100, Number.isFinite(rate) ? rate : 0)); | features/spms-demand/src/pages/confirm-qty/components/SampleDemandPanel.tsx | 132 |
| code | const setProgress = useUIStore.getState().setProgress; | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 139 |
| code | if (payload.lineId.trim() === '') { alertMsg(MSG.NO_SELECTION, '_라인은 필수 입력 사항입니다.'); return; } if (payload.prodDate.trim() === '') { alertMsg(MSG.NO_SELECTION, '_생산일은 필수 입력 사항입니다.'); return; } | features/spms-demand/src/pages/confirm-qty/ConfirmQty.tsx | 267 |
| endpoint | ⭐ Column 동적 fetch (SHEET_COLUMNS — 시트별. 하드코딩 fallback 금지) | features/spms-demand/src/pages/confirm-qty/useConfirmQtyStore.ts | 137 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

