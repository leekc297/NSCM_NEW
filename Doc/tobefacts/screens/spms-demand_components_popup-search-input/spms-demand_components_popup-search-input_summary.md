# spms-demand_components_popup-search-input — To-Be Fact Pack 요약

- page_key: `spms-demand/components/popup-search-input` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 2 · 엔드포인트 호출 0 (미해결 0, 주석 속 0) · 이벤트 4 · 컴포넌트 사용 3 · 하드코딩 컬럼 0 · 메시지 0
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/components/popup-search-input/index.ts | index | 2 |
| features/spms-demand/src/components/popup-search-input/PopupSearchInput.tsx | page | 72 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
(없음)

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| InputField | onFocus | <arrow> onFocus | jsx | features/spms-demand/src/components/popup-search-input/PopupSearchInput.tsx | 46 |
| InputField | onBlur | <arrow> setText | jsx | features/spms-demand/src/components/popup-search-input/PopupSearchInput.tsx | 50 |
| InputField | onChange | <arrow> setText,onValueChange | jsx | features/spms-demand/src/components/popup-search-input/PopupSearchInput.tsx | 54 |
| Button | onClick | <arrow> onOpenPopup | jsx | features/spms-demand/src/components/popup-search-input/PopupSearchInput.tsx | 65 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| InputField | 1 |
| Button | 1 |
| FunctionSearchIcon | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
(없음)

## 8. 주석 속 As-is 참조
- 화면ID: (없음)
- SP/PKG: (없음)
## 9. 주석 처리된 코드 (현행 기능 아님)
(없음)

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

