# shipping_components_approval-user-modal — To-Be Fact Pack 요약

- page_key: `shipping/components/approval-user-modal` · feature: shipping · As-is Fact Pack 없음(화면ID 미대응)
- 파일 2 · 엔드포인트 호출 1 (미해결 1, 주석 속 0) · 이벤트 6 · 컴포넌트 사용 6 · 하드코딩 컬럼 4 · 메시지 4
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 4건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/shipping/src/components/approval-user-modal/ApprovalUserModal.module.scss | style | 32 |
| features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | page | 291 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| /{menuId}/{sheetNm}/USER_CHECK/call-proc | http | 1 | N | ApprovalUserModal.tsx:159 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| globalThis.window | keydown | onKeyDown | addEventListener | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 219 |
| InputField | onChange | <arrow> setKeyword | jsx | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 254 |
| InputField | onKeyDown | <arrow> findData | jsx | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 255 |
| Button | onClick | <arrow> findData | jsx | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 260 |
| Button | onClick | handleSelect | jsx | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 279 |
| Button | onClick | modalClose | jsx | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 282 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 3 |
| CustomDialog | 1 |
| InputField | 1 |
| DataGrid | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| POPUP_COLUMNS | USERID | User ID | 80 | true |  |  | meta-shape | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 98 |
| POPUP_COLUMNS | USERNAME | User Name | 120 | true |  |  | meta-shape | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 106 |
| POPUP_COLUMNS | USERNAME_E | English Name | 120 | true |  |  | meta-shape | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 114 |
| POPUP_COLUMNS | DEPT_NAME | Dept Name | 240 | true |  |  | meta-shape | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 122 |

## 7. 메시지 코드
| code | count |
|---|---|
| LBL01052 | 1 |
| LBL00112 | 1 |
| LBL00359 | 1 |
| LBL00107 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SSP0200(5), SSP0201(2), SSP0024(2), SSP0002(1), SSP0050(1), COM0010(1), SSP0014(1), SSP0020(1), SSP0025(1)
- SP/PKG: PKG_SSP0002(2), P_SSP0002_GET_USER_INFO_LIST(2), SSP0002_GET_USER_INFO_LIST(1), P_SEARCH(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | · `display` 누락 -> `DataGrid.tsx:979` 의 `filter(column => column.display)` 에서 전건 탈락 | features/shipping/src/components/approval-user-modal/ApprovalUserModal.tsx | 90 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

