# SCP0053 업무분석서

## 1. 업무 목적·범위
| 항목 | 내용 |
|---|---|
| 화면ID | SCP0053 |
| 도메인 | SCP |
| 클래스 | SCP0053_SCPBOM |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0053_SCPBOM\SCP0053_SCPBOM.csproj |
| 폼 Text 원문 | "Tac Time" (Designer.cs:626) |
| 메뉴명 | 확인 필요. TB_FX_MenuItemInfo 1건과 미대조 |
| 업무 목적 | SCP BOM 조회, SCM_MST_ALTER_BOM 값 수정 저장 |
| 조회 범위 | 엔드포인트 SCP.SCP0053_GET_SCP_BOM 1건, SP SCP0053_GET_SCP_BOM |
| 저장 범위 | 엔드포인트 SCP.SCP0053_SAVE_SCP_BOM 1건, SP SCP0053_SAVE_SCP_BOM |
| 저장 대상 컬럼 | 확인 필요. 메타 추출에 편집 여부 컬럼 없음 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오
| No | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load 실행. CreateSpread:195 에서 시트 "SCP BOM" 생성, SetSpreadInit:216 에서 SCM_MST_SHEET_COLUMNS 메타로 컬럼 생성 | spdMain 에 SCP BOM 시트 표시, 표시 컬럼 18개 |
| S2 | Division, Plant Site 선택 | ClbDivision_SelectedIndexChanged, ClbPlantSite_SelectedIndexChanged 실행. ClbPlantSite_SelectedIndexChanged 는 GetCheckedListValue 2회 호출 (.cs:570, 574) | Division 변경 후 처리 내용 확인 필요 |
| S3 | Model 팝업 버튼 클릭 | btnItemId_Click 실행, 선택 값 sItemId 를 txtModelID.Text 에 넣음 (.cs:595) | txtModelID 에 Model 값 입력됨. 팝업 화면ID 확인 필요 |
| S4 | 조회 | FindButton > Find_Data > FindData_Main:387 → SCP.SCP0053_GET_SCP_BOM 호출. FindData_Main:369 에서 시트 SCP BOM 으로 전환 | SCP BOM 시트에 결과 표시 |
| S5 | 편집 | EditButton:279~282 실행. 조건 `if(fps != null)`, `if(fps.Name == "spdMain" && spdMain.ActiveSheetIndex == 0)` 일 때 GetSheetInfo 호출 | 시트 편집 상태 전환. 엔드포인트 호출 0건 |
| S6 | 셀 수정, 붙여넣기 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed, SpdMain_ClipboardPasted 실행 | 변경 행 표시 동작 확인 필요 |
| S7 | 저장 | SaveButton > SaveData_Main:496 → SCP.SCP0053_SAVE_SCP_BOM 호출 | 오류면 dtErr.Rows[0]["ERR_MESSAGE"] 표시 (SaveData_Main:530) |
| S8 | 저장 후 재조회 | SaveData_Main 안에서 FindData_Main:387 호출 → SCP.SCP0053_GET_SCP_BOM | 저장 결과 반영된 목록 표시. 성공, 오류 분기 위치 확인 필요 |

## 3. 업무 흐름도
```
[화면 열기] Form_Load
   → CreateSpread:195 AddSheet(spdMain, "SCP BOM", 1, 1, 30)
   → SetSpreadInit:216 SetSheetHeaderColumn(siMain, 1)  조건 sheetName = "SCP BOM"
[조회조건 입력] cboDivision → clbPlantSite → txtModelID(btnItemId 팝업) → txtParentID → txtChildID → ucbAltBOM
[조회] FindButton → Find_Data → FindData_Main:387
   → SCP.SCP0053_GET_SCP_BOM → SP SCP0053_GET_SCP_BOM
   → FindData_Main:369 ChangeSheet(SCP BOM) → spdMain 표시
[편집] EditButton:279 → GetSheetInfo, GetCheckedListValue:282
[저장] SaveButton → SaveData_Main:496
   → SCP.SCP0053_SAVE_SCP_BOM → SP SCP0053_SAVE_SCP_BOM
        → PR_SCM_MST_ALTER_BOM_H (SCM_MST_ALTER_BOM_H INSERT)
        → PR_SCM_SYS_LOG_BATCH_CALL_TRAN (SCM_SYS_LOG_BATCH INSERT)
   → 오류: dtErr.Rows[0]["ERR_MESSAGE"] 표시
   → FindData_Main:387 재조회
```

