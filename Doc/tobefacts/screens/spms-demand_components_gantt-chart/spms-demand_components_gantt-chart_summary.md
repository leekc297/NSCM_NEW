# spms-demand_components_gantt-chart — To-Be Fact Pack 요약

- page_key: `spms-demand/components/gantt-chart` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 6 · 엔드포인트 호출 0 (미해결 0, 주석 속 0) · 이벤트 6 · 컴포넌트 사용 1 · 하드코딩 컬럼 1 · 메시지 0
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 1건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/components/gantt-chart/gantt.utils.test.ts | test | 180 |
| features/spms-demand/src/components/gantt-chart/gantt.utils.ts | other | 304 |
| features/spms-demand/src/components/gantt-chart/ganttExcel.ts | other | 255 |
| features/spms-demand/src/components/gantt-chart/GanttGrid.module.scss | style | 88 |
| features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | page | 468 |
| features/spms-demand/src/components/gantt-chart/index.ts | index | 4 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
(없음)

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| g | resizedColumn | <arrow> Number,setColWidth | addHandler | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 267 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 272 |
| g | updatedView | paint | addHandler | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 374 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 396 |
| g | updatedLayout | applyHeaderHeight | addHandler | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 433 |
| DataGrid | initialized | handleInitialized | jsx | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 464 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| DataGrid | 1 |

## 6. 하드코딩 Grid 컬럼
| context | binding | header | width | visible | isReadOnly | dataType | via | file | line |
|---|---|---|---|---|---|---|---|---|---|
| leaf | bindingOf(b) | b.label | width | true | true |  | object | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 177 |

## 7. 메시지 코드
(없음)

## 8. 주석 속 As-is 참조
- 화면ID: SDM4010(1), SDM1020(1)
- SP/PKG: (없음)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | 20261014:변경전 const buckets: GanttBucket[] = buildAxis( rows.flatMap(row => row.tasks), normalizeBucket(bucket), range ); | features/spms-demand/src/components/gantt-chart/ganttExcel.ts | 132 |
| code | const bucOldkets = useMemo(() => buildAxis([], bucketType, range), [rows, bucketType, range]); | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 163 |
| code | console.log(`적용 너비: ${colWidth}`); | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 223 |
| code | console.log(`${i}.현재 너비: ${other.width}`); | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 227 |
| code | if (g.columns[e.col]?.binding === 'SOP_DATE') { const text = String(item?.[SOP_DATE]); e.cell.textContent = formatSopDate(text); } | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 247 |
| code | console.log(`열 인덱스 ${e.col}의 크기가 변경되었습니다.`); | features/spms-demand/src/components/gantt-chart/GanttGrid.tsx | 268 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

