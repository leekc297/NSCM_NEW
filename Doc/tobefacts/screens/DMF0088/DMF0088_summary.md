# DMF0088 — To-Be Fact Pack 요약

- page_key: `demand/exchange-rate-report` · feature: demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 17 · 엔드포인트 호출 10 (미해결 0, 주석 속 1) · 이벤트 17 · 컴포넌트 사용 47 · 하드코딩 컬럼 2 · 메시지 26
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 2건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/demand/src/pages/exchange-rate-report/components/ExchangeRateReportForm.tsx | component | 63 |
| features/demand/src/pages/exchange-rate-report/components/ExchangeRateReportModals.tsx | component | 38 |
| features/demand/src/pages/exchange-rate-report/components/modals/BizPlanExchangeRateModal.module.scss | component | 25 |
| features/demand/src/pages/exchange-rate-report/components/modals/BizPlanExchangeRateModal.tsx | component | 268 |
| features/demand/src/pages/exchange-rate-report/components/modals/ExchangeRateVersionModal.module.scss | component | 23 |
| features/demand/src/pages/exchange-rate-report/components/modals/ExchangeRateVersionModal.tsx | component | 147 |
| features/demand/src/pages/exchange-rate-report/components/RateGrid.module.scss | component | 19 |
| features/demand/src/pages/exchange-rate-report/components/RateGrid.tsx | component | 133 |
| features/demand/src/pages/exchange-rate-report/components/RateTypeBar.module.scss | component | 23 |
| features/demand/src/pages/exchange-rate-report/components/RateTypeBar.tsx | component | 65 |
| features/demand/src/pages/exchange-rate-report/exchange-rate-report.constants.ts | constants | 124 |
| features/demand/src/pages/exchange-rate-report/exchange-rate-report.types.ts | types | 70 |
| features/demand/src/pages/exchange-rate-report/ExchangeRateReport.tsx | page | 301 |
| features/demand/src/pages/exchange-rate-report/hooks/useBizPlanSave.ts | hook | 112 |
| features/demand/src/pages/exchange-rate-report/index.ts | index | 2 |
| features/demand/src/pages/exchange-rate-report/useExchangeRateReportStore.ts | store | 189 |
| features/demand/src/pages/exchange-rate-report/utils/exchange-rate-report.util.ts | util | 204 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 3 | Y | ExchangeRateReportForm.tsx:24 BizPlanExchangeRateModal.tsx:106 ExchangeRateReport.tsx:73 |
| DMF0088/bizPlan//call-proc | hook | 1 | Y | BizPlanExchangeRateModal.tsx:88 |
| DMF0088/version//call-proc | hook | 1 | Y | ExchangeRateVersionModal.tsx:36 |
| DMF0088/base//call-proc | hook | 1 | Y | ExchangeRateReport.tsx:85 |
| DMF0088/comp//call-proc | hook | 1 | Y | ExchangeRateReport.tsx:92 |
| /DMF0088/bizPlan/SAVE/call-proc | http | 1 | Y | useBizPlanSave.ts:32 |
| /admin/menu/DMF0088/column | http | 1 | Y | useExchangeRateReportStore.ts:143 |
| /admin/menu/DMF0088/search-conditions | http | 1 | Y | useExchangeRateReportStore.ts:169 |

