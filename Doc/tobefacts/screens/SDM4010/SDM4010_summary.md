# SDM4010 — To-Be Fact Pack 요약

- page_key: `spms-demand/yearly-sample-demand` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 11 · 엔드포인트 호출 9 (미해결 0, 주석 속 1) · 이벤트 10 · 컴포넌트 사용 25 · 하드코딩 컬럼 0 · 메시지 15
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.module.scss | component | 16 |
| features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | component | 179 |
| features/spms-demand/src/pages/yearly-sample-demand/index.ts | index | 2 |
| features/spms-demand/src/pages/yearly-sample-demand/useYearlySampleDemandStore.ts | store | 183 |
| features/spms-demand/src/pages/yearly-sample-demand/utils/yearly-sample-demand.gantt.test.ts | test | 83 |
| features/spms-demand/src/pages/yearly-sample-demand/utils/yearly-sample-demand.gantt.ts | util | 83 |
| features/spms-demand/src/pages/yearly-sample-demand/utils/yearly-sample-demand.validate.test.ts | test | 48 |
| features/spms-demand/src/pages/yearly-sample-demand/utils/yearly-sample-demand.validate.ts | util | 18 |
| features/spms-demand/src/pages/yearly-sample-demand/yearly-sample-demand.constants.ts | constants | 126 |
| features/spms-demand/src/pages/yearly-sample-demand/yearly-sample-demand.types.ts | types | 23 |
| features/spms-demand/src/pages/yearly-sample-demand/YearlySampleDemand.tsx | page | 274 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 4 | Y | YearlySampleDemandForm.tsx:39 YearlySampleDemandForm.tsx:43 YearlySampleDemand.tsx:130 YearlySampleDemand.tsx:131 |
| /admin/menu/SDM4010/column | http | 1 | Y | useYearlySampleDemandStore.ts:129 |
| /admin/menu/SDM4010/search-conditions | http | 1 | Y | useYearlySampleDemandStore.ts:154 |
| SDM1010/period//call-proc | hook | 1 | Y | YearlySampleDemand.tsx:70 |
| SDM4010/gantt//call-proc | hook | 1 | Y | YearlySampleDemand.tsx:90 |
| SDM4010/label/SEARCH/call-proc | callProc | 1 | Y | YearlySampleDemand.tsx:145 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| SearchArea | onSearch | onSearch | jsx | features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | 62 |
| CustomDropdown | onChange | <arrow> set,String,onDivisionChange | jsx | features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | 76 |
| CustomDropdown | onChange | <arrow> set,String | jsx | features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | 97 |
| InputField | onChange | <arrow> set | jsx | features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | 114 |
| DateRangeField | onChange | <arrow> set | jsx | features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | 129 |
| CustomDropdown | onChange | <arrow> set,String | jsx | features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | 144 |
| CustomDropdown | onChange | <arrow> set,String | jsx | features/spms-demand/src/pages/yearly-sample-demand/components/YearlySampleDemandForm.tsx | 166 |
| YearlySampleDemandForm | onSearch | <arrow> handleSearch | jsx | features/spms-demand/src/pages/yearly-sample-demand/YearlySampleDemand.tsx | 200 |
| YearlySampleDemandForm | onDivisionChange | handleDivisionChange | jsx | features/spms-demand/src/pages/yearly-sample-demand/YearlySampleDemand.tsx | 201 |
| ColumnLayoutModal | onSave | <arrow> settings.filter,saveTitleSet({menuId:MENU_ID,sheetName:SHEETS.GANTT,columnType:'C',rows:visible.map((setting,index)=>({name:setting.COLUMN_NAME,sortOrderNo:index+1,colWidth:setting.COL_WIDTH,cellColor:setting.CELL_COLOR,textColor:setting.TEXT_COLOR,})),}).then,saveTitleSet,visible.map,setAlert,t | jsx | features/spms-demand/src/pages/yearly-sample-demand/YearlySampleDemand.tsx | 232 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 6 |
| FormItem | 6 |
| CustomDropdown | 4 |
| SearchArea | 1 |
| InputField | 1 |
| DateRangeField | 1 |
| IcGridColumnSetup | 1 |
| MainTitle | 1 |
| YearlySampleDemandForm | 1 |
| SubTitle | 1 |
| ColumnLayoutModal | 1 |
| GanttGrid | 1 |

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
| LBL00669 | 1 |
| LBL00857 | 1 |
| LBL00710 | 1 |
| LBL00112 | 1 |
| LBL01153 | 1 |
| LBL01152 | 1 |
| LBL00605 | 1 |
| LBL00764 | 1 |
| LBL00765 | 1 |
| MSG00618 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM4010(9), SDM1020(7), SDM2050(1), SDM1010(1)
- SP/PKG: PKG_SDM4010(3), P_DPJT_NAME(2), P_SDM4010_GET_SAMPLE_DEMAND_GANTT(2), P_DIVISION_ID(1), P_CUTOFF_WEEK(1), P_END_CUSTOMER(1), P_PLAN_DATE_FR(1), P_PLAN_DATE_TO(1), P_BUCKET(1), P_SDM1010_GET_PERIOD(1), P_MODEL_CODE(1), P_MY_TEAM_YN(1), P_DPJT_WRITE_STATUS(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | ⭐ 컬럼 메타 fetch (SHEET_COLUMNS — 시트별, 조회조건 Division 기준 + 저장 레이아웃 적용. SDM1020 store 동형) | features/spms-demand/src/pages/yearly-sample-demand/useYearlySampleDemandStore.ts | 122 |
| code | }); | features/spms-demand/src/pages/yearly-sample-demand/YearlySampleDemand.tsx | 180 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

