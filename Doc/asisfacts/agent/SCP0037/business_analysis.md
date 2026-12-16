# SCP0037 Operation LT 업무분석서

## 1. 업무 목적·범위

| 항목 | 내용 |
|---|---|
| 화면ID | SCP0037 |
| 클래스 | SCP0037_OperationLT |
| 도메인 | SCP Master |
| 업무 목적 | Plant Site, Material, LT Operation별 LT(Day) 값을 조회하고 저장함 |
| 저장 대상 | SCP_MST_OPERATION_LT(MERGE), 이력 SCP_MST_OPERATION_LT_H(INSERT) |
| 조회조건 | Plant Site, Division, Site Item Valid, Material, LT Operation |
| 시트 | Operation LT 1개 |
| 범위 밖 | 삭제 기능. 버튼 진입점과 SAVE SP 참조 객체에 DELETE 없음. 존재 여부 확인 필요 |
| 업무 목적 원문 | Fact Pack 에 업무 설명 원문 없음. 현업 확인 필요 |

## 2. 사용자 시나리오

| 번호 | 행위 | 시스템 처리 | 결과 |
|---:|---|---|---|
| 1 | 화면 열기 | Form_Load → InitControls 가 cboValid 에 `biz:CommonData.YesOrNo` 데이터 바인딩(178줄). CreateSpread:230 이 시트 Operation LT 생성. InitSpread:241 이 SCM_MST_SHEET_COLUMNS 메타로 컬럼 생성, 246줄 INV_FLAG 숨김 | 조회조건 표시, 빈 그리드 12개 컬럼 표시 |
| 2 | 조회조건 입력 후 조회 | FindButton → FindData 가 323, 324, 327, 355줄에서 GetCheckedListValue 로 조건 값 읽음. `SCP.SCP0037_GET_OPERATION_LT` 호출(338줄) | spdMain 에 조회 결과 표시. LT Operation 이 "PRE_INSP" 이면 INV_FLAG 표시(357줄) |
| 3 | LT Operation 또는 Division 변경 | ClbDivision_SelectedIndexChanged 가 LT Operation 값 비교 | "PRE_INSP" 이면 INV_FLAG 표시(856줄), 그 외 숨김(860줄) |
| 4 | 행 추가 | InsertRow 가 394, 395줄에서 GetCheckedListValue 로 조건 값 읽음 | 신규 행 추가. 기본값 설정 내용 확인 필요 |
| 5 | 신규 행 Plant Site 셀 클릭 | SpdMain_CellClick 이 시트 잠금 없음, Action "I" 조건에서 LT Operation 값별 SCM_SITE_ID 셀 콤보 설정(586, 605, 623, 644줄) | Plant Site 셀 콤보 목록 표시 |
| 6 | 신규 행 Division 셀 클릭 | SpdMain_CellClick 이 DIVISION_ID 셀 콤보를 dtMyDivisionIns 로 설정(653줄) | Division 셀 콤보 목록 표시 |
| 7 | 엑셀 값 붙여넣기 | SpdMain_ClipboardPasted 가 붙여넣은 범위를 행·열로 순회. DIVISION_ID 가 빈값이면 SCM_SITE_ID 콤보를 dtEmpty 로 설정(785줄) | Plant Site 콤보 목록 비움 |
| 8 | Material 버튼 클릭 | btnItemId_Click 이 txtItemId.Text 에 itemId 입력(843줄) | Material 조건 값 입력. itemId 출처 확인 필요 |
| 9 | 저장 | SaveButton → SaveData 가 `SCP.SCP0037_SAVE_OPERATION_LT` 호출(476줄). 이어서 FindData 재호출 | SCP_MST_OPERATION_LT 반영, 이력·로그 기록 후 재조회 |

## 3. 업무 흐름도

