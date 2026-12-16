# SCP0114 소스 링크

- 경로 기준: AS-IS 소스 루트(GSCM)
- M = 06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/
- R = 06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/

## 1. 엔드포인트 호출 지점

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:89](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L89) | <field:dtYesOrNo> | 89 | biz:CommonData.YesOrNo (Data.Common Type.YesOrNo) |
| [M/SCP0114_CAPA_LineMaster.cs:729](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L729) | FindData | 729 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| [M/SCP0114_CAPA_LineMaster.cs:908](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L908) | SaveData | 908 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| [R/SCP0114_CAPA_LineMaster.cs:88](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L88) | <field:dtYesOrNo> | 88 | biz:CommonData.YesOrNo |
| [R/SCP0114_CAPA_LineMaster.cs:442](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L442) | FindData | 442 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| [R/SCP0114_CAPA_LineMaster.cs:578](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L578) | SaveData | 578 | SystemManager.UP_FX_SaveMenuItemInfo |
| [R/SCP0114_CAPA_LineMaster.cs:579](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L579) | SaveData | 579 | SystemManager.UP_FX_DeleteMenuItemInfo |
| [R/SCP0114_CAPA_LineMaster.cs:580](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L580) | SaveData | 580 | SystemManager.UP_FX_SaveMenuItemInfo |
| [R/SCP0114_CAPA_LineMaster.cs:581](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L581) | SaveData | 581 | FPExtensions.GetChanges (ROW_ID) |

## 2. 주석 처리된 호출

| 파일 | 줄 | 내용 |
|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:1117](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1117) | 1117 | 주석 처리됨, 값 없음 |
| [M/SCP0114_CAPA_LineMaster.cs:1129](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1129) | 1129 | 주석 처리됨, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| [M/SCP0114_CAPA_LineMaster.cs:1130](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1130) | 1130 | 주석 처리됨, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| [M/SCP0114_CAPA_LineMaster.cs:1131](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1131) | 1131 | 주석 처리됨, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |

## 3. 진입점, 조회조건 값 읽기

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:348](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L348) | FindButton | 348 | GetCheckedListValue (CODE) |
| [M/SCP0114_CAPA_LineMaster.cs:671](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L671) | SaveButton | 671 | SaveData 호출 |
| [M/SCP0114_CAPA_LineMaster.cs:1839](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1839) | cboDivision_SelectedIndexChanged | 1839 | GetCheckedListValue (CODE) |
| [M/SCP0114_CAPA_LineMaster.cs:1849](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1849) | rgrpSearchLevel_SelectedIndexChanged | 1849 | GetCheckedListValue (CODE) |
| [R/SCP0114_CAPA_LineMaster.cs:331](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L331) | FindButton | 331 | GetCheckedListValue (CODE) |
| [R/SCP0114_CAPA_LineMaster.cs:388](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L388) | SaveButton | 388 | SaveData 호출 |
| [R/SCP0114_CAPA_LineMaster.cs:1507](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1507) | cboDivision_SelectedIndexChanged | 1507 | GetCheckedListValue (CODE) |

## 4. 이벤트 배선

| 파일 | 줄 | 배선 |
|---|---|---|
| [M/SCP0114_CAPA_LineMaster.cs:147](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L147) | 147 | Load += Form_Load |
| [M/SCP0114_CAPA_LineMaster.cs:149](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L149) | 149~153 | spdLevel1~5.CellDoubleClick += SpdLevel1~5_CellDoubleClick |
| [M/SCP0114_CAPA_LineMaster.cs:155](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L155) | 155~159 | spdLevel1~5.Change += spdAssign_Change |
| [M/SCP0114_CAPA_LineMaster.cs:161](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L161) | 161 | cboDivision.SelectedIndexChanged |
| [M/SCP0114_CAPA_LineMaster.cs:162](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L162) | 162 | rgrpSearchLevel.SelectedIndexChanged |
| [M/SCP0114_CAPA_LineMaster.cs:163](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L163) | 163~167 | spdLevel1~5.ClipboardPasted |
| [R/SCP0114_CAPA_LineMaster.cs:138](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L138) | 138 | Load += Form_Load |
| [R/SCP0114_CAPA_LineMaster.cs:139](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L139) | 139~143 | spdLevel1~5.CellClick |
| [R/SCP0114_CAPA_LineMaster.cs:144](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L144) | 144~145 | spdLevel1~2.ComboSelChange += spdLevel1~2_ComboSelChange |
| [R/SCP0114_CAPA_LineMaster.cs:147](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L147) | 147~151 | spdLevel1~5.CellDoubleClick |
| [R/SCP0114_CAPA_LineMaster.cs:153](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L153) | 153~157 | spdLevel1~5.ComboSelChange += spdAssign_ComboSelChange |
| [R/SCP0114_CAPA_LineMaster.cs:159](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L159) | 159 | cboDivision.SelectedIndexChanged |
| [R/SCP0114_CAPA_LineMaster.cs:1305](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1305) | 1305 | _defaultDataModel.Changed += _defaultDataModel_Changed |

