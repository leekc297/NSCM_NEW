# SCP0120 Web 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑

| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 컴포넌트 | 비고 |
|---|---|---|---|---|---|
| clbPlanGroup | UsrCheckedList2 | "Plan Group" (layoutControlItem2) | 182x21 | Wijmo MultiSelect | 체크 값 CODE 를 조회 파라미터로 씀 (FindData_Main:382) |
| cboValid | UsrComboBox | "Valid" (layoutControlItem5) | 80x20 | Wijmo ComboBox | YesOrNo 바인딩 대상 여부 확인 필요 |
| txtLookupType | UsrTextBox | "Lookup Type" (layoutControlItem1) | 245x20 | input text | |
| cboLookupGroup | UsrComboBox | 라벨 없음 | 182x20 | 확인 필요 | parent 없음, 화면 배치 미확인 |
| usrConditionPanel1 | UsrConditionPanel | 없음 | 1162x41 | 조회조건 영역 | PanelType.HidePanel |
| usrLayoutControl1 | UsrLayoutControl | "usrLayoutControl1" | 1162x41 | 조회조건 레이아웃 | |
| spdMain / spdMain_Sheet1 | FpSpread / SheetView | 시트 "Lookup Type" | 1162x365 | Wijmo FlexGrid | 편집, 더블클릭 시 하단 조회 |
| spdSub / spdSub_Sheet1 | FpSpread / SheetView | 시트 "Lookup Values" | 1162x248 | Wijmo FlexGrid | 편집 |
| splitContainer1 | SplitContainer | 없음 | 1162x658 | 상하 분할 레이아웃 | |
| emptySpaceItem1 | EmptySpaceItem | 없음 | 452x25 | 빈 칸 | |

## 2. 화면 배치

| 영역 | 근거 | 높이 | 비율 |
|---|---|---:|---:|
| 상단 Panel1 | splitContainer1 Orientation Horizontal, SplitterDistance 406 | 406px | 61.7% |
| 분할선 | 658 - 406 - 248 | 4px | 0.6% |
| 하단 Panel2 | spdSub Size 1162x248 | 248px | 37.7% |

- 상단 Panel1: usrConditionPanel1 Dock Top 41px, spdMain Dock Fill 365px
- 하단 Panel2: spdSub Dock Fill
- 조회조건 행 폭: Plan Group 250, Valid 114, Lookup Type 326, 빈 칸 452 (합 1142, 그룹 폭 1162)
- 조회조건 좌우 순서: Designer 선언 순서는 clbPlanGroup, cboValid, txtLookupType 임. 좌표 미확인

## 3. 시트별 Grid 컬럼

메타 행 없음. 컬럼 전부 코드 하드코딩임. division 14개 표시 컬럼 수 같음 (Lookup Type 34, Lookup Values 43). 병합 전부 FPMerge.None.

### 3-1. Lookup Type (spdMain, InitSpread 188~222)

