Sources read: all 19 SPs, plus the log, SMS, mail and XIF helpers. For the two longest (PLAN_EE, PLAN_40) I read the head, every IF, RETURN, EXCEPTION, COMMIT and the gating queries, not every measure INSERT. I ran nothing.

Column widths and PKs marked [AS-IS] come from the MSSQL catalog (`C:\Projects\NSCM\Doc\asisfacts\db\db_columns.csv`, `db_indexes.csv`). Confirm them against Oracle `ALL_TAB_COLUMNS` and `ALL_CONSTRAINTS` first. Oracle function bodies (FN_*) and the `PKG_SEND_MAIL` body (0 bytes in the dump) were not available.

Line numbers are lines in each .sql. D = today, D-1 = cutoff date. LKP = `SCM_ADM_LOOKUP_MASTER_DETAIL`, [AS-IS] PK (LOOKUP_TYPE, SEGMENT1..5). Log = `SCM_SYS_LOG_BATCH`.

## 0. Read before running

- **Logging:** `PR_SCP_SYS_LOG_BATCH`, `PR_SCM_SYS_LOG_BATCH`, `PR_SSP_LOG_ERROR` and `SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG` are autonomous, so their rows survive a rollback.
- **SMS:** `SCM_ADM_SMS_SEND_BATCH(cat)` inserts `XIF_IFS_SMS_DATA_SN` (IF_FLAG='N', so a real send), logs to `SCM_ADM_SMS_MAIL_SEND_LOG`, and **COMMITs**.
  - Mute: set `SCM_ADM_RECIPIENT_LIST.VALID_YN='N'` for CATEGORY_ID 45, 52 and 57.
  - Also set LKP 'SPEED_CALL_CATEGORY_ID' (SEGMENT1 = category) VALID_YN='N'. That path is used on weekends and outside 09–18h.
- **Mail:** there is no non-prod block. The DB_NAME test only prefixes the title.
- **Forcing lever A (TIMEZONE), all 5 confirm SPs:** INSERT LKP ('TIME_ZONE', SEGMENT1='ZZZZZZZZZZZZ' (12 chars), SEGMENT3='KR').
  - `SELECT MAX(SEGMENT1) INTO V_TIMEZONE VARCHAR2(10)` gives ORA-06502. The query has no VALID_YN filter.
  - CONFIRM_P uses ROWNUM=1, so there the real row must be updated or sorted out.
- **Forcing lever B (LOT_SIZE):** `SCP_MST_SHIPMENT_LOT_SIZE.LOT_SIZE=0` with VALID_YN='Y', SPLIT_YN='Y' on the key used. `CEIL(QTY/NVL(LOT_SIZE,QTY))` gives ORA-01476.
- **Safest rig for PLN_SHIP_PLAN_CUTOFF:** a fake company 'ZZZZ' in the schedule, with all real companies' D rows not 'N'. Otherwise the run executes real companies, with real ERP interface rows and mails.

## 1. PR_SSP_PLN_SHIP_PLAN_CUTOFF

No parameters. One transaction for all companies; COMMIT line 458. On error: ROLLBACK 480, ERROR log, SMS 57, RAISE -20001, so the scheduler job shows failed.
Writes: SSP_MST_SHIP_PLAN_SCHEDULE, SSP_ANL_OWMS_STOCK_C2, plus all child tables. External: ERP XIF, SCS XIF, mail, SMS 57.

