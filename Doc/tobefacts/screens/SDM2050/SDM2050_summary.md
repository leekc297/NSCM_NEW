# SDM2050 — To-Be Fact Pack 요약

- page_key: `spms-demand/sample-req-approval` · feature: spms-demand · As-is Fact Pack 없음(화면ID 미대응)
- 파일 8 · 엔드포인트 호출 5 (미해결 5, 주석 속 0) · 이벤트 23 · 컴포넌트 사용 29 · 하드코딩 컬럼 0 · 메시지 12
- Grid 컬럼 출처: 메타(/column·titleSet) 미사용 · spreadTitle(동적 헤더 SP) 미사용 · 하드코딩 컬럼 정의 0건

## 1. 파일
| file | role | lines |
|---|---|---|
| features/spms-demand/src/pages/sample-req-approval/index.ts | index | 2 |
| features/spms-demand/src/pages/sample-req-approval/sample-req-approval.constants.ts | constants | 64 |
| features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.module.scss | style | 86 |
| features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | page | 860 |
| features/spms-demand/src/pages/sample-req-approval/useSampleReqApprovalStore.ts | store | 8 |
| features/spms-demand/src/pages/sample-req-approval/utils/sample-req-approval.api.ts | api | 45 |
| features/spms-demand/src/pages/sample-req-approval/utils/sample-req-approval.payload.test.ts | test | 55 |
| features/spms-demand/src/pages/sample-req-approval/utils/sample-req-approval.payload.ts | util | 40 |

## 2. 엔드포인트 (URL 단위, 살아있는 코드만)
| url | kind | calls | resolved | where |
|---|---|---|---|---|
| SDM2050/{?SHEETS.TREE}//call-proc | hook | 1 | N | SampleReqApproval.tsx:134 |
| SDM2050/{?SHEETS.PROCESS}//call-proc | hook | 1 | N | SampleReqApproval.tsx:141 |
| SDM2050/{?SHEETS.APR_LIST}//call-proc | hook | 1 | N | SampleReqApproval.tsx:148 |
| SDM2050/{?SHEETS.APPROVAL}//call-proc | hook | 1 | N | SampleReqApproval.tsx:155 |
| SDM2050/{?SHEETS.CUTOFF}//call-proc | hook | 1 | N | SampleReqApproval.tsx:163 |

## 3. procedures.d.ts 등재 시트
(없음)

## 4. 이벤트 배선
| element | event | handler | via | file | line |
|---|---|---|---|---|---|
| SampleStatusTree | onToggleProgress | setInProgressOnly | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 621 |
| SampleStatusTree | onSelectBuild | handleSelectBuild | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 622 |
| SampleStatusTree | onSelectProject | handleSelectProject | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 623 |
| Accordion | onChange | handleSectionChange('list') | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 634 |
| ApprovalListGrid | onSelectApproval | handleSelectApproval | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 659 |
| RadioGroup | onChange | <arrow> handleCutoffChange,String | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 667 |
| Accordion | onChange | handleSectionChange('target') | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 693 |
| ApprovalTargetGrid | onToggle | handleToggleTarget | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 704 |
| ApprovalTargetGrid | onToggleAll | handleToggleAllTargets | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 705 |
| Accordion | onChange | handleSectionChange('demand') | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 715 |
| SampleDemandForm | onDraftChange | handleDemandDraftChange | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 723 |
| Button | onClick | handleSaveInput | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 736 |
| Accordion | onChange | handleSectionChange('req') | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 746 |
| ReqApprovalForm | onDraftChange | handleReqDraftChange | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 775 |
| Button | onClick | <arrow> setApproverOpen | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 789 |
| Button | onClick | <arrow> setNotifierOpen | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 798 |
| Button | onClick | handleCancel | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 808 |
| Button | onClick | handleTempSave | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 819 |
| Button | onClick | handleRequest | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 829 |
| ApproverPopup | onClose | <arrow> setApproverOpen | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 846 |
| ApproverPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 847 |
| NotifierPopup | onClose | <arrow> setNotifierOpen | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 854 |
| NotifierPopup | onSaved | handlePopupSaved | jsx | features/spms-demand/src/pages/sample-req-approval/SampleReqApproval.tsx | 855 |

## 5. 컴포넌트 사용 집계
| component | count |
|---|---|
| Button | 6 |
| Accordion | 4 |
| AccordionHeader | 4 |
| AccordionBody | 4 |
| MainTitle | 1 |
| SampleStatusTree | 1 |
| SampleProcessFlow | 1 |
| ApprovalListGrid | 1 |
| RadioGroup | 1 |
| Radio | 1 |
| ApprovalTargetGrid | 1 |
| SampleDemandForm | 1 |
| ReqApprovalForm | 1 |
| ApproverPopup | 1 |
| NotifierPopup | 1 |

## 6. 하드코딩 Grid 컬럼
(없음)

## 7. 메시지 코드
| code | count |
|---|---|
| MSG01454 | 1 |
| LBL01181 | 1 |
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

## 8. 주석 속 As-is 참조
- 화면ID: SDM2050(7), SDM2060(5), SDM2010(3), SDM1010(1), SDM2000(1)
- SP/PKG: P_SDM2050_SAVE_CREATE_APPROVAL(2), P_SDM2050_SAVE_APPROVAL_CONTENTS(2), P_ACTIVE_FLAG(2), P_DPJT_MGMT_NO(2), P_APR_ID(2), P_DPJT_CODE(2), P_DPJT_BUILD_NO(2), P_CUTOFF_VER_ID(2), P_SES_DIVISION_ID(2), PKG_SDM2010(1), P_SDM2010_GET_PJT_SAMPLE_TREE(1), P_SDM2050_SAVE_SAMPLE_REQ_APPROVAL(1), P_SDM2050_CNF_SAMPLE_REQ_APPROVAL(1), P_SDM2050_CANCEL_REQ_APPROVAL(1), P_DEV_SP_CD(1), P_CUST_DEV_SP_CD(1), P_ETC_MATR(1)
## 9. 주석 처리된 코드 (현행 기능 아님)
(없음)

## 10. __asis-mapping__.md 상태
- (매핑 파일 없음)
(없음)