## 4. 업무 규칙
| No | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | Division 필수 표시 | layoutControlItem1 Text "Division*" (Designer.cs:427) | 미입력 검증 메시지 확인 필요 |
| R2 | Plant Site 선택 값은 CODE 로 전달함 | GetCheckedListValue 메타 컬럼 CODE. 호출 위치 DefineProperty:116, SetChangedControl:184·189, EditButton:282, FindData_Main:366·371, ClbPlantSite_SelectedIndexChanged:570·574 | 사실 |
| R3 | 메타 컬럼 생성은 시트명 "SCP BOM" 일 때만 실행함 | SetSpreadInit:214~216 조건 `if(sheetName.Equals("SCP BOM"))` | 사실 |
| R4 | 활성 시트명이 "SCP BOM" 이면 ChangeSheet, ChangeActiveSheet 호출함 | SpdMain_ActiveSheetChanged:641·642 | 사실 |
| R5 | 편집은 spdMain 첫 번째 시트에서만 GetSheetInfo 호출함 | EditButton:279 조건 `fps.Name == "spdMain" && spdMain.ActiveSheetIndex == 0` | 사실 |
| R6 | 저장 오류는 ERR_MESSAGE 컬럼 값으로 표시함 | SaveData_Main:530 dtErr.Rows[0]["ERR_MESSAGE"] | 사실 |
| R7 | 저장 뒤 재조회함 | flow.csv SaveButton > SaveData_Main > FindData_Main | 사실 |
| R8 | 저장 시 이력 기록함 | SP SCP0053_SAVE_SCP_BOM EXEC PR_SCM_MST_ALTER_BOM_H, SCM_MST_ALTER_BOM_H INSERT | 이력 컬럼 확인 필요 |
| R9 | 저장 시 배치 로그 기록함 | EXEC PR_SCM_SYS_LOG_BATCH_CALL_TRAN, SCM_SYS_LOG_BATCH INSERT | 로그 값 확인 필요 |
| R10 | 저장 파라미터는 구분자 문자열을 나눠 처리함 | SAVE SP 참조 함수 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 파라미터명, 구분자 확인 필요 |
| R11 | 조회 입력값을 STRING_SPLIT 으로 나눔 | GET SP 참조 함수 STRING_SPLIT | 대상 파라미터 확인 필요 |
| R12 | 조회 날짜 계산에 FN_NEXT_DAY 사용함 | GET SP 참조 함수 FN_NEXT_DAY | 날짜 기준, EFF_START_DATE·EFF_END_DATE 비교 규칙 확인 필요 |
| R13 | Alter BOM 체크 여부를 조회에 반영함 | ucbAltBOM 존재, GET SP 가 SCM_MST_ALTER_BOM, SCM_MST_ALTER_BOM_MODEL 조회 | SP 인자 매핑 확인 필요 |
| R14 | SP 내부 분기 조건 | 미추출 | 확인 필요 |

## 5. 데이터 흐름
| 액션 | 엔드포인트 | SP | 읽기 테이블 | 쓰기 테이블 | 호출 SP |
|---|---|---|---|---|---|
| 조회, 저장 후 재조회 | SCP.SCP0053_GET_SCP_BOM | SCP0053_GET_SCP_BOM | SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN, SCM_MST_BOM_SN, SCM_MST_ALTER_BOM_MODEL, SCM_MST_BOM_ENG_SN, SCM_MST_ALTER_BOM | 임시 테이블 #TBLSCP0053_PARENTITEM, #TBLSCP0053_CHILDITEM, #TBLSCP0053_ALTERRAW, #TBLSCP0053_RAW, #TBLSCP0053_ALLRAW | 없음 |
| 저장 | SCP.SCP0053_SAVE_SCP_BOM | SCP0053_SAVE_SCP_BOM | SCM_MST_ALTER_BOM | SCM_MST_ALTER_BOM (UPDATE), SCM_MST_ALTER_BOM_H (INSERT), SCM_SYS_LOG_BATCH (INSERT) | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCM_MST_ALTER_BOM_H |

| 항목 | 내용 |
|---|---|
| 조회 결과 시트 | SCP BOM |
| 저장 응답 컬럼 | ERR_MESSAGE |
| GET 참조 함수 | STRING_SPLIT, FN_NEXT_DAY |
| SAVE 참조 함수 | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL |

## 6. division·권한별 변형
| 항목 | 내용 |
|---|---|
| division 목록 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) |
| SCP BOM 표시 컬럼 | 14개 division 18개 같음 |
| 숨김 컬럼 | 9개. BOM_LEVEL, CHILD_ITEM, CHILD_MATERIAL, CHILD_MATERIAL_NAME, DIVSION_ID, PARENT_MATERIAL, PARENT_MATERIAL_NAME, PLANT_CD, SCP_YN |
| 코드 division 분기 | 0건 |
| SP division 분기 | 확인 필요 |
| 권한 메타 | TB_FX_GroupMenuAuth 14건, TB_FX_ProgramInfo 1건, TB_FX_MenuItemInfo 1건 |
| 그룹별 C/R/U/D | 미추출 |
| 사용자 정보 사용 | OnShown:669 NowGroupID, USER_ID |

## 7. 외부 인터페이스
| 항목 | 내용 |
|---|---|
| 외부 시스템 연계 | 추출 0건 |
| 내부 로그 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN 이 SCM_SYS_LOG_BATCH 에 INSERT 함 |

## 8. 미확정·확인 필요
| No | 항목 | 내용 |
|---|---|---|
| Q1 | 화면명 | 폼 Text "Tac Time" 과 TB_FX_MenuItemInfo 메뉴명 대조 확인 필요 |
| Q2 | 저장 대상 컬럼 | SCM_MST_ALTER_BOM UPDATE 컬럼 확인 필요 |
| Q3 | ucbAltBOM 파라미터 | SP 인자 매핑 확인 필요 |
| Q4 | btnItemId 팝업 | 팝업 화면ID 확인 필요 |
| Q5 | SP 분기, 필수값 검증 | SCP0053_GET_SCP_BOM, SCP0053_SAVE_SCP_BOM 본문 분기 미추출 |
| Q6 | 날짜 규칙 | FN_NEXT_DAY 사용 위치, 유효일자 조건 확인 필요 |
| Q7 | 저장 후 재조회 조건 | 오류 발생 시에도 재조회하는지 확인 필요 |
| Q8 | Oracle 전환 함수 | FN_NEXT_DAY, SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 전환본 존재 미확인 |
| Q9 | 저장 조회조건 | TB_FX_SearchCondition 27건 값 확인 필요 |
