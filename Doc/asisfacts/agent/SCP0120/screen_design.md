# SCP0120 화면설계서

## 1. 화면 개요

| 항목 | 값 |
|---|---|
| 화면ID | SCP0120 |
| 화면명 | SCP0120_ConstraintMgmt (Form Text 원문) |
| 클래스 | SCP0120_ConstraintMgmt |
| 메뉴 위치 | 확인 필요. TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음 |
| 구성 | 조회조건 3개, 그리드 2개(spdMain 상단, spdSub 하단) |
| 그리드 구성 방식 | HARDCODED. 메타 행 없음 |

## 2. 화면 레이아웃

분할 트리 (props.csv, controls.csv parent 기준):

```
this  Form  Text "SCP0120_ConstraintMgmt"
└ splitContainer1  SplitContainer  Dock Fill  Size 1162x658
  Orientation Horizontal  SplitterDistance 406
  ├ Panel1  상단  406px  61.7%
  │  ├ usrConditionPanel1  Dock Top  1162x41  Panel1 의 10.1%  UsrPanelType HidePanel
  │  │  └ usrLayoutControl1  Dock Fill  1162x41  Text "usrLayoutControl1"
  │  │     └ layoutControlGroup1  1162x45  (parent 미추출)
  │  │        ├ layoutControlItem2  250x25  Text "Plan Group"   Control = clbPlanGroup 182x21
  │  │        ├ layoutControlItem5  114x25  Text "Valid"        Control = cboValid 80x20
  │  │        ├ layoutControlItem1  326x25  Text "Lookup Type"  Control = txtLookupType 245x20
  │  │        └ emptySpaceItem1     452x25
  │  └ spdMain  Dock Fill  1162x365  Panel1 의 89.9%
  │     └ spdMain_Sheet1  시트 "Lookup Type"
  ├ 분할선  4px  0.6%  (658 - 406 - 248)
  └ Panel2  하단  248px  37.7%
     └ spdSub  Dock Fill  1162x248
        └ spdSub_Sheet1  시트 "Lookup Values"

parent 없음: cboLookupGroup  UsrComboBox  182x20  LayoutControlItem 연결 없음
```

와이어프레임:

```
+--------------------------------------------------------------------------+
| 툴바: FindButton, SaveButton, EditButton  (프레임워크, 라벨, 위치 확인 필요) |
+--------------------------------------------------------------------------+
| Plan Group [clbPlanGroup] | Valid [cboValid] | Lookup Type [txtLookupType] | 빈칸 | 41px
|   250 (21.5%)             |  114 (9.8%)      |  326 (28.1%)                | 452 (38.9%)
+--------------------------------------------------------------------------+
| spdMain  [Lookup Type]                                            365px  |
|                                                                          |
+=========================== 분할선 4px ===================================+
| spdSub   [Lookup Values]                                          248px  |
+--------------------------------------------------------------------------+
```

- 조회조건 좌우 순서는 Designer 선언 순서(clbPlanGroup, cboValid, txtLookupType) 기준임. 좌표 미확인
- 항목 폭 합 1142, 그룹 폭 1162. 차이 20px 는 여백으로 추정하지 않음. 미확인
- layoutControlGroup1 높이 45, usrConditionPanel1 높이 41 로 다름
- 팝업 추출 결과 없음

## 3. 컨트롤 명세

