=== FILE: analysis.md ===
# SCP0023 Outsourcing Capacity AS-IS 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCP0023 |
| 화면명 | Outsourcing Capacity (Designer.cs:427 this.Text) |
| 도메인 | SCP, Master |
| 클래스 | SCP0023_OutsourcingCapacity |
| 프로젝트 | 06.UIL\GSCM.SCP.Forms.UIL\Master\SCP0023_OutsourcingCapacity\SCP0023_OutsourcingCapacity.csproj |

| 구분 | 파일 | 줄수 |
|---|---|---:|
| current | Properties\AssemblyInfo.cs | 37 |
| current | SCP0023_OutsourcingCapacity.cs | 534 |
| current | SCP0023_OutsourcingCapacity.Designer.cs | 468 |
| shared | 없음 | - |
| legacy | Fact Pack CSV 에 행 없음 | - |

## 2. 기능 흐름
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 |
|---|---|---:|---|---|
| event:this.Load | Form_Load → InitControls → SetChangedControl | 328 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | BIZ_MATCH |
| event:cboDivision.SelectedIndexChanged | CboDivision_SelectedIndexChanged → SetChangedControl | 328 | `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | BIZ_MATCH |
| button:FindButton | FindButton → FindData_Main | 365 | `SCP.SCP0023_GET_OUTSOURCING_CAPA` | MATCH |
| button:SaveButton | SaveButton → SaveData | 296 | `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` | MATCH |
| button:SaveButton | SaveButton → SaveData → FindData_Main | 365 | `SCP.SCP0023_GET_OUTSOURCING_CAPA` | MATCH |
| 진입점 미연결 | GetSpdTitle | 158 | `biz:CommonData.CommonDataList` [code=SpreadTitle] | BIZ_MATCH |

- 저장 뒤 FindData_Main 재조회함
- Division 변경, 화면 로드 시점에 Plant Site 목록을 다시 받음

## 3. 엔드포인트 전체
| 엔드포인트 | 상태 | 호출 수 | SP | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList 코드 분기 | SELECT:SCM_MST_SITE, REF:STRING_SPLIT |
| `biz:CommonData.CommonDataList` [code=SpreadTitle] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList 코드 분기 | SELECT:SCM_MST_SHEET_COLUMNS |
| `SCP.SCP0023_GET_OUTSOURCING_CAPA` | MATCH | 1 | SCP0023_GET_OUTSOURCING_CAPA | INSERT:#TBLDYNAMICPIVOT_SCP0023_NICKITEM, INSERT:#TBLDYNAMICPIVOT_SCP0023_PLANT, SELECT:SCM_MST_ITEM_SN, SELECT:SCM_MST_SITE, SELECT:SCM_MST_VENDOR, SELECT:SCM_MST_SITE_ITEM_PRIORITY, SELECT:SCP_MST_OUTSOURCING_CAPA, REF:STRING_SPLIT |
| `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` | MATCH | 1 | SCP0023_SAVE_OUTSOURCING_CAPA | EXEC:PR_SCM_SYS_LOG_BATCH_CALL_TRAN, EXEC:PR_SCP_MST_OUTSOURCING_CAPA_HIST, REF:SCM_ARR_SPL_CNT, REF:SCM_ARR_SPL_VAL, MERGE:SCP_MST_OUTSOURCING_CAPA, INSERT:SCM_SYS_LOG_BATCH, INSERT:SCP_MST_OUTSOURCING_CAPA_H |

- FoxQuery 미등록, 직접 호출 SP 없음
- 주석 처리된 호출 0건

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 위치 |
|---|---|---|---|
| this.spdMain | EditModeOff | SpdMain_EditModeOff | Designer.cs InitializeComponent:376 |
| this.spdMain | EditChange | SpdMain_EditChange | Designer.cs InitializeComponent:377 |
| this | Load | Form_Load | .cs .ctor:107 |
| btnItemId | Click | BtnItemId_Click | .cs InitEvent:191 |
| cboDivision | SelectedIndexChanged | CboDivision_SelectedIndexChanged | .cs InitEvent:192 |
| dsdmMain | Changed | SpdMain_Changed | .cs InitEvent:196 |

- BtnItemId_Click 이 txtItemId.Text 에 sItemId 를 넣음 (.cs:215)
- SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed 본문 동작은 Fact Pack 에 없음

## 5. Grid 구성
구성 방식: `META(프레임워크) (+코드 표시/라벨 변경)`

| 순서 | 메서드:줄 | API | 내용 |
|---:|---|---|---|
| 1 | CreateSpread:142 | AddSheet | 시트 Outsourcing Capacity 생성, 인자 1, 1, 35 |
| 2 | CreateSpread:143 | GetSheetInfo | spdMain.Name, spdMain.ActiveSheetIndex |
| 3 | CreateSpread:145 | ChangeSheet | 인자 없음 |
| 4 | InitSpread:165 | InitSheet | SpdSheet.shtMain |
| 5 | InitSpread:167 | SetSheetHeaderColumn | spdInfo, 헤더 1행 |
| 6 | InitSpread_2:152 | SetSheetHeaderColumn | siMain, 헤더 1행 |
| 7 | Designer.cs:393~396 | 헤더 스타일 지정 | HorizontalAlignment General, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced, VerticalAlignment General |

- 컬럼 정의 = SCM_MST_SHEET_COLUMNS 13행 (PROGRAM_ID SCP0023, SHEET_NAME Outsourcing Capacity)
- 코드 하드코딩 컬럼 없음, 코드 숨김 처리 없음
- 시트 연결 규칙 META+코드연결

### division별 차이
| division | 표시 컬럼 수 |
|---|---:|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82 | 13 |
| EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 13 |

- 14개 division 13컬럼 동일함, 차이 없음
- 분기 조건 판단불가 0건

## 6. 확인 필요
| No | 항목 | 근거 |
|---:|---|---|
| 1 | GetSpdTitle(.cs:158) 진입점 미연결. 호출 경로 확인 필요 | flow.csv unreached |
| 2 | 4-2 표에서 SaveButton:256 의 SaveData 가 PersonalSettingPopup.SaveData 로 매칭됨. flow.csv 는 화면 SaveData(.cs:296). 파서 이름 충돌 여부 확인 필요 | Fact Pack 4-2 |
| 3 | InitSpread:167, InitSpread_2:152 중 실행 경로 확인 필요 | grid_code.csv |
| 4 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed 본문 확인 필요 | events.csv |
| 5 | EditButton(.cs:245) 엔드포인트 없음. 동작 확인 필요 | grid_code.csv |
| 6 | txtNickName 조회 파라미터 전달 여부 확인 필요 | FindData_Main 343, 344 은 GetCheckedListValue 만 추출됨 |
| 7 | usrButton1 parent 없음. 배치 위치, 용도 확인 필요 | controls.csv:33 |
| 8 | Grid 컬럼 순서, 폭, 편집 여부는 SCM_MST_SHEET_COLUMNS 원문 확인 필요 | grid_effective.csv 는 컬럼명 정렬 |
| 9 | AddSheet 인자 1, 1, 35 의미 확인 필요 | CreateSpread:142 |

=== FILE: source_links.md ===
# SCP0023 소스 링크

링크 기준 경로 AS-IS 소스 루트 `06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0023_OutsourcingCapacity/` 임.

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0023_OutsourcingCapacity.cs:107](SCP0023_OutsourcingCapacity.cs#L107) | .ctor | 107 | this.Load += Form_Load |
| [SCP0023_OutsourcingCapacity.cs:142](SCP0023_OutsourcingCapacity.cs#L142) | CreateSpread | 142 | AddSheet Outsourcing Capacity |
| [SCP0023_OutsourcingCapacity.cs:143](SCP0023_OutsourcingCapacity.cs#L143) | CreateSpread | 143 | GetSheetInfo |
| [SCP0023_OutsourcingCapacity.cs:145](SCP0023_OutsourcingCapacity.cs#L145) | CreateSpread | 145 | ChangeSheet |
| [SCP0023_OutsourcingCapacity.cs:152](SCP0023_OutsourcingCapacity.cs#L152) | InitSpread_2 | 152 | SetSheetHeaderColumn(siMain, 1) |
| [SCP0023_OutsourcingCapacity.cs:158](SCP0023_OutsourcingCapacity.cs#L158) | GetSpdTitle | 158 | biz:CommonData.CommonDataList [code=SpreadTitle], 진입점 미연결 |
| [SCP0023_OutsourcingCapacity.cs:165](SCP0023_OutsourcingCapacity.cs#L165) | InitSpread | 165 | InitSheet SpdSheet.shtMain |
| [SCP0023_OutsourcingCapacity.cs:167](SCP0023_OutsourcingCapacity.cs#L167) | InitSpread | 167 | SetSheetHeaderColumn(spdInfo, 1) |
| [SCP0023_OutsourcingCapacity.cs:191](SCP0023_OutsourcingCapacity.cs#L191) | InitEvent | 191 | btnItemId.Click += BtnItemId_Click |
| [SCP0023_OutsourcingCapacity.cs:192](SCP0023_OutsourcingCapacity.cs#L192) | InitEvent | 192 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0023_OutsourcingCapacity.cs:196](SCP0023_OutsourcingCapacity.cs#L196) | InitEvent | 196 | dsdmMain.Changed += SpdMain_Changed |
| [SCP0023_OutsourcingCapacity.cs:215](SCP0023_OutsourcingCapacity.cs#L215) | BtnItemId_Click | 215 | txtItemId.Text = sItemId |
| [SCP0023_OutsourcingCapacity.cs:245](SCP0023_OutsourcingCapacity.cs#L245) | EditButton | 245 | GetSheetInfo, 조건 fps.Name.Equals(spdMain.Name) |
| [SCP0023_OutsourcingCapacity.cs:256](SCP0023_OutsourcingCapacity.cs#L256) | SaveButton | 256 | SaveData 호출 |
| [SCP0023_OutsourcingCapacity.cs:296](SCP0023_OutsourcingCapacity.cs#L296) | SaveData | 296 | SCP.SCP0023_SAVE_OUTSOURCING_CAPA 호출 |
| [SCP0023_OutsourcingCapacity.cs:326](SCP0023_OutsourcingCapacity.cs#L326) | SetChangedControl | 326 | GetCheckedListValue |
| [SCP0023_OutsourcingCapacity.cs:328](SCP0023_OutsourcingCapacity.cs#L328) | SetChangedControl | 328 | biz:CommonData.CommonDataList [code=PlantSiteByDivisionOSP] 호출 |
| [SCP0023_OutsourcingCapacity.cs:343](SCP0023_OutsourcingCapacity.cs#L343) | FindData_Main | 343 | GetCheckedListValue |
| [SCP0023_OutsourcingCapacity.cs:344](SCP0023_OutsourcingCapacity.cs#L344) | FindData_Main | 344 | GetCheckedListValue |
| [SCP0023_OutsourcingCapacity.cs:365](SCP0023_OutsourcingCapacity.cs#L365) | FindData_Main | 365 | SCP.SCP0023_GET_OUTSOURCING_CAPA 호출 |
| [SCP0023_OutsourcingCapacity.Designer.cs:302](SCP0023_OutsourcingCapacity.Designer.cs#L302) | InitializeComponent | 302 | Division Text "Division*" |
| [SCP0023_OutsourcingCapacity.Designer.cs:316](SCP0023_OutsourcingCapacity.Designer.cs#L316) | InitializeComponent | 316 | layoutControlItem7 Text "Plant Site" |
| [SCP0023_OutsourcingCapacity.Designer.cs:334](SCP0023_OutsourcingCapacity.Designer.cs#L334) | InitializeComponent | 334 | lblItemId Text "Model" |
| [SCP0023_OutsourcingCapacity.Designer.cs:361](SCP0023_OutsourcingCapacity.Designer.cs#L361) | InitializeComponent | 361 | layoutControlItem13 Text "Nick Name" |
| [SCP0023_OutsourcingCapacity.Designer.cs:376](SCP0023_OutsourcingCapacity.Designer.cs#L376) | InitializeComponent | 376 | spdMain.EditModeOff += SpdMain_EditModeOff |
| [SCP0023_OutsourcingCapacity.Designer.cs:377](SCP0023_OutsourcingCapacity.Designer.cs#L377) | InitializeComponent | 377 | spdMain.EditChange += SpdMain_EditChange |
| [SCP0023_OutsourcingCapacity.Designer.cs:393](SCP0023_OutsourcingCapacity.Designer.cs#L393) | InitializeComponent | 393~396 | 컬럼 헤더 스타일 지정 |
| [SCP0023_OutsourcingCapacity.Designer.cs:427](SCP0023_OutsourcingCapacity.Designer.cs#L427) | InitializeComponent | 427 | this.Text "Outsourcing Capacity" |

엔드포인트 호출 지점 4곳: .cs:158, .cs:296, .cs:328, .cs:365

=== FILE: web_components.md ===
# SCP0023 화면 구성, 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | - | 1084 x 48, Dock Top, HidePanel | 조회조건 패널 |
| cboDivision | UsrCombo | Division* | 144 x 20 | Wijmo ComboBox, 필수 |
| clbPlantSite | UsrCheckedList | Plant Site | 163 x 21 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | Model | 136 x 21 | 다건 입력 텍스트 |
| btnItemId | UsrButton | 라벨 없음 | 39 x 25 | Model 팝업 버튼 |
| txtNickName | TextBox | Nick Name | 131 x 25 | Input |
| emptySpaceItem1 | EmptySpaceItem | - | 226 x 29 | 여백 |
| spdMain | FpSpread | - | 1084 x 554, Dock Fill | Wijmo FlexGrid |
| usrButton1 | UsrButton | 라벨 없음 | 75 x 23 | 배치 위치 확인 필요 |

## 2. 화면 배치
- SplitContainer 없음
- 상단 조회조건 48px, 하단 Grid 554px. 602px 기준 상 8% : 하 92%
- 조회조건 1행. 항목 폭 Division 199, Plant Site 222, 여백 226, Model 177, 버튼 43, Nick Name 197
- 항목 좌우 순서는 Location 값이 없어 확인 필요

## 3. 시트별 Grid 컬럼
### Outsourcing Capacity
- 출처 META 13컬럼, 코드 하드코딩 0컬럼
- 14개 division 표시 13컬럼, 차이 없음
- 헤더 1행, 헤더 스타일 Parent ColumnHeaderDefaultEnhanced

| 필드 | 라벨 원문 | 출처 | 표시 |
|---|---|---|---|
| capa_order | Daily Capacity Order | META | 기본 |
| created_by | Created By | META | 기본 |
| creation_date | Creation Date | META | 기본 |
| daily_capa_qty | Daily Capacity* | META | 기본 |
| division_id | Division | META | 기본 |
| item_id | Model | META | 기본 |
| last_update_date | Last Update Date | META | 기본 |
| last_updated_by | Last Updated By | META | 기본 |
| nick_name | Nick Name | META | 기본 |
| scm_site_id | Plant Site Code | META | 기본 |
| valid_yn | valid_yn | META | 기본 |
| vendor_code | Vendor Code | META | 기본 |
| vendor_name | Vendor Name | META | 기본 |

- 표 순서는 필드명 정렬임. 화면 순서, 폭, 정렬, 편집 여부는 SCM_MST_SHEET_COLUMNS 원문 확인 필요
- daily_capa_qty 라벨에 * 표시 있음. 필수 검증 코드 확인 필요

## 4. 시트 연결 규칙
- 시트 1개, 연결 규칙 META+코드연결
- CreateSpread:142 AddSheet → InitSpread:165 InitSheet → InitSpread:167 SetSheetHeaderColumn
- 마스터-디테일 연결 없음

=== FILE: oracle_migration.md ===
# SCP0023 Oracle 전환 정리

## 1. 호출 SP 인벤토리
| SP | 호출 위치 | EXEC 체인 | 참조 테이블 |
|---|---|---|---|
| SCP0023_GET_OUTSOURCING_CAPA | FindData_Main:365 | 없음 | SCM_MST_ITEM_SN, SCM_MST_SITE, SCM_MST_VENDOR, SCM_MST_SITE_ITEM_PRIORITY, SCP_MST_OUTSOURCING_CAPA |
| SCP0023_SAVE_OUTSOURCING_CAPA | SaveData:296 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_OUTSOURCING_CAPA_HIST | SCP_MST_OUTSOURCING_CAPA(MERGE), SCM_SYS_LOG_BATCH(INSERT), SCP_MST_OUTSOURCING_CAPA_H(INSERT) |
| UP_FX_GetCommonDataList | SetChangedControl:328, GetSpdTitle:158 | 없음 | SCM_MST_SITE, SCM_MST_SHEET_COLUMNS |

- SCM_SYS_LOG_BATCH, SCP_MST_OUTSOURCING_CAPA_H INSERT 가 SAVE SP 본문인지 하위 EXEC SP 인지 Fact Pack 에서 구분 안 됨. 확인 필요

## 2. 공통코드 분기
| code | 테이블 | 비고 |
|---|---|---|
| PlantSiteByDivisionOSP | SCM_MST_SITE | STRING_SPLIT 사용 |
| SpreadTitle | SCM_MST_SHEET_COLUMNS | 호출 메서드 GetSpdTitle 진입점 미연결 |

## 3. FoxQuery 미등록, 직접 호출 SP
- 없음. 엔드포인트 4건 MATCH 2건, BIZ_MATCH 2건

## 4. 전환 확인 포인트
| SP | 항목 | 내용 |
|---|---|---|
| SCP0023_GET_OUTSOURCING_CAPA | 임시 테이블 2개 | #TBLDYNAMICPIVOT_SCP0023_NICKITEM, #TBLDYNAMICPIVOT_SCP0023_PLANT → GTT 또는 WITH 절 |
| SCP0023_GET_OUTSOURCING_CAPA | STRING_SPLIT | MSSQL 함수. Oracle 분리 함수로 바꿈 |
| SCP0023_GET_OUTSOURCING_CAPA | 동적 SQL | 임시 테이블명에 DYNAMICPIVOT 있음. 동적 피벗 여부 미확인, SP 원문 확인 필요 |
| SCP0023_SAVE_OUTSOURCING_CAPA | MERGE | SCP_MST_OUTSOURCING_CAPA. Oracle MERGE 문법으로 바꿈 |
| SCP0023_SAVE_OUTSOURCING_CAPA | SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL | 배열 문자열 분리 참조. Oracle 대응 함수 존재 여부 확인 필요 |
| SCP0023_SAVE_OUTSOURCING_CAPA | EXEC 2건 | PR_SCM_SYS_LOG_BATCH_CALL_TRAN, PR_SCP_MST_OUTSOURCING_CAPA_HIST 전환 여부 확인 필요 |
| UP_FX_GetCommonDataList | STRING_SPLIT | PlantSiteByDivisionOSP 분기 |

## 5. 난이도 근거
| SP | 변환 항목 수 | 근거 |
|---|---:|---|
| SCP0023_GET_OUTSOURCING_CAPA | 4 | 임시 테이블 2, STRING_SPLIT 1, 동적 피벗 미확인 1 |
| SCP0023_SAVE_OUTSOURCING_CAPA | 4 | MERGE 1, 배열 분리 참조 2, 하위 EXEC SP 묶음 1 |

=== FILE: tobe_design.md ===
# SCP0023 TO-BE 설계 입력

## 1. 조회조건
| 라벨 원문 | AS-IS 컨트롤 | 입력 | 필수 | 비고 |
|---|---|---|---|---|
| Division* | cboDivision | 단일 선택 | Y (라벨 * 표시) | 변경 시 Plant Site 목록 재조회. 콤보 데이터 출처 확인 필요 |
| Plant Site | clbPlantSite | 다중 선택 | 확인 필요 | PlantSiteByDivisionOSP 코드 목록 |
| Model | txtItemId + btnItemId | 다건 입력, 팝업 | 확인 필요 | 팝업 결과 sItemId 를 txtItemId 에 넣음 |
| Nick Name | txtNickName | 텍스트 | 확인 필요 | 조회 파라미터 전달 여부 확인 필요 |

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 경로 | API 후보 |
|---|---|---|
| 화면 로드 | Form_Load → InitControls → SetChangedControl | 공통코드 PlantSiteByDivisionOSP |
| Division 변경 | CboDivision_SelectedIndexChanged → SetChangedControl | 공통코드 PlantSiteByDivisionOSP |
| Model 버튼 | BtnItemId_Click | Model 팝업. 팝업 화면 확인 필요 |
| 조회 | FindButton → FindData_Main | SCP0023_GET_OUTSOURCING_CAPA |
| 저장 | SaveButton → SaveData → FindData_Main | SCP0023_SAVE_OUTSOURCING_CAPA 뒤 SCP0023_GET_OUTSOURCING_CAPA 재조회 |
| 편집 | EditButton | 엔드포인트 없음. 동작 확인 필요 |
| Grid 편집 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed | 서버 호출 없음. 변경 표시, 검증 로직 확인 필요 |

## 3. division별 Grid 변형
- 시트 Outsourcing Capacity 1개, 14개 division 13컬럼 동일함
- division 분기 코드 없음

## 4. 권한(C/R/U/D) 관련 사실
| 근거 | 내용 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0023 행 13건. 그룹별 권한 값 확인 필요 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_MenuItemInfo | 1건 |
| 코드 버튼 | FindButton, SaveButton, EditButton 추출됨. 행 추가, 삭제 버튼 추출 없음 |
| TB_FX_SearchCondition | 26건. 조회조건 저장값 이관 여부 확인 필요 |

## 5. 미확정 사항
| No | 항목 |
|---:|---|
| 1 | Grid 컬럼 순서, 폭, 편집 가능 컬럼. SCM_MST_SHEET_COLUMNS 13행 원문 확인 필요 |
| 2 | daily_capa_qty 필수 검증 위치 확인 필요 |
| 3 | SAVE SP 파라미터 구성. SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 사용 기준 확인 필요 |
| 4 | Model 팝업 화면ID 확인 필요 |
| 5 | Nick Name 조회 반영 여부 확인 필요 |
| 6 | GetSpdTitle 호출 경로 확인 필요 |
| 7 | usrButton1 용도 확인 필요 |
| 8 | SCM_ADM_LOOKUP_MASTER_DETAIL 1건, 이력 15건 내용 확인 필요 |
