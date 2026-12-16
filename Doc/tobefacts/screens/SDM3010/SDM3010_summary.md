# SDM3010 — To-Be Fact Pack 요약

- page_key: `spms-demand/sample-ship-approval` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 14 · 엔드포인트 호출 5 (미해결 5, 주석 속 0) · 이벤트 35 · 컴포넌트 사용 41 · 하드코딩 컬럼 0 · 메시지 23
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/sample-ship-approval/components/ShipDemandForm.tsx | component | 39 |
| features/spms-demand/src/pages/sample-ship-approval/components/ShipEvalForm.tsx | component | 210 |
| features/spms-demand/src/pages/sample-ship-approval/components/ShipForm.module.scss | component | 200 |
| features/spms-demand/src/pages/sample-ship-approval/components/ShipInfoGrid.module.scss | component | 7 |
| features/spms-demand/src/pages/sample-ship-approval/components/ShipInfoGrid.tsx | component | 98 |
| features/spms-demand/src/pages/sample-ship-approval/index.ts | index | 2 |
| features/spms-demand/src/pages/sample-ship-approval/sample-ship-approval.constants.ts | constants | 145 |
| features/spms-demand/src/pages/sample-ship-approval/sample-ship-approval.types.ts | types | 63 |
| features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.module.scss | style | 90 |
| features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | page | 1073 |
| features/spms-demand/src/pages/sample-ship-approval/useSampleShipApprovalStore.ts | store | 11 |
| features/spms-demand/src/pages/sample-ship-approval/utils/sample-ship-approval.api.ts | api | 105 |
| features/spms-demand/src/pages/sample-ship-approval/utils/sample-ship-approval.payload.test.ts | test | 119 |
| features/spms-demand/src/pages/sample-ship-approval/utils/sample-ship-approval.payload.ts | util | 143 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SDM3010/{?SHEETS.TREE}//call-proc | hook | 1 | N | SampleShipApproval.tsx:170 |
| SDM3010/{?SHEETS.PROCESS}//call-proc | hook | 1 | N | SampleShipApproval.tsx:177 |
| SDM3010/{?SHEETS.APR_LIST}//call-proc | hook | 1 | N | SampleShipApproval.tsx:184 |
| SDM3010/{?SHEETS.APPROVAL}//call-proc | hook | 1 | N | SampleShipApproval.tsx:191 |
| SDM3010/{?SHEETS.CUTOFF}//call-proc | hook | 1 | N | SampleShipApproval.tsx:199 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| input | onChange | <arrow> onDraftChange | jsx | features/spms-demand/src/pages/sample-ship-approval/components/ShipEvalForm.tsx | 98 |
| span | onClick | <arrow> onDownload | jsx | features/spms-demand/src/pages/sample-ship-approval/components/ShipEvalForm.tsx | 109 |
| button | onClick | <arrow> onDeleteFile | jsx | features/spms-demand/src/pages/sample-ship-approval/components/ShipEvalForm.tsx | 119 |
| button | onClick | <arrow> fileInputs.current[key]?.click | jsx | features/spms-demand/src/pages/sample-ship-approval/components/ShipEvalForm.tsx | 133 |
| input | onChange | <arrow> Array.from,onPickFile | jsx | features/spms-demand/src/pages/sample-ship-approval/components/ShipEvalForm.tsx | 144 |
| button | onClick | <arrow> onDraftChange | jsx | features/spms-demand/src/pages/sample-ship-approval/components/ShipEvalForm.tsx | 192 |
| g | formatItem | formatHandler | addHandler | features/spms-demand/src/pages/sample-ship-approval/components/ShipInfoGrid.tsx | 69 |
| DataGrid | initialized | handleGridInitialized | jsx | features/spms-demand/src/pages/sample-ship-approval/components/ShipInfoGrid.tsx | 88 |
| SampleStatusTree | onToggleProgress | setInProgressOnly | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 813 |
| SampleStatusTree | onSelectBuild | handleSelectBuild | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 814 |
| SampleStatusTree | onSelectProject | handleSelectProject | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 815 |
| Accordion | onChange | handleSectionChange('list') | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 826 |
| ApprovalListGrid | onSelectApproval | handleSelectApproval | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 851 |
| RadioGroup | onChange | <arrow> handleCutoffChange,String | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 859 |
| Accordion | onChange | handleSectionChange('target') | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 885 |
| ApprovalTargetGrid | onToggle | handleToggleTarget | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 895 |
| ApprovalTargetGrid | onToggleAll | handleToggleAllTargets | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 896 |
| Accordion | onChange | handleSectionChange('demand') | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 905 |
| Accordion | onChange | handleSectionChange('eval') | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 923 |
| ShipEvalForm | onDraftChange | handleShipDraftChange | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 933 |
| ShipEvalForm | onPickFile | handlePickFile | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 934 |
| ShipEvalForm | onDownload | handleDownload | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 935 |
| ShipEvalForm | onDeleteFile | handleDeleteFile | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 936 |
| Button | onClick | handleSaveInput | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 949 |
| Accordion | onChange | handleSectionChange('req') | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 959 |
| ReqApprovalForm | onDraftChange | handleReqDraftChange | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 988 |
| Button | onClick | <arrow> setApproverOpen | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1002 |
| Button | onClick | <arrow> setNotifierOpen | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1011 |
| Button | onClick | handleCancel | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1021 |
| Button | onClick | handleTempSave | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1032 |
| Button | onClick | handleRequest | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1042 |
| ApproverPopup | onClose | <arrow> setApproverOpen | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1059 |
| ApproverPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1060 |
| NotifierPopup | onClose | <arrow> setNotifierOpen | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1067 |
| NotifierPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 1068 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 6 |
| Accordion | 5 |
| AccordionHeader | 5 |
| AccordionBody | 5 |
| RequiredMark | 4 |
| DeleteIcon | 1 |
| ClipIcon | 1 |
| DataGrid | 1 |
| MainTitle | 1 |
| SampleStatusTree | 1 |
| SampleProcessFlow | 1 |
| ApprovalListGrid | 1 |
| RadioGroup | 1 |
| Radio | 1 |
| ApprovalTargetGrid | 1 |
| ShipDemandForm | 1 |
| ShipInfoGrid | 1 |
| ShipEvalForm | 1 |
| ReqApprovalForm | 1 |
| ApproverPopup | 1 |
| NotifierPopup | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| MSG01477 | 1 |
| MSG01478 | 1 |
| MSG01085 | 1 |
| MSG01455 | 1 |
| LBL01222 | 1 |
| LBL01169 | 1 |
| LBL01170 | 1 |
| LBL01175 | 1 |
| LBL01176 | 1 |
| LBL01177 | 1 |
| LBL01230 | 1 |
| LBL01179 | 1 |
| LBL01173 | 1 |
| LBL01180 | 1 |
| LBL01178 | 1 |
| LBL01223 | 1 |
| LBL01229 | 1 |
| LBL01224 | 1 |
| LBL01225 | 1 |
| LBL01226 | 1 |
| LBL01227 | 1 |
| LBL01228 | 1 |
| LBL01204 | 1 |

