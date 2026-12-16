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