| 컨트롤명 | 타입 | 라벨(Text 원문) | 초기값 | 필수 | 연결 이벤트 | To-Be 컴포넌트 |
|---|---|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | 없음 | HidePanel | 해당없음 | 없음 | 조회조건 영역(접기 지원 여부 확인 필요) |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl1" | 없음 | 해당없음 | 없음 | 조회조건 레이아웃 |
| clbPlanGroup | UsrCheckedList2 | "Plan Group" | 미확인. 목록 원천 `SCP.SCP0121_GET_SEARCH_INFO` 후보 | 확인 필요 | 없음 | Wijmo MultiSelect |
| cboValid | UsrComboBox | "Valid" | 미확인. YesOrNo 바인딩 대상 여부 확인 필요 | 확인 필요 | 없음 | Wijmo ComboBox |
| txtLookupType | UsrTextBox | "Lookup Type" | 없음 | 확인 필요 | 없음 | input text |
| cboLookupGroup | UsrComboBox | 없음 | 미확인 | 확인 필요 | 없음 | 확인 필요. 화면 배치 없음 |
| spdMain | FpSpread | 없음 | 빈 그리드 | 해당없음 | CellDoubleClick → SpdMain_CellDoubleClick(.ctor:129) | Wijmo FlexGrid |
| spdMain_Sheet1 | SheetView | 시트명 "Lookup Type" | 34컬럼 정의 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |
| spdSub | FpSpread | 없음 | 빈 그리드 | 해당없음 | 없음 | Wijmo FlexGrid |
| spdSub_Sheet1 | SheetView | 시트명 "Lookup Values" | 43컬럼 정의 | 해당없음 | 없음 | FlexGrid 컬럼 정의 |

- 폼 이벤트 Load → Form_Load(.ctor:128)
- 컨트롤 이름은 단위테스트 절차 열에서 그대로 씀

## 4. 그리드 명세

공통: 출처 HARDCODED(InitSpread), 병합 FPMerge.None, division 14개 같은 정의임. 컬럼별 잠금(Locked) 설정 추출 결과 없음. 편집 열은 미확인으로 적음.

### 4-1. Lookup Type (spdMain, InitSpread 188~222줄)

| No | 줄 | 컬럼 | 헤더 | 타입 | 폭 | 정렬 | 출처 | division별 표시 | 편집 |
|---:|---:|---|---|---|---:|---|---|---|---|
| 1 | 188 | LOOKUP_TYPE_KEY | Lookup TypeKey | Text | 160 | | HARDCODED | 14개 숨김 | 미확인 |
| 2 | 189 | LOOKUP_TYPE | Lookup Type* | Text | 160 | | HARDCODED | 14개 표시 | 미확인 |
| 3 | 190 | DESCRIPTION | Description* | Text | 220 | | HARDCODED | 14개 표시 | 미확인 |
| 4 | 191 | LOOKUP_GROUP | System* | Combo(dtSystem) | 80 | Center | HARDCODED | 14개 표시 | 미확인 |
| 5 | 192 | VALID_YN | Valid | Combo(dtYesOrNo) | 50 | Center | HARDCODED | 14개 표시 | 미확인 |
| 6 | 193 | SEGMENT1 | Segment1* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 7 | 194 | SEGMENT2 | Segment2* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 8 | 195 | SEGMENT3 | Segment3* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 9 | 196 | SEGMENT4 | Segment4* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 10 | 197 | SEGMENT5 | Segment5* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 11 | 198 | SEGMENT6 | Segment6* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 12 | 199 | SEGMENT7 | Segment7* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 13 | 200 | SEGMENT8 | Segment8* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 14 | 201 | SEGMENT9 | Segment9* | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 15 | 203 | SEGMENT10 | Admin* | Combo(dtYesOrNo) | 50 | Center | HARDCODED | 14개 표시 | 미확인 |
| 16 | 204 | ATTRIBUTE1 | Attribute1 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 17 | 205 | ATTRIBUTE2 | Attribute2 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 18 | 206 | ATTRIBUTE3 | Attribute3 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 19 | 207 | ATTRIBUTE4 | Attribute4 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 20 | 208 | ATTRIBUTE5 | Attribute5 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 21 | 209 | ATTRIBUTE6 | Attribute6 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 22 | 210 | ATTRIBUTE7 | Attribute7 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 23 | 211 | ATTRIBUTE8 | Attribute8 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 24 | 212 | ATTRIBUTE9 | Attribute9 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 25 | 213 | ATTRIBUTE10 | Attribute10 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 26 | 214 | ATTRIBUTE11 | Attribute11 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 27 | 215 | ATTRIBUTE12 | Attribute12 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 28 | 216 | ATTRIBUTE13 | Attribute13 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 29 | 217 | ATTRIBUTE14 | Attribute14 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 30 | 218 | ATTRIBUTE15 | Attribute15 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 31 | 219 | CREATED_BY | Created By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 32 | 220 | CREATION_DATE | Creation Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |
| 33 | 221 | LAST_UPDATED_BY | Last Updated By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 34 | 222 | LAST_UPDATE_DATE | Last Update Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |

- 정의 34개, bVisible true 33개, false 1개(LOOKUP_TYPE_KEY)
- dtSystem = Data.Common(Data.Type.LookupCommon, false, CConstVariable.System), dtYesOrNo = Data.Common(Data.Type.YesOrNo, false)

### 4-2. Lookup Values (spdSub, InitSpread 234~279줄)

| No | 줄 | 컬럼 | 헤더 | 타입 | 폭 | 정렬 | 출처 | division별 표시 | 편집 |
|---:|---:|---|---|---|---:|---|---|---|---|
| 1 | 234 | LOOKUP_TYPE | Lookup Type* | Text | 160 | | HARDCODED | 14개 표시 | 미확인 |
| 2 | 235 | SEGMENT1 | Segment1 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 3 | 236 | SEGMENT2 | Segment2 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 4 | 237 | SEGMENT3 | Segment3 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 5 | 238 | SEGMENT4 | Segment4 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 6 | 239 | SEGMENT5 | Segment5 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 7 | 240 | SEGMENT6 | Segment6 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 8 | 241 | SEGMENT7 | Segment7 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 9 | 242 | SEGMENT8 | Segment8 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 10 | 243 | SEGMENT9 | Segment9 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 11 | 244 | VALID_YN | Valid | Combo(dtYesOrNo) | 50 | Center | HARDCODED | 14개 표시 | 미확인 |
| 12 | 245 | ATTRIBUTE1 | Attribute1 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 13 | 246 | ATTRIBUTE2 | Attribute2 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 14 | 247 | ATTRIBUTE3 | Attribute3 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 15 | 248 | ATTRIBUTE4 | Attribute4 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 16 | 249 | ATTRIBUTE5 | Attribute5 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 17 | 250 | ATTRIBUTE6 | Attribute6 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 18 | 251 | ATTRIBUTE7 | Attribute7 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 19 | 252 | ATTRIBUTE8 | Attribute8 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 20 | 253 | ATTRIBUTE9 | Attribute9 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 21 | 254 | ATTRIBUTE10 | Attribute10 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 22 | 255 | ATTRIBUTE11 | Attribute11 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 23 | 256 | ATTRIBUTE12 | Attribute12 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 24 | 257 | ATTRIBUTE13 | Attribute13 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 25 | 258 | ATTRIBUTE14 | Attribute14 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 26 | 259 | ATTRIBUTE15 | Attribute15 | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 27 | 260 | DISPLAY_SEQ | Display Seq | Text | 60 | Center | HARDCODED | 14개 표시 | 미확인 |
| 28 | 261 | DESCRIPTION | Description | Text | 120 | | HARDCODED | 14개 표시 | 미확인 |
| 29 | 262 | CREATED_BY | Created By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 30 | 263 | CREATION_DATE | Creation Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |
| 31 | 264 | LAST_UPDATED_BY | Last Updated By | Text | 100 | Center | HARDCODED | 14개 표시 | 미확인 |
| 32 | 265 | LAST_UPDATE_DATE | Last Update Date | DateTime | 160 | Center | HARDCODED | 14개 표시 | 미확인 |
| 33 | 267 | SEGMENT10 | Segment10 | Text | 0 | | HARDCODED | 14개 표시(폭 0) | 미확인 |
| 34 | 270 | SEGMENT1_KEY | Segment1 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 35 | 271 | SEGMENT2_KEY | Segment2 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 36 | 272 | SEGMENT3_KEY | Segment3 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 37 | 273 | SEGMENT4_KEY | Segment4 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 38 | 274 | SEGMENT5_KEY | Segment5 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 39 | 275 | SEGMENT6_KEY | Segment6 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 40 | 276 | SEGMENT7_KEY | Segment7 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 41 | 277 | SEGMENT8_KEY | Segment8 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 42 | 278 | SEGMENT9_KEY | Segment9 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |
| 43 | 279 | SEGMENT10_KEY | Segment10 | Text | 120 | | HARDCODED | 14개 숨김 | 미확인 |