```
[화면 열기]
  Form_Load → InitControls → biz:CommonData.YesOrNo → cboValid 바인딩
  CreateSpread → AddSheet "Operation LT" → InitSpread → SetSheetHeaderColumn → INV_FLAG 숨김
  필드 초기화(50, 55, 56줄) → biz:CommonData.CommonDataList [PlantSiteByDivision, LookupCommon], biz:CommonData.YesOrNo (호출 시점 확인 필요)
        ↓
[조회조건 입력] clbPlantSite, cboDivision, cboValid, txtItemId(btnItemId), cboLTOperation
        ↓ (cboDivision, cboLTOperation 변경 → ClbDivision_SelectedIndexChanged → INV_FLAG 표시 전환)
[조회] FindButton → FindData → SCP.SCP0037_GET_OPERATION_LT → spdMain 표시
        ↓
[편집] InsertRow / EditButton → 셀 입력
        SpdMain_CellClick → SCM_SITE_ID, DIVISION_ID 셀 콤보
        SpdMain_ClipboardPasted → DIVISION_ID 빈값이면 SCM_SITE_ID 콤보 비움
        SpdMain_ComboSelChange, SpdMain_KeyPress → 동작 확인 필요
        ↓
[저장] SaveButton → SaveData → SCP.SCP0037_SAVE_OPERATION_LT
        → #TBLDYNAMIC_SCP0037 적재 → PR_SCP_MST_OPERATION_LT_HIST(SCP_MST_OPERATION_LT_H INSERT)
        → SCP_MST_OPERATION_LT MERGE → SCM_SYS_LOG_BATCH INSERT
        ↓
[재조회] FindData → SCP.SCP0037_GET_OPERATION_LT
```

## 4. 업무 규칙

| 번호 | 규칙 | 근거 |
|---:|---|---|
| R01 | INV_FLAG 컬럼은 초기 숨김임 | InitSpread:246 |
| R02 | 조회 시 LT Operation 값이 "PRE_INSP" 이면 INV_FLAG 표시함 | FindData:357 |
| R03 | Division, LT Operation 콤보 변경 시 시트가 있으면 LT Operation 값 "PRE_INSP" 은 INV_FLAG 표시, 그 외 숨김 | ClbDivision_SelectedIndexChanged:856, 860 |
| R04 | 셀 콤보 설정은 시트 잠금 없음(siMain.IsLock == false), Action 값 "I" 인 신규 행에서만 함 | SpdMain_CellClick 조건식 |
| R05 | 신규 행 SCM_SITE_ID 셀 콤보는 divisionId 가 빈값이 아닐 때 LT Operation 값 4개 분기로 설정함. "SLITTING"/"PRE_INSP"(586줄), "OSP_LT"(605줄), "CTP_LT"(623줄), 그 외(644줄). 원천 데이터는 dtPlantSiteByDivisionForIns | grid_code.csv |
| R06 | 분기별 필터 조건은 미추출. DefineProperty 130~159줄이 OSP_YN, OPERATION_GROUP, DIVISION_ID 를 읽음. 필터 연결 확인 필요 | meta_reads.csv |
| R07 | 신규 행 DIVISION_ID 셀 콤보는 dtMyDivisionIns 로 설정함 | SpdMain_CellClick:653 |
| R08 | 붙여넣은 DIVISION_ID 값이 빈값이면 SCM_SITE_ID 셀 콤보를 dtEmpty 로 설정함 | SpdMain_ClipboardPasted:785 |
| R09 | setScmSiteId 는 pdivision 이 null, 빈값이 아닐 때 3개 분기로 SCM_SITE_ID 콤보 설정함. "SLITTING"/"PRE_INSP"(893줄), "OSP_LT"(913줄), 그 외(931줄). "CTP_LT" 분기 없음. 호출 위치 확인 필요 | grid_code.csv |
| R10 | 저장 뒤 FindData 재호출로 재조회함 | flow.csv SaveButton > SaveData > FindData |
| R11 | 저장은 SCP_MST_OPERATION_LT 에 MERGE 함. 신규, 수정 구분 키 컬럼 확인 필요 | SCP0037_SAVE_OPERATION_LT 참조 객체 |
| R12 | 저장 시 PR_SCP_MST_OPERATION_LT_HIST 가 SCP_MST_OPERATION_LT_H 에 이력 INSERT 함 | SCP0037_SAVE_OPERATION_LT 참조 객체 |
| R13 | 저장 SP 가 SCM_MST_SITE_ITEM_PRIORITY 를 읽음. 검증 용도 여부 확인 필요 | SCP0037_SAVE_OPERATION_LT 참조 객체 |
| R14 | 필수값: 헤더 라벨 끝 '*' 컬럼 4개(DIVISION_ID "Division*", ITEM_ID "Material*", LT_DAY "LT(Day)*", SCM_SITE_ID "Plant Site*"). 저장 전 필수 검증 코드 미추출. 확인 필요 | grid_effective.csv |
| R15 | 날짜, 버킷 규칙 없음. 날짜 컬럼은 CREATION_DATE, LAST_UPDATE_DATE 2개이고 표시용임 | grid_effective.csv |