| Line | Condition | Kind | Trip it / minimal change | Observable |
|---|---|---|---|---|
| 106-122 | `PLAN_START_YYYYMMDD=D AND CURRENT_PLAN_DATE_YN='N'` | SKIP | No D row, or UPDATE CURRENT_PLAN_DATE_YN='Y' | START, TXN, END only; tables unchanged |
| 133, 166 | `N_ERP_STOCK_CNT &gt; 0` from SCM_DNM_STOCK_V (CUTOFF_DATE=D-1, COMPANY_ID, STOCK_TYPE='INVENTORY') | SKIP, silent | INSERT schedule row ('ZZZZ', D, 'N') for a company without stock | Schedule flags stay 'N'; START/TXN/END |
| 143-166 | `TOT_CNT&lt;&gt;PASS_CNT` (IF_STOCK_CHECK, SEGMENT1='PLAN_AUTO', SEGMENT3='81_82', SEGMENT4=company; pass = SEGMENT5=D AND ATTRIBUTE1='Y') | SKIP, silent | UPDATE one row ATTRIBUTE1='N' (or SEGMENT5=D-1) | As above. 0 rows in both counts **passes** |
| 207 | `N_OWMS_STOCK_CNT &lt; 1` | SKIP block | A C2 row exists for (D-1, D, company) | C2 not rebuilt and **OWMS_STOCK_CUTOFF_YN not set** |
| 292-303 | `O.CUTOFF_DATE=D-1`, SITE_TYPE='PLANT', OPERATION_GROUP match | SILENT-EXCLUDE | SSP_DNM_OWMS_STOCK.CUTOFF_DATE to another day, or unmatched PLANT_ID | C2 0 rows, yet OWMS_STOCK_CUTOFF_YN='Y' (line 306) |
| 252-258 | FN_GET_SCM_SITE_ID_PLANT NULL into FROM_SITE (NN [AS-IS]) | RAISE (ORA-01400) | Site without a plant-to-site mapping (unverified function) | ERROR log, rollback, SMS 57 |
| 324, 333, 352, 361, 393, 411 | child OUT msg IS NOT NULL, then RAISE_APPLICATION_ERROR(-20001) | RAISE | See 1b | Log PROGRAM_NAME='PR_SSP_PLN_SHIP_PLAN_CUTOFF', LOG_TYPE='ERROR', LOG_MESSAGE='ORA-20001: {company}{child};ORA-...' |
| 448 | XIF_82 errflag ignored | ERRLOG swallowed | Error in `PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82` | Own ERROR row; parent commits normally |
| 475 | WHEN OTHERS | ERRLOG+RAISE+ALERT | Any | As above |

### 1b. The 6 child calls

| # | Child | Data that makes OUT non-null | Error |
|---|---|---|---|
| 1 | ANL_SHIP_PLAN_CUTOFF | **SSP_ANL_HOLD_STOCK** PK (HOLD_ID, PLAN_START, PLAN_TYPE, SEQ) [AS-IS]. Need one row PLAN_START=D-1, 'SP', 1, division&lt;&gt;'40', FROM_SITE a PLANT site of the company. INSERT a copy with the same HOLD_ID at PLAN_START=**D**. The DELETE (1173-1183) clears only D-1, then the INSERT goes to D. | ORA-00001 |
| 1 alt | same | DM_PLN_SHIPMENT_REQ.BOD_ID='ZZZ' on an in-range SHIP_REQ row. Outer-joined BOD gives NULL into SSP_ANL_SHIP_PLAN_C.BOD_ID (NN/PK [AS-IS]) or the GTT. | ORA-01400 |
| 2 | ..._CUTOFF_FP_AUTO | Line 844: `TRUNC(... / NVL(LOT_SIZE,0))` is evaluated before the LOT_SIZE=0 branch. For an LKP FP_AUTO_SHIP_FROM_TO (SEGMENT1,2,4) pack item with PROD_PLAN beyond the frozen days, set SCP_MST_SHIPMENT_LOT_SIZE.VALID_YN='N' or LOT_SIZE=0. | ORA-01476 |
| 3 | CONFIRM_BATCH_N | Lever A (no plan data needed). Or lever B on a SHIP_REQ key (CONTAINER in child 1 is protected, so child 1 passes). Or DM_PLN_SHIPMENT_REQ.LAST_UPDATED_BY of 101+ chars (REQUESTOR 150 to 100 [AS-IS]). | ORA-06502 / 01476 / 12899 |
| 4 | CONFIRM_BATCH_N_FP_AUTO | Lever A would hit #3 first. Use SCM_MST_SITE.HQ_VENDOR_CODE (50) of 31+ chars on a TO_SITE used **only** by an FP_AUTO key (VALID_YN='Y'). It goes into TO_SITE_VENDOR_ID (30) [AS-IS]. Needs at least 1 confirmable FP_AUTO SHIP_PLAN row. | ORA-12899 |
| 5 | MAIL_SEND_BATCH_N | SCM_MST_SITE.SITE_DESCRIPTION of 101+ chars on a FROM_SITE with negative BALANCE and a receiver. V_FROM_SITE_DESCRIPTION is VARCHAR2(100). Earlier receivers may already have been mailed. | ORA-06502 (or 12899 in the GTT) |
| 6 | MAIL_SEND_SHIP_REQ_DELETE | TO_SITE SITE_DESCRIPTION of about 3,950 chars on a SHIP_REQ row with CONFIRM_FLAG='D'. V_BODY_CONT is VARCHAR2(4000). Fails before that receiver's send. Oracle column size unverified. | ORA-06502 |

