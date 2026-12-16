# spms-demand__misc — To-Be Fact Pack 요약

- page_key: `spms-demand/_misc` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 12 · 엔드포인트 호출 2 (미해결 2, 주석 속 0) · 이벤트 12 · 컴포넌트 사용 0 · 하드코딩 컬럼 0 · 메시지 0
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/lib/attach-file.ts | other | 61 |
| features/spms-demand/src/lib/bulk-save.test.ts | test | 83 |
| features/spms-demand/src/lib/bulk-save.ts | other | 75 |
| features/spms-demand/src/lib/call-proc.ts | other | 97 |
| features/spms-demand/src/lib/comboCascadeAutoFill.ts | other | 172 |
| features/spms-demand/src/lib/date.ts | other | 41 |
| features/spms-demand/src/lib/grid.ts | other | 482 |
| features/spms-demand/src/lib/number.ts | other | 29 |
| features/spms-demand/src/lib/pendingBuild.ts | other | 64 |
| features/spms-demand/src/lib/sampleAuth.ts | other | 23 |
| features/spms-demand/src/lib/samplePanelWidth.ts | other | 106 |
| features/spms-demand/src/lib/search.ts | other | 31 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| {?url} | http | 1 | N | attach-file.ts:42 |
| /admin/menu/{PLAN_YIELD_MENU_ID}/column | http | 1 | N | samplePanelWidth.ts:72 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| grid | beginningEdit | capturePreValue | addHandler | features/spms-demand/src/lib/comboCascadeAutoFill.ts | 156 |
| grid | pastingCell | capturePreValue | addHandler | features/spms-demand/src/lib/comboCascadeAutoFill.ts | 157 |
| grid | cellEditEnded | handleEditEnded | addHandler | features/spms-demand/src/lib/comboCascadeAutoFill.ts | 158 |
| grid | pastedCell | handleEditEnded | addHandler | features/spms-demand/src/lib/comboCascadeAutoFill.ts | 159 |
| grid | cellEditEnding | <arrow> parseAnyDate(s.getCellData(e.row,e.col,false))?.format,parseAnyDate,s.getCellData,parseAnyDate(s.activeEditor?.value??editor.value)?.format | addHandler | features/spms-demand/src/lib/grid.ts | 46 |
| grid | beginningEdit | wrapAllColumnDataMaps | addHandler | features/spms-demand/src/lib/grid.ts | 139 |
| grid | pastingCell | wrapAllColumnDataMaps | addHandler | features/spms-demand/src/lib/grid.ts | 140 |
| grid | beginningEdit | wrapChildDataMap | addHandler | features/spms-demand/src/lib/grid.ts | 165 |
| grid | pastingCell | wrapChildDataMap | addHandler | features/spms-demand/src/lib/grid.ts | 166 |
| grid | formatItem | <arrow> sender.editRange?.contains,toText | addHandler | features/spms-demand/src/lib/grid.ts | 179 |
| grid | formatItem | <arrow> cell.querySelector(`:scope>.${HEADER_HELP_ICON_CLASS}`)?.remove,cell.querySelector,cell.removeAttribute,sender.getMergedRange,getHelp,document.createElement | addHandler | features/spms-demand/src/lib/grid.ts | 216 |
| grid | updatedLayout | apply | addHandler | features/spms-demand/src/lib/grid.ts | 444 |

## 5. 컴포넌트 사용 집계
(없음)

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
(없음)

## 8. 주석 속 As-is 참조
- 화면ID: SDM1010(8), SDM2020(8), SDM2010(6), SDM2030(3), SDM5010(2), SDM3010(1), DMF0044(1), SDM1020(1)
- SP/PKG: PKG_SPL1010(2), P_SPL1010_GET_ATCH_FILE(1), P_SES_USER_ID(1), P_SOP_DATE(1), PKG_SDM2010(1), P_SDM2010_GET_PJT_SAMPLE_BUILD(1), PKG_SDM1010(1), P_SDM1010_GET_PERIOD(1), P_FR_DATE_VAL(1), P_FR_BUCKET_TYPE(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| jsx | 사용: const press = useCellButtonPress(); <Button {...press(`${rowKey}:approve`, () => ...)} /> | features/spms-demand/src/lib/grid.ts | 413 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