| 순번 | 줄 | 헤더 | 필드 | 유형 | 폭 | 표시 | 정렬 | 콤보 원천 |
|---:|---:|---|---|---|---:|---|---|---|
| 1 | 188 | Lookup TypeKey | LOOKUP_TYPE_KEY | Text | 160 | 숨김 | | |
| 2 | 189 | Lookup Type* | LOOKUP_TYPE | Text | 160 | 표시 | | |
| 3 | 190 | Description* | DESCRIPTION | Text | 220 | 표시 | | |
| 4 | 191 | System* | LOOKUP_GROUP | Combo | 80 | 표시 | Center | dtSystem (LookupCommon, CConstVariable.System) |
| 5 | 192 | Valid | VALID_YN | Combo | 50 | 표시 | Center | dtYesOrNo |
| 6 | 193 | Segment1* | SEGMENT1 | Text | 120 | 표시 | | |
| 7 | 194 | Segment2* | SEGMENT2 | Text | 120 | 표시 | | |
| 8 | 195 | Segment3* | SEGMENT3 | Text | 120 | 표시 | | |
| 9 | 196 | Segment4* | SEGMENT4 | Text | 120 | 표시 | | |
| 10 | 197 | Segment5* | SEGMENT5 | Text | 120 | 표시 | | |
| 11 | 198 | Segment6* | SEGMENT6 | Text | 120 | 표시 | | |
| 12 | 199 | Segment7* | SEGMENT7 | Text | 120 | 표시 | | |
| 13 | 200 | Segment8* | SEGMENT8 | Text | 120 | 표시 | | |
| 14 | 201 | Segment9* | SEGMENT9 | Text | 120 | 표시 | | |
| 15 | 203 | Admin* | SEGMENT10 | Combo | 50 | 표시 | Center | dtYesOrNo |
| 16 | 204 | Attribute1 | ATTRIBUTE1 | Text | 120 | 표시 | | |
| 17 | 205 | Attribute2 | ATTRIBUTE2 | Text | 120 | 표시 | | |
| 18 | 206 | Attribute3 | ATTRIBUTE3 | Text | 120 | 표시 | | |
| 19 | 207 | Attribute4 | ATTRIBUTE4 | Text | 120 | 표시 | | |
| 20 | 208 | Attribute5 | ATTRIBUTE5 | Text | 120 | 표시 | | |
| 21 | 209 | Attribute6 | ATTRIBUTE6 | Text | 120 | 표시 | | |
| 22 | 210 | Attribute7 | ATTRIBUTE7 | Text | 120 | 표시 | | |
| 23 | 211 | Attribute8 | ATTRIBUTE8 | Text | 120 | 표시 | | |
| 24 | 212 | Attribute9 | ATTRIBUTE9 | Text | 120 | 표시 | | |
| 25 | 213 | Attribute10 | ATTRIBUTE10 | Text | 120 | 표시 | | |
| 26 | 214 | Attribute11 | ATTRIBUTE11 | Text | 120 | 표시 | | |
| 27 | 215 | Attribute12 | ATTRIBUTE12 | Text | 120 | 표시 | | |
| 28 | 216 | Attribute13 | ATTRIBUTE13 | Text | 120 | 표시 | | |
| 29 | 217 | Attribute14 | ATTRIBUTE14 | Text | 120 | 표시 | | |
| 30 | 218 | Attribute15 | ATTRIBUTE15 | Text | 120 | 표시 | | |
| 31 | 219 | Created By | CREATED_BY | Text | 100 | 표시 | Center | |
| 32 | 220 | Creation Date | CREATION_DATE | DateTime | 160 | 표시 | Center | |
| 33 | 221 | Last Updated By | LAST_UPDATED_BY | Text | 100 | 표시 | Center | |
| 34 | 222 | Last Update Date | LAST_UPDATE_DATE | DateTime | 160 | 표시 | Center | |

- 헤더 끝 * 표시 13개: Lookup Type*, Description*, System*, Segment1*~Segment9*, Admin*
- SEGMENT10 헤더는 "Admin*" 이고 YesOrNo 콤보임

### 3-2. Lookup Values (spdSub, InitSpread 234~279)