- **#5 side effect:** the child's ERROR insert is non-autonomous, so the parent rollback removes it. The parent ERROR row and SCM_ADM_SMS_MAIL_SEND_LOG remain.
- **#5 direct exception variant:** schedule row ('X', '99999999') with ERP/OWMS/CURRENT='Y'. TO_DATE at 108 is outside the inner block, so the raw ORA-018xx reaches the parent handler with no child prefix.
- **#6 side effect:** the child handler **COMMITs** (209, 213) before returning the message. The parent rollback then undoes nothing for work done so far, so a partial commit remains.
- **#3/#4 with the WA company:** `PR_SSP_PLN_FP_SHIP_TARGET_WA` COMMITs or ROLLBACKs the parent transaction. If WA errors, it rolls back the parent's work, swallows the error, and the parent continues and sets flags 'Y'.
- **Mute mail 5:** set OWMS_STOCK_CUTOFF_YN='N' on the company's older schedule rows. The plan date becomes NULL, so nothing is sent (lines 98-105; itself a SKIP point).
- **Mute mail 6:** it sends nothing without 'D' rows.

## 2. Cutoff and confirm children (called with D-1; no own COMMIT; no own log)

| SP | Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|---|
| PLAN_CUTOFF | 1224 | WHEN OTHERS to R_ERROR_MSG | ERR-OUT, caller aborts | 1b #1 | Standalone: OUT value only |
| | 105 | SCM_MST_DIVISION VALID_YN='Y', ATTRIBUTE3 in 81/82 | SILENT-EXCLUDE | VALID_YN='N' on a division | No rows for it, old rows still DELETEd |
| | 191, 297, 572 | NOT EXISTS FP_AUTO_SHIP_FROM_TO | SILENT-EXCLUDE | INSERT LKP row (SEGMENT1,2,4) VALID_YN='Y' | Key missing from PLAN_C |
| | 305 | C.CHANGE_TYPE='C' | SILENT-EXCLUDE | CHANGE_TYPE='N' on a confirm | SHIP_PLAN qty missing |
| | 505 | SCM_SITE_ID IS NOT NULL, PLAN_QTY&gt;0 | SILENT-EXCLUDE | SSP_DNM_FP_PLAN_FROZEN.SCM_SITE_ID NULL | PROD_PLAN missing |
| | 868 | OWMS_STOCK_STATUS VALID_YN='Y', ATTRIBUTE1='Y' | SILENT-EXCLUDE | ATTRIBUTE1='N' | WH_STOCK lower |
| | ~1115 | JOIN SCP_MST_FINAL_ITEM | SILENT-EXCLUDE | Item absent | Row dropped |
| CUTOFF_FP_AUTO | 1390 | WHEN OTHERS | ERR-OUT | 1b #2 | |
| | 408, 410 | FP_AUTO VALID_YN='Y', SCP_OPERATION_GROUP='P' | SILENT-EXCLUDE | VALID_YN='N' | 0 rows |
| | 244, 555 | EXISTS on just-emptied GTT; EXISTS with TO_SITE='-' | SILENT-EXCLUDE | Always 0 rows as coded | Likely defect, not a data point |
| CONFIRM_BATCH_N | 1310 | WHEN OTHERS | ERR-OUT | Lever A/B | |
| | 226 | JOIN SCP_MST_BOD_N_V | SILENT-EXCLUDE | BOD invalid | No confirm; CONFIRM_FLAG='D' (1267) |
| | 253-258 | QTY&gt;0, frozen&gt;0, CONFIRM_FLAG='N', date within frozen | SILENT-EXCLUDE | SCM_MST_SITE.SHIP_FROZEN=0 | No confirm |
| | 259 | NOT EXISTS prior CONFIRM_FLAG='Y' | SILENT-EXCLUDE | UPDATE an older PLAN_C row to 'Y' | FLAG='Y', no CONFIRM_ID (1235) |
| | 971 | NVL(QTY,0)&lt;&gt;0 | SILENT-EXCLUDE | QTY 0 | No ERP XIF row |
| | 1304 | WA company match | Branch | LKP SSP_PLN_FP_SHIP_TARGET_WA | Runs WA SP |
| CONFIRM_BATCH_N_FP_AUTO | 1180, 264-295, 1175 | Same set on MEASURE='SHIP_PLAN' plus FP_AUTO and item group 'P' | same | 1b #4 | |

