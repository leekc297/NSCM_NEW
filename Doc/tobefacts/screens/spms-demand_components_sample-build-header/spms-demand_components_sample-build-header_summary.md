# spms-demand_components_sample-build-header — To-Be Fact Pack 요약

- page_key: `spms-demand/components/sample-build-header` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 3 · 엔드포인트 호출 1 (미해결 0, 주석 속 0) · 이벤트 6 · 컴포넌트 사용 5 · 하드코딩 컬럼 0 · 메시지 8
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/components/sample-build-header/index.ts | index | 3 |
| features/spms-demand/src/components/sample-build-header/SampleBuildHeader.module.scss | style | 176 |
| features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | page | 251 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 1 | Y | SampleBuildHeader.tsx:97 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| CustomDropdown | onChange | <arrow> onFormChange | jsx | features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | 139 |
| CustomDropdown | onChange | <arrow> onFormChange | jsx | features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | 147 |
| CustomDropdown | onChange | <arrow> onFormChange | jsx | features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | 165 |
| InputField | onChange | <arrow> onFormChange | jsx | features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | 208 |
| textarea | onChange | <arrow> noteEdit.onChange | jsx | features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | 216 |
| Button | onClick | onOpenPicUserPopup | jsx | features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | 241 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| CustomDropdown | 3 |
| InputField | 1 |
| Button | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| LBL01160 | 1 |
| LBL00873 | 1 |
| LBL01026 | 1 |
| LBL01035 | 1 |
| LBL01025 | 1 |
| LBL01027 | 1 |
| LBL01201 | 1 |
| LBL01202 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2010(4), SDM2020(3), SDM2030(3), SDM2050(1)
- SP/PKG: PKG_SDM2010(1), P_SDM2010_GET_PJT_SAMPLE_BUILD(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | const COMBO_ID = { BUILD_TYPE: 'DpjtBuildType', SEQ: 'SpmsSeqList' } as const; | features/spms-demand/src/components/sample-build-header/SampleBuildHeader.tsx | 52 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