## 5. 데이터 흐름

| 엔드포인트 | SP | 읽기 | 쓰기 | 호출 위치 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 | 필드 dtOperationLT 55줄 |
| `biz:CommonData.CommonDataList` [code=PlantSiteByDivision] | UP_FX_GetCommonDataList, UP_FX_GetCommonDataList_SCP | SCM_MST_SITE | 없음 | 필드 dtPlantSiteByDivisionForSpread 50줄 |
| `biz:CommonData.YesOrNo` | 미추출 | 미추출 | 없음 | InitControls:178, 필드 dtYesOrNo 56줄 |
| `SCP.SCP0037_GET_OPERATION_LT` | SCP0037_GET_OPERATION_LT | SCM_MST_SITE_ITEM, SCP_MST_OPERATION_LT, SCM_ADM_LOOKUP_MASTER_DETAIL, SCM_MST_ITEM_SN | 없음 | FindData:338 |
| `SCP.SCP0037_SAVE_OPERATION_LT` | SCP0037_SAVE_OPERATION_LT | #TBLDYNAMIC_SCP0037, SCM_MST_SITE_ITEM_PRIORITY | SCP_MST_OPERATION_LT(MERGE), SCP_MST_OPERATION_LT_H(INSERT), SCM_SYS_LOG_BATCH(INSERT), #TBLDYNAMIC_SCP0037(CREATE, INSERT) | SaveData:476 |

- SCP0037_GET_OPERATION_LT 는 STRING_SPLIT, UF_FX_STRING_SPLIT 로 다중 값 조건을 분해함.
- SCP0037_SAVE_OPERATION_LT 는 SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 참조, PR_SCM_SYS_LOG_BATCH, PR_SCP_MST_OPERATION_LT_HIST, PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 함.
- SP 파라미터 목록 미추출.

## 6. division·권한별 변형

| 구분 | 내용 |
|---|---|
| division 컬럼 구성 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 14개 division 메타 13/0, 최종 표시 12개 + INV_FLAG 조건부 1개로 같음 |
| division 코드 분기 | 없음. 표시 차이는 LT Operation 값 "PRE_INSP" 여부로만 생김 |
| 신규 행 콤보 | DIVISION_ID 값이 SCM_SITE_ID 콤보 설정 조건임(빈값이면 설정 안 함 또는 dtEmpty) |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCP0037 13행. 그룹별 C/R/U/D 값 미추출 |
| 메뉴 등록 | TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 |
| 조회조건 저장값 | TB_FX_SearchCondition 50행. 컨트롤별 대응 확인 필요 |

## 7. 외부 인터페이스

- Fact Pack 에 외부 시스템 연동 없음.
- 저장 SP 가 PR_SCM_SYS_LOG_BATCH_CALL_TRAN 을 EXEC 함. 외부 전송 여부 확인 필요.

## 8. 미확정·확인 필요

| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | 필드 50, 55, 56줄 | 공통 데이터 3건 호출 시점 확인 필요 |
| 2 | `biz:CommonData.YesOrNo` | SP, 테이블 미추출 |
| 3 | GET, SAVE SP | 파라미터 목록, MERGE 키 컬럼 미추출 |
| 4 | SpdMain_ComboSelChange, SpdMain_KeyPress | 본문 동작 미추출 |
| 5 | btnItemId_Click | itemId 출처(팝업 여부) 미추출 |
| 6 | SaveButton:304 | 메타 소비 메서드 PersonalSettingPopup.SaveData 매칭됨. 화면 SaveData(476줄)와 같은지 확인 필요 |
| 7 | dtPlantSiteByDivisionForIns, dtMyDivisionIns, dtEmpty | 데이터 출처 확인 필요 |
| 8 | SCM_SITE_ID 콤보 분기 | 분기별 필터 조건 미추출 |
| 9 | setScmSiteId | 호출 위치 미추출 |
| 10 | 삭제 | 기능 존재 여부 확인 필요 |
| 11 | 필수 검증 | 저장 전 검증 코드, 메시지 미추출 |
| 12 | 실제 SP 실행 결과 | 매칭 시트 없음. 실행 확인 필요 |