Writes:
- PLAN_CUTOFF: SSP_ANL_SHIP_PLAN_C, SSP_ANL_HOLD_STOCK (D-1 rows **moved** to D).
- FP_AUTO: SSP_ANL_SHIP_PLAN_C (insert only).
- CONFIRM_BATCH_N and its FP_AUTO: SSP_ANL_SHIP_CONFIRM, _H, _ROUTE, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN (**plus DELETE of rows &gt;90 days**), SSP_ANL_SHIP_PLAN_C. External: ERP interface.

**PR_SSP_ANL_SHIP_CONFIRM_ROUTE** (P_CONFIRM_ID '^' list, P_ROUTE_ID; no commit; writes SSP_ANL_SHIP_CONFIRM_ROUTE)

| Line | Condition | Kind | Force |
|---|---|---|---|
| 31 | ROUTE_ID IS NOT NULL | SKIP | BOD ROUTE_ID NULL |
| 122, 126, 219 | Route missing in SCP_MST_DISTRIBUTION_ROUTE | SILENT-EXCLUDE | Non-existent ROUTE_ID |
| 226 | WHEN OTHERS THEN NULL | Swallowed, **no log** | CONFIRM_ID token over 20 chars (ORA-06502) |

## 3. Small-cell (40) SPs

**PR_SSP_ANL_SHIP_PLAN_40** (P_DIVISION_ID, P_COMPANY_ID). COMMIT 3502; error is swallowed with RETURN.
Writes: SCM_MST_PLAN_DETAIL, LKP (auto INSERT CELL_SHIP_FROM_TO, POUCH_WH_IN_DAY), SSP_ANL_OWMS_STOCK_C (DELETE &gt;30 days), SSP_ANL_TCO_STOCK_C, SSP_ANL_HOLD_STOCK, SSP_ANL_FORMATION_C, SSP_ANL_MES_FCS_STOCK_40_C, SSP_ANL_SHIP_PLAN_40.

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 232 | V_PLAN_CNT&gt;0 (SHIP_PLAN_40, D, MEASURE='SHIP_CONFIRM', ATTRIBUTE10=company) | SKIP | INSERT one such row | RETURN before START: **no log at all** |
| 232 | V_STOCK_CNT&gt;0 (IF_STOCK_CHECK, 'PLAN_40', '40', SEGMENT4; pass = SEGMENT5=D AND ATTRIBUTE1='Y') | SKIP | ATTRIBUTE1='N' | No log. 0 rows passes |
| 256-284 | V_PLAN_ID NULL: no SCM_MST_PLAN row (PLAN_CYCLE='DAILY', PLAN_NAME=D) | ERRLOG+ALERT | Rename PLAN_NAME | ORA-01400 (PLAN_ID NN [AS-IS]), ERROR log, SMS 52 |
| 493 | OWMS_C exists for D | SKIP block | Row in SSP_ANL_OWMS_STOCK_C | Not rebuilt |
| 525 | No SSP_DNM_OWMS_STOCK at D-1 | Fallback (THROW commented out) | Move CUTOFF_DATE | Uses MAX(CUTOFF_DATE) |
| 629, 669 | TCO exists / CUTOFF_DATE &gt; SYSDATE-5 | SKIP / SILENT-EXCLUDE | Row exists / old stock | TCO 0 rows |
| 380, 457 | Lookup NOT EXISTS | SKIP insert | Row present | No auto lookup |
| 1467-1518 | CHANGE_TYPE='C', BIZ_TYPE&lt;&gt;'E', ATTRIBUTE10 IS NULL | SILENT-EXCLUDE | Change the flag | SHIP_CONFIRM qty missing |
| 3522 | WHEN OTHERS | ERRLOG+ALERT | SSP_DNM_GMES_STOCK_40.ATTRIBUTE4='X' (YYYYMMDD=D, LOT_QTY&lt;&gt;0; line 1026 TO_NUMBER) | ORA-01722, ROLLBACK, ERROR log, PLAN_STATUS='-1' (0 rows on a first run because the insert was rolled back), SMS 52 |

