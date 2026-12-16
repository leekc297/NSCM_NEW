# SCM0014 Validation Shipment Result AS-IS 분석

## 1. 화면 개요
| 항목 | 값 |
|---|---|
| 화면ID | SCM0014 |
| 화면명 | Validation Shipment Result (Designer.cs:624 `this.Text`) |
| 도메인 | SCM (프로젝트 GSCM.SCM.Validation.UIL) |
| 클래스 | SCM0014_ValidationShipmentResult |
| current/only 파일 | 2건 |
| shared 파일 | 없음 |
| legacy 사본 | 없음 |

| 구분 | 파일 | 줄수 |
|---|---|---:|
| only | 06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.cs | 420 |
| only | 06.UIL\GSCM.SCM.Validation.UIL\SCM0014_ValidationShipmentResult.Designer.cs | 687 |

## 2. 기능 흐름 (진입점 → 메서드 → 엔드포인트)
| 진입점 | 경로 | 줄 | 엔드포인트 | 상태 | SP / SQL |
|---|---|---:|---|---|---|
| event:this.Load | Form_Load > InitControls | 155 | `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | UP_FX_GetCommonDataList 코드분기 |
| event:this.Load | Form_Load > InitControls > GetDayRange | 165 | `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` | MATCH | [statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql |
| button:FindButton | FindButton > Find_Data | 322 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | MATCH | SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT |
| 진입점 미연결 | <field:dtDivision> | 38 | `biz:CommonData.CommonDataList` [code=MyDivision] | BIZ_MATCH | UP_FX_GetCommonDataList 코드분기 |

- 저장, 삭제 엔드포인트 없음. 조회 전용 화면임
- dtDivision 필드 초기화식(38줄)은 정적 분석에서 진입점과 연결되지 않음. 필드 초기화 시점 호출로 추정되나 실행 순서 확인 필요

## 3. 엔드포인트 전체
| 엔드포인트 | 상태 | 호출 수 | SP / SQL | 참조 객체 |
|---|---|---:|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL |
| `biz:CommonData.CommonDataList` [code=MyDivision] | BIZ_MATCH | 1 | UP_FX_GetCommonDataList | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION |
| `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` | MATCH | 1 | [statement] SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql | FN_MULTY_TIME |
| `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | MATCH | 1 | SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT | FN_GET_SHIPMENT_NO_DISPLAY, SCM_MST_ITEM_SN, FN_GET_ITEM_OPERATION_GROUP, SCM_DNM_INTRANSIT_C, SCP_MST_BOD_N_V, STRING_SPLIT |

- MyDivision 분기는 `UserInfoContext.Current.NowGroupID` 를 읽음 (38줄)
- 주석 처리됨 호출 0건

## 4. 이벤트 배선
| 대상 | 이벤트 | 핸들러 | 등록 위치 | 확인된 동작 |
|---|---|---|---|---|
| this | Load | `Form_Load` | .ctor:123 | InitControls 호출, 공통코드와 기간 기본값 조회 |
| this.btnProjectID | Click | `BtnProject_Click` | InitEvent:137 | 410줄 txtProject.Text = sProjectCode |
| this.btnItemId | Click | `BtnItemId_Click` | InitEvent:138 | 393줄 txtItemId.Text = sItemId |
| this.cboDivision | SelectedIndexChanged | `CboDivision_SelectedIndexChanged` | InitEvent:139 | 본문 동작 확인 필요 |

- FindButton 은 프레임워크 공통 버튼이며 Find_Data 로 연결됨
- Find_Data:301, SetChangedControl:174 에서 CString.GetCheckedListValue 호출, CODE 컬럼 읽음

## 5. Grid 구성 방식
구성 방식: `HYBRID: META(프레임워크) + HARDCODED (+코드 표시/라벨 변경)`

| 구분 | 위치 | 내용 |
|---|---|---|
| 시트 생성 | CreateSpread:183 | AddSheet "Validation Shipment Rsult", 인자 2, 1, 45 |
| 시트 전환 | CreateSpread:184~185 | GetSheetInfo(spdMain.Name, 0), ChangeSheet |
| 메타 컬럼 생성 | InitSpread_2:202~203 | InitSheet, SetSheetHeaderColumn(siMain, 2) |
| 하드코딩 컬럼 | InitSpread:216~241 | InitSheet 뒤 Add*Column 22건 |
| 헤더 병합 | InitSpread:244~271 | ColumnHeaderSpan 23건 |
| 헤더 스타일 | Designer.cs:590~593 | ColumnHeaderDefaultEnhanced, 정렬 General, NoteIndicatorColor Red |

- 메타 SCM_MST_SHEET_COLUMNS 25행 (기본 23, 숨김 2)
- 코드 추가 22컬럼. 메타에만 있는 컬럼 3건 (f_dest_eta_date2, NICK_NAME, pod_atd_date)
- 최종 표시 25컬럼
- InitSpread 와 InitSpread_2 중 실제 호출 경로 확인 필요

### division별 차이
| division | 메타 필수+기본/선택 | 최종 표시 |
|---|---|---:|
| 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC (14개) | 23/0 | 25 |

- 14개 division 컬럼 구성 차이 없음
- 코드 분기 조건 0건

### 메타와 코드 라벨 차이
| 컬럼 | 메타 라벨 | 코드 라벨 |
|---|---|---|
| delivery_qty | Delivery Qty | Delivery_Qty |
| plant_issue_date | Ex-Factory Date | Plant Isuue Date |
| pol_atd_date | POL Date(Departure) | POL Date |
| pod_ata_date | POD Date(Arrive) | POD Date |
| f_dest_ata_date | F.Dest Date (메타 숨김) | F.Dest Date (코드 표시) |
| pod_eta_date | POD Date (ETA) (메타 숨김) | POD Date (ETA) (코드 표시) |

## 6. 확인 필요
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | InitSpread, InitSpread_2 중 화면 표시에 쓰이는 메서드 | 두 메서드 호출 경로가 flow.csv 에 없음 |
| 2 | 메타 라벨과 코드 라벨 중 최종 헤더 | 5절 라벨 차이 6건 |
| 3 | 메타 전용 컬럼 f_dest_eta_date2, NICK_NAME, pod_atd_date 표시 여부 | SP 결과 컬럼 매칭 미실행 |
| 4 | CboDivision_SelectedIndexChanged 본문 동작 | Fact Pack 에 본문 없음 |
| 5 | BtnProject_Click, BtnItemId_Click 이 여는 팝업과 조회 SP | 결과 대입 줄만 추출됨 |
| 6 | dtDivision(MyDivision) 호출 시점과 사용처 | 진입점 미연결 |
| 7 | Find_Data 가 SP 에 넘기는 파라미터 목록 | Fact Pack 에 파라미터 없음 |
| 8 | cboResultType 콤보 데이터 출처 | LookupCommon 연결 여부 미확인 |
