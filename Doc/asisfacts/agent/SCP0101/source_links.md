# SCP0101 소스 링크

기준 폴더: AS-IS GSCM 소스 루트. 경로는 06.UIL 부터 적음.

## 1. 엔드포인트 호출 지점
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:301](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L301) | Find_Data | 301 | SCP.SCP0101_GET_INVENTORY_TREND 호출 |
| [SCP0101_InventoryTrend.cs:634](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L634) | GetMonthRange | 634 | SCP.SCP0084_GET_MONTH_RANGE 호출 |
| [SCP0101_InventoryTrend.cs:659](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L659) | SCM_SYS_LOG_BATCH | 659 | SCP.PR_SCM_SYS_LOG_BATCH 호출 |

## 2. 이벤트 등록
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:125](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L125) | .ctor | 125 | this.Load += Form_Load |
| [SCP0101_InventoryTrend.cs:204](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L204) | InitEvent | 204 | cboDivision.SelectedIndexChanged += CboDivision_SelectedIndexChanged |
| [SCP0101_InventoryTrend.cs:205](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L205) | InitEvent | 205 | this.btnColumn.Click += BtnColumn_Click |
| [SCP0101_InventoryTrend.cs:206](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L206) | InitEvent | 206 | this.btnItem_Id.Click += BtnItem_Id_Click |
| [SCP0101_InventoryTrend.cs:207](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L207) | InitEvent | 207 | monthPicker.ValueChanged += MonthPicker_ValueChanged |
| [SCP0101_InventoryTrend.cs:208](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L208) | InitEvent | 208 | chkDetail.CheckedChanged += ChkDetail_CheckedChanged |

## 3. 메타, 데이터 컬럼 읽기
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:163](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L163) | SetChangedControl | 163 | GetCheckedListValue (CODE) |
| [SCP0101_InventoryTrend.cs:287](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L287) | Find_Data | 287 | GetCheckedListValue (CODE) |
| [SCP0101_InventoryTrend.cs:288](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L288) | Find_Data | 288 | GetCheckedListValue (CODE) |
| [SCP0101_InventoryTrend.cs:645](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L645) | SetMonthRange | 645 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |
| [SCP0101_InventoryTrend.cs:646](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L646) | SetMonthRange | 646 | dtMonthRange.Rows[0]["MIN_YYYYMM"] |
| [SCP0101_InventoryTrend.cs:647](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L647) | SetMonthRange | 647 | dtMonthRange.Rows[0]["MAX_YYYYMM"] |

## 4. Grid 생성, 변경
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:170](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L170) | CreateSpread | 170 | AddSheet(spdMain, SpdSheet.shtMain, SpdSheet.shtMain, 2, 1, 30) |
| [SCP0101_InventoryTrend.cs:171](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L171) | CreateSpread | 171 | GetSheetInfo(spdMain.Name, spdMain.ActiveSheetIndex) |
| [SCP0101_InventoryTrend.cs:173](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L173) | CreateSpread | 173 | ChangeSheet |
| [SCP0101_InventoryTrend.cs:182](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L182) | InitSpread | 182 | ChangeSheet(0) |
| [SCP0101_InventoryTrend.cs:183](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L183) | InitSpread | 183 | ChangeActiveSheet(SpdSheet.shtMain) |
| [SCP0101_InventoryTrend.cs:190](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L190) | SetSpreadInit | 190 | SetSheetHeaderColumn(spdInfo, 2) |
| [SCP0101_InventoryTrend.cs:227](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L227) | EditButton | 227 | GetSheetInfo(spdMain.Name, fps.ActiveSheetIndex) |
| [SCP0101_InventoryTrend.cs:365](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L365) | SetSpreadHeader | 365~377 | QTY_MONTH1~5 헤더 1행 Text = month1~month5 |
| [SCP0101_InventoryTrend.cs:380](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L380) | SetSpreadHeader | 380~382 | QTY_MONTH_FOCUS Text, ForeColor, Font |
| [SCP0101_InventoryTrend.cs:385](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L385) | SetSpreadHeader | 385, 386 | LONG_TERM_STOCK_AMOUNT 헤더 "Amount KRW", monthFocus |
| [SCP0101_InventoryTrend.cs:394](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L394) | SetSpreadHeader | 394 | INV_STATUS_* 헤더 0행 "{monthFocus} Inventory Status" |
| [SCP0101_InventoryTrend.cs:425](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L425) | SetLayout | 425~448 | VisibleColumns 22건, chkDetail.Checked 기준 |
| [SCP0101_InventoryTrend.cs:439](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L439) | SetLayout | 439 | INV_STATUS_HOLD 참조 (메타명 INV_STATUS_HOLDING) |

## 5. 엑셀 출력, 기타
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.cs:800](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L800) | ExportExcelData | 800, 810 | newSheet.Cells Text = sText |
| [SCP0101_InventoryTrend.cs:816](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L816) | ExportExcelData | 816 | Formula 있는 컬럼 Formula 비움 |
| [SCP0101_InventoryTrend.cs:858](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L858) | ExportExcelData | 858 | DefaultStyle = siNewColHeader |
| [SCP0101_InventoryTrend.cs:946](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L946) | SetColumnFooterData | 946 | ColumnFooter.Cells[0, col].Text 를 셀로 복사 |
| [SCP0101_InventoryTrend.cs:987](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.cs#L987) | BtnItem_Id_Click | 987 | txtItem_Id.Text = sItemId |

## 6. designer.cs
| 파일 | 메서드 | 줄 | 내용 |
|---|---|---:|---|
| [SCP0101_InventoryTrend.designer.cs:33](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L33) | 필드 선언 | 33~54 | 컨트롤 22개 |
| [SCP0101_InventoryTrend.designer.cs:78](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L78) | InitializeComponent | 78~83 | usrConditionPanel1 Dock Top, 1525x64, HidePanel |
| [SCP0101_InventoryTrend.designer.cs:364](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L364) | InitializeComponent | 364, 366 | chkDetail Text "Detail", Visible false |
| [SCP0101_InventoryTrend.designer.cs:397](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L397) | InitializeComponent | 397, 412, 425, 461 | 라벨 "Division", "Month", "Plant", "Material" |
| [SCP0101_InventoryTrend.designer.cs:503](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L503) | InitializeComponent | 503, 508 | spdMain Dock Fill, 1525x527 |
| [SCP0101_InventoryTrend.designer.cs:525](06.UIL/GSCM.SCP.Forms.UIL/Report/SCP0101_InventoryTrend/SCP0101_InventoryTrend.designer.cs#L525) | InitializeComponent | 525~528 | 컬럼 헤더 스타일 General 정렬, NoteIndicatorColor Red, Parent ColumnHeaderDefaultEnhanced |