**PR_SSP_ANL_SHIP_PLAN_40_BALANCE** (no parameters). COMMIT 724 and 758; a failure in the final DELETE does not undo the first commit. Writes SSP_ANL_SHIP_PLAN_40, including **DELETE QTY=0 rows**.

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 85-103 | Latest SSP_PLAN_VERSION_V with 'SP', CONFIRM_FLAG='Y', PLAN_START&lt;D; none gives NULL | SILENT | SCM_MST_PLAN_DETAIL.CONFIRM_FLAG='N' for all (view base unverified) | 0 updates, TXN/END logged normally |
| 761 | WHEN OTHERS | ERRLOG, swallowed, **no SMS** | LKP 'POUCH_WH_IN_DAY', SEGMENT2='X', for a used pouch prefix (line 524) | ORA-01722 in ERROR |

**PR_SSP_ANL_SHIP_CONFIRM_BATCH_40** (P_DIVISION_ID, P_COMPANY_ID). COMMIT 1425. SMS 45 is **commented out**.
Writes: DM_PLN_SHIPMENT_REQ.ATTRIBUTE10, SSP_ANL_SHIP_CONFIRM, _H, _ROUTE, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN.

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 100 | Plan exists for D (same query as PLAN_40) | SKIP | Row with ATTRIBUTE10=company | No log |
| 445-448 | QTY&gt;=1, ATTRIBUTE10 IS NULL, YYYYMMDD = frozen day | SILENT-EXCLUDE | ATTRIBUTE10='X' | Not confirmed |
| 449-492 | NOT EXISTS BALANCE minus request &lt;0, plan D-1 | SILENT-EXCLUDE | SSP_ANL_SHIP_PLAN_40 BALANCE QTY = large negative | Not confirmed; bypassed by FN_LIST_LOOKUP_VALUE 'Specific_Site' |
| 409-416 | BOD and FROM site VALID_YN='Y' | SILENT-EXCLUDE | VALID_YN='N' | Not confirmed |
| 1439 | WHEN OTHERS | ERRLOG, swallowed | Lever A or B | ROLLBACK, ERROR log |

**PR_SSP_ANL_SHIP_PLAN_P** (no parameters, division '40'). COMMIT 787; ROLLBACK TO SAVEPOINT on error. Writes SSP_ANL_SHIP_PLAN_P, LKP.ATTRIBUTE1.

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 67 | `D-1 &lt;= ATTRIBUTE1` (LKP 'SSP_ANL_SHIP_PLAN_P', SEGMENT1='40', VALID_YN='Y') | SKIP | ATTRIBUTE1=D-1. A successful run sets this itself, so restore it | No log |
| 58 | Lookup missing gives NULL | Runs every time | VALID_YN='N' | No run marker stored |
| 588 | LAST_UPDATE_DATE &lt;= cutoff time (D-1 07:15, or 15:30 if that day is Monday) | SILENT-EXCLUDE | SCM_DNM_SCS_STOCK.LAST_UPDATE_DATE later | BOH 0 |
| 201, 321-323 | ATTRIBUTE3!='N'; CHANGE_TYPE='C', CONFIRM_ID LIKE 'R%' | SILENT-EXCLUDE | Change value | Measure missing |
| 807 | WHEN OTHERS | ERRLOG, swallowed, no SMS | SSP_ANL_SHIP_REQ_P.ATTRIBUTE5='X' with ATTRIBUTE4 in range | ORA-01722 |