## 5. Grid 정의

| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [M/SCP0114_CAPA_LineMaster.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L206) | CreateSpread | 206~221 | AddSheet Level1~5, ChangeSheet 221 |
| [M/SCP0114_CAPA_LineMaster.cs:240](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L240) | InitSpread | 240~248 | level 1 컬럼 5개 |
| [M/SCP0114_CAPA_LineMaster.cs:257](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L257) | InitSpread | 257~267 | level 2 컬럼 7개 |
| [M/SCP0114_CAPA_LineMaster.cs:276](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L276) | InitSpread | 276~287 | level 3 컬럼 9개 |
| [M/SCP0114_CAPA_LineMaster.cs:296](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L296) | InitSpread | 296~309 | level 4 컬럼 11개 |
| [M/SCP0114_CAPA_LineMaster.cs:318](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L318) | InitSpread | 318~335 | level 5 컬럼 15개, VALID_YN 콤보 334 |
| [R/SCP0114_CAPA_LineMaster.cs:194](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L194) | CreateSpread | 194~209 | AddSheet Level1~5, ChangeSheet 209 |
| [R/SCP0114_CAPA_LineMaster.cs:225](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L225) | InitSpread | 225~233 | level 1 컬럼 5개, VALID_YN 콤보 232 |
| [R/SCP0114_CAPA_LineMaster.cs:242](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L242) | InitSpread | 242~252 | level 2 컬럼 7개, VALID_YN 콤보 251 |
| [R/SCP0114_CAPA_LineMaster.cs:261](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L261) | InitSpread | 261~272 | level 3 컬럼 9개, VALID_YN 콤보 271 |
| [R/SCP0114_CAPA_LineMaster.cs:284](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L284) | InitSpread | 284~294 | level 4 컬럼 11개, VALID_YN 콤보 293 |
| [R/SCP0114_CAPA_LineMaster.cs:306](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L306) | InitSpread | 306~318 | level 5 컬럼 13개, VALID_YN 콤보 317 |
| [M/SCP0114_CAPA_LineMaster.Designer.cs:282](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.Designer.cs#L282) | InitializeComponent | 282~285, 343~346, 404~407, 461~464, 518~521 | ColumnHeader 스타일 설정 |
| [R/SCP0114_CAPA_LineMaster.Designer.cs:285](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.Designer.cs#L285) | InitializeComponent | 285~288, 337~340, 409~412, 457~460, 509~512 | ColumnHeader 스타일 설정 |

## 6. 데이터 컬럼 읽기

| 파일 | 메서드 | 줄 | 대상, 컬럼 |
|---|---|---|---|
| [M/SCP0114_CAPA_LineMaster.cs:1212](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1212) | InsertRow | 1212 | row SORT_ORDER |
| [M/SCP0114_CAPA_LineMaster.cs:1533](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1533) | SetSpreadNameToCode | 1533~1572 | r CODE, NAME |
| [M/SCP0114_CAPA_LineMaster.cs:1707](06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1707) | RefreshEnabled | 1707~1711 | spdLevel1~5.Enabled = true |
| [R/SCP0114_CAPA_LineMaster.cs:553](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L553) | SaveData | 553, 558, 559, 570 | dr A, spreadSeq, RegtUserID / row A |
| [R/SCP0114_CAPA_LineMaster.cs:724](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L724) | InsertRow | 724 | row SORT_ORDER |
| [R/SCP0114_CAPA_LineMaster.cs:821](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L821) | SetSpreadNameToCode | 821~860 | r CODE, NAME |
| [R/SCP0114_CAPA_LineMaster.cs:1351](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0114_CAPA_LineMaster/SCP0114_CAPA_LineMaster.cs#L1351) | _defaultDataModel_Changed | 1351~1494 | dtFilterSpread.Rows[0] NAME, rows[0] CODE (각 5회) |
