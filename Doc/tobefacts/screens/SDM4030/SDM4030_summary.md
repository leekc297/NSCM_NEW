# SDM4030 — To-Be Fact Pack 요약

- page_key: `spms-demand/sample-approval` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 11 · 엔드포인트 호출 7 (미해결 0, 주석 속 1) · 이벤트 14 · 컴포넌트 사용 25 · 하드코딩 컬럼 0 · 메시지 15
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.module.scss | component | 16 |
| features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | component | 163 |
| features/spms-demand/src/pages/sample-approval/components/SampleApprovalGrid.module.scss | component | 38 |
| features/spms-demand/src/pages/sample-approval/components/SampleApprovalGrid.tsx | component | 246 |
| features/spms-demand/src/pages/sample-approval/index.ts | index | 2 |
| features/spms-demand/src/pages/sample-approval/sample-approval.constants.ts | constants | 183 |
| features/spms-demand/src/pages/sample-approval/sample-approval.types.ts | types | 22 |
| features/spms-demand/src/pages/sample-approval/SampleApproval.tsx | page | 211 |
| features/spms-demand/src/pages/sample-approval/useSampleApprovalStore.ts | store | 177 |
| features/spms-demand/src/pages/sample-approval/utils/sample-approval.validate.test.ts | test | 48 |
| features/spms-demand/src/pages/sample-approval/utils/sample-approval.validate.ts | util | 18 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 3 | Y | SampleApprovalForm.tsx:36 SampleApprovalForm.tsx:40 SampleApproval.tsx:129 |
| SDM1010/period//call-proc | hook | 1 | Y | SampleApproval.tsx:69 |
| SDM4030/sampleApproval//call-proc | hook | 1 | Y | SampleApproval.tsx:89 |
| /admin/menu/SDM4030/column | http | 1 | Y | useSampleApprovalStore.ts:123 |
| /admin/menu/SDM4030/search-conditions | http | 1 | Y | useSampleApprovalStore.ts:148 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| SearchArea | onSearch | onSearch | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | 54 |
| CustomDropdown | onChange | <arrow> set,String,onDivisionChange | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | 68 |
| CustomDropdown | onChange | <arrow> set,String | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | 89 |
| InputField | onChange | <arrow> set | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | 106 |
| InputField | onChange | <arrow> set | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | 121 |
| InputField | onChange | <arrow> set | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | 137 |
| DateRangeField | onChange | <arrow> set | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalForm.tsx | 152 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/pages/sample-approval/components/SampleApprovalGrid.tsx | 199 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/sample-approval/components/SampleApprovalGrid.tsx | 201 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/sample-approval/components/SampleApprovalGrid.tsx | 208 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/sample-approval/components/SampleApprovalGrid.tsx | 234 |
| SampleApprovalForm | onSearch | <arrow> handleSearch | jsx | features/spms-demand/src/pages/sample-approval/SampleApproval.tsx | 186 |
| SampleApprovalForm | onDivisionChange | handleDivisionChange | jsx | features/spms-demand/src/pages/sample-approval/SampleApproval.tsx | 187 |
| SampleApprovalGrid | onStatusClick | handleStatusClick | jsx | features/spms-demand/src/pages/sample-approval/SampleApproval.tsx | 206 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 6 |
| FormItem | 6 |
| InputField | 3 |
| CustomDropdown | 2 |
| SearchArea | 1 |
| DateRangeField | 1 |
| TagLayer | 1 |
| DataGrid | 1 |
| MainTitle | 1 |
| SampleApprovalForm | 1 |
| SubTitle | 1 |
| SampleApprovalGrid | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| MSG00097 | 1 |
| MSG00108 | 1 |
| LBL01232 | 1 |
| LBL01003 | 1 |
| LBL00869 | 1 |
| LBL01234 | 1 |
| LBL00857 | 1 |
| LBL00710 | 1 |
| LBL00112 | 1 |
| LBL01153 | 1 |
| LBL01152 | 2 |
| LBL00397 | 1 |
| LBL01188 | 1 |
| LBL01231 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM1020(9), SDM4030(5), SDM4010(2), SDM4020(1), SDM2040(1), SDM2020(1), SDM2050(1), SDM1010(1)
- SP/PKG: PKG_SDM4030(1), P_SDM4030_GET_SAMPLE_DEMAND_GANTT(1), P_DIVISION_ID(1), P_CUTOFF_WEEK(1), P_END_CUSTOMER(1), P_DPJT_NAME(1), P_PLAN_DATE_FR(1), P_PLAN_DATE_TO(1), P_BUCKET(1), P_SDM1010_GET_PERIOD(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | }); | features/spms-demand/src/pages/sample-approval/SampleApproval.tsx | 153 |
| endpoint | ⭐ 컬럼 메타 fetch (SHEET_COLUMNS — 시트별, 조회조건 Division 기준 + 저장 레이아웃 적용. SDM1020 store 동형) | features/spms-demand/src/pages/sample-approval/useSampleApprovalStore.ts | 116 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