**PR_SSP_ANL_SHIP_CONFIRM_P** (no parameters). COMMIT 844.
Writes: SSP_ANL_SHIP_CONFIRM, _H, XIF_ERP_PACK_SHIP_PLAN_S_SN, XIF_SCS_PACK_SHIP_PLAN_S_SN, SSP_ANL_SHIP_REQ_P.CONFIRM_ID.

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 97 | NO_DATA_FOUND on TIME_ZONE KR | Swallowed | Remove 'KR' row | Continues with NULL |
| 289-303 | Plant/OSP/VALID flags, TS 'SALES', QTY&gt;0, frozen day, CONFIRM_ID IS NULL, REQUEST_ID LIKE 'R%' | SILENT-EXCLUDE | CONFIRM_ID='X' | 0 rows |
| 865 | WHEN OTHERS | ERRLOG+ALERT | Set CONFIRM_ID=NULL on an already confirmed, due request (CONFIRM_ID=REQUEST_ID, PK [AS-IS]) | ORA-00001, ROLLBACK, ERROR log, SMS 45 |

## 4. PR_SSP_ANL_SHIP_PLAN_EE

No parameters. One transaction; COMMIT 6114.
Writes: SSP_MST_SHIP_PLAN_SCHEDULE_EE, SSP_ANL_STOCK_EE_C, SSP_ANL_BOH_CUTOFF_EE, LKP (several auto INSERTs), SSP_ANL_SHIP_REQ_EE, _H, SSP_ANL_SHIP_PLAN_EE (D and D-1), SSP_ANL_SHIP_CONFIRM, _H, _ROUTE, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN (DELETE &gt;90 days).

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 254-272, 314 | E.PLAN_START=D, CURRENT_PLAN_DATE_YN='N'; SCM_SYS_LOOKUP_VALUE 'AUTO_PLAN_CALL_FLAG' ACTIVE_FLAG='Y', ATTRIBUTE1=D; BASIS_START_TIME_PLANT time match | SKIP | CURRENT_PLAN_DATE_YN='Y', 'P' or 'E' | RETURN, **no log** |
| 284-314 | IF_STOCK_CHECK 'PLAN_EE','EE': count = count with SEGMENT5=D (**ATTRIBUTE1 not checked**); 0 rows does not pass | SKIP company | SEGMENT5=D-1 on one row | Company not run; if none, no log |
| 1300 | NO_DATA_FOUND on FN plan | Swallowed | No WEEKLY/FN version | SCP plan date NULL |
| 1651 | ELECTRODE_SHIP_FROM_TO VALID_YN='Y' | SILENT-EXCLUDE | VALID_YN='N' | SCP ship plan dropped |
| 1759 | V_FN_PLAN_CNT=0 AND V_SCP_BLOCK_COUNT=0 | SKIP block | SCP_PLN_INTERFACE_YN.FP_TARGET_YN='N' for that plan, or a REQ_EE row with that SCP plan key | SSP_ANL_SHIP_REQ_EE unchanged |
| 2081 | ELECTRODE_SHIP_REQ_AUTO_CREATE VALID_YN='N' | SILENT-EXCLUDE | VALID_YN='N' | No auto request |
| 5235-5239 | frozen&gt;0, CONFIRM_FLAG='N', QTY&gt;0, ETD in range | SILENT-EXCLUDE | CONFIRM_FLAG='Y' | No confirm |
| 5556 | Cursor 0 rows | SKIP | As above | No ERP XIF |
| 6134 | WHEN OTHERS | ERRLOG+ALERT | LKP 'ELECTRODE_SHIP_REQ_OW_PERIOD' SEGMENT5='X', VALID_YN='Y' (lines 1856/1935/2057; only if 1759 is entered) | ROLLBACK all, ERROR log, CURRENT_PLAN_DATE_YN='E' for the failing company (COMMIT), SMS 52 |

