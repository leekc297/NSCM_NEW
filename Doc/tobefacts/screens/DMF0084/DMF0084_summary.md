# DMF0084 — To-Be Fact Pack 요약

- page_key: `report/dashboard` · feature: report · As-is Fact Pack 없음(화면ID 미대응)
- 파일 47 · 엔드포인트 호출 23 (미해결 2, 주석 속 0) · 이벤트 46 · 컴포넌트 사용 72 · 하드코딩 컬럼 20 · 메시지 83
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 20건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | component | 399 |
| features/report/src/pages/dashboard/components/AiResultUploadModal.module.scss | component | 63 |
| features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | component | 330 |
| features/report/src/pages/dashboard/components/coverMonthChart.map.test.ts | test | 40 |
| features/report/src/pages/dashboard/components/coverMonthChart.map.ts | component | 60 |
| features/report/src/pages/dashboard/components/CoverMonthChart.tsx | component | 118 |
| features/report/src/pages/dashboard/components/DashboardHeader.tsx | component | 250 |
| features/report/src/pages/dashboard/components/demandForecastChart.map.test.ts | test | 35 |
| features/report/src/pages/dashboard/components/demandForecastChart.map.ts | component | 40 |
| features/report/src/pages/dashboard/components/DemandForecastChart.tsx | component | 142 |
| features/report/src/pages/dashboard/components/excessStatus.map.test.ts | test | 50 |
| features/report/src/pages/dashboard/components/excessStatus.map.ts | component | 54 |
| features/report/src/pages/dashboard/components/ExcessStatus.tsx | component | 138 |
| features/report/src/pages/dashboard/components/forecastInfo.map.test.ts | test | 29 |
| features/report/src/pages/dashboard/components/forecastInfo.map.ts | component | 22 |
| features/report/src/pages/dashboard/components/ForecastInfo.tsx | component | 53 |
| features/report/src/pages/dashboard/components/inventoryProjectionChart.map.test.ts | test | 41 |
| features/report/src/pages/dashboard/components/inventoryProjectionChart.map.ts | component | 54 |
| features/report/src/pages/dashboard/components/InventoryProjectionChart.tsx | component | 181 |
| features/report/src/pages/dashboard/components/kpiSummary.map.test.ts | test | 37 |
| features/report/src/pages/dashboard/components/kpiSummary.map.ts | component | 68 |
| features/report/src/pages/dashboard/components/KpiSummary.tsx | component | 97 |
| features/report/src/pages/dashboard/components/mapeChart.map.test.ts | test | 55 |
| features/report/src/pages/dashboard/components/mapeChart.map.ts | component | 75 |
| features/report/src/pages/dashboard/components/MapeChart.tsx | component | 137 |
| features/report/src/pages/dashboard/components/productStatusGrid.map.test.ts | test | 40 |
| features/report/src/pages/dashboard/components/productStatusGrid.map.ts | component | 59 |
| features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | component | 160 |
| features/report/src/pages/dashboard/components/riskHeatMap.map.test.ts | test | 30 |
| features/report/src/pages/dashboard/components/riskHeatMap.map.ts | component | 20 |
| features/report/src/pages/dashboard/components/RiskHeatMap.tsx | component | 97 |
| features/report/src/pages/dashboard/demand-as-dashboard.constants.ts | constants | 64 |
| features/report/src/pages/dashboard/demand-as-dashboard.filters.test.ts | test | 20 |
| features/report/src/pages/dashboard/demand-as-dashboard.filters.ts | other | 38 |
| features/report/src/pages/dashboard/demand-as-dashboard.labels.ts | other | 55 |
| features/report/src/pages/dashboard/demand-as-dashboard.rules.ts | other | 77 |
| features/report/src/pages/dashboard/demand-as-dashboard.types.ts | types | 68 |
| features/report/src/pages/dashboard/DemandAsDashboard.module.scss | style | 646 |
| features/report/src/pages/dashboard/DemandAsDashboard.tsx | page | 352 |
| features/report/src/pages/dashboard/index.ts | index | 2 |
| features/report/src/pages/dashboard/month-axis.ts | other | 33 |
| features/report/src/pages/dashboard/useDashboardColumnLabels.ts | hook | 36 |
| features/report/src/pages/dashboard/useDemandAsDashboardStore.ts | store | 39 |
| features/report/src/pages/dashboard/wijmo-autosize.ts | other | 15 |
| features/report/src/pages/dashboard/wijmo-axis-unit.ts | other | 24 |
| features/report/src/pages/dashboard/wijmo-legend.ts | other | 32 |
| features/report/src/pages/dashboard/wijmo-tooltip.ts | other | 10 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 4 | Y | AiModelAdjModal.tsx:131 DashboardHeader.tsx:91 DemandAsDashboard.tsx:68 DemandAsDashboard.tsx:76 |
| DMF0084/aiModelAdjTitle//call-proc | hook | 1 | Y | AiModelAdjModal.tsx:155 |
| DMF0084/aiModelAdj//call-proc | hook | 1 | Y | AiModelAdjModal.tsx:162 |
| /DMF0084/aiModelAdj/SAVE/call-proc | http | 1 | Y | AiModelAdjModal.tsx:262 |
| /{menuId}/{mnuBtnCd}/excel-upload-multi | http | 1 | N | AiResultUploadModal.tsx:120 |
| /{menuId}/{mnuBtnCd}/excel-save-multi | http | 1 | N | AiResultUploadModal.tsx:201 |
| DMF0084/coverTrend//call-proc | hook | 1 | Y | CoverMonthChart.tsx:44 |
| DMF0084/demandTrend//call-proc | hook | 1 | Y | DemandForecastChart.tsx:51 |
| DMF0084/excess//call-proc | hook | 1 | Y | ExcessStatus.tsx:29 |
| DMF0084/forecastInfo//call-proc | hook | 1 | Y | ForecastInfo.tsx:18 |
| DMF0084/inventoryProjection//call-proc | hook | 1 | Y | InventoryProjectionChart.tsx:47 |
| DMF0084/kpi//call-proc | hook | 1 | Y | KpiSummary.tsx:54 |
| DMF0084/mape//call-proc | hook | 1 | Y | MapeChart.tsx:47 |
| DMF0084/mapeTrend//call-proc | hook | 1 | Y | MapeChart.tsx:54 |
| DMF0084/productStatus//call-proc | hook | 1 | Y | ProductStatusGrid.tsx:41 |
| DMF0084/riskHeatmap//call-proc | hook | 1 | Y | RiskHeatMap.tsx:38 |
| DMF0084/lastUpdate//call-proc | hook | 1 | Y | DemandAsDashboard.tsx:163 |
| /DMF0084/excel-template-multi | http | 1 | Y | DemandAsDashboard.tsx:201 |
| /DMF0084/rma/SYNC/call-proc | http | 1 | Y | DemandAsDashboard.tsx:236 |
| /admin/menu/DMF0084/column | http | 1 | Y | useDashboardColumnLabels.ts:17 |

