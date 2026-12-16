# DMF0085 — To-Be Fact Pack 요약

- page_key: `demand/reporting-master` · feature: demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 10 · 엔드포인트 호출 6 (미해결 0, 주석 속 1) · 이벤트 8 · 컴포넌트 사용 18 · 하드코딩 컬럼 0 · 메시지 13
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/demand/src/pages/reporting-master/components/ReportingMasterForm.tsx | component | 152 |
| features/demand/src/pages/reporting-master/components/ReportingMasterGrid.tsx | component | 53 |
| features/demand/src/pages/reporting-master/components/ReportingMasterModals.tsx | component | 77 |
| features/demand/src/pages/reporting-master/hooks/useReportingMasterSave.ts | hook | 100 |
| features/demand/src/pages/reporting-master/index.ts | index | 2 |
| features/demand/src/pages/reporting-master/reporting-master.constants.ts | constants | 55 |
| features/demand/src/pages/reporting-master/reporting-master.types.ts | types | 23 |
| features/demand/src/pages/reporting-master/ReportingMaster.tsx | page | 179 |
| features/demand/src/pages/reporting-master/useReportingMasterStore.ts | store | 170 |
| features/demand/src/pages/reporting-master/utils/reporting-master.util.ts | util | 29 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 2 | Y | ReportingMasterForm.tsx:25 ReportingMaster.tsx:59 |
| /DMF0085/main/SAVE/call-proc | http | 1 | Y | useReportingMasterSave.ts:29 |
| DMF0085/main//call-proc | hook | 1 | Y | ReportingMaster.tsx:67 |
| /admin/menu/DMF0085/column | http | 1 | Y | useReportingMasterStore.ts:108 |
| /admin/menu/DMF0085/search-conditions | http | 1 | Y | useReportingMasterStore.ts:151 |

## 3. procedures.d.ts 등재 시트
| sheet | request_keys | response_cursors | sp_hints |
|---|---|---|---|
| main | divisionId fromYyyymmdd toYyyymmdd deptId endCustomer projectCode itemId aplCel | o_rc1 | PKG_DMF0085 P_DMF0085_GET_RPOT_MST P_DMF0085_SAVE_RPOT_MST DMF0002_GET_TITLESET_POPUP |
| titleSet | programId sheetName columnType divisionId | o_rc1 | PKG_DMF0085 P_DMF0085_GET_RPOT_MST P_DMF0085_SAVE_RPOT_MST DMF0002_GET_TITLESET_POPUP |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| CustomDropdown | onChange | <arrow> onPick,String(picked??'').split(',').filter,String(picked??'').split,String | jsx | features/demand/src/pages/reporting-master/components/ReportingMasterForm.tsx | 66 |
| SearchArea | onSearch | onSearch | jsx | features/demand/src/pages/reporting-master/components/ReportingMasterForm.tsx | 83 |
| CustomDropdown | onChange | <arrow> setSearchParams,String | jsx | features/demand/src/pages/reporting-master/components/ReportingMasterForm.tsx | 96 |
| ProjectField | onChange | <arrow> setSearchParams | jsx | features/demand/src/pages/reporting-master/components/ReportingMasterForm.tsx | 122 |
| ItemField | onChange | <arrow> setSearchParams | jsx | features/demand/src/pages/reporting-master/components/ReportingMasterForm.tsx | 132 |
| ColumnLayoutModal | onSave | <arrow> settings.filter,saveTitleSet({menuId:MENU_ID,sheetName:SHEETS.MAIN,columnType:TITLESET_COLUMN_TYPE,rows:visible.map((s,i)=>({name:s.COLUMN_NAME,sortOrderNo:i+1,colWidth:s.COL_WIDTH,cellColor:s.CELL_COLOR,textColor:s.TEXT_COLOR,})),}).then,saveTitleSet,visible.map,showAlert,t | jsx | features/demand/src/pages/reporting-master/components/ReportingMasterModals.tsx | 53 |
| ReportingMasterForm | onSearch | handleSearch | jsx | features/demand/src/pages/reporting-master/ReportingMaster.tsx | 129 |
| ReportingMasterModals | onSaved | <arrow> clearGrid,queryClient.invalidateQueries,fetchGridLayout | jsx | features/demand/src/pages/reporting-master/ReportingMaster.tsx | 167 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 2 |
| FormItem | 2 |
| CustomDropdown | 2 |
| SearchArea | 1 |
| ProjectField | 1 |
| ItemField | 1 |
| DataGrid | 1 |
| ColumnLayoutModal | 1 |
| MainTitle | 1 |
| ReportingMasterForm | 1 |
| SubTitle | 1 |
| IcGridColumnSetup | 1 |
| ReportingMasterGrid | 1 |
| ReportingMasterModals | 1 |
| ProgressIndicator | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| LBL00112 | 1 |
| LBL00001 | 1 |
| LBL00044 | 1 |
| LBL00080 | 1 |
| LBL01340 | 1 |
| MSG00001 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00097 | 1 |
| MSG00137 | 1 |
| LBL00605 | 2 |

## 8. 주석 속 As-is 참조
- 화면ID: DMF0085(3)
- SP/PKG: PKG_DMF0085(4), P_DMF0085_GET_RPOT_MST(1), P_DMF0085_SAVE_RPOT_MST(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | main / SAVE 직접 호출 — 저장 인자가 CLOB 이라 공용 useProcMutation({ data: rows })로는 값이 실리지 않는다 | features/demand/src/pages/reporting-master/hooks/useReportingMasterSave.ts | 24 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