After 'E' that company is blocked until reset to 'N'. Earlier companies in the run roll back to 'N'.

## 5. PR_SSP_ANL_SHIP_PLAN_ALL

Parameter P_PLAN_START_YYYYMMDD (NULL = D-1). The only COMMIT is at 1621. Writes SSP_ANL_SHIP_PLAN_ALL (**no DELETE**, so reruns duplicate) and LKP.ATTRIBUTE1.

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 105-116 | LKP 'SSP_ANL_SHIP_PLAN_ALL', VALID_YN='Y', `ATTRIBUTE1 != plan date` (NULL also excluded) | SKIP | ATTRIBUTE1=plan date or NULL on all rows | RETURN, **no log** |
| 170 | 40: SHIP_PLAN_40 SHIP_CONFIRM at plan+1, 'SP', seq 1 | SKIP | No such rows | TXN count 0, ATTRIBUTE1 unchanged |
| 514, 746 | SSP_MST_SHIP_PLAN_SCHEDULE.PLAN_CUTOFF_CREATE_YN='Y' | SKIP | 'N' | As above |
| 1119 | SSP_MST_SHIP_PLAN_SCHEDULE_EE.PLAN_CUTOFF_CREATE_YN='Y' | SKIP | 'N' | As above |
| 1592 | V_COUNT_CHECK not reset per iteration | Defect | Lookup row matching no branch | Can be marked done without work |
| 139-150, 1571 | NO_DATA_FOUND, then WHEN OTHERS | ERRLOG, RETURN | INSERT LKP ('SSP_ANL_SHIP_PLAN_ALL','N','ZZ','ZZZZ', ATTRIBUTE1='20000101'); last DISPLAY_SEQ | ORA-01403; ROLLBACK removes **all earlier divisions**, though their TXN logs remain |

## 6. PR_SSP_ANL_ESS_SHIP_CONFIRM

Parameter P_DIVISION_ID (NULL = '82'). COMMIT 1054.
Writes: SSP_ANL_SHIP_CONFIRM, _H, _ROUTE, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN, DM_PLN_MKT_FCST.ATTRIBUTE9.

| Line | Condition | Kind | Force | Observable |
|---|---|---|---|---|
| 106-112 | Plan date from LKP 'SSP_ANL_ESS_PLAN' | ERRLOG | VALID_YN='N' gives NULL into PLAN_START (NN [AS-IS]); needs at least 1 row | ORA-01400 |
| 106 | Same, value over 8 chars | RAISE, uncaught (outside block, before START) | ATTRIBUTE1='202611301' | ORA-06502 to the scheduler |
| 409-413 | QTY&gt;=1, ATTRIBUTE9 IS NULL, 'BNPIn', YYYYMMDD&gt;=D | SILENT-EXCLUDE | ATTRIBUTE9='X' | Not confirmed |
| 431-439 | frozen&gt;0, within frozen, BOD_ID not null | SILENT-EXCLUDE | No valid BOD (SCP_MST_BOD_V) | Not confirmed, counts toward 1067 |
| 1067 | V_CHECK_CNT&gt;0 AND hour='09' | ALERT | BOD missing, run at 09h | PR_SSP_MAIL_SEND_BOD_REGISTRATION(75), after COMMIT. An error here enters the handler |
| 1086 | WHEN OTHERS | ERRLOG+ALERT | Lever A or B | ROLLBACK, ERROR log, SMS 45, normal return |

## 7. FP ship target and ERP receive SPs

