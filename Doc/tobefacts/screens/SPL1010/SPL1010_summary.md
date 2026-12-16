# SPL1010 — To-Be Fact Pack 요약

- page_key: `spms-production/sample-prod-plan` · feature: spms-production · As-is Fact Pack 없음(화면ID 미대응)
- 파일 11 · 엔드포인트 호출 9 (미해결 3, 주석 속 0) · 이벤트 15 · 컴포넌트 사용 14 · 하드코딩 컬럼 0 · 메시지 8
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanForm.module.scss | component | 42 |
| features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanForm.tsx | component | 96 |
| features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.module.scss | component | 15 |
| features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | component | 177 |
| features/spms-production/src/pages/sample-prod-plan/index.ts | index | 2 |
| features/spms-production/src/pages/sample-prod-plan/sample-prod-plan.constants.ts | constants | 53 |
| features/spms-production/src/pages/sample-prod-plan/sample-prod-plan.types.ts | types | 10 |
| features/spms-production/src/pages/sample-prod-plan/SampleProdPlan.tsx | page | 245 |
| features/spms-production/src/pages/sample-prod-plan/useSampleProdPlanStore.ts | store | 84 |
| features/spms-production/src/pages/sample-prod-plan/utils/sample-prod-plan.api.test.ts | test | 30 |
| features/spms-production/src/pages/sample-prod-plan/utils/sample-prod-plan.api.ts | api | 84 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SPL1010/prodPlan//call-proc | hook | 1 | Y | SampleProdPlan.tsx:63 |
| SPL1010/period//call-proc | hook | 1 | Y | SampleProdPlan.tsx:74 |
| /admin/menu/SPL1010/column | http | 1 | Y | useSampleProdPlanStore.ts:65 |
| /admin/menu/SPL1010/search-conditions | http | 1 | Y | useSampleProdPlanStore.ts:68 |
| /SPL1010/prodPlan/{btnCd}/call-proc | http | 1 | N | sample-prod-plan.api.ts:36 |
| SAVE/{?{activeFlag:text(row.CRUD_TYPE),boardId:text(row.BOARD_ID),boardTitle:text(row.B}//call-proc | callProc | 1 | N | sample-prod-plan.api.ts:51 |
| DOWNLOAD/{?{atchFileId}}//call-proc | callProc | 1 | N | sample-prod-plan.api.ts:73 |
| /SPL1010/prodPlan/SAVE/call-proc | propagated | 1 | Y | sample-prod-plan.api.ts:51 |
| /SPL1010/prodPlan/DOWNLOAD/call-proc | propagated | 1 | Y | sample-prod-plan.api.ts:73 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| SearchArea | onSearch | onSearch | jsx | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanForm.tsx | 34 |
| InputField | onChange | <arrow> set | jsx | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanForm.tsx | 47 |
| DatePickerCalendar | onChange | <arrow> set,date?.format | jsx | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanForm.tsx | 66 |
| DatePickerCalendar | onChange | <arrow> set,date?.format | jsx | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanForm.tsx | 81 |
| grid | formatItem | formatHandler | addHandler | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | 121 |
| grid | beginningEdit | lockEdit | addHandler | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | 122 |
| grid | pastingCell | lockEdit | addHandler | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | 123 |
| grid.hostElement | click | clickHandler | addEventListener | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | 124 |
| DataGrid | initialized | handleInitialized | jsx | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | 145 |
| Button | onPointerDown | <arrow>  | jsx | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | 160 |
| Button | onPointerUp | <arrow> onFileRegister | jsx | features/spms-production/src/pages/sample-prod-plan/components/SampleProdPlanGrid.tsx | 163 |
| SampleProdPlanForm | onSearch | setFilter | jsx | features/spms-production/src/pages/sample-prod-plan/SampleProdPlan.tsx | 217 |
| SampleProdPlanGrid | onFileCellClick | handleFileCellClick | jsx | features/spms-production/src/pages/sample-prod-plan/SampleProdPlan.tsx | 237 |
| SampleProdPlanGrid | onFileRegister | hasButton(BTN.SAVE) ? handleFileRegister : undefined | jsx | features/spms-production/src/pages/sample-prod-plan/SampleProdPlan.tsx | 238 |
| input | onChange | handleFilePicked | jsx | features/spms-production/src/pages/sample-prod-plan/SampleProdPlan.tsx | 241 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 2 |
| FormItem | 2 |
| DatePickerCalendar | 2 |
| SearchArea | 1 |
| InputField | 1 |
| DataGrid | 1 |
| Button | 1 |
| MainTitle | 1 |
| SampleProdPlanForm | 1 |
| SubTitle | 1 |
| SampleProdPlanGrid | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| LBL00112 | 1 |
| LBL00397 | 1 |
| LBL01157 | 1 |
| LBL01158 | 1 |
| MSG01085 | 1 |
| MSG01455 | 1 |
| MSG01506 | 1 |
| MSG00014 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM1010(4), SDM1020(1)
- SP/PKG: P_SDM1010_GET_PERIOD(3), PKG_SPL1010(2), PKG_SDM1010(2), P_SPL1010_SAVE_PROD_PLAN(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
(없음)

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