## 3. procedures.d.ts 등재 시트
| sheet | request_keys | response_cursors | sp_hints |
|---|---|---|---|
| base | divisionId fromYyyymmdd toYyyymmdd exrtType versionNo | o_rc1 | PKG_DMF0088 P_DMF0088_GET_EXRT P_DMF0088_GET_BIZ_PLN P_DMF0088_SAVE_BIZ_PLN P_DMF0088_GET_VERSION |
| comp | divisionId fromYyyymmdd toYyyymmdd exrtType versionNo | o_rc1 | PKG_DMF0088 P_DMF0088_GET_EXRT P_DMF0088_GET_BIZ_PLN P_DMF0088_SAVE_BIZ_PLN P_DMF0088_GET_VERSION |
| bizPlan | divisionId fromYyyymm toYyyymm yyyymm currency exchangePrice | o_rc1 | PKG_DMF0088 P_DMF0088_GET_EXRT P_DMF0088_GET_BIZ_PLN P_DMF0088_SAVE_BIZ_PLN P_DMF0088_GET_VERSION |
| version | divisionId | o_rc1 | PKG_DMF0088 P_DMF0088_GET_EXRT P_DMF0088_GET_BIZ_PLN P_DMF0088_SAVE_BIZ_PLN P_DMF0088_GET_VERSION |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| SearchArea | onSearch | onSearch | jsx | features/demand/src/pages/exchange-rate-report/components/ExchangeRateReportForm.tsx | 32 |
| CustomDropdown | onChange | <arrow> setSearchParams,String | jsx | features/demand/src/pages/exchange-rate-report/components/ExchangeRateReportForm.tsx | 45 |
| PeriodField | onChange | <arrow> setSearchParams | jsx | features/demand/src/pages/exchange-rate-report/components/ExchangeRateReportForm.tsx | 56 |
| SearchArea | onSearch | <arrow> handleSearch | jsx | features/demand/src/pages/exchange-rate-report/components/modals/BizPlanExchangeRateModal.tsx | 177 |
| PeriodField | onChange | <arrow> setPeriod | jsx | features/demand/src/pages/exchange-rate-report/components/modals/BizPlanExchangeRateModal.tsx | 201 |
| Button | onClick | handleExcel | jsx | features/demand/src/pages/exchange-rate-report/components/modals/BizPlanExchangeRateModal.tsx | 242 |
| Button | onClick | <arrow> handleSave | jsx | features/demand/src/pages/exchange-rate-report/components/modals/BizPlanExchangeRateModal.tsx | 252 |
| Button | onClick | handleClose | jsx | features/demand/src/pages/exchange-rate-report/components/modals/BizPlanExchangeRateModal.tsx | 260 |
| Button | onClick | modalClose | jsx | features/demand/src/pages/exchange-rate-report/components/modals/ExchangeRateVersionModal.tsx | 130 |
| Button | onClick | handleOk | jsx | features/demand/src/pages/exchange-rate-report/components/modals/ExchangeRateVersionModal.tsx | 139 |
| g | formatItem | formatHandler | addHandler | features/demand/src/pages/exchange-rate-report/components/RateGrid.tsx | 103 |
| g | updatedLayout | normalizeHeader | addHandler | features/demand/src/pages/exchange-rate-report/components/RateGrid.tsx | 104 |
| CustomDropdown | onChange | <arrow> onTypeChange,String | jsx | features/demand/src/pages/exchange-rate-report/components/RateTypeBar.tsx | 39 |
| Button | onClick | <arrow> onOpenVersion | jsx | features/demand/src/pages/exchange-rate-report/components/RateTypeBar.tsx | 55 |
| RateTypeBar | onTypeChange | <arrow> setRateType | jsx | features/demand/src/pages/exchange-rate-report/ExchangeRateReport.tsx | 176 |
| RateTypeBar | onOpenVersion | <arrow> setVersionTarget | jsx | features/demand/src/pages/exchange-rate-report/ExchangeRateReport.tsx | 177 |
| ExchangeRateReportForm | onSearch | handleSearch | jsx | features/demand/src/pages/exchange-rate-report/ExchangeRateReport.tsx | 201 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 6 |
| ResultArea | 5 |
| FormItem | 4 |
| RateGrid | 4 |
| CustomDropdown | 3 |
| ProgressIndicator | 3 |
| SearchArea | 2 |
| Grid | 2 |
| PeriodField | 2 |
| CustomDialog | 2 |
| DataGrid | 2 |
| ExchangeRateVersionModal | 1 |
| BizPlanExchangeRateModal | 1 |
| FileExceldownloadIcon | 1 |
| ControlConfirmIcon | 1 |
| InputField | 1 |
| FunctionSearchIcon | 1 |
| RateTypeBar | 1 |
| MainTitle | 1 |
| ExchangeRateReportForm | 1 |
| SubTitle | 1 |
| ResultArea.Group | 1 |
| ExchangeRateReportModals | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| columns | c.key | label | c.width | true |  |  | meta-map | features/demand/src/pages/exchange-rate-report/components/modals/ExchangeRateVersionModal.tsx | 54 |
| leafOf | periodBindingOf(slot.key) | slot.name \|\| slot.key | valueMeta?.colWth ?? 80 | true |  | DataType.Number | object | features/demand/src/pages/exchange-rate-report/utils/exchange-rate-report.util.ts | 138 |

## 7. 메시지 코드
| code | count |
|---|---|
| LBL00112 | 1 |
| LBL00001 | 1 |
| LBL00674 | 1 |
| LBL00606 | 3 |
| MSG00001 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00097 | 1 |
| MSG00108 | 1 |
| MSG00137 | 1 |
| MSG00665 | 1 |
| MSG00704 | 1 |
| LBL00013 | 1 |
| LBL01372 | 1 |
| LBL01374 | 1 |
| LBL01375 | 1 |
| LBL01376 | 1 |
| LBL01377 | 1 |
| LBL01378 | 1 |
| LBL00670 | 1 |
| LBL00111 | 1 |
| LBL00627 | 1 |
| LBL00664 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: DMF0088(3)
- SP/PKG: PKG_DMF0088(2), P_DMF0088_GET_VERSION(2), P_DMF0088_GET_EXRT(1), P_DMF0088_GET_BIZ_PLN(1), P_DMF0088_SAVE_BIZ_PLN(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | bizPlan / SAVE 직접 호출 — 저장 인자가 CLOB 이라 공용 useProcMutation({ data: rows })로는 값이 실리지 않는다 | features/demand/src/pages/exchange-rate-report/hooks/useBizPlanSave.ts | 27 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