| SP | Line | Condition | Kind | Force | Observable / side effects |
|---|---|---|---|---|---|
| FP_SHIP_TARGET_ALL | 74 | Already sent today | Branch, **not a stop** | Row in SCP_PLN_INTERFACE_SEND_H (D,'SPE') | Send seq +1 |
| | 183 | FROM_SITE_COMPANY_ID='ALL' | SILENT-EXCLUDE | Always excludes confirms (P_COMPANY_ID is hardcoded) | Electrode CONFIRM branch empty |
| | 186, 326, 417 | QTY&gt;0, CHANGE_TYPE='C', BOD and item joins | SILENT-EXCLUDE | CHANGE_TYPE='N' | Row not sent |
| | 479 | WHEN OTHERS | ERRLOG, swallowed, **no ROLLBACK** | SSP_ANL_SHIP_CONFIRM.YYYYMMDD='20261299', BIZ_TYPE&lt;&gt;'E', valid BOD and item (line 284 TO_DATE) | ORA-018xx |
| FP_SHIP_TARGET_WA | 63 | NO_DATA_FOUND on lookup | Swallowed to '' | LKP SSP_PLN_FP_SHIP_TARGET_WA VALID_YN='N' | 0 data; SEND_H DIVISION_ID NULL gives ORA-01400 (NN [AS-IS]) |
| | 490 | WHEN OTHERS | ERRLOG | As above, run standalone | ROLLBACK; ERROR via PR_SSP_LOG_ERROR |
| ERP_DOC_BATCH | 45 | TRANSFER_FLAG='N' | SKIP | Flag 'Y' | START/TXN/END |
| | 73 | NO_DATA_FOUND | Swallowed | DO_VALID_YN='N' | Status = DOC_TYPE |
| | 79, 93 | DOC_TYPE not in A-D, or unknown CONFIRM_ID | SILENT-EXCLUDE | DOC_TYPE='Z' | Not applied, **still flagged 'Y'** |
| | 134 | WHEN OTHERS | ERRLOG, swallowed | SSP_ANL_SHIP_ERP_DO.DO_NO of 11+ chars, DO_VALID_YN='Y' (V_ERP_DO_NO VARCHAR2(10), column 30 [AS-IS]) | ORA-06502; ROLLBACK, flags back to 'N' |
| ERP_PO_BATCH | 50 | PROC_FLAG NULL or 'N' | SKIP | Flag 'Y' | No change |
| | 359 | WHEN OTHERS | ERRLOG, swallowed | PO_CREATE_DATE='BADDATE', or PO_YYYYMMDD NULL on a new PO (YYYYMMDD NN [AS-IS]) | One bad row rolls back the whole batch |
| ERP_PO_IN_BATCH | 48 | Same | SKIP | Same | Same |
| | 206 | WHEN OTHERS | ERRLOG, swallowed | PO_ITEM_DOC_NO NULL on a new key (NN [AS-IS]) | ORA-01400, rollback |

Commits and writes:
- **ALL:** COMMIT 427 and 451. Writes XIF_SSP_SALES_EXFACTORY_R_SN, SCP_PLN_INTERFACE_SEND_H. External: FP interface.
- **WA:** COMMIT 475. Writes XIF_FP_SSP_SALES_EXFACTORY_S_SN, SCP_PLN_INTERFACE_SEND_H.
- **DOC:** COMMIT 122. Writes SSP_ANL_SHIP_CONFIRM, XIF_ERP_SHIP_DOC_R_SN (**DELETE &gt;90 days**).
- **PO / PO_IN:** one COMMIT. Writes SSP_ANL_ESS_PO / _IN, XIF_ERP_PO_INFO_R_SN / _IN_R_SN (**DELETE rows &gt;30 days**, so back up first).

## 8. Unverified

- Oracle nullability, PKs and lengths for every [AS-IS] item, and GTT column widths.
- Oracle bodies of FN_MULTY_TIME, FN_GET_ANL_SHIP_FROZEN_DAY_CNT, FN_GET_SSP_ETA_DATE and FN_GET_SCM_SITE_ID_PLANT, the Oracle `SSP_MAIL_SHIP_REQ_DELETE_V`, and `PKG_SEND_MAIL` failure behaviour.
- XIF_ERP_PO_* and XIF_ERP_SHIP_DOC_* column definitions (not in the AS-IS catalog).
- The base tables behind SCM_DNM_STOCK_V and SSP_PLAN_VERSION_V.
- PLAN_EE and PLAN_40 may hold further SILENT-EXCLUDE filters inside measure INSERTs I did not read line by line.