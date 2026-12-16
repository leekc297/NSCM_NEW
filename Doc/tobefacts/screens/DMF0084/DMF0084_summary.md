# DMF0084 — To-Be Fact Pack 요약

- page_key: `report/dashboard` · feature: report · As-is Fact Pack 없음(화면ID 미대응)
- 파일 50 · 엔드포인트 호출 23 (미해결 2, 주석 속 0) · 이벤트 58 · 컴포넌트 사용 82 · 하드코딩 컬럼 23 · 메시지 85
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 23건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/report/src/pages/dashboard/components/adjReason.ts | component | 24 |
| features/report/src/pages/dashboard/components/AdjReasonEditModal.tsx | component | 104 |
| features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | component | 627 |
| features/report/src/pages/dashboard/components/AiResultUploadModal.module.scss | component | 63 |
| features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | component | 330 |
| features/report/src/pages/dashboard/components/coverMonthChart.map.test.ts | test | 40 |
| features/report/src/pages/dashboard/components/coverMonthChart.map.ts | component | 60 |
| features/report/src/pages/dashboard/components/CoverMonthChart.tsx | component | 135 |
| features/report/src/pages/dashboard/components/DashboardHeader.tsx | component | 252 |
| features/report/src/pages/dashboard/components/demandForecastChart.map.test.ts | test | 40 |
| features/report/src/pages/dashboard/components/demandForecastChart.map.ts | component | 50 |
| features/report/src/pages/dashboard/components/DemandForecastChart.tsx | component | 157 |
| features/report/src/pages/dashboard/components/excessStatus.map.test.ts | test | 50 |
| features/report/src/pages/dashboard/components/excessStatus.map.ts | component | 54 |
| features/report/src/pages/dashboard/components/ExcessStatus.tsx | component | 138 |
| features/report/src/pages/dashboard/components/forecastInfo.map.test.ts | test | 29 |
| features/report/src/pages/dashboard/components/forecastInfo.map.ts | component | 22 |
| features/report/src/pages/dashboard/components/ForecastInfo.tsx | component | 53 |
| features/report/src/pages/dashboard/components/inventoryProjectionChart.map.test.ts | test | 41 |
| features/report/src/pages/dashboard/components/inventoryProjectionChart.map.ts | component | 54 |
| features/report/src/pages/dashboard/components/InventoryProjectionChart.tsx | component | 182 |
| features/report/src/pages/dashboard/components/kpiSummary.map.test.ts | test | 52 |
| features/report/src/pages/dashboard/components/kpiSummary.map.ts | component | 75 |
| features/report/src/pages/dashboard/components/KpiSummary.tsx | component | 161 |
| features/report/src/pages/dashboard/components/mapeChart.map.test.ts | test | 32 |
| features/report/src/pages/dashboard/components/mapeChart.map.ts | component | 60 |
| features/report/src/pages/dashboard/components/MapeChart.tsx | component | 125 |
| features/report/src/pages/dashboard/components/productStatusGrid.map.test.ts | test | 40 |
| features/report/src/pages/dashboard/components/productStatusGrid.map.ts | component | 59 |
| features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | component | 160 |
| features/report/src/pages/dashboard/components/riskHeatMap.map.test.ts | test | 30 |
| features/report/src/pages/dashboard/components/riskHeatMap.map.ts | component | 20 |
| features/report/src/pages/dashboard/components/RiskHeatMap.tsx | component | 97 |
| features/report/src/pages/dashboard/components/useDivisionOptions.ts | hook | 26 |
| features/report/src/pages/dashboard/demand-as-dashboard.constants.ts | constants | 68 |
| features/report/src/pages/dashboard/demand-as-dashboard.filters.test.ts | test | 20 |
| features/report/src/pages/dashboard/demand-as-dashboard.filters.ts | other | 38 |
| features/report/src/pages/dashboard/demand-as-dashboard.labels.ts | other | 52 |
| features/report/src/pages/dashboard/demand-as-dashboard.rules.ts | other | 77 |
| features/report/src/pages/dashboard/demand-as-dashboard.types.ts | types | 60 |
| features/report/src/pages/dashboard/DemandAsDashboard.module.scss | style | 714 |
| features/report/src/pages/dashboard/DemandAsDashboard.tsx | page | 398 |
| features/report/src/pages/dashboard/index.ts | index | 2 |
| features/report/src/pages/dashboard/month-axis.ts | other | 38 |
| features/report/src/pages/dashboard/useDashboardColumnLabels.ts | hook | 36 |
| features/report/src/pages/dashboard/useDemandAsDashboardStore.ts | store | 40 |
| features/report/src/pages/dashboard/wijmo-autosize.ts | other | 15 |
| features/report/src/pages/dashboard/wijmo-axis-unit.ts | other | 24 |
| features/report/src/pages/dashboard/wijmo-legend.ts | other | 32 |
| features/report/src/pages/dashboard/wijmo-tooltip.ts | other | 14 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 5 | Y | AiModelAdjModal.tsx:205 DashboardHeader.tsx:92 useDivisionOptions.ts:15 DemandAsDashboard.tsx:83 DemandAsDashboard.tsx:92 |
| DMF0084/aiModelAdjTitle//call-proc | hook | 1 | Y | AiModelAdjModal.tsx:238 |
| DMF0084/aiModelAdj//call-proc | hook | 1 | Y | AiModelAdjModal.tsx:245 |
| /DMF0084/aiModelAdj/SAVE/call-proc | http | 1 | Y | AiModelAdjModal.tsx:454 |
| /{menuId}/{mnuBtnCd}/excel-upload-multi | http | 1 | N | AiResultUploadModal.tsx:120 |
| /{menuId}/{mnuBtnCd}/excel-save-multi | http | 1 | N | AiResultUploadModal.tsx:201 |
| DMF0084/coverTrend//call-proc | hook | 1 | Y | CoverMonthChart.tsx:60 |
| DMF0084/demandTrend//call-proc | hook | 1 | Y | DemandForecastChart.tsx:52 |
| DMF0084/excess//call-proc | hook | 1 | Y | ExcessStatus.tsx:29 |
| DMF0084/forecastInfo//call-proc | hook | 1 | Y | ForecastInfo.tsx:18 |
| DMF0084/inventoryProjection//call-proc | hook | 1 | Y | InventoryProjectionChart.tsx:47 |
| DMF0084/kpi//call-proc | hook | 1 | Y | KpiSummary.tsx:89 |
| DMF0084/mapeTrend//call-proc | hook | 1 | Y | MapeChart.tsx:48 |
| DMF0084/productStatus//call-proc | hook | 1 | Y | ProductStatusGrid.tsx:41 |
| DMF0084/riskHeatmap//call-proc | hook | 1 | Y | RiskHeatMap.tsx:38 |
| DMF0084/lastUpdate//call-proc | hook | 1 | Y | DemandAsDashboard.tsx:197 |
| /DMF0084/excel-template-multi | http | 1 | Y | DemandAsDashboard.tsx:241 |
| /DMF0084/rma/SYNC/call-proc | http | 1 | Y | DemandAsDashboard.tsx:276 |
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
| aiModelAdj | divisionId yyyymmdd bizType endCustomer fromYyyymm toYyyymm | o_rc1 | PKG_DMF0084 P_DMF0084_GET_ |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| CustomDropdown | onChange | <arrow> setCode,setError | jsx | features/report/src/pages/dashboard/components/AdjReasonEditModal.tsx | 59 |
| InputField | onChange | <arrow> setText,setError | jsx | features/report/src/pages/dashboard/components/AdjReasonEditModal.tsx | 76 |
| Button | onClick | <arrow> onConfirm | jsx | features/report/src/pages/dashboard/components/AdjReasonEditModal.tsx | 89 |
| Button | onClick | handleConfirm | jsx | features/report/src/pages/dashboard/components/AdjReasonEditModal.tsx | 96 |
| grid | formatItem | handler | addHandler | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 324 |
| SearchArea | onSearch | handleSearch | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 491 |
| CustomDropdown | onChange | <arrow>  | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 509 |
| CustomDropdown | onChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 535 |
| CustomDropdown | onChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 553 |
| PeriodField | onChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 564 |
| DataGrid | cellEditEnded | handleAdjEdit | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 580 |
| DataGrid | pastedCell | handleAdjEdit | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 581 |
| AdjReasonEditModal | onClose | <arrow> setReasonEdit | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 590 |
| AdjReasonEditModal | onConfirm | handleReasonConfirm | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 591 |
| Button | onClick | <arrow> GridAction.excelDownload | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 603 |
| Button | onClick | <arrow> handleSave | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 612 |
| Button | onClick | <arrow> handleClose | jsx | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 619 |
| FileUploader | onFileChange | <arrow> setAlert,t,setFiles,value.slice,resetResult | jsx | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 258 |
| Button | onClick | <arrow> handleSave | jsx | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 285 |
| Button | onClick | <arrow> handleClose | jsx | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 289 |
| CustomDropdown | onChange | <arrow> onProductsChange | jsx | features/report/src/pages/dashboard/components/CoverMonthChart.tsx | 124 |
| globalThis.window | keydown | handler | addEventListener | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 85 |
| CustomDropdown | onChange | <arrow> onDivChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 121 |
| CustomDropdown | onChange | <arrow> onBaseYearChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 132 |
| CustomDropdown | onChange | <arrow> onBaseMonthChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 143 |
| CustomDropdown | onChange | <arrow> onBizTypeChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 160 |
| CustomDropdown | onChange | <arrow> onOemChange | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 174 |
| Button | onClick | onSearch | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 185 |
| Button | onClick | onAiModelAdj | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 196 |
| Button | onClick | onExcelForm | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 210 |
| Button | onClick | onExcelUpload | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 223 |
| IconButton | onClick | onSync | jsx | features/report/src/pages/dashboard/components/DashboardHeader.tsx | 233 |
| chart | rendered | <arrow> chart.axisX.convert,chart.axisY.convert,Number,Number.isFinite,e.engine.drawLine,e.engine.drawString | addHandler | features/report/src/pages/dashboard/components/DemandForecastChart.tsx | 112 |
| select | onChange | <arrow> onProductChange | jsx | features/report/src/pages/dashboard/components/DemandForecastChart.tsx | 142 |
| grid | formatItem | <arrow>  | addHandler | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 64 |
| chart | rendered | <arrow> chart.axisX.convert,chart.axisY.convert,Number,Number.isFinite,e.engine.drawLine,mark.label.split | addHandler | features/report/src/pages/dashboard/components/InventoryProjectionChart.tsx | 98 |
| select | onChange | <arrow> onProductChange | jsx | features/report/src/pages/dashboard/components/InventoryProjectionChart.tsx | 167 |
| select | onChange | <arrow> onProductChange | jsx | features/report/src/pages/dashboard/components/KpiSummary.tsx | 109 |
| select | onChange | <arrow> onProductChange | jsx | features/report/src/pages/dashboard/components/MapeChart.tsx | 106 |
| grid | formatItem | <arrow>  | addHandler | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 94 |
| DashboardHeader | onBaseYearChange | handleBaseYearChange | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 296 |
| DashboardHeader | onDivChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 301 |
| DashboardHeader | onBaseMonthChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 302 |
| DashboardHeader | onBizTypeChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 303 |
| DashboardHeader | onOemChange | <arrow> setDraft | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 304 |
| DashboardHeader | onSearch | handleRefresh | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 305 |
| DashboardHeader | onSync | hasButton('SYNC') && searchParams.div ? () => syncMutation.mutate() : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 306 |
| DashboardHeader | onAiModelAdj | canAiModelAdj ? () => setOpenAiModelAdj(true) : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 307 |
| DashboardHeader | onExcelForm | canExcelUpload ? () => void handleExcelForm() : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 309 |
| DashboardHeader | onExcelUpload | canExcelUpload ? () => setOpenAiUpload(true) : undefined | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 310 |
| KpiSummary | onProductChange | setKpiProduct | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 321 |
| DemandForecastChart | onProductChange | setDemandProduct | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 335 |
| InventoryProjectionChart | onProductChange | setInvProduct | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 342 |
| CoverMonthChart | onProductsChange | setCoverProducts | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 349 |
| MapeChart | onProductChange | setMapeProduct | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 360 |
| AiResultUploadModal | onUploaded | <arrow> hasButton,syncMutation.mutate,queryClient.invalidateQueries | jsx | features/report/src/pages/dashboard/DemandAsDashboard.tsx | 389 |
| chart | rendered | <arrow> host.querySelectorAll,labels.forEach,Number,l.getAttribute,top.getAttribute,Number.isFinite | addHandler | features/report/src/pages/dashboard/wijmo-axis-unit.ts | 8 |
| chart | rendered | <arrow> host.querySelectorAll<SVGElement>('.wj-legendellipse').forEach,host.querySelectorAll,el.setAttribute,chart.series.forEach,Boolean,line.setAttribute | addHandler | features/report/src/pages/dashboard/wijmo-legend.ts | 12 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 11 |
| CustomDropdown | 10 |
| Box | 8 |
| FormItem | 8 |
| Grid | 4 |
| CustomDialog | 3 |
| TextField | 3 |
| RiskCell | 3 |
| InputField | 2 |
| DataGrid | 2 |
| Label | 2 |
| SearchArea | 1 |
| PeriodField | 1 |
| AdjReasonEditModal | 1 |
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
| FIXED_SPEC | DIVISION_ID |  | 30 |  |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 67 |
| FIXED_SPEC | END_CUSTOMER |  | 80 |  |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 68 |
| FIXED_SPEC | MDM_CODE |  | 110 |  |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 69 |
| FIXED_SPEC | QTY_UNIT_CODE |  | 100 |  |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 70 |
| FIXED_SPEC | DEMAND_TYPE |  | 140 |  |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 71 |
| FIXED_SPEC | EDIT_FLAG |  | 60 |  |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 72 |
| toFixedColumns | GROUP_KEY | GROUP_KEY |  | true |  |  | meta-shape | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 78 |
| toFixedColumns | c.colNm | c.lbl ? t(...c.lbl) : s(rows.find(r => s(r.COLUMN_NAME) ===  | c.colWth | true |  |  | meta-map | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 79 |
| toMonthColumns | s(r.COLUMN_NAME) | month | Number(r.COLUMN_WIDTH) \|\| 70 | true |  |  | meta-map | features/report/src/pages/dashboard/components/AiModelAdjModal.tsx | 97 |
| col | colNm | colLblNm | colWth | true |  |  | meta-map | features/report/src/pages/dashboard/components/AiResultUploadModal.tsx | 78 |
| columns | product | header('PRODUCT', '_제품') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 53 |
| columns | stock | header('STOCK', '_현재 재고 (EA)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 54 |
| columns | demand12m | header('DEMAND12M', '_예상 수요 (12M)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 55 |
| columns | excessEa | header('EXCESSEA', '_Excess (EA)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 56 |
| columns | excessAmount | header('EXCESSAMOUNT', '_Excess 금액 (억원)') | * |  |  |  | object | features/report/src/pages/dashboard/components/ExcessStatus.tsx | 57 |
| columns | product | header('PRODUCT', '_제품') | 1.2* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 83 |
| columns | oem | header('OEM', '_OEM') | 1* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 84 |
| columns | bizType | header('BIZTYPE', '_Biz Type') | 0.9* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 85 |
| columns | stock | header('STOCK', '_현재 재고 (EA)') | 1.1* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 86 |
| columns | cover | header('COVER', '_Inventory Cover (개월)') | 1.6* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 87 |
| columns | shortageMonth | header('SHORTAGEMONTH', '_예상 부족월') | 1* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 88 |
| columns | action | header('ACTION', '_권고 Action') | 1.1* |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 89 |
| columns | status | header('STATUS', '_상태') | 56 |  |  |  | object | features/report/src/pages/dashboard/components/ProductStatusGrid.tsx | 90 |

## 7. 메시지 코드
| code | count |
|---|---|
| MSG00013 | 1 |
| LBL00625 | 1 |
| LBL00108 | 1 |
| LBL00716 | 2 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00001 | 2 |
| MSG00002 | 1 |
| MSG00703 | 1 |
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
| LBL01343 | 1 |
| LBL01318 | 1 |
| LBL01319 | 1 |
| LBL01320 | 1 |
| LBL00001 | 1 |
| LBL00086 | 1 |
| LBL00853 | 1 |
| LBL01323 | 1 |
| LBL01324 | 1 |
| LBL01325 | 1 |
| LBL01327 | 1 |
| LBL00112 | 1 |
| LBL00627 | 1 |
| LBL01279 | 1 |
| LBL01280 | 1 |
| LBL01281 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: DMF0084(4), DMF0074(1)
- SP/PKG: PKG_DMF0084(8), P_NICK_NAME(4), P_DMF0084_SET_SYNC(4), P_DMF0084_GET_MAPE_TREND(4), P_DMF0084_GET_LAST_UPDATE(3), P_DMF0084_GET_AI_MODEL_ADJ_TITLE(2), P_DMF0084_GET_AI_MODEL_ADJ(2), P_END_CUSTOMER(2), P_DMF0084_GET_EXCESS(2), P_DMF0084_GET_FORECAST_INFO(2), P_DMF0084_GET_KPI(2), P_DMF0084_GET_PRODUCT_STATUS(2), P_DMF0084_GET_RISK_HEATMAP(2), P_BIZ_TYPE(2), P_YYYYMMDD(2), P_DMF0084_SAVE_AI_MODEL_ADJ(1), P_DATA(1), P_FROM_YYYYMM(1), P_TO_YYYYMM(1), P_DMF0084_GET_COVER_TREND(1), P_DMF0084_GET_DEMAND_TREND(1), P_DMF0084_GET_INVENTORY_PROJECTION(1), P_DMF0084_GET_MAPE(1), P_DMF0084_AI_EXCEL_UPLOAD(1), P_DMF0084_GET_(1), P_DIVISION_ID(1), PR_DM_ANL_DMD_AS_FCST(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
(없음)

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

