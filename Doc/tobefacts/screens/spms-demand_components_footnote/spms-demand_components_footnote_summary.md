# spms-demand_components_footnote — To-Be Fact Pack 요약

- page_key: `spms-demand/components/footnote` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 7 · 엔드포인트 호출 0 (미해결 0, 주석 속 0) · 이벤트 9 · 컴포넌트 사용 2 · 하드코딩 컬럼 0 · 메시지 6
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/components/footnote/Footnote.module.scss | style | 46 |
| features/spms-demand/src/components/footnote/Footnote.tsx | page | 42 |
| features/spms-demand/src/components/footnote/footnote.types.ts | types | 21 |
| features/spms-demand/src/components/footnote/footnotes.ts | other | 58 |
| features/spms-demand/src/components/footnote/GridFootnotes.tsx | page | 147 |
| features/spms-demand/src/components/footnote/index.ts | index | 6 |
| features/spms-demand/src/components/footnote/useFootnoteTooltip.ts | hook | 80 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
(없음)

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| span | onMouseEnter | <arrow> show | jsx | features/spms-demand/src/components/footnote/Footnote.tsx | 28 |
| span | onMouseLeave | hide | jsx | features/spms-demand/src/components/footnote/Footnote.tsx | 29 |
| span | onClick | <arrow> togglePin | jsx | features/spms-demand/src/components/footnote/Footnote.tsx | 30 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/components/footnote/GridFootnotes.tsx | 113 |
| g | updatedView | restoreIcons | addHandler | features/spms-demand/src/components/footnote/GridFootnotes.tsx | 114 |
| g | scrollPositionChanged | close | addHandler | features/spms-demand/src/components/footnote/GridFootnotes.tsx | 115 |
| host | mouseover | handleOver | addEventListener | features/spms-demand/src/components/footnote/GridFootnotes.tsx | 116 |
| host | mouseleave | hide | addEventListener | features/spms-demand/src/components/footnote/GridFootnotes.tsx | 117 |
| document | mousedown | handleDown | addEventListener | features/spms-demand/src/components/footnote/useFootnoteTooltip.ts | 74 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Tooltip | 2 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| LBL01207 | 1 |
| LBL01210 | 1 |
| LBL01209 | 1 |
| LBL01206 | 1 |
| LBL01219 | 1 |
| LBL01208 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2010(3), SDM2020(1), SDM2030(1)
- SP/PKG: (없음)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| jsx | 사용: <span>라벨<Footnote note={…} /></span> | features/spms-demand/src/components/footnote/Footnote.tsx | 15 |
| jsx | ② 그 그리드에 <GridFootnotes grid={gridControl} footnotes={…} /> 가 아직 없으면 한 줄 붙인다 | features/spms-demand/src/components/footnote/footnotes.ts | 8 |
| jsx | ③ 그리드 밖 라벨이면 라벨 옆에 <Footnote note={…} /> 를 둔다 (영역 밑 문단이면 <FootnoteGuide note={…} />) | features/spms-demand/src/components/footnote/footnotes.ts | 9 |
| jsx | <GridFootnotes grid={gridControl} footnotes={…} /> | features/spms-demand/src/components/footnote/GridFootnotes.tsx | 13 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

