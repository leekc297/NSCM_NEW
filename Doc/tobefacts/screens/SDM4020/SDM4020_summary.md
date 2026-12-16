# SDM4020 — To-Be Fact Pack 요약

- page_key: `spms-demand/sample-demand` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 16 · 엔드포인트 호출 12 (미해결 2, 주석 속 1) · 이벤트 31 · 컴포넌트 사용 34 · 하드코딩 컬럼 0 · 메시지 25
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/sample-demand/components/ConFirmQtyPopup.module.scss | component | 168 |
| features/spms-demand/src/pages/sample-demand/components/ConFirmQtyPopup.tsx | component | 295 |
| features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.module.scss | component | 31 |
| features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | component | 253 |
| features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.module.scss | component | 38 |
| features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | component | 420 |
| features/spms-demand/src/pages/sample-demand/index.ts | index | 2 |
| features/spms-demand/src/pages/sample-demand/sample-demand.constants.ts | constants | 196 |
| features/spms-demand/src/pages/sample-demand/sample-demand.types.ts | types | 31 |
| features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | page | 472 |
| features/spms-demand/src/pages/sample-demand/useSampleDemandStore.ts | store | 196 |
| features/spms-demand/src/pages/sample-demand/utils/sample-demand.api.ts | api | 37 |
| features/spms-demand/src/pages/sample-demand/utils/sample-demand.payload.test.ts | test | 44 |
| features/spms-demand/src/pages/sample-demand/utils/sample-demand.payload.ts | util | 27 |
| features/spms-demand/src/pages/sample-demand/utils/sample-demand.validate.test.ts | test | 39 |
| features/spms-demand/src/pages/sample-demand/utils/sample-demand.validate.ts | util | 20 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 4 | Y | SampleDemandForm.tsx:40 SampleDemandForm.tsx:44 SampleDemand.tsx:237 SampleDemand.tsx:239 |
| SDM1010/period//call-proc | hook | 1 | Y | SampleDemand.tsx:111 |
| {?DOE_MENU_ID}/{?DOE_SHEETS.BUILD}//call-proc | hook | 1 | N | SampleDemand.tsx:125 |
| {?DOE_MENU_ID}/{?DOE_SHEETS.DOE}//call-proc | hook | 1 | N | SampleDemand.tsx:133 |
| SDM4020/oldDemand//call-proc | hook | 1 | Y | SampleDemand.tsx:141 |
| SDM4020/demand//call-proc | hook | 1 | Y | SampleDemand.tsx:195 |
| /admin/menu/SDM4020/column | http | 1 | Y | useSampleDemandStore.ts:149 |
| /admin/menu/SDM4020/search-conditions | http | 1 | Y | useSampleDemandStore.ts:167 |
| /SDM4020/demand/SAVE/call-proc | http | 1 | Y | sample-demand.api.ts:31 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/ConFirmQtyPopup.tsx | 233 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/ConFirmQtyPopup.tsx | 239 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/sample-demand/components/ConFirmQtyPopup.tsx | 282 |
| SearchArea | onSearch | onSearch | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 79 |
| CustomDropdown | onChange | <arrow> set,String,onDivisionChange | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 93 |
| CustomDropdown | onChange | <arrow> set,String | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 119 |
| PopupSearchInput | onValueChange | <arrow> set | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 134 |
| PopupSearchInput | onOpenPopup | <arrow> setPopupType,setPreSearchParams,toMultiParam,setModelPopupOpen | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 135 |
| DateRangeField | onChange | <arrow> set | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 160 |
| CustomDropdown | onChange | <arrow> set,String | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 180 |
| CustomDropdown | onChange | <arrow> set,String | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 200 |
| PopupSearchInput | onValueChange | <arrow> set | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 213 |
| PopupSearchInput | onOpenPopup | <arrow> setPopupType,setPreSearchParams,toMultiParam,setModelPopupOpen | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 214 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 249 |
| g | beginningEdit | beginningEditHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 260 |
| g | pastingCell | beginningEditHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 261 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 279 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 286 |
| g | cellEditEnded | cellEditEndedHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 303 |
| g | copying | handleCopying | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 357 |
| g | pastingCell | startGateHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 358 |
| g | pasted | endGateHandler | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 359 |
| g | updatedLayout | applyHeaderHeight | addHandler | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 388 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/sample-demand/components/SampleDemandGrid.tsx | 409 |
| SampleDemandForm | onSearch | <arrow> handleSearch | jsx | features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | 380 |
| SampleDemandForm | onDivisionChange | handleDivisionChange | jsx | features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | 381 |
| SampleDemandGrid | onStatusClick | handleStatusClick | jsx | features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | 404 |
| ColumnLayoutModal | onSave | <arrow> settings.filter,saveTitleSet({menuId:MENU_ID,sheetName:COLUMN_SHEET.DEMAND,columnType:'C',rows:visible.map((setting,index)=>({name:setting.COLUMN_NAME,sortOrderNo:index+1,colWidth:setting.COL_WIDTH,cellColor:setting.CELL_COLOR,textColor:setting.TEXT_COLOR,})),}).then,saveTitleSet,visible.map,setAlert,t | jsx | features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | 425 |
| DoeSheetPopup | onClose | handleCloseDoe | jsx | features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | 456 |
| DoeSheetPopup | onSave | handleSaveDoe | jsx | features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | 460 |
| ConFirmQtyPopup | onClose | handleCloseOld | jsx | features/spms-demand/src/pages/sample-demand/SampleDemand.tsx | 464 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Grid | 7 |
| FormItem | 7 |
| CustomDropdown | 4 |
| DataGrid | 2 |
| PopupSearchInput | 2 |
| CustomDialog | 1 |
| SearchArea | 1 |
| DateRangeField | 1 |
| ItemByDivisionModal | 1 |
| IcGridColumnSetup | 1 |
| MainTitle | 1 |
| SampleDemandForm | 1 |
| SubTitle | 1 |
| SampleDemandGrid | 1 |
| ColumnLayoutModal | 1 |
| DoeSheetPopup | 1 |
| ConFirmQtyPopup | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| MSG00097 | 1 |
| MSG00108 | 1 |
| MSG00001 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00719 | 1 |
| LBL01232 | 1 |
| LBL01003 | 1 |
| LBL00873 | 1 |
| LBL01153 | 1 |
| LBL01233 | 1 |
| LBL01234 | 1 |
| LBL01006 | 1 |
| LBL01152 | 1 |
| LBL01151 | 1 |
| LBL01154 | 1 |
| LBL00112 | 1 |
| LBL00605 | 1 |
| LBL00764 | 1 |
| LBL00765 | 1 |
| LBL00767 | 1 |
| LBL01217 | 1 |
| LBL01159 | 1 |
| MSG00618 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM4020(10), SDM1020(6), SDM2040(4), SDM4010(4), SDM2030(3), SDM2020(3), SDM1010(2), SDM2010(1), SDM2050(1), SDM2060(1)
- SP/PKG: PKG_SDM4020(4), P_SDM4020_SAVE_SAMPLE_DEMAND(4), P_SDM4020_GET_SAMPLE_DEMAND(2), P_DPJT_MGMT_NO(2), P_DIVISION_ID(1), P_END_CUSTOMER(1), P_REG_REQ_DATE_FR(1), P_DPJT_CODE(1), P_CUTOFF_WEEK(1), P_PLANT_ID(1), P_MODEL_CODE(1), P_PRD_REQ_DATE(1), P_ALL_VERSION_YN(1), P_APR_VERSION_YN(1), P_ACTIVE_FLAG(1), P_DPJT_KEY(1), P_SAMPLE_VERSION(1), P_CA_COAT_YN(1), P_AN_COAT_YN(1), P_PKG_YN(1), P_MODULE_YN(1), P_PROD_COMP_CA_YN(1), P_PROD_COMP_AN_YN(1), P_PROD_COMP_ASSY_YN(1), P_PROD_COMP_MODL_YN(1), P_SES_DIVISION_ID(1), P_SDM1010_GET_PERIOD(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | e.cell.classList.toggle(styles.gubunCell, inGubunBlock); | features/spms-demand/src/pages/sample-demand/components/ConFirmQtyPopup.tsx | 184 |
| code | useEffect(() => { if (sc.cutoffWeeks !== '' \|\| cutoffWeekOptions.length === 0) return; set({ cutoffWeeks: cutoffWeekOptions[0].value }); }, [cutoffWeekOptions, sc.cutoffWeeks, set]); | features/spms-demand/src/pages/sample-demand/components/SampleDemandForm.tsx | 62 |
| code | 생산요청 : SDM2010 계획수율 : SDM2020 제품사양 : SDM2030 수량확정 : SDM2040 요청품의 : SDM2050 제작품의 : SDM2060 Cathode Coating(J/R (m)) -CA_COAT_QTY : Anode Coating(J/R (m)) -AN_COAT_QTY : EOL(ea (Cell))-PKG_QTY : Module(ea (Module)) -MODULE_QTY : Pack(ea Modul | features/spms-demand/src/pages/sample-demand/sample-demand.constants.ts | 147 |
| endpoint | ⭐ 컬럼 메타 fetch (SHEET_COLUMNS — 조회조건 Division 기준 + 저장 레이아웃 적용. SDM4010 store 동형) | features/spms-demand/src/pages/sample-demand/useSampleDemandStore.ts | 141 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

