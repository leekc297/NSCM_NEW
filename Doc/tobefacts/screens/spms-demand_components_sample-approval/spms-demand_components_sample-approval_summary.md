# spms-demand_components_sample-approval — To-Be Fact Pack 요약

- page_key: `spms-demand/components/sample-approval` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 26 · 엔드포인트 호출 27 (미해결 17, 주석 속 1) · 이벤트 85 · 컴포넌트 사용 59 · 하드코딩 컬럼 0 · 메시지 52
- Grid 컬럼 출처: 메타(/column·titleSet) 사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/components/sample-approval/ApprovalFileBox.module.scss | style | 71 |
| features/spms-demand/src/components/sample-approval/ApprovalFileBox.tsx | page | 319 |
| features/spms-demand/src/components/sample-approval/ApprovalListGrid.module.scss | style | 23 |
| features/spms-demand/src/components/sample-approval/ApprovalListGrid.tsx | page | 187 |
| features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.module.scss | style | 22 |
| features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.tsx | page | 232 |
| features/spms-demand/src/components/sample-approval/ApproverPopup.module.scss | style | 152 |
| features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | page | 707 |
| features/spms-demand/src/components/sample-approval/CellCombo.module.scss | style | 53 |
| features/spms-demand/src/components/sample-approval/CellCombo.tsx | page | 51 |
| features/spms-demand/src/components/sample-approval/createSampleApprovalStore.ts | store | 251 |
| features/spms-demand/src/components/sample-approval/index.ts | index | 28 |
| features/spms-demand/src/components/sample-approval/NotifierPopup.module.scss | style | 82 |
| features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | page | 406 |
| features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | page | 388 |
| features/spms-demand/src/components/sample-approval/ReadonlyMetaGrid.tsx | page | 102 |
| features/spms-demand/src/components/sample-approval/ReqApprovalForm.module.scss | style | 102 |
| features/spms-demand/src/components/sample-approval/ReqApprovalForm.tsx | page | 135 |
| features/spms-demand/src/components/sample-approval/sampleApproval.api.ts | api | 303 |
| features/spms-demand/src/components/sample-approval/sampleApproval.constants.ts | constants | 228 |
| features/spms-demand/src/components/sample-approval/sampleApproval.payload.test.ts | test | 177 |
| features/spms-demand/src/components/sample-approval/sampleApproval.payload.ts | other | 225 |
| features/spms-demand/src/components/sample-approval/sampleApproval.types.ts | types | 193 |
| features/spms-demand/src/components/sample-approval/SampleDemandForm.module.scss | style | 156 |
| features/spms-demand/src/components/sample-approval/SampleDemandForm.tsx | page | 137 |
| features/spms-demand/src/components/sample-approval/useOrgUserPicker.ts | hook | 134 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SDM2050\|SDM2060/{?SHEETS.APR_LINE}//call-proc | hook | 1 | N | ApproverPopup.tsx:125 |
| SDM2050\|SDM2060/{?SHEETS.APR_LINE_LIST}//call-proc | hook | 1 | N | ApproverPopup.tsx:137 |
| SDM2050\|SDM2060/{?SHEETS.MY_APR_LINE}//call-proc | hook | 1 | N | ApproverPopup.tsx:153 |
| /admin/menu/SDM2050\|SDM2060/column | http | 1 | Y | createSampleApprovalStore.ts:219 |
| SDM2050\|SDM2060/{?SHEETS.NOTI_LINE}//call-proc | hook | 1 | N | NotifierPopup.tsx:79 |
| SDM2010/{?SHEETS.POPPIC}/SEARCH/call-proc | callProc | 1 | N | PicUserPopup.tsx:75 |
| /SDM2050\|SDM2060/tree\|process\|aprList\|approval\|aprContents\|aprLine\|aprLineList\|myAprLine\|notiLine\|poppic\|cutoff/{btnCd}/call-proc | http | 2 | N | sampleApproval.api.ts:32 sampleApproval.api.ts:50 |
| /SDM2050\|SDM2060/approval/REQUEST/approval-request | http | 1 | Y | sampleApproval.api.ts:84 |
| {?approvalSoltFileUrl(menuId)} | http | 2 | N | sampleApproval.api.ts:214 sampleApproval.api.ts:229 |
| {approvalSoltFileUrl(menuId)}/delete | http | 1 | N | sampleApproval.api.ts:240 |
| {approvalSoltFileUrl(menuId)}/relink | http | 1 | N | sampleApproval.api.ts:254 |
| {?approvalFileUrl(menuId)} | http | 2 | N | sampleApproval.api.ts:261 sampleApproval.api.ts:267 |
| {approvalFileUrl(menuId)}/delete | http | 1 | N | sampleApproval.api.ts:276 |
| {approvalFileUrl(menuId)}/{encodeURIComponent(atchFileId)} | http | 1 | N | sampleApproval.api.ts:286 |
| (useTabComboQueries) | hook | 1 | Y | SampleDemandForm.tsx:74 |
| {?SDM1010_MENU_ID}/{?SDM1010_SHEETS.POPUP_ORG}//call-proc | hook | 1 | N | useOrgUserPicker.ts:54 |
| {?SDM1010_MENU_ID}/{?SDM1010_SHEETS.POPUP_USER}//call-proc | hook | 1 | N | useOrgUserPicker.ts:69 |
| /SDM2050\|SDM2060/tree\|process\|aprList\|approval\|aprContents\|aprLine\|aprLineList\|myAprLine\|notiLine\|poppic\|cutoff/SAVE/call-proc | propagated | 5 | Y | sampleApproval.api.ts:76 sampleApproval.api.ts:140 sampleApproval.api.ts:146 sampleApproval.api.ts:168 sampleApproval.api.ts:152 |
| /SDM2050\|SDM2060/tree\|process\|aprList\|approval\|aprContents\|aprLine\|aprLineList\|myAprLine\|notiLine\|poppic\|cutoff/CANCEL/call-proc | propagated | 1 | Y | sampleApproval.api.ts:103 |
| /SDM2050\|SDM2060/tree\|process\|aprList\|approval\|aprContents\|aprLine\|aprLineList\|myAprLine\|notiLine\|poppic\|cutoff/DELETE/call-proc | propagated | 1 | Y | sampleApproval.api.ts:180 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| grid | formatItem | formatFileCell | addHandler | features/spms-demand/src/components/sample-approval/ApprovalFileBox.tsx | 121 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/components/sample-approval/ApprovalFileBox.tsx | 251 |
| Button | onClick | <arrow> handleDownload | jsx | features/spms-demand/src/components/sample-approval/ApprovalFileBox.tsx | 273 |
| Button | onClick | <arrow> fileInput.current?.click | jsx | features/spms-demand/src/components/sample-approval/ApprovalFileBox.tsx | 285 |
| Button | onClick | <arrow> handleDelete | jsx | features/spms-demand/src/components/sample-approval/ApprovalFileBox.tsx | 296 |
| input | onChange | <arrow> Array.from,handlePickFiles | jsx | features/spms-demand/src/components/sample-approval/ApprovalFileBox.tsx | 307 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/components/sample-approval/ApprovalListGrid.tsx | 126 |
| g | beginningEdit | cancelEdit | addHandler | features/spms-demand/src/components/sample-approval/ApprovalListGrid.tsx | 132 |
| g | pastingCell | cancelEdit | addHandler | features/spms-demand/src/components/sample-approval/ApprovalListGrid.tsx | 133 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/components/sample-approval/ApprovalListGrid.tsx | 139 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/components/sample-approval/ApprovalListGrid.tsx | 149 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/components/sample-approval/ApprovalListGrid.tsx | 176 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.tsx | 170 |
| g | beginningEdit | cancelEdit | addHandler | features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.tsx | 176 |
| g | pastingCell | cancelEdit | addHandler | features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.tsx | 177 |
| g | formatItem | cornerHandler | addHandler | features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.tsx | 183 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.tsx | 200 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/components/sample-approval/ApprovalTargetGrid.tsx | 223 |
| grid.hostElement | dblclick | <arrow> grid.hitTest,addUsersRef.current | addEventListener | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 354 |
| grid.hostElement | click | <arrow> grid.hitTest,Number | addEventListener | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 360 |
| g | formatItem | <arrow> isDrafterRow,e.cell.setAttribute | addHandler | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 408 |
| g.hostElement | mousedown | <arrow> toRowHeaderHit | addEventListener | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 414 |
| g.hostElement | dragstart | <arrow> e.preventDefault | addEventListener | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 418 |
| g | draggingRow | <arrow> isDrafterRow,s.select,Math.max | addHandler | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 430 |
| g | draggedRow | <arrow> ((s.collectionView?.itemsasApprovalUserRow[]\|undefined)??[]).map,current.splice,setRows,renumberApprovers | addHandler | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 443 |
| g | beginningEdit | <arrow> isDrafterRow | addHandler | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 460 |
| g.hostElement | dblclick | <arrow> grid.hitTest,removeUsersRef.current | addEventListener | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 466 |
| grid.hostElement | click | <arrow> grid.hitTest,Number | addEventListener | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 472 |
| InputField | onChange | <arrow> picker.setUserKeyword | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 546 |
| InputField | onKeyDown | <arrow> handleSearchUser | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 547 |
| Button | onClick | handleSearchUser | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 557 |
| OrgTree | onSelect | picker.handleSelectDept | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 567 |
| DataGrid | initialized | handleUserGridInitialized | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 582 |
| input | onChange | <arrow> setMethod | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 596 |
| Button | onClick | handleAdd | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 609 |
| Button | onClick | handleRemove | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 617 |
| CustomDropdown | onChange | <arrow> setLineCd | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 633 |
| Button | onClick | handleDeleteLine | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 640 |
| DataGrid | initialized | handleLineGridInitialized | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 657 |
| InputField | onChange | <arrow> setLineName | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 667 |
| Button | onClick | handleSaveLineName | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 674 |
| Button | onClick | handleReset | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 685 |
| Button | onClick | onClose | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 692 |
| Button | onClick | handleSave | jsx | features/spms-demand/src/components/sample-approval/ApproverPopup.tsx | 699 |
| select | onChange | <arrow> onChange | jsx | features/spms-demand/src/components/sample-approval/CellCombo.tsx | 38 |
| grid.hostElement | dblclick | <arrow> grid.hitTest,addUsersRef.current | addEventListener | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 199 |
| grid.hostElement | click | <arrow> grid.hitTest,Number | addEventListener | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 205 |
| grid.hostElement | dblclick | <arrow> grid.hitTest,removeUsersRef.current | addEventListener | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 230 |
| grid.hostElement | click | <arrow> grid.hitTest,Number | addEventListener | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 236 |
| InputField | onChange | <arrow> picker.setUserKeyword | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 306 |
| InputField | onKeyDown | <arrow> handleSearchUser | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 307 |
| Button | onClick | handleSearchUser | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 317 |
| OrgTree | onSelect | picker.handleSelectDept | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 326 |
| DataGrid | initialized | handleUserGridInitialized | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 340 |
| Button | onClick | handleAdd | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 350 |
| Button | onClick | handleRemove | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 358 |
| DataGrid | initialized | handleApprovalGridInitialized | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 373 |
| Button | onClick | <arrow> setRows | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 384 |
| Button | onClick | onClose | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 391 |
| Button | onClick | handleSave | jsx | features/spms-demand/src/components/sample-approval/NotifierPopup.tsx | 398 |
| grid.hostElement | dblclick | <arrow> grid.hitTest,addUsersRef.current | addEventListener | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 161 |
| grid.hostElement | click | <arrow> grid.hitTest,Number | addEventListener | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 167 |
| grid.hostElement | dblclick | <arrow> grid.hitTest,removeUsersRef.current | addEventListener | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 197 |
| grid.hostElement | click | <arrow> grid.hitTest,Number | addEventListener | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 203 |
| InputField | onChange | <arrow> picker.setUserKeyword | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 288 |
| InputField | onKeyDown | <arrow> handleSearchUser | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 289 |
| Button | onClick | handleSearchUser | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 299 |
| OrgTree | onSelect | picker.handleSelectDept | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 308 |
| DataGrid | initialized | handleUserGridInitialized | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 322 |
| Button | onClick | handleAdd | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 332 |
| Button | onClick | handleRemove | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 340 |
| DataGrid | initialized | handlePicGridInitialized | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 355 |
| Button | onClick | <arrow> setRows | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 366 |
| Button | onClick | onClose | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 373 |
| Button | onClick | handleSave | jsx | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 380 |
| g | beginningEdit | cancelEdit | addHandler | features/spms-demand/src/components/sample-approval/ReadonlyMetaGrid.tsx | 51 |
| g | pastingCell | cancelEdit | addHandler | features/spms-demand/src/components/sample-approval/ReadonlyMetaGrid.tsx | 52 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/components/sample-approval/ReadonlyMetaGrid.tsx | 72 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/components/sample-approval/ReadonlyMetaGrid.tsx | 91 |
| input | onChange | <arrow> onDraftChange | jsx | features/spms-demand/src/components/sample-approval/ReqApprovalForm.tsx | 68 |
| textarea | onChange | <arrow> onDraftChange | jsx | features/spms-demand/src/components/sample-approval/ReqApprovalForm.tsx | 86 |
| select | onChange | <arrow> onChange | jsx | features/spms-demand/src/components/sample-approval/SampleDemandForm.tsx | 48 |
| CellCombo | onChange | <arrow> onDraftChange | jsx | features/spms-demand/src/components/sample-approval/SampleDemandForm.tsx | 108 |
| CellCombo | onChange | <arrow> onDraftChange | jsx | features/spms-demand/src/components/sample-approval/SampleDemandForm.tsx | 117 |
| textarea | onChange | <arrow> onDraftChange | jsx | features/spms-demand/src/components/sample-approval/SampleDemandForm.tsx | 127 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 23 |
| DataGrid | 10 |
| InputField | 4 |
| CustomDialog | 3 |
| ProgressIndicator | 3 |
| FunctionSearchIcon | 3 |
| OrgTree | 3 |
| ReadonlyMetaGrid | 2 |
| CellCombo | 2 |
| DownloadIcon | 1 |
| ClipIcon | 1 |
| TrashIcon | 1 |
| TagLayer | 1 |
| CustomDropdown | 1 |
| ApprovalFileBox | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| MSG00001 | 1 |
| MSG00683 | 2 |
| MSG00002 | 1 |
| MSG00003 | 1 |
| MSG00004 | 1 |
| MSG00014 | 1 |
| MSG00703 | 1 |
| MSG00715 | 1 |
| MSG00717 | 1 |
| MSG01085 | 1 |
| MSG01455 | 1 |
| MSG01475 | 1 |
| LBL00394 | 1 |
| LBL00395 | 1 |
| LBL00339 | 1 |
| LBL00664 | 1 |
| LBL00866 | 1 |
| MSG01470 | 1 |
| LBL01182 | 1 |
| LBL00767 | 1 |
| LBL01183 | 1 |
| LBL01184 | 1 |
| LBL01186 | 1 |
| LBL01185 | 1 |
| LBL01187 | 1 |
| LBL00397 | 1 |
| LBL01188 | 1 |
| LBL01189 | 1 |
| LBL01190 | 1 |
| LBL01191 | 1 |
| LBL01192 | 1 |
| LBL01179 | 1 |
| LBL01173 | 1 |
| LBL01193 | 1 |
| LBL01194 | 1 |
| LBL01195 | 1 |
| LBL01196 | 1 |
| MSG01468 | 1 |
| LBL01197 | 1 |
| LBL01198 | 1 |
| LBL00407 | 1 |
| LBL01199 | 1 |
| MSG01465 | 1 |
| MSG01466 | 1 |
| MSG01467 | 1 |
| LBL01204 | 1 |
| LBL01203 | 1 |
| LBL01235 | 1 |
| LBL01214 | 1 |
| LBL01215 | 1 |
| LBL01216 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2050(20), SDM2060(18), SDM1010(6), SDM3010(2), SDM2020(2), SDM2040(2), SDM2030(1)
- SP/PKG: PKG_SDM2050(10), P_APR_ID(7), P_SES_DIVISION_ID(7), P_DPJT_CODE(5), P_DPJT_BUILD_NO(5), P_APPR_TITLE(4), P_FORM_EDITOR_DATA(4), P_USER_ID(4), P_APR_DIVS(4), P_SDM2050_DELETE_APPROVAL_LINE_LIST(3), P_SDM2050_GET_MY_APPROVAL_LINE(3), P_SDM2050_SAVE_SAMPLE_REQ_APPROVAL(3), P_SDM2050_CNF_SAMPLE_REQ_APPROVAL(3), P_ACTIVE_FLAG(3), P_APR_ORD(3), P_SDM2050_GET_NOTIFIER_LINE_LIST(2), P_SDM2050_CANCEL_REQ_APPROVAL(2), P_SDM2050_SAVE_APPROVAL_LINE(2), P_SDM2050_SAVE_NOTIFIER_LINE(2), P_SDM2050_SAVE_APPROVAL_LINE_LIST(2), P_SDM2050_GET_APPROVAL_LINE(2), P_DEV_SP_CD(2), P_CUST_DEV_SP_CD(2), P_ETC_MATR(2), P_CUTOFF_VER_ID(1), P_APR_LN_NM(1), P_APR_LN_CD(1), P_SDM2050_SAVE_APPROVAL_CONTENTS(1), P_SDM2050_GET_APPROVAL_LINE_LIST(1), P_SDM2050_GET_NOTIFIER_LINE(1), P_DPJT_MGMT_NO(1), P_SDM1010_GET_POP_USER_ORG(1), P_SDM1010_GET_POP_USER_BY_DEPT(1), P_INCLUDE_ADMIN_YN(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| endpoint | ⭐ Column 동적 fetch (SHEET_COLUMNS — 시트별. 하드코딩 fallback 금지) | features/spms-demand/src/components/sample-approval/createSampleApprovalStore.ts | 211 |
| code | import { useTabProcQuery } from '@shared/hooks'; | features/spms-demand/src/components/sample-approval/PicUserPopup.tsx | 9 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

