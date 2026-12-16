# SDM2010 — To-Be Fact Pack 요약

- page_key: `spms-demand/production-request` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 17 · 엔드포인트 호출 20 (미해결 2, 주석 속 2) · 이벤트 39 · 컴포넌트 사용 20 · 하드코딩 컬럼 0 · 메시지 23
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/production-request/components/SampleBuildPanel.module.scss | component | 30 |
| features/spms-demand/src/pages/production-request/components/SampleBuildPanel.tsx | component | 127 |
| features/spms-demand/src/pages/production-request/components/SampleDemandGrid.module.scss | component | 24 |
| features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | component | 841 |
| features/spms-demand/src/pages/production-request/components/SampleTree.module.scss | component | 36 |
| features/spms-demand/src/pages/production-request/components/SampleTree.tsx | component | 67 |
| features/spms-demand/src/pages/production-request/index.ts | index | 2 |
| features/spms-demand/src/pages/production-request/production-request.constants.ts | constants | 168 |
| features/spms-demand/src/pages/production-request/production-request.types.ts | types | 33 |
| features/spms-demand/src/pages/production-request/ProductionRequest.module.scss | style | 75 |
| features/spms-demand/src/pages/production-request/ProductionRequest.tsx | page | 683 |
| features/spms-demand/src/pages/production-request/useProductionRequestStore.ts | store | 132 |
| features/spms-demand/src/pages/production-request/utils/production-request.api.ts | api | 197 |
| features/spms-demand/src/pages/production-request/utils/production-request.editLock.test.ts | test | 23 |
| features/spms-demand/src/pages/production-request/utils/production-request.editLock.ts | util | 31 |
| features/spms-demand/src/pages/production-request/utils/production-request.reqRoute.ts | util | 35 |
| features/spms-demand/src/pages/production-request/utils/production-request.tree.ts | util | 158 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| (useTabComboQueries) | hook | 1 | Y | SampleDemandGrid.tsx:141 |
| (useTabLookupQueries) | hook | 1 | Y | SampleDemandGrid.tsx:160 |
| {?SDM1010_MENU_ID}/{?SDM1010_SHEETS.POPUP_USER}/SEARCH/call-proc | callProc | 1 | N | SampleDemandGrid.tsx:436 |
| SDM2010/tree//call-proc | hook | 1 | Y | ProductionRequest.tsx:97 |
| SDM2010/process//call-proc | hook | 1 | Y | ProductionRequest.tsx:104 |
| SDM2010/build//call-proc | hook | 1 | Y | ProductionRequest.tsx:112 |
| SDM2010/demand//call-proc | hook | 1 | Y | ProductionRequest.tsx:120 |
| SDM2010/pic/SEARCH/call-proc | callProc | 1 | Y | ProductionRequest.tsx:180 |
| /admin/menu/SDM2010/column | http | 1 | Y | useProductionRequestStore.ts:114 |
| /SDM2010/tree\|process\|build\|demand\|picUserList\|poppic\|pic/{btnCd}/call-proc | http | 1 | N | production-request.api.ts:27 |
| SDM2010/build/SAVEBUILD/call-proc | callProc | 1 | Y | production-request.api.ts:49 |
| SDM2010/build/SAVENOTE/call-proc | callProc | 1 | Y | production-request.api.ts:62 |
| SDM2010/build/DELETE/call-proc | callProc | 1 | Y | production-request.api.ts:70 |
| /SDM2010/demand/SAVE/call-proc | http | 1 | Y | production-request.api.ts:118 |
| SDM2010/demand/SAVEAUTH/call-proc | callProc | 1 | Y | production-request.api.ts:153 |
| /SDM2010/tree\|process\|build\|demand\|picUserList\|poppic\|pic/pic/call-proc | propagated | 1 | Y | ProductionRequest.tsx:180 |
| /SDM2010/tree\|process\|build\|demand\|picUserList\|poppic\|pic/SAVEBUILD/call-proc | propagated | 1 | Y | production-request.api.ts:49 |
| /SDM2010/tree\|process\|build\|demand\|picUserList\|poppic\|pic/SAVENOTE/call-proc | propagated | 1 | Y | production-request.api.ts:62 |
| /SDM2010/tree\|process\|build\|demand\|picUserList\|poppic\|pic/DELETE/call-proc | propagated | 1 | Y | production-request.api.ts:70 |
| /SDM2010/tree\|process\|build\|demand\|picUserList\|poppic\|pic/SAVEAUTH/call-proc | propagated | 1 | Y | production-request.api.ts:153 |