## 8. 주석 속 As-is 참조
- 화면ID: SDM3010(13), SDM2050(10), SDM2060(4), SDM2010(2), SDM2020(1), SDM2000(1)
- SP/PKG: PKG_SDM3010(4), P_SDM3010_DELETE_ATCH_FILE(4), P_SDM3010_SAVE_APPROVAL_CONTENTS(4), PKG_SDM2050(3), PKG_SPL1010(3), P_SDM3010_SAVE_CREATE_APPROVAL(3), P_APR_ID(3), P_DPJT_BUILD_NO(3), P_SES_DIVISION_ID(3), P_SPL1010_GET_ATCH_FILE(2), P_ATCH_SLOT(2), P_SAMPLE_TEST_FLAG(2), P_ACTIVE_FLAG(2), P_DPJT_MGMT_NO(2), P_SHIP_QTY(2), P_NOTE(2), P_DPJT_CODE(2), P_CUTOFF_VER_ID(2), P_PACK_TYPE(1), P_TRANS_TYPE(1), P_SHIP_SITE(1), P_SHIP_RCV_USER(1), P_PAID_TYPE(1), P_SHIP_EVAL_RESULT(1), P_SHIP_EVAL_RESULT_A_NM(1), P_SHIP_EVAL_RESULT_ATCH(1), P_PRE_TEST_PLAN(1), P_PRE_TEST_PLAN_A_NM(1), P_PRE_TEST_PLAN_ATCH(1), P_CHECK_LIST(1), P_CHECK_LIST_A_NM(1), P_CHECK_LIST_ATCH(1), P_ETC_MEMO(1), P_ETC_MEMO_A_NM(1), P_ETC_MEMO_ATCH(1), P_ATCH_FILE_ID(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
| kind | snippet | file | line |
|---|---|---|---|
| code | const handleDeleteFile = (key: AttachSlotKey, index: number) => { if (files[key]) { const fileRows: File[] = files[key].filter((_, indexRow) => indexRow !== index); setFiles(prev => ({ ...prev, [key]: fileRows })); setFiles(prev => { const  | features/spms-demand/src/pages/sample-ship-approval/SampleShipApproval.tsx | 675 |

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