## 3. procedures.d.ts 등재 시트
| sheet | request_keys | response_cursors | sp_hints |
|---|---|---|---|
| forecastInfo | yyyymmdd | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| lastUpdate | divisionId yyyymmdd | o_rc1 | P_DMF0084_GET_LAST_UPDATE PKG_DMF0084 P_DMF0084_GET_ |
| kpi | divisionId yyyymmdd bizType endCustomer | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| productStatus | divisionId yyyymmdd bizType endCustomer | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| riskHeatmap | divisionId yyyymmdd bizType endCustomer | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| excess | divisionId yyyymmdd bizType endCustomer | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| coverTrend | divisionId yyyymmdd bizType endCustomer nickName | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| demandTrend | divisionId yyyymmdd bizType endCustomer nickName | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| inventoryProjection | divisionId yyyymmdd bizType endCustomer nickName | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| mape | divisionId yyyymmdd bizType endCustomer nickName | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| mapeTrend | divisionId yyyymmdd bizType endCustomer nickName | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| aiModelAdjTitle | divisionId yyyymmdd fromYyyymm toYyyymm | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |
| aiModelAdj | divisionId yyyymmdd bizType nickName fromYyyymm toYyyymm | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| SearchArea | onSearch | handleSearch | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 286 |
| CustomDropdown | onChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 322 |
| CustomDropdown | onChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 340 |
| PeriodField | onChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 351 |
| Button | onClick | <arrow> GridAction.excelDownload | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 375 |
| Button | onClick | <arrow> handleSave | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 384 |
| Button | onClick | modalClose | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 391 |
| FileUploader | onFileChange | <arrow> setAlert,t,setFiles,value.slice,resetResult | jsx | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 258 |
| Button | onClick | <arrow> handleSave | jsx | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 285 |
| Button | onClick | <arrow> handleClose | jsx | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 289 |
| CustomDropdown | onChange | <arrow> onProductsChange | jsx | features/report/src/pages/dashboard/components/CoverMonthChart.tsx | 107 |
| globalThis.window | keydown | handler | addEventListener | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 85 |
| CustomDropdown | onChange | <arrow> onDivChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 130 |
| CustomDropdown | onChange | <arrow> onBaseYearChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 141 |
| CustomDropdown | onChange | <arrow> onBaseMonthChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 152 |
| CustomDropdown | onChange | <arrow> onBizTypeChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 169 |
| CustomDropdown | onChange | <arrow> onOemChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 183 |
| Button | onClick | onSearch | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 192 |
| Button | onClick | onAiModelAdj | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 203 |
| Button | onClick | onExcelForm | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 211 |
| Button | onClick | onExcelUpload | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 221 |
| IconButton | onClick | onSync | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 231 |
| chart | rendered | <arrow> chart.axisX.convert,chart.axisY.convert,Number,Number.isFinite,e.engine.drawLine,e.engine.drawString | addHandler | features/report/src/pages/dashboard/components/DemandForecastChart.tsx | 97 |
| select | onChange | <arrow> onProductChange | jsx | features/report/src/pages/dashboard/components/DemandForecastChart.tsx | 127 |
| grid | formatItem | <arrow>  | addHandler | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 64 |
| chart | rendered | <arrow> chart.axisX.convert,chart.axisY.convert,Number,Number.isFinite,e.engine.drawLine,mark.label.split | addHandler | features/report/src/pages/dashboard/components/InventoryProjectionChart.tsx | 97 |
| select | onChange | <arrow> onProductChange | jsx | features/report/src/pages/dashboard/components/InventoryProjectionChart.tsx | 166 |
| select | onChange | <arrow> onProductChange | jsx | features/report/src/pages/dashboard/components/MapeChart.tsx | 111 |
| grid | formatItem | <arrow>  | addHandler | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 94 |
| DashboardHeader | onBaseYearChange | handleBaseYearChange | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 256 |
| DashboardHeader | onDivChange | <arrow>  | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 261 |
| DashboardHeader | onBaseMonthChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 264 |
| DashboardHeader | onBizTypeChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 265 |
| DashboardHeader | onOemChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 266 |
| DashboardHeader | onSearch | handleRefresh | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 267 |
| DashboardHeader | onSync | hasButton('SYNC') ? () => syncMutation.mutate() : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 268 |
| DashboardHeader | onAiModelAdj | hasButton('SYNC') ? () => setOpenAiModelAdj(true) : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 269 |
| DashboardHeader | onExcelForm | hasButton('UPLOAD') ? () => void handleExcelForm() : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 271 |
| DashboardHeader | onExcelUpload | hasButton('UPLOAD') ? () => setOpenAiUpload(true) : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 272 |
| DemandForecastChart | onProductChange | setDemandProduct | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 289 |
| InventoryProjectionChart | onProductChange | setInvProduct | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 296 |
| CoverMonthChart | onProductsChange | setCoverProducts | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 303 |
| MapeChart | onProductChange | setMapeProduct | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 314 |
| AiResultUploadModal | onUploaded | <arrow> hasButton,syncMutation.mutate,queryClient.invalidateQueries | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 343 |
| chart | rendered | <arrow> host.querySelectorAll,labels.forEach,Number,l.getAttribute,top.getAttribute,Number.isFinite | addHandler | features/report/src/pages/dashboard/wijmo-axis-unit.ts | 8 |
| chart | rendered | <arrow> host.querySelectorAll<SVGElement>('.wj-legendellipse').forEach,host.querySelectorAll,el.setAttribute,chart.series.forEach,Boolean,line.setAttribute | addHandler | features/report/src/pages/dashboard/wijmo-legend.ts | 12 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 9 |
| FormItem | 8 |
| CustomDropdown | 8 |
| Box | 4 |
| Grid | 4 |
| TextField | 3 |
| RiskCell | 3 |
| CustomDialog | 2 |
| InputField | 2 |
| DataGrid | 2 |
| Label | 2 |
| SearchArea | 1 |
| PeriodField | 1 |
| FileExceldownloadIcon | 1 |
| ProgressIndicator | 1 |
| FileUploader | 1 |
| ControlConfirmIcon | 1 |
| FunctionSearchIcon | 1 |
| FileExceluploadIcon | 1 |
| IconButton | 1 |
| SyncIcon | 1 |
| InfoOutlined | 1 |
| ReportProblemOutlined | 1 |
| Icon | 1 |
| DashboardHeader | 1 |
| KpiSummary | 1 |
| ProductStatusGrid | 1 |
| RiskHeatMap | 1 |
| DemandForecastChart | 1 |
| InventoryProjectionChart | 1 |
| CoverMonthChart | 1 |
| ExcessStatus | 1 |
| MapeChart | 1 |
| ForecastInfo | 1 |
| AiModelAdjModal | 1 |
| AiResultUploadModal | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| FIXED_COLUMNS | GROUP_KEY | GROUP_KEY |  | true |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 47 |
| FIXED_COLUMNS | END_CUSTOMER | t(...LBL.oem) | 80 | true |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 48 |
| FIXED_COLUMNS | PRODUCT | t(...LBL.product) | 110 | true |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 49 |
| FIXED_COLUMNS | BIZ_TYPE | t(...LBL.bizType) | 80 | true |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 50 |
| FIXED_COLUMNS | DEMAND_TYPE | t(...LBL.measure) | 130 | true |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 51 |
| toMonthColumns | s(r.COLUMN_NAME) | month | Number(r.COLUMN_WIDTH) \|\| 70 | true |  |  | meta-map | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 60 |
| col | colNm | colLblNm | colWth | true |  |  | meta-map | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 78 |
| columns | product | header('PRODUCT', '_제품') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 53 |
| columns | stock | header('STOCK', '_현재 재고 (EA)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 54 |
| columns | demand12m | header('DEMAND12M', '_예상 수요 (12M)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 55 |
| columns | excessEa | header('EXCESSEA', '_Excess (EA)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 56 |
| columns | excessAmount | header('EXCESSAMOUNT', '_Excess 금액 (억원)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 57 |
| columns | product | header('PRODUCT', '_제품') | 0.8* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 83 |
| columns | oem | header('OEM', '_OEM') | 0.8* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 84 |
| columns | bizType | header('BIZTYPE', '_Biz Type') | 0.9* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 85 |
| columns | stock | header('STOCK', '_현재 재고 (EA)') | 1.1* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 86 |
| columns | cover | header('COVER', '_Inventory Cover (개월)') | 1.9* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 87 |
| columns | shortageMonth | header('SHORTAGEMONTH', '_예상 부족월') | 1* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 88 |
| columns | action | header('ACTION', '_권고 Action') | 1.1* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 89 |
| columns | status | header('STATUS', '_상태') | 56 |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 90 |

## 7. 메시지 코드
| code | count |
|---|---|
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00001 | 2 |
| MSG00002 | 1 |
| LBL00670 | 1 |
| LBL00111 | 1 |
| LBL00758 | 2 |
| MSG00113 | 1 |
| MSG00618 | 4 |
| MSG00659 | 1 |
| MSG00684 | 1 |
| MSG00658 | 1 |
| MSG00657 | 1 |
| MSG00152 | 1 |
| MSG00606 | 1 |
| LBL00346 | 2 |
| LBL00759 | 1 |
| LBL00716 | 1 |
| LBL00107 | 1 |
| LBL00754 | 1 |
| LBL00755 | 1 |
| LBL00756 | 1 |
| LBL00757 | 1 |
| LBL00762 | 1 |
| LBL01282 | 2 |
| LBL01283 | 1 |
| LBL01284 | 1 |
| LBL01285 | 1 |
| LBL01286 | 1 |
| LBL01287 | 1 |
| LBL01288 | 1 |
| LBL01289 | 1 |
| LBL01290 | 1 |
| LBL01291 | 1 |
| LBL01292 | 1 |
| LBL01293 | 1 |
| LBL01294 | 1 |
| LBL01295 | 1 |
| LBL01296 | 1 |
| LBL01297 | 1 |
| LBL01298 | 1 |
| LBL01299 | 1 |
| LBL01300 | 1 |
| LBL01301 | 1 |
| LBL01302 | 1 |
| LBL01303 | 1 |
| LBL01304 | 1 |
| LBL01305 | 1 |
| LBL01306 | 1 |
| LBL01307 | 1 |
| LBL01308 | 1 |
| LBL01309 | 1 |
| LBL01310 | 1 |
| LBL01311 | 1 |
| LBL01312 | 1 |
| LBL01313 | 1 |
| LBL01314 | 1 |
| LBL01316 | 1 |
| LBL01317 | 1 |
| LBL01318 | 1 |
| LBL01319 | 1 |
| LBL01320 | 1 |
| LBL00001 | 1 |
| LBL00086 | 1 |
| LBL00853 | 1 |
| LBL01323 | 1 |
| LBL01324 | 1 |
| LBL01325 | 1 |
| LBL01326 | 1 |
| LBL01327 | 1 |
| LBL00112 | 1 |
| LBL00627 | 1 |
| LBL00310 | 1 |
| LBL01279 | 1 |
| LBL01280 | 1 |
| LBL01281 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: DMF0084(3), DMF0074(1)
- SP/PKG: PKG_DMF0084(6), P_DMF0084_SET_SYNC(4), P_DMF0084_GET_LAST_UPDATE(3), P_DMF0084_GET_MAPE(3), P_DMF0084_GET_MAPE_TREND(3), P_DMF0084_GET_AI_MODEL_ADJ_TITLE(2), P_DMF0084_GET_AI_MODEL_ADJ(2), PR_DM_ANL_DMD_AS_FCST(2), P_DMF0084_GET_EXCESS(2), P_DMF0084_GET_FORECAST_INFO(2), P_DMF0084_GET_KPI(2), P_DMF0084_GET_PRODUCT_STATUS(2), P_DMF0084_GET_RISK_HEATMAP(2), P_BIZ_TYPE(2), P_YYYYMMDD(2), P_NICK_NAME(2), P_DMF0084_SAVE_AI_MODEL_ADJ(1), P_DATA(1), P_FROM_YYYYMM(1), P_TO_YYYYMM(1), P_DMF0084_GET_COVER_TREND(1), P_DMF0084_GET_DEMAND_TREND(1), P_DMF0084_GET_INVENTORY_PROJECTION(1), P_DMF0084_AI_EXCEL_UPLOAD(1), P_DMF0084_GET_(1), P_DIVISION_ID(1), P_END_CUSTOMER(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
(없음)

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