## 3. procedures.d.ts 등재 시트
| sheet | request_keys | response_cursors | sp_hints |
|---|---|---|---|
| tree | sesDivisionId | data | P_SDM2010_GET_PJT_SAMPLE_TREE P_SES_DIVISION_ID P_SES_USER_ID P_SDM2010_GET_PJT_SAMPLE_PROCESS P_DPJT_CODE P_DPJT_BUILD_NO P_SDM2010_GET_PJT_SAMPLE_BUILD PKG_SDM2010 P_SDM2010_SAVE_PJT_SAMPLE_BUILD P_DPJT_BUILD_SEQ P_DPJT_BIND_SEQ P_SDM2010_SAVE_PJT_SAMPLE_DEMAND |
| process | dpjtCode dpjtBuildNo sesDivisionId | data | P_SDM2010_GET_PJT_SAMPLE_TREE P_SES_DIVISION_ID P_SES_USER_ID P_SDM2010_GET_PJT_SAMPLE_PROCESS P_DPJT_CODE P_DPJT_BUILD_NO P_SDM2010_GET_PJT_SAMPLE_BUILD PKG_SDM2010 P_SDM2010_SAVE_PJT_SAMPLE_BUILD P_DPJT_BUILD_SEQ P_DPJT_BIND_SEQ P_SDM2010_SAVE_PJT_SAMPLE_DEMAND |
| build | dpjtCode dpjtBuildNo sesDivisionId | data | P_SDM2010_GET_PJT_SAMPLE_TREE P_SES_DIVISION_ID P_SES_USER_ID P_SDM2010_GET_PJT_SAMPLE_PROCESS P_DPJT_CODE P_DPJT_BUILD_NO P_SDM2010_GET_PJT_SAMPLE_BUILD PKG_SDM2010 P_SDM2010_SAVE_PJT_SAMPLE_BUILD P_DPJT_BUILD_SEQ P_DPJT_BIND_SEQ P_SDM2010_SAVE_PJT_SAMPLE_DEMAND |
| demand | dpjtCode dpjtBuildNo sesDivisionId | data | P_SDM2010_GET_PJT_SAMPLE_TREE P_SES_DIVISION_ID P_SES_USER_ID P_SDM2010_GET_PJT_SAMPLE_PROCESS P_DPJT_CODE P_DPJT_BUILD_NO P_SDM2010_GET_PJT_SAMPLE_BUILD PKG_SDM2010 P_SDM2010_SAVE_PJT_SAMPLE_BUILD P_DPJT_BUILD_SEQ P_DPJT_BIND_SEQ P_SDM2010_SAVE_PJT_SAMPLE_DEMAND |

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| Button | onClick | onCancel | jsx | features/spms-demand/src/pages/production-request/components/SampleBuildPanel.tsx | 77 |
| Button | onClick | onInsert | jsx | features/spms-demand/src/pages/production-request/components/SampleBuildPanel.tsx | 86 |
| Button | onClick | onDelete | jsx | features/spms-demand/src/pages/production-request/components/SampleBuildPanel.tsx | 94 |
| Button | onClick | onSave | jsx | features/spms-demand/src/pages/production-request/components/SampleBuildPanel.tsx | 101 |
| SampleBuildHeader | onFormChange | onFormChange | jsx | features/spms-demand/src/pages/production-request/components/SampleBuildPanel.tsx | 115 |
| SampleBuildHeader | onOpenPicUserPopup | onOpenPicUserPopup | jsx | features/spms-demand/src/pages/production-request/components/SampleBuildPanel.tsx | 117 |
| grid | formatItem | formatCornerHeader | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 233 |
| grid | formatItem | formatModalIcon | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 315 |
| g | beginningEdit | editGateHandler | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 344 |
| g | pastingCell | editGateHandler | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 345 |
| g | updatedLayout | applyDataMaps | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 368 |
| g | cellEditEnded | handleReqRouteChanged | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 405 |
| g | pastedCell | handleReqRouteChanged | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 406 |
| g | cellEditEnded | handlePicChanged | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 500 |
| g | pastedCell | handlePicChanged | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 501 |
| g | prepareCellForEdit | editDataHandler | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 502 |
| g | cellEditEnding | editChangeHandler | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 637 |
| g | beginningEdit | beginningEditHandler | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 708 |
| host | dblclick | handleDblClick | addEventListener | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 709 |
| g | pasted | endGateHandler | addHandler | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 710 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 813 |
| DataGrid | loadedRows | handleLoadedRows | jsx | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 814 |
| DataGrid | formatItem | handleFormatItem | jsx | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 815 |
| UserSearchPopup | onClose | <arrow> setPicTarget | jsx | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 821 |
| UserSearchPopup | onSelect | handlePicSelect | jsx | features/spms-demand/src/pages/production-request/components/SampleDemandGrid.tsx | 822 |
| Switch | onChange | <arrow> onToggleProgress | jsx | features/spms-demand/src/pages/production-request/components/SampleTree.tsx | 49 |
| Tree | onClick | <arrow> onNodeClick | jsx | features/spms-demand/src/pages/production-request/components/SampleTree.tsx | 59 |
| SampleStatusTree | onToggleProgress | setInProgressOnly | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 597 |
| SampleStatusTree | onSelectBuild | handleSelectBuild | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 598 |
| SampleStatusTree | onSelectProject | handleSelectProject | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 599 |
| SampleProcessFlow | onTitle | handleTitle | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 608 |
| SampleBuildPanel | onFormChange | <arrow> setBuildForm | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 615 |
| SampleBuildPanel | onInsert | handleBuildInsert | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 616 |
| SampleBuildPanel | onCancel | handleBuildCancel | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 617 |
| SampleBuildPanel | onDelete | handlePanelDelete | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 618 |
| SampleBuildPanel | onSave | buildInsertMode ? handleBuildSave : handleNoteSave | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 620 |
| SampleBuildPanel | onOpenPicUserPopup | handlePicUserPopup | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 629 |
| PicUserPopup | onClose | <arrow> setPicUserOpen | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 677 |
| PicUserPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 678 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 4 |
| SampleLeftPanel | 1 |
| SampleBuildHeader | 1 |
| FootnoteGuide | 1 |
| DataGrid | 1 |
| GridFootnotes | 1 |
| UserSearchPopup | 1 |
| ItemByDivisionModal | 1 |
| Switch | 1 |
| Tree | 1 |
| MainTitle | 1 |
| SampleStatusTree | 1 |
| SampleProcessFlow | 1 |
| SampleBuildPanel | 1 |
| SubTitle | 1 |
| SampleDemandGrid | 1 |
| PicUserPopup | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| LBL01022 | 1 |
| LBL00394 | 1 |
| LBL01028 | 1 |
| LBL00407 | 1 |
| LBL00395 | 1 |
| LBL00674 | 1 |
| LBL01020 | 1 |
| LBL01021 | 2 |
| MSG00001 | 1 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00013 | 1 |
| MSG00014 | 1 |
| MSG00703 | 1 |
| MSG01453 | 1 |
| MSG00683 | 1 |
| MSG01077 | 1 |
| MSG01064 | 1 |
| MSG00429 | 1 |
| MSG01476 | 1 |
| LBL01023 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2010(17), SDM2020(7), SDM1020(7), SDM1010(3), SDM2030(1), DMF0042(1), DMF0044(1), SDM5010(1)
- SP/PKG: PKG_SDM2010(7), P_DPJT_BUILD_SEQ(3), P_SDM2010_SAVE_PJT_SAMPLE_BUILD(3), P_SDM2010_SAVE_PIC_AUTH(3), P_DPJT_BUILD_NO(3), P_SES_DIVISION_ID(3), P_DPJT_KEY(3), P_DIVISION_ID(3), P_SDM2010_GET_PJT_SAMPLE_TREE(2), P_DPJT_BIND_SEQ(2), P_SDM2010_SAVE_PJT_SAMPLE_BUILD_NOTE(2), P_SDM2010_SAVE_PJT_SAMPLE_DEMAND(2), P_DPJT_CODE(2), P_NOTE(2), P_SDM2010_DELETE_PJT_SAMPLE_BUILD(1), SCM0001_GET_LOOKUP_VALUES(1), PR_GET_LOOKUP_INFO_LIST(1), PKG_SDM2030(1), P_SDM2010_GET_PJT_SAMPLE_BUILD(1), P_DPJT_BUILD_TYPE(1), P_DPJT_BIND_TYPE(1), P_PRDN_REQ_DTM(1), P_ACTIVE_FLAG(1), P_SES_USER_ID(1), P_MISS_AUTH_USER(1), P_DPJT_AUTH_TYPE(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | EVENT 0 = 성공 토스트 금지). 수요 그리드 저장 = 공통 useProcMutation (SP 등재 시 확정 — | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 53 |
| code | const divisionId = useSessionStore.getState().session.div ?? ''; | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 82 |
| code | const handlePopupSaved = r{es }=> fetchPicuUsers(); | features/spms-demand/src/pages/production-request/ProductionRequest.tsx | 428 |
| endpoint | ⭐ master hook §2.3 — Column 동적 fetch (SHEET_COLUMNS — 시트별. 하드코딩 fallback 금지) | features/spms-demand/src/pages/production-request/useProductionRequestStore.ts | 107 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

