# spms-demand_components_model-item-popup — To-Be Fact Pack 요약

- page_key: `spms-demand/components/model-item-popup` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 6 · 엔드포인트 호출 3 (미해결 0, 주석 속 0) · 이벤트 7 · 컴포넌트 사용 19 · 하드코딩 컬럼 1 · 메시지 6
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 1건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/components/model-item-popup/index.ts | index | 8 |
| features/spms-demand/src/components/model-item-popup/item-by-division-modal.constants.ts | constants | 61 |
| features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.module.scss | style | 18 |
| features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | page | 508 |
| features/spms-demand/src/components/model-item-popup/itemByDivisionModalStore.ts | store | 53 |
| features/spms-demand/src/components/model-item-popup/model-item-popup.utils.ts | other | 74 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 1 | Y | ItemByDivisionModal.tsx:131 |
| SDM2010/itemByDivision//call-proc | hook | 1 | Y | ItemByDivisionModal.tsx:174 |
| /admin/menu/SDM2010/column | http | 1 | Y | itemByDivisionModalStore.ts:35 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| SearchArea | onSearch | handleSearch | jsx | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 395 |
| InputField | onChange | <arrow> setItemId | jsx | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 448 |
| InputField | onKeyDown | <arrow> handleSearch | jsx | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 449 |
| CustomDropdown | onChange | <arrow> setSelectedItemType | jsx | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 465 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 481 |
| Button | onClick | handleSubmit | jsx | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 493 |
| Button | onClick | modalClose | jsx | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 500 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 4 |
| FormItem | 4 |
| CustomDropdown | 3 |
| Button | 2 |
| CustomDialog | 1 |
| ProgressIndicator | 1 |
| SearchArea | 1 |
| InputField | 1 |
| DataGrid | 1 |
| ControlConfirmIcon | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| gridStaticColumns | DIVISION_ID:DIVISION_ID,END_CUSTOMER:END_CUSTOMER | entry.colLblNm | entry.colWth | true |  |  | meta-map | features/spms-demand/src/components/model-item-popup/ItemByDivisionModal.tsx | 232 |

## 7. 메시지 코드
| code | count |
|---|---|
| LBL00343 | 1 |
| LBL00664 | 1 |
| LBL00001 | 1 |
| LBL00080 | 1 |
| LBL00618 | 1 |
| LBL00068 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: COM0008(4), DMF0072(1), SDM2010(1)
- SP/PKG: (없음)
## 9. 주석 처리된 코드 (현행 기능 아님)
(없음)

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