- 정의 43개, bVisible true 33개(SEGMENT10 폭 0 포함), false 10개(SEGMENT1_KEY~SEGMENT10_KEY)
- LOOKUP_GROUP, LOOKUP_TYPE_KEY 컬럼 없음. SEGMENT1~SEGMENT9 헤더에 * 없음
- grid_effective.csv 의 Lookup Values 라벨 열에 Segment1*, Description*, Admin* 가 있음. grid_code.csv 원문(235, 261, 267줄)은 Segment1, Description, Segment10 이라 grid_code.csv 를 따름
- grid_effective.csv 컬럼 수 34, 43 은 bVisible false 컬럼을 포함한 정의 수임
- FindData_Sub:467 col.Visible = false 로 추가 숨김함. 대상 미확인
- 컬럼 헤더 스타일: Designer 116~119, 344~347줄 Parent ColumnHeaderDefaultEnhanced, NoteIndicatorColor Red, 정렬 General

## 5. 액션 명세

| No | 버튼/이벤트 | 핸들러 | 처리 | 엔드포인트 | 결과 반영 |
|---:|---|---|---|---|---|
| 1 | this.Load | Form_Load | InitControls:152 에서 UsrComboBox.DataBind | `biz:CommonData.YesOrNo` | 조회조건 콤보 목록. 대상 컨트롤 확인 필요 |
| 2 | 필드 초기화 dtSystem:35 | 진입점 미연결 | Data.Common LookupCommon | `biz:CommonData.CommonDataList` [code=LookupCommon] | spdMain System* 콤보 목록 |
| 3 | 필드 초기화 dtYesOrNo:36 | 진입점 미연결 | Data.Common YesOrNo | `biz:CommonData.YesOrNo` | spdMain Valid, Admin* 콤보, spdSub Valid 콤보 목록 |
| 4 | 호출 시점 확인 필요 | GetPlanGroupByUserID | NowGroupID 읽고 조회 | `SCP.SCP0121_GET_SEARCH_INFO` | clbPlanGroup 목록 |
| 5 | 툴바 조회 | FindButton | FindData_Main:399 | `SCP.SCP0120_GET_LOOKUP_MASTER` | spdMain(Lookup Type) 바인딩 |
| 6 | spdMain CellDoubleClick | SpdMain_CellDoubleClick | FindData_Sub:438 | `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | spdSub(Lookup Values) 바인딩 |
| 7 | 툴바 편집 | EditButton | 포커스 그리드 spdMain(349줄), spdSub(357줄) GetSheetInfo | 없음 | 행 추가, 삭제 표시 |
| 8 | 툴바 저장 | SaveButton | SaveData:630 마스터 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` | SCP_OPMZ_LOOKUP_MASTER 반영 |
| 9 | 툴바 저장 | SaveButton | SaveData:631 마스터 삭제 | `SCP.SCP0120_DELETE_LOOKUP_MASTER` | SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL 삭제 |
| 10 | 툴바 저장 | SaveButton | SaveData:632 마스터 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER` | SCP_OPMZ_LOOKUP_MASTER 반영 |
| 11 | 툴바 저장 | SaveButton | SaveData:747 상세 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | SCP_OPMZ_LOOKUP_MASTER_DETAIL 반영 |
| 12 | 툴바 저장 | SaveButton | SaveData:748 상세 삭제 | `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL` | SCP_OPMZ_LOOKUP_MASTER_DETAIL 삭제 |
| 13 | 툴바 저장 | SaveButton | SaveData:749 상세 저장 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL` | SCP_OPMZ_LOOKUP_MASTER_DETAIL 반영 |
| 14 | 저장 후 | SaveData | FindData_Main:399 → FindData_Sub:438 | `SCP.SCP0120_GET_LOOKUP_MASTER`, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` | spdMain, spdSub 재조회 |

- FindButton, SaveButton, EditButton 은 += 배선 없음. 프레임워크 툴바 진입점임
- 주석 처리 호출(783줄)은 액션에서 제외함

## 6. 검증·메시지

| 항목 | 내용 |
|---|---|
| 필수 표시 | Lookup Type 시트 헤더 * 13개, Lookup Values 시트 1개 |
| 필수값 검증 코드 | 추출 결과 없음. 확인 필요 |
| 메시지 원문 | 추출 결과 없음. 확인 필요 |
| 저장 대상 | GetChanges(ROW_ID) 변경 행 |
| 변경 없음 저장 | 동작 확인 필요 |

## 7. 권한 (C/R/U/D)

| 항목 | 내용 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0120 3행. 그룹별 C/R/U/D 값 미확인 |
| TB_FX_SearchCondition | 4행. 저장 조회조건 값 미확인 |
| TB_FX_Favorite | 1행 |
| 코드 권한 분기 | 추출 결과 없음 |
| 사용자 그룹 | NowGroupID 3곳(295, 384, 483줄) |

## 8. To-Be 전환 메모

| No | AS-IS | To-Be |
|---:|---|---|
| 1 | splitContainer1 상하 406:248 | 상하 분할 레이아웃. 상단 61.7%, 하단 37.7% |
| 2 | clbPlanGroup UsrCheckedList2 | Wijmo MultiSelect. 체크 CODE 목록을 조회 파라미터로 넘김 |
| 3 | spdMain, spdSub FpSpread | Wijmo FlexGrid 2개. 하드코딩 컬럼 77개를 컬럼 메타로 등록할지 결정 필요 |
| 4 | bVisible false 컬럼 11개 | FlexGrid 컬럼 visible false |
| 5 | Lookup Values SEGMENT10 폭 0 | 표시, 숨김 결정 필요 |
| 6 | GetChanges ROW_ID | FlexGrid CollectionView 추가, 수정, 삭제 행 추적으로 바꿈 |
| 7 | 마스터 SP 3건 → 상세 SP 3건 개별 호출 | 저장 API 트랜잭션 단위 결정 필요 |
| 8 | SCP0121_GET_SEARCH_INFO 임시 테이블 #DIVISION_INFO, #LINE_MASTER, #OSP_PLANT_INFO | Oracle 19c 에 # 임시 테이블 없음. GTT 또는 WITH 절로 변환 |
| 9 | dbo 메타 테이블 | Oracle 스키마 메타로 이관. 대상 스키마 확인 필요 |
| 10 | 헤더 * 표시 | 필수 컬럼 표시와 저장 전 검증 위치 결정 필요 |
| 11 | cboLookupGroup 배치 없음 | 용도 확인 뒤 이관 여부 결정 |

## 9. 미확정

| No | 내용 |
|---:|---|
| 1 | 메뉴 위치, 툴바 버튼 라벨 |
| 2 | 조회조건 좌우 순서(좌표 미확인) |
| 3 | YesOrNo DataBind 대상(cboValid, cboLookupGroup) |
| 4 | clbPlanGroup 목록 로드 시점(GetPlanGroupByUserID) |
| 5 | 더블클릭 시 상세 조회 키 컬럼 |
| 6 | FindData_Sub:467 숨김 대상 컬럼 |
| 7 | 컬럼별 편집 가능 여부 |
| 8 | SaveButton:369 이 PersonalSettingPopup.SaveData 로도 연결됨. 화면 SaveData(630~749줄)와 같은 메서드인지 확인 필요 |
