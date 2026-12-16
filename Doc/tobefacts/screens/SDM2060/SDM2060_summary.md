# SDM2060 — To-Be Fact Pack 요약

- page_key: `spms-demand/sample-prod-approval` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 13 · 엔드포인트 호출 7 (미해결 7, 주석 속 0) · 이벤트 32 · 컴포넌트 사용 40 · 하드코딩 컬럼 0 · 메시지 15
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/sample-prod-approval/components/ProdOperationTable.module.scss | component | 27 |
| features/spms-demand/src/pages/sample-prod-approval/components/ProdOperationTable.tsx | component | 53 |
| features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.module.scss | component | 7 |
| features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.tsx | component | 179 |
| features/spms-demand/src/pages/sample-prod-approval/index.ts | index | 2 |
| features/spms-demand/src/pages/sample-prod-approval/sample-prod-approval.constants.ts | constants | 94 |
| features/spms-demand/src/pages/sample-prod-approval/sample-prod-approval.types.ts | types | 51 |
| features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.module.scss | style | 103 |
| features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | page | 1015 |
| features/spms-demand/src/pages/sample-prod-approval/useSampleProdApprovalStore.ts | store | 11 |
| features/spms-demand/src/pages/sample-prod-approval/utils/sample-prod-approval.api.ts | api | 55 |
| features/spms-demand/src/pages/sample-prod-approval/utils/sample-prod-approval.payload.test.ts | test | 125 |
| features/spms-demand/src/pages/sample-prod-approval/utils/sample-prod-approval.payload.ts | util | 128 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SDM2060/{?SHEETS.TREE}//call-proc | hook | 1 | N | SampleProdApproval.tsx:146 |
| SDM2060/{?SHEETS.PROCESS}//call-proc | hook | 1 | N | SampleProdApproval.tsx:153 |
| SDM2060/{?SHEETS.APR_LIST}//call-proc | hook | 1 | N | SampleProdApproval.tsx:160 |
| SDM2060/{?SHEETS.APPROVAL}//call-proc | hook | 1 | N | SampleProdApproval.tsx:167 |
| SDM2060/{?SHEETS.CUTOFF}//call-proc | hook | 1 | N | SampleProdApproval.tsx:175 |
| SDM2060/{?SHEETS.APPROVAL}/SEARCH/call-proc | callProc | 1 | N | SampleProdApproval.tsx:540 |
| SDM2060/{?SHEETS.APR_LIST}/SEARCH/call-proc | callProc | 1 | N | SampleProdApproval.tsx:571 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.tsx | 100 |
| g.hostElement | click | clickHandler | addEventListener | features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.tsx | 111 |
| g | selectionChanged | selectionHandler | addHandler | features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.tsx | 118 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.tsx | 161 |
| UserSearchPopup | onClose | handlePicClose | jsx | features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.tsx | 173 |
| UserSearchPopup | onSelect | handlePicSelect | jsx | features/spms-demand/src/pages/sample-prod-approval/components/SampleProdGrid.tsx | 174 |
| SampleStatusTree | onToggleProgress | setInProgressOnly | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 742 |
| SampleStatusTree | onSelectBuild | handleSelectBuild | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 743 |
| SampleStatusTree | onSelectProject | handleSelectProject | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 744 |
| Accordion | onChange | handleSectionChange('list') | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 755 |
| ApprovalListGrid | onSelectApproval | handleSelectApproval | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 780 |
| RadioGroup | onChange | <arrow> handleCutoffChange,String | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 788 |
| Accordion | onChange | handleSectionChange('target') | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 814 |
| ApprovalTargetGrid | onToggle | handleToggleTarget | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 824 |
| ApprovalTargetGrid | onToggleAll | handleToggleAllTargets | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 825 |
| Accordion | onChange | handleSectionChange('demand') | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 834 |
| SampleDemandForm | onDraftChange | handleDemandDraftChange | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 842 |
| Accordion | onChange | handleSectionChange('prod') | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 850 |
| SampleProdGrid | onFocusRow | setFocusedMgmtNo | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 860 |
| Accordion | onChange | handleSectionChange('spec') | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 869 |
| Button | onClick | handleSaveInput | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 891 |
| Accordion | onChange | handleSectionChange('req') | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 901 |
| ReqApprovalForm | onDraftChange | handleReqDraftChange | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 930 |
| Button | onClick | <arrow> setApproverOpen | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 944 |
| Button | onClick | <arrow> setNotifierOpen | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 953 |
| Button | onClick | handleCancel | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 963 |
| Button | onClick | handleTempSave | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 974 |
| Button | onClick | handleRequest | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 984 |
| ApproverPopup | onClose | <arrow> setApproverOpen | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 1001 |
| ApproverPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 1002 |
| NotifierPopup | onClose | <arrow> setNotifierOpen | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 1009 |
| NotifierPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 1010 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Accordion | 6 |
| AccordionHeader | 6 |
| AccordionBody | 6 |
| Button | 6 |
| DataGrid | 1 |
| UserSearchPopup | 1 |
| MainTitle | 1 |
| SampleStatusTree | 1 |
| SampleProcessFlow | 1 |
| ApprovalListGrid | 1 |
| RadioGroup | 1 |
| Radio | 1 |
| ApprovalTargetGrid | 1 |
| SampleDemandForm | 1 |
| SampleProdGrid | 1 |
| ProdOperationTable | 1 |
| ReadonlyMetaGrid | 1 |
| ReqApprovalForm | 1 |
| ApproverPopup | 1 |
| NotifierPopup | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| MSG01464 | 1 |
| MSG01463 | 1 |
| LBL01168 | 1 |
| LBL01169 | 1 |
| LBL01170 | 1 |
| LBL01174 | 1 |
| LBL01172 | 1 |
| LBL01175 | 1 |
| LBL01176 | 1 |
| LBL01177 | 1 |
| LBL01230 | 1 |
| LBL01179 | 1 |
| LBL01173 | 1 |
| LBL01180 | 1 |
| LBL01178 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM2060(11), SDM2050(7), SDM2010(2), SDM2020(1), SDM2000(1)
- SP/PKG: P_SDM2060_SAVE_APPROVAL_CONTENTS(4), PKG_SDM2050(3), P_CUST_EVAL_ITEM(3), P_SAMPLE_PROCESS_TYPE(3), P_PROCESS_PLAN_DATE(3), P_PIC_USER_ID(3), P_SDM2060_SAVE_CREATE_APPROVAL(3), PKG_SDM2060(2), P_ACTIVE_FLAG(2), P_DPJT_MGMT_NO(2), P_DEV_SP_CD(2), P_CUST_DEV_SP_CD(2), P_ETC_MATR(2), P_APR_ID(2), P_DPJT_CODE(2), P_DPJT_BUILD_NO(2), P_CUTOFF_VER_ID(2), P_SES_DIVISION_ID(2), P_SDM2060_GET_SAMPLE_PROD_APPROVAL(1), PKG_SDM2010(1), FN_GET_PROCESS_RUN_FLAG(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | applyResult( await callRequestApproval(MENU_ID, { ...approvalKey, apprTitle: reqDraft.aprTitNm, formEditorData: reqDraft.ctn, sesDivisionId, }) ); | features/spms-demand/src/pages/sample-prod-approval/SampleProdApproval.tsx | 666 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