| 순번 | 줄 | 헤더 | 필드 | 유형 | 폭 | 표시 | 정렬 | 콤보 원천 |
|---:|---:|---|---|---|---:|---|---|---|
| 1 | 234 | Lookup Type* | LOOKUP_TYPE | Text | 160 | 표시 | | |
| 2 | 235 | Segment1 | SEGMENT1 | Text | 120 | 표시 | | |
| 3 | 236 | Segment2 | SEGMENT2 | Text | 120 | 표시 | | |
| 4 | 237 | Segment3 | SEGMENT3 | Text | 120 | 표시 | | |
| 5 | 238 | Segment4 | SEGMENT4 | Text | 120 | 표시 | | |
| 6 | 239 | Segment5 | SEGMENT5 | Text | 120 | 표시 | | |
| 7 | 240 | Segment6 | SEGMENT6 | Text | 120 | 표시 | | |
| 8 | 241 | Segment7 | SEGMENT7 | Text | 120 | 표시 | | |
| 9 | 242 | Segment8 | SEGMENT8 | Text | 120 | 표시 | | |
| 10 | 243 | Segment9 | SEGMENT9 | Text | 120 | 표시 | | |
| 11 | 244 | Valid | VALID_YN | Combo | 50 | 표시 | Center | dtYesOrNo |
| 12 | 245 | Attribute1 | ATTRIBUTE1 | Text | 120 | 표시 | | |
| 13 | 246 | Attribute2 | ATTRIBUTE2 | Text | 120 | 표시 | | |
| 14 | 247 | Attribute3 | ATTRIBUTE3 | Text | 120 | 표시 | | |
| 15 | 248 | Attribute4 | ATTRIBUTE4 | Text | 120 | 표시 | | |
| 16 | 249 | Attribute5 | ATTRIBUTE5 | Text | 120 | 표시 | | |
| 17 | 250 | Attribute6 | ATTRIBUTE6 | Text | 120 | 표시 | | |
| 18 | 251 | Attribute7 | ATTRIBUTE7 | Text | 120 | 표시 | | |
| 19 | 252 | Attribute8 | ATTRIBUTE8 | Text | 120 | 표시 | | |
| 20 | 253 | Attribute9 | ATTRIBUTE9 | Text | 120 | 표시 | | |
| 21 | 254 | Attribute10 | ATTRIBUTE10 | Text | 120 | 표시 | | |
| 22 | 255 | Attribute11 | ATTRIBUTE11 | Text | 120 | 표시 | | |
| 23 | 256 | Attribute12 | ATTRIBUTE12 | Text | 120 | 표시 | | |
| 24 | 257 | Attribute13 | ATTRIBUTE13 | Text | 120 | 표시 | | |
| 25 | 258 | Attribute14 | ATTRIBUTE14 | Text | 120 | 표시 | | |
| 26 | 259 | Attribute15 | ATTRIBUTE15 | Text | 120 | 표시 | | |
| 27 | 260 | Display Seq | DISPLAY_SEQ | Text | 60 | 표시 | Center | |
| 28 | 261 | Description | DESCRIPTION | Text | 120 | 표시 | | |
| 29 | 262 | Created By | CREATED_BY | Text | 100 | 표시 | Center | |
| 30 | 263 | Creation Date | CREATION_DATE | DateTime | 160 | 표시 | Center | |
| 31 | 264 | Last Updated By | LAST_UPDATED_BY | Text | 100 | 표시 | Center | |
| 32 | 265 | Last Update Date | LAST_UPDATE_DATE | DateTime | 160 | 표시 | Center | |
| 33 | 267 | Segment10 | SEGMENT10 | Text | 0 | 표시 (폭 0) | | |
| 34 | 270 | Segment1 | SEGMENT1_KEY | Text | 120 | 숨김 | | |
| 35 | 271 | Segment2 | SEGMENT2_KEY | Text | 120 | 숨김 | | |
| 36 | 272 | Segment3 | SEGMENT3_KEY | Text | 120 | 숨김 | | |
| 37 | 273 | Segment4 | SEGMENT4_KEY | Text | 120 | 숨김 | | |
| 38 | 274 | Segment5 | SEGMENT5_KEY | Text | 120 | 숨김 | | |
| 39 | 275 | Segment6 | SEGMENT6_KEY | Text | 120 | 숨김 | | |
| 40 | 276 | Segment7 | SEGMENT7_KEY | Text | 120 | 숨김 | | |
| 41 | 277 | Segment8 | SEGMENT8_KEY | Text | 120 | 숨김 | | |
| 42 | 278 | Segment9 | SEGMENT9_KEY | Text | 120 | 숨김 | | |
| 43 | 279 | Segment10 | SEGMENT10_KEY | Text | 120 | 숨김 | | |

- LOOKUP_GROUP(System), LOOKUP_TYPE_KEY 컬럼 없음
- SEGMENT1~SEGMENT9 헤더에 * 없음. Lookup Type 시트와 다름
- 헤더 라벨 Segment1~Segment9 가 Segment 표시 컬럼과 _KEY 숨김 컬럼에 같이 쓰임
- FindData_Sub:467 에서 컬럼 숨김을 추가로 적용함. 대상 미확인

### 3-3. division별 표시 차이

| 시트 | 40 | 81 | 81_HD | 81_HG | 81_HM | 81_ST | 81_UC | 82 | EE | EE_HD | EE_HG | EE_HM | EE_ST | EE_UC |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Lookup Type | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 | 34 |
| Lookup Values | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 | 43 |

- 차이 없음. 판단불가 분기 0건

## 4. 시트 연결 규칙

| 시트 | 연결 규칙 | 연결 |
|---|---|---|
| Lookup Type | 코드 하드코딩 전용(메타 없음) | 마스터. 조회 SP SCP0120_GET_LOOKUP_MASTER |
| Lookup Values | 코드 하드코딩 전용(메타 없음) | 상세. spdMain CellDoubleClick → FindData_Sub → SCP0120_GET_LOOKUP_MASTER_DETAIL |

- 마스터 행 더블클릭 시 상세 시트를 조회함. 넘기는 키 컬럼 미확인
- 저장 순서: 마스터(Lookup Type) → 상세(Lookup Values) → 마스터, 상세 재조회
