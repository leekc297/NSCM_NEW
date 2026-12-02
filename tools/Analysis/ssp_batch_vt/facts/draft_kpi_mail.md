# SSP batch validation points: SMS, mail, KPI, BI and log SPs

Read-only: no DB connection and no plan file. All listed SP files were read in full.

**Basis and limits**
- Line numbers are physical lines of `bjsrc\*.sql`. `bj3.txt` uses the same numbers except for `PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40`, where bj3 323 is real line 162 and bj3 277 is real line 139.
- `bjsrc\PKG_SEND_MAIL.sql` is 0 bytes. Package facts come from the 2026-07-28 dump `C:\Projects\NSCM\_artifacts\_diagnostics\db_object_census_20260728\sources\SCM_MGR.PKG_SEND_MAIL.PACKAGE_BODY.sql` and may be stale.
- `Doc\tobefacts\db\columns.csv` has no KPI/BI/SCM_SYS_LOG_BATCH tables. Their NOT NULL, precision and PK are from AS-IS (`Doc\asisfacts\db\db_columns.csv`, `db_indexes.csv`) and marked **[ASIS]**. AS-IS lengths are halved from nvarchar bytes. Confirm in ALL_TAB_COLUMNS / ALL_CONSTRAINTS.
- `SCM_ADM_*` NOT NULL and lengths are TO-BE facts (`columns.csv`, length = bytes/4).
- Views (`SSP_MAIL_SHIP_REQ_DELETE_V`, `SSP_MKT_USER_V`) and `FN_SCM_ADM_GET_MAIL_SQL` were read as AS-IS text only. Lookup rows are AS-IS dev extracts. TO-BE contents are unverified.

**Log tables:** LB = SCM_SYS_LOG_BATCH. SL = SCM_ADM_SMS_MAIL_SEND_LOG. ML = TB_MAIL_LOG. LKD = SCM_ADM_LOOKUP_MASTER_DETAIL.

## 1. External sends and safety (read first)

| Channel | Real path | Recipients | Suppress or redirect by data |
|---|---|---|---|
| SMS | `SCM_ADM_SMS_SEND_BATCH` L104/167 inserts into `XIF_IFS_SMS_DATA_SN`, synonym to `INF_MGR.XIF_IFS_SMS_DATA` (07-28 census, local schema, not a DB link). `IF_ID='OFP0_OSMS_SMS'`, `IF_FLAG='N'`, callback 01099999999. Queue only; whether a consumer really sends in this DB is **unverified** | `SCM_ADM_RECIPIENT_LIST` (CATEGORY_ID, VALID_YN='Y') × `_MESSAGE` × `_SMS_ASSIGN.SMS_PHONE`. 67 = I/F check, 106 = cutoff delay. AS-IS dev: 67 has 6 phones, 106 has 4, one message each. Nights/weekends add LKD `SPEED_CALL_CATEGORY_ID` (SEGMENT1=category, phone=ATTRIBUTE2) | Redirect: set `SMS_PHONE` to a tester number for the category (best; alert rows stay visible). Suppress: `SCM_ADM_RECIPIENT_LIST.VALID_YN='N'` (only START/END remain). Also set the speed-call row VALID_YN='N'. Do not rely on deleting queue rows after the run: the SP commits |
| Mail, CLOB | `PKG_SEND_MAIL.P_SEND_MAIL_CLOB`: UTL_SMTP to hard-coded `mailrelay.lgensol.com:25`. FAIL row in ML, then RAISE | Always `&lt;user id&gt; \|\| '@lgensol.com'` | No data flag blocks sending. Redirect by putting the tester's own user ID in each recipient source. Null address gives ML FAIL '수신자 없음' and no exception |
| Mail, BASIC | `P_SEND_MAIL`: UTL_MAIL (BOD_REGISTRATION only). RAISE on failure | same suffix | same |

- `F_VALIDATE_EMAIL` exists in the package but neither send procedure calls it.
- Only the subject changes outside production (`DB_NAME NOT LIKE 'OCGSCMP%'` adds 'DEV Oracle 개발서버 '). **Sending is not blocked in DEV.**
- `PR_SSP_MAIL_SEND_SHIP_REQ_DELETE` and `..._INTER_COM_PO` lack even that prefix.
- SMTP ACL/reachability of the test DB is unverified. If blocked: ML FAIL and the SP's ERROR path.

**Recipient sources per mail SP**

| SP | Sources to neutralise (all of them) |
|---|---|
| MAIL_SEND_BATCH_N | LKD `WARNING_MAIL_SEND` SEGMENT2 (L724-762); `SCM_MST_SITE_ITEM.OWNER` via SSP_MKT_USER_V (no USE_YN check); requestor `DM_PLN_SHIPMENT_REQ.LAST_UPDATED_BY` and SSP_ANL_SHIP_CONFIRM.REQUESTOR with `SCM_ADM_USER_M.USE_YN='Y'` |
| MINUS_BALANCE_40 | LKD `WARNING_MAIL_SEND_40` (SEGMENT1='SSP', SEGMENT3/4/5 = site/site/item or ALL); `SCM_MST_SITE_ITEM.OWNER`; requestor with USE_YN='Y' |
| SHIP_REQ_DELETE | LKD `SHIP_REQ_DEL_MAIL_SEND`; SSP_ANL_SHIP_PLAN_C.REQUESTOR; OWNER. AS-IS view: the `SEGMENT1='SCP'` branch has **no VALID_YN filter**, so VALID_YN='N' does not suppress it |
| SCS_NORECEIVE_BOH | SSP_MST_MODEL_USER.USER_ID (**VALID_YN not checked**); LKD `WARNING_MAIL_SEND_SCSBOH_40` SEGMENT1='SSP' |
| INTER_COM_PO | SSP_MST_MODEL_USER_EE (VALID_YN='Y', BIZ_TYPE 'E'); LKD `SHIP_PLAN_INTER_COM_MAIL_SEND` SEGMENT2 |
| BOD_REGISTRATION | `SCM_ADM_RECIPIENT_ASSIGN.USER_ID` for the category, plus USER_ID returned by `SQL_LONG_TEXT`. Suppress with `SCM_ADM_RECIPIENT_LIST.VALID_YN='N'` |

## 2. Per-SP facts

| SP | Params | Commit | Tables written | Sends |
|---|---|---|---|---|
| PR_SSP_IF_CHECK_SMS_SEND | none | COMMIT L710 (error), L726. Also each SMS call commits | 5 GT_SSPSMS_*, LB | SMS 67 |
| PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND | none | COMMIT only in error L290; SMS SP commits | LB | SMS 106 |
| SCM_ADM_SMS_SEND_BATCH | P_CATEGORY_ID, P_PLAN_TYPE | COMMIT L203, L216: **commits the caller's work** | XIF_IFS_SMS_DATA_SN, SL, LB, GT_SASS_TBLSMSSENDBATCH | SMS queue |
| SCM_ADM_MAIL_SEND | to, subject, body, html | none (log autonomous) | LB, ML | SMTP |
| SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG | 14 | autonomous; ROLLBACK on error | SL, LB | - |
| PR_SSP_MAIL_SEND_BATCH_N | company, OUT msg | none | 6 GT_SSP0021_*, SL, LB | SMTP |
| PR_SSP_MAIL_SHIP_REQ_MINUS_BALANCE_40 | company, OUT msg | none; `ALTER SESSION` L146 | 9 GT_SSP0026_*, SL, LB | SMTP |
| PR_SSP_MAIL_SEND_SHIP_REQ_DELETE | company, OUT msg | error only L209/213 | SL, LB | SMTP |
| PR_SSP_MAIL_SEND_SCS_NORECEIVE_BOH | none | ROLLBACK on error; COMMIT L408 always | 4 GT_SSPNRB_*, SL, LB | SMTP via SCM_ADM_MAIL_SEND |
| PR_SSP_MAIL_SEND_SHIP_PLAN_INTER_COM_PO | none | error only | GT_SSP_SHIP_REQUEST_MAIL, SL, LB | SMTP |
| PR_SSP_MAIL_SEND_BOD_REGISTRATION | category (75, called by PR_SSP_ANL_ESS_SHIP_CONFIRM) | error only | GT_MAIL_BOD_REG, SL, LB | UTL_MAIL |
| PR_SSP_KPI_* (7) | none | COMMIT at end; ROLLBACK on error, RETURN, no RAISE | see section 4 | none |
| PR_SSP_BI_SSP_RESULT_H | none | COMMIT L2068; ROLLBACK L2099 | SCP_BI_SSP_RESULT_H, _H_COM | none |
| PR_SCP/SCM_SYS_LOG_BATCH, PR_SSP_LOG_ERROR | log values | autonomous | LB | none |

## 3. SMS SPs

Abbreviations: kind A = ALERT, SK = SKIP, SX = SILENT-EXCLUDE, EL = ERRLOG, RS = RAISE.

**Common alert result:** 1 `XIF_IFS_SMS_DATA_SN` row per recipient × message, an SL row (USE_TYPE_CODE='SMS', CATEGORY_ID, SEGMENT1=phone, SEGMENT2=text), and LB START/END for SCM_ADM_SMS_SEND_BATCH. No LB row in the checking SP says which check fired.

### PR_SSP_IF_CHECK_SMS_SEND

| Line | Condition | Kind | Trip data | Minimal change / result |
|---|---|---|---|---|
| 245, 371, 451, 572 | `TO_CHAR(SYSDATE,'HH24') = '09' / '11' / '16' / '22'` | SK | clock | Not forceable by data. Run in that DB hour. Other hours: START/END only |
| 187-190 (and 198/211/224/237) | `TO_CHAR(IF_RCV_DATE,'YYYY-MM-DD') = TO_CHAR(SYSDATE,'YYYY-MM-DD')` | SX | IF_RCV_DATE not today | Rows from other days are ignored |
| 256 (09h) | `N_CNT &lt; 1` on GT_SSPSMS_MES_FORMATION_LOT, hh:mi BETWEEN '06:00' AND '10:00' | A | XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN | Move today's 06:00-10:00 IF_RCV_DATE out of the range; any plant counts. Text `[XIF_MES_FORMATION_LOT_QMS_INSP_RESULT_R_SN]` |
| 276, 479, 581 | same on MES_ISS_WAIT_PALLET | none | - | **Dead**: SMS call commented out (L283, 486, 588). No visible result |
| 294 (09h), 497 (16h, 14:00-16:00), 599 (22h, 20:00-22:00) | `N_CNT &lt; 1` OWMS_SHIP_RESULT | A | XIF_OWMS_SHIP_RESULT_R_SN.IF_RCV_DATE | as 256 |
| 313 (09h), 515 (16h), 618 (22h) | `N_CNT &lt; 1` OWMS_SHIP_RETURN | A | XIF_OWMS_SHIP_RETURN_R_SN.IF_RCV_DATE | as 256 |
| 352 (09h, ESOC) | `N_CNT &lt; 1`: LKD `LOOKUP_TYPE='IF_STOCK_CHECK' AND SEGMENT2='OWMS' AND SEGMENT4=V_C100 AND SEGMENT5=TO_CHAR(SYSDATE,'YYYYMMDD') AND DESCRIPTION='OWMS STOCK'` | A | SEGMENT5 ≠ today | SEGMENT1 and VALID_YN not filtered: change **all** rows of the company (PLAN_40/PLAN_AUTO/PLAN_EE). SEGMENT5 is in the PK [ASIS]. Text `[XIF_OWMS_STOCK_R_SN - &lt;company&gt;]` |
| 383, 408, 433 (11h: ESNJ, ESNA, ESNB) | same with V_G180/V_G450/V_G630 | A | same | same |
| 554 (16h ESWA), 658 (22h ESMI) | same with V_G480/V_G380 | A | same | same |
| 44-49 | `FN_GET_LOOKUP_VALUE(...)` returns NULL on NO_DATA_FOUND (no raise) | A (false) | SCM_CODE_LOOKUP_VALUE, LOOKUP_TYPE_CODE='PR_SSP_IF_CHECK_SMS_SEND', SEGMENT1 'ESOC' etc., ACTIVE_FLAG='Y', value SEGMENT2 | Set ACTIVE_FLAG='N': count always 0, alert fires. V_TEXT is NULL, so the text has no company or '[module]' prefix |
| 681 | WHEN OTHERS | EL | none easy | LB ERROR, RETURN, no END. No raise. Errors inside the SMS SP never reach here |

### PR_SSP_DAILY_PLAN_CUTOFF_CHECK_SMS_SEND

| Line | Condition | Kind | Trip / result |
|---|---|---|---|
| 162-172 (8X) | `A.CURRENT_PLAN_DATE_YN != 'Y' AND A.PLAN_START_YYYYMMDD = today`, LKD `DAILY_CUTOFF_DELAY_ALARM_MGNT`, SEGMENT1='PLAN_AUTO', SEGMENT2=company, VALID_YN='Y' | A | SSP_MST_SHIP_PLAN_SCHEDULE today row = 'N'. Text `[8X CUTOFF DELAY - &lt;company&gt;]` |
| 190-197 (EE) | same, SEGMENT1='PLAN_EE' | A | SSP_MST_SHIP_PLAN_SCHEDULE_EE today row = 'N' |
| 206-215 (40) | `HAVING COUNT(F.ATTRIBUTE10) = 0` (DIVISION '40', MEASURE 'SHIP_CONFIRM', plan start today), SEGMENT1='PLAN_40' | A | No SSP_ANL_SHIP_PLAN_40 rows for that ATTRIBUTE10 today. Only the lookup row is needed if no plan ran |
| 217-218 | `XA.CUTOFF_TIME &lt; now HH:MI AND &gt;= now-10min` | SK | Force anytime: set LKD SEGMENT3 = now − 5 min ('HH24:MI'; PK column [ASIS]). Outside the window: no SMS. 00:00-00:09 the string compare wraps, so it never fires |
| 170/195 | CURRENT_PLAN_DATE_YN NULL, or no today row, or VALID_YN≠'Y', or lookup type empty | SX | NULL makes `!= 'Y'` unknown: no alert. AS-IS dev extract has 0 rows of this lookup type; TO-BE unverified |
| 150-156 / 178-184 | Summer time: both calendar matches and now between start and end gives SEGMENT3 − 60 min | gate | SEGMENT4/5 = 'MM:n:DAY:HH' (first 8 chars match SCM_SYS_CALENDAR_M MONTH:no:DAYOFWEEK). Only the 8X and EE branches |
| 255 | WHEN OTHERS | EL | Data trips: bad SEGMENT3 with summer time active (`TO_DATE(..,'HH24:MI')`), non-numeric hour in SEGMENT4/5 with a matching date (ORA-01722), non-numeric SCM_SYS_CALENDAR_M.DATE_SHORT2_NAME. LB ERROR, COMMIT, RETURN, no END |

Job runs every 10 minutes and the window is 10 minutes: one SMS per delay. No dedupe table.

### SCM_ADM_SMS_SEND_BATCH

| Line | Condition | Kind | Trip / result |
|---|---|---|---|
| 68-74 | inner joins and `a.VALID_YN = 'Y'`: 0 rows | SX | LIST VALID_YN='N', or no _MESSAGE, or no _SMS_ASSIGN. START/END only, caller sees success. No language or use-type filter on _MESSAGE: each extra row duplicates SMS |
| 142 | `V_WEEKDAY IN (1,7) OR V_LHOUR &lt; 9 OR V_LHOUR &gt; 18` | A gate | Adds speed-call recipients. 'D' depends on NLS_TERRITORY. AS-IS dev: one row, SEGMENT1=20, VALID_YN='N' |
| 149-152 | LKD `SPEED_CALL_CATEGORY_ID`, VALID_YN='Y', SEGMENT1=category | SX | Add or enable a row with ATTRIBUTE1-4 (message, phone, use type, module) |
| 206 | WHEN OTHERS, **swallowed** | EL | e.g. LIST.USE_TYPE_CODE &gt; 10 chars or MODULE_CODE &gt; 30 exceeds GT_SASS_TBLSMSSENDBATCH (10/30 CHAR, converted DDL), ORA-12899. LB ERROR (with IN_PARA_DATA, backtrace) and SL row USE_TYPE_CODE='ERROR', SEGMENT1='MAIN ERROR', SEND_MAIL_ERROR_LOG_DESC. Null category gives ORA-00936, and then the SL insert fails too |

### SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG and SCM_ADM_MAIL_SEND

| SP line | Condition | Kind | Trip / result |
|---|---|---|---|
| SAVE 133 | WHEN OTHERS, ROLLBACK (autonomous only), swallowed, END still logged | EL | SL NOT NULL: USE_TYPE_CODE, CATEGORY_ID, SEGMENT1. SEGMENT1-10 = 100 chars, RECEIVE_USER_ID 150. **SMS text goes to SEGMENT2: set `_MESSAGE.MESSAGE_CONTENT` so the final text &gt; 100 chars → SMS queued, no SL row, LB ERROR program SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG.** NORECEIVE: MODEL_PIC &gt; 100 chars gives the same |
| MAIL_SEND 58 | DB_NAME not OCGSCMP% | label only | subject prefix, still sends |
| MAIL_SEND 81 | WHEN OTHERS, **swallowed** (the comment claims RAISE is kept; it is not) | EL | SMTP failure: ML FAIL and LB ERROR; caller continues and writes an SL 'MAIL' row as if sent |

### Log SPs

| SP | Validation | Trip |
|---|---|---|
| PR_SCM_SYS_LOG_BATCH L85, PR_SCP_SYS_LOG_BATCH L88 | Only WHEN OTHERS: second insert with LOG_TYPE **'error' lowercase** (SCM) or 'ERROR' (SCP), LOG_MESSAGE NULL, IN_PARA_DATA = JSON | PROGRAM_NAME NULL (NOT NULL [ASIS]): the fallback fails too and the error propagates. SCP: P_USER_ID is not SUBSTR'd in the first insert (&gt; 150 chars → fallback). JSON &gt; 4000 fails (unverified) |
| PR_SSP_LOG_ERROR | No handler | P_PROGRAM_NAME NULL or &gt; 150 chars: raises to caller |

## 4. KPI and BI

**Common ERRLOG (all 8):** ROLLBACK, LB ERROR via PR_SCP_SYS_LOG_BATCH, RETURN, no RAISE, no END. Target unchanged because the DELETE is rolled back. LB PROGRAM_NAME is the SP name, except PSI_DW = **`PR_SSP_KPI_SHIPMENT_PSI`**. 0-row runs still log TXN 'INSERT INTO &lt;table&gt;'; LOG_COUNT is hard-coded 1 (URGENT uses SQL%ROWCOUNT after COMMIT, value unverified). A log row therefore does not prove data was loaded.

| SP | Line | Condition | Kind | Force / result |
|---|---|---|---|---|
| ASR_AUTO_SO_RATE | 109-140 | LKD ERP_ORDER_TYPE valid; EXFACTORY_STATUS ≠ 'D90' (NULL = D90); FROM/TO_SCM_SITE_ID not null; STORAGE_ID not '6000','799A' or in SSP_SHIP_RESULT_EXCEPT_STORAGE; ORDER_CREATE_DATE last Mon-Sun; ERP_SSP_TYPE VALID_YN 'Y' if it matches | SX | One SCM_DNM_EXFACTORY_RESULT row: status 'D90'. Counts drop |
| | 154 | packer delete: OSP_YN='Y' and division ≠ '82' | SX | SCM_MST_SITE.OSP_YN |
| | 176, 242 | DELETE before insert, no empty-source guard | risk | Empty source wipes last week in both targets, committed |
| | 350 | WHEN OTHERS | EL | DW PLANT_ID NOT NULL [ASIS]: L278 ELSE branch. Site OSP_YN NULL (or 'Y' in div 82) and LOGISTIC_PLANT_ID NULL → ORA-01400. Or calendar WEEK_NAME NULL |
| BR_BOD_REGISTRATION | 579-582 | `BO.ROUTE_ID IS NULL` (BOD missing) | count rule | Remove a matching SCP_MST_BOD for a forecast row: +1 row |
| | 567-574 | valid sites, LKD INCOTERMS VALID_YN='Y' | SX | Set the INCOTERMS lookup to 'N' |
| | 593 | OSP cell sites excluded | SX | OSP_YN='Y', OPERATION_GROUP='A' |
| | 660 | calendar row for today missing | SX | 0 rows, still TXN/END |
| | 603 | **no DELETE, no PK [ASIS]**: rerun duplicates the day | no guard | Run twice; restore by YYYYMMDD=today |
| | 691 | WHEN OTHERS | EL | FROM_CITY/TO_CITY 5 chars [ASIS]: long SCM_MST_SITE.CITY → ORA-12899. WEEK_NAME/YYYYMM NOT NULL [ASIS] |
| DIA | 151-160, 184-193, 204-216 | same family as ASR; shipped qty also excludes 'D10' | SX | EXFACTORY_STATUS='D10': DO_QTY counted, EXFACTORY_QTY 0 |
| | 231 | DELETE last week, then insert | risk | Empty source wipes |
| | 328 | WHEN OTHERS | EL | PLANT_ID / OPERATION_GROUP NOT NULL [ASIS] (GTT or target) |
| SPA_SHIPPING_PLAN_ACCURACY | 147-152, 242-265, 384-386 | status, ERP_SSP_TYPE, CONFIRM_ID LIKE 'C%', storage rules | SX | Single-row status or lookup change |
| | 260 | `STORAGE_ID NOT IN (FN_LIST_LOOKUP_VALUE(...,'PRODUCT_STORAGE'))` | SX | A NULL returned by the list makes NOT IN exclude every no-confirm row |
| | 102, 293, 421 | 3 DELETEs, no guard | risk | Side effect even on non-Monday runs |
| | 528 | deletes rows with both qty = 0 | SX | Set both to 0 |
| | 583 | WHEN OTHERS | EL | PLANT_ID NOT NULL [ASIS], same site trick |
| SPA_OTD1 | 82 | Monday and HH24='01' | SK | Clock only |
| | 90 | `N_PLAN_CNT = 0` (PLAN rows this Mon-Sun in SSP_KPI_SPA_OTD1_C) | SK | One existing PLAN row skips the snapshot (needs Monday 01h) |
| | 186 | Monday, HH24 BETWEEN '06' AND '21' | SK | Clock only. Other times: START/TXN/END, nothing written |
| | 204-216 | AUTO_PLAN_CALL_FLAG (FP_MGR.SCM_SYS_LOOKUP_VALUE, ACTIVE_FLAG='Y'); BASIS_START_TIME_PLANT VALID_YN='Y'; start times equal; site local time past start | SX | ACTIVE_FLAG='N' or SEGMENT2 mismatch drops the company |
| | 218 | `COMPANY_ID NOT IN` companies already in SSP_KPI_SPA_OTD1 for last week | SK | One existing row for the company skips it |
| | 258-265, 342-361, 165/372 | status, lookups, EXFACTORY_QTY &gt; 0, OPERATION_GROUP != 'E' | SX | single-row change |
| | 589 | WHEN OTHERS | EL | **RESULT insert has no prior DELETE.** Delete one company's SSP_KPI_SPA_OTD1 rows for last week, keep _C RESULT rows, run in the window → ORA-00001 on PK_SSP_KPI_SPA_OTD1_C [ASIS]. Repeats each 15 min |
| SHIPMENT_PSI_DW | 166-170, 215-221 | PLAN_START = today − 2 and QTY &gt; 0, SALES/PLANT sites, OSP_YN='N' | SX | No plan for that date: only carry-over rows |
| | 319 | DELETE today's SUM_YYYYMMDD; no Monday check | risk | Any-day run creates a snapshot |
| | 417 | WHEN OTHERS | EL | SALES_AMT NUMERIC(20,10) [ASIS]: SCM_MST_FUTURE_PRICE.PRICE (MEASURE 'KRW') so qty × price ≥ 1E10 → ORA-01438. YYYYMM NULL if today's calendar row is missing |
| USR_URGENT_SHIP_REQ | 94-98 | CHANGE_REQ_STATUS='A', NEW_YN='Y', NEW_QTY&gt;0, NEW_YYYYMMDD within approval day..+2, APPROVAL_TIME = yesterday | SX | Flip one field of one request |
| | 110 | DELETE yesterday | risk | |
| | 201 | WHEN OTHERS | EL | D_QTY NUMERIC(20,10) [ASIS]: NEW_QTY ≥ 1E10 |
| BI_SSP_RESULT_H | 82 | calendar row for today − 371 days missing: V_PLAN_WEEK_53 NULL | SX | Archive and delete silently skipped |
| | 233-243 | calendar row for today missing: week and dates NULL | SX | Step 1 deletes and inserts 0 rows; step 2 still runs |
| | 704/767, 689-701, 1069-1072, 834-835 | status; ERP lookups; ITEM_TYPE not Q/R; LKD SSP_SHIPMENT_RESULT_TYPE VALID_YN='Y'; CHANGE_TYPE='C', QTY&gt;0 | SX | Set SSP_SHIPMENT_RESULT_TYPE SEGMENT1='P' to 'N': all SSP_Plan rows vanish |
| | 245, 235 | DELETE current PLAN_WEEK and 999952 rows before 01-01 last year or within 90 days | risk | Large; back up first |
| | 2089 | WHEN OTHERS | EL | **Easiest:** one in-window SSP_ANL_SHIP_CONFIRM row (CHANGE_TYPE='C') with ETD_DATE or ETA_DATE = '99999999' → date conversion error (L938/939). Or calendar lacking END_FLAG='Y' for that week/month → KPI_MONTH NULL, NOT NULL [ASIS] |

BI parameters such as PLAN rows use DIVISION `'4O'` (letter O) at L805/844; this is a source quirk, not a gate.

## 5. Mail SPs

| SP | Line | Condition | Kind | Force / result |
|---|---|---|---|---|
| BATCH_N | 98-105 | ERP_STOCK_CUTOFF_YN, OWMS_STOCK_CUTOFF_YN, CURRENT_PLAN_DATE_YN all 'Y' for the company; none → NULL dates | SX | Set CURRENT_PLAN_DATE_YN='N' on all rows of the company: START/END, no mail. MAX picks an older row, so change them all |
| | 430 | `T1.SHIP_FROZEN &gt; 0` and valid PLANT | SX | SCM_MST_SITE.SHIP_FROZEN=0: site excluded |
| | 464/484 | SCM_MST_SHEET_MEASURE SSP0021 / 'Shipment Plan' rows | SX | Missing rows: no data |
| | 637, 640 | OPERATION_GROUP &lt;&gt; 'E' (NULL also excluded), division &lt;&gt; '40' | SX | |
| | 666-693 | BALANCE QTY &lt; 0 in (CONFIRM_DAY, +5] **and** SHIP_PLAN/SHIP_REQ QTY &gt; 0 | A | Raise one DM_PLN_SHIPMENT_REQ QTY (MEASURE 'SHIP_REQ', ATTRIBUTE3 81/82) inside the window above stock. ML row, SL 'MAIL' row (SEGMENT1=SP name, CATEGORY_ID 0) |
| | 847 | loop `&lt; NULL` when 0 rows | SK | silent |
| | 933 | receiver NULL gives '@lgensol.com' (no null guard) | - | NULL recipient ID |
| | 1053 | WHEN OTHERS: LB insert **not committed**, SL 'ERROR' autonomous, P_LOG_MESSGE set | EL → RS | SMTP failure. **Caller PR_SSP_PLN_SHIP_PLAN_CUTOFF L393 raises -20001, rolls back, sends SMS 57, re-raises.** The non-autonomous LB row is lost; SL remains. Invalid PLAN_START date (L108) fails before the handler and propagates |
| MINUS_BALANCE_40 | 154-164 | SL count &gt; 0: SEGMENT1=SP name, SEGMENT2='40', SEGMENT3=company, CREATION_DATE today → RETURN | SK | Insert one such SL row. Nothing logged, not even START. To rerun, change that day's rows. Documented in PPT slide 6 |
| | 198-217 | NO_DATA_FOUND → NULL (no FN weekly plan for 40) | SX | SCP measures missing |
| | 220-230 | SSP_PLAN_VERSION_V SP, CONFIRM_FLAG='Y' none → NULL dates | SX | no mail |
| | 249-251 | SSP_ANL_SHIP_PLAN_40 plan start yesterday..today, QTY &gt; 0 | SX | no STD rows, no WH_STOCK |
| | 1348 | `HAVING COUNT(*) &gt;= 10` measures per item/site | SX | Remove one 'Cell Biz' SSP0026 measure row |
| | 1456-1485 | today+21..+25: SHIP_PLAN/SHIP_REQ &gt; 0 **and** WH_BOH_PLAN &lt; 0 | A | Set one SSP_ANL_SHIP_PLAN_40 row MEASURE 'WH_STOCK', BIZ_TYPE 'A', YYYYMMDD today+21 to a negative QTY whose sum is &lt; 0, with a request in the window |
| | 1425 | FROM_SITE company = parameter | SX | |
| | 2163 | WHEN OTHERS: LB insert uncommitted, SL 'ERROR', END logged in the handler, OUT msg, GTTs left | EL | FMT mask is 12 digits: larger values print '#', no error |
| SHIP_REQ_DELETE | 73-77 | view: latest SSP_ANL_SHIP_PLAN_C plan, MEASURE 'SHIP_REQ', CONFIRM_FLAG='D' | A / SX | Set one row CONFIRM_FLAG='D' → mail; none → START/END only |
| | 183 | WHEN OTHERS: LB ERROR, COMMIT, SL row type **'MAIL'** (not ERROR), OUT msg | EL → RS | Caller CUTOFF L411 raises. SL 'MAIL' does not prove sending; check ML.STATUS |
| SCS_NORECEIVE_BOH | 126-135 | `XXX.QTY &lt;= 0` from SCM_DNM_SCS_STOCK (CUTOFF_DATE yesterday, DIVISION '40', CELL_PACK 'P', SUM STOCK_QTY) | A | Shift yesterday's CUTOFF_DATE for one PACKER_CODE. Positive stock → no mail |
| | 136 | `XXX.PIC IS NOT NULL` (USER_NM needed) | SX | No SSP_MST_MODEL_USER row or no SCM_ADM_USER_M name |
| | 111-113 | PLANT, VALID_YN='Y', OPERATION_GROUP 'P' | SX | |
| | 203 | 0 rows, loop not entered | SK | |
| | 297 | SCM_ADM_MAIL_SEND swallows failure | EL | SL 'MAIL' row even on ML FAIL |
| | 331 | WHEN OTHERS: ROLLBACK, LB ERROR, SL 'ERROR', then COMMIT | EL | LISTAGG &gt; 4000 (L150, many PICs per packer), ORA-01489. No END |
| INTER_COM_PO | 98-119 | LKD BASIS_START_TIME_PLANT: local date = today and start hour+6 plus minute tens = local HH:M → else RETURN | SK | **No VALID_YN filter.** Returns before START, nothing logged. Force: set SEGMENT2 = (local hour − 6):current minute-tens, e.g. '08:30:00'. 10-minute window. Hours ≥ 18 never match |
| | 241-247, 305-310 | CHANGE_TYPE='C', QTY&gt;0, date today..+3, `NVL(ERP_STATUS,'B')='B'`, TO_SITE is PLANT, TO company in the list | A / SX | Set ERP_STATUS NULL or 'B' → mail; 'A' → excluded |
| | 247 vs 251 | electrode branch BIZ_TYPE='E' → PIC; lookup branch all | - | |
| | 385 | no receivers: START/END only | SK | |
| | 405, 494 | NO_DATA_FOUND → NULL, keeps the previous values | swallowed | Not reachable in normal data |
| | 567 | WHEN OTHERS: LB ERROR, COMMIT, SL type 'MAIL' | EL | V_INCOTERMS is VARCHAR2(10): longer INCOTERMS → ORA-06502, if the GTT column allows it (unverified) |
| BOD_REGISTRATION | 113-125 | SQL_LONG_TEXT empty → FN_SCM_ADM_GET_MAIL_SQL; no row → NO_DATA_FOUND, **unhandled** | RS | Outside the inner block |
| | 221 | dynamic INSERT, unhandled | RS | Break SCM_ADM_RECIPIENT_LIST.SQL_LONG_TEXT (category 75). No START, no LB ERROR; caller gets the error |
| | 163-173 | VALID_YN='Y'; language match; MAIL_HEADER_FOOT VALID_YN='Y' | SX | Any 'N' → 0 rows, START/END only |
| | 259, 264, 379 | not MAIL or no SQL text → receiver null → only a SL row, no send | SK | If SEGMENT1 is NULL, the SL insert also fails (NOT NULL) |
| | 427-438 | P_SEND_MAIL takes VARCHAR2; body &gt; 32767 | EL | ORA-06502 (CLOB passed) |
| | 500 | WHEN OTHERS from L229 on: LB ERROR, SL 'ERROR', swallowed | EL | MAIL_TITLE &gt; 100 chars → ORA-06502 (or earlier GTT error) |

BOD caller gate: PR_SSP_ANL_ESS_SHIP_CONFIRM L1067 (bj3) `V_CHECK_CNT &gt; 0 AND HH24 = '09'`.

## 6. Documented run conditions (cross-check, all SSP batches)

**`ssp_ref_run_conditions.csv` (PPT slides 3-9)**

| SP | Documented condition |
|---|---|
| XIF_MES_WIP_LOT_40_R / 8X_R / EE_R; XIF_OWMS_STOCK_EE_R; XIF_OWMS_STOCK_R; XIF_IWMS_STOCK_EE_R | Sent count = received count, and no lookup sync history. OWMS_STOCK_R also updates the 40 lookup |
| XIF_OWMS_STOCK_REST_R | Called right after OWMS_STOCK_R; counts match; lookup sync history exists; received data is today's → key MERGE |
| PLN_SHIP_PLAN_CUTOFF | Company not planned today; ERP stock exists (view, CUTOFF_DATE yesterday); lookup says today's stock I/F complete (creates SSP_ANL_OWMS_STOCK_C2 if empty); proceed only if both hold |
| ANL_SHIP_PLAN_EE | Company not planned today and electrode stock valid today; else end |
| ANL_SHIP_CONFIRM_BATCH_40 | Plan exists for today → no run |
| ANL_SHIP_PLAN_40 | No plan today and stock I/F present; either missing → no run |
| ANL_SHIP_PLAN_P | Packer plan exists for today → no run (DIVISION fixed '40') |
| ANL_SHIP_CONFIRM_P | No check |
| ANL_SHIP_PLAN_ALL | V_PLAN_START = yesterday; company already snapshotted → excluded |
| MAIL_SHIP_REQ_MINUS_BALANCE_40 | Already mailed today → end at once (`ppt_shapes.csv` L349; **missing from the CSV**) |

**`SSP_DAILY_DATA_GEN.md`**

| SP | Condition |
|---|---|
| PR_SSP_ANL_SHIP_REQ_FG | DM_ETC_SETTING run-key row for the plan start → skip; SCP_PLN_INTERFACE_YN.FP_TARGET_YN='N' → no request |
| SHIP_PLAN_40 / CUTOFF / EE | IF_STOCK_CHECK SEGMENT5=today, ATTRIBUTE1='Y' (PLAN_40/40, PLAN_AUTO/81_82, PLAN_EE/EE). AZ00 has no PLAN_40 row, so its stock check passes 0 = 0 |
| SHIP_PLAN_40 | SCM_MST_PLAN DAILY row for today |
| CUTOFF / EE | SCHEDULE(_EE) today row CURRENT_PLAN_DATE_YN='N'; rows exist to 20501231 |
| SHIP_PLAN_EE | AUTO_PLAN_CALL_FLAG ATTRIBUTE1=today, ACTIVE_FLAG 'Y', SEGMENT2 = BASIS_START_TIME_PLANT |
| SHIP_PLAN_P | LKD SSP_ANL_SHIP_PLAN_P / SEGMENT1 '40' ATTRIBUTE1 &lt; yesterday |
| Result check | LB ERROR 0 and 'STOCK IS NOT YET INCOMMING' 0 |

**Integration-test sheets (`it_precheck.csv`, `it_issues.csv`, `it_scenario.csv`)**

| ID | Condition |
|---|---|
| P-01 | Target programs INVALID 0 (11-09: 8 INVALID, including KPI_BR_BOD_REGISTRATION) |
| P-02 | 47 SSP jobs exist; all DISABLED on 11-09 |
| P-03 | LKD FUNCTION_BLOCK period not covering the test time |
| P-04 | This week's FN: PLAN_STATUS 1, NORMAL_COMPLETE_YN Y, CONFIRM_FLAG Y |
| P-05 | SCP_PLN_INTERFACE_YN FP/MRP/RTF = Y (else silently skipped) |
| P-06 | Today's schedule rows exist, CURRENT_PLAN_DATE_YN='N' |
| P-07 to P-14 | Masters: lot size, BOD, route, model PIC, delegate, electrode master, requestor PIC, working day |
| S02-03 | ERP stock 0 rows → company not processed by CUTOFF |
| S03-02 | One run per company/day (today row 'Y' → skipped) |
| S04-01 | Delay SMS only for unfinished companies. Suggested reproduction: one company's stock-receive check = 'N'. Per source, the actual trigger is CURRENT_PLAN_DATE_YN plus the 10-minute window |
| S04-02 | SMS only when I/F missing |
| S05-03 | 40 approval needs SSP_ANL_SHIP_PLAN_40 rows today..−2 days, else ORA-01400 |
| S09-01 / 02 / 04 / 05 | KPI and BI rows refreshed; mail jobs end with 0 errors; weekly KPIs are Monday tests |

`SSP_BATCH_ANALYSIS.md` has no separate 수행 조건/점검 table; a search found only job descriptions (e.g. L455, L814).

**Documented job times (`prod_jobs.csv`):** IF_CHECK hourly; CUTOFF_CHECK 10 min; OTD1 Mon 01:00-21:59 every 15 min; INTER_COM_PO 10 min; NORECEIVE Mon-Sat 16:00, Sun 10:00; URGENT 07:00; BR 07:10; BI 07:30; PSI Mon 06:00; ASR Sun/Mon 07:00; DIA Mon 11:00; SPA Mon 11:20; MINUS_BALANCE inside the 40 jobs (HQ00 08:00, AZ00 10:30, NJ00 11:00).

## 7. Unverified, confirm before testing
1. TO-BE constraints and lengths of KPI/BI/LB tables and the GTTs.
2. Current PKG_SEND_MAIL source, SMTP reachability, and the SMS queue consumer.
3. TO-BE lookup rows: DAILY_CUTOFF_DELAY_ALARM_MGNT, WARNING_MAIL_SEND_SCSBOH_40, SPEED_CALL_CATEGORY_ID, and recipients for 57, 67, 75, 106.
4. TO-BE text of SSP_MAIL_SHIP_REQ_DELETE_V, SSP_MKT_USER_V, FN_SCM_ADM_GET_MAIL_SQL, FN_SITE_TIME_SN.
5. FN_GET_LOOKUP_VALUE (07-28 dump) reads SCM_CODE_LOOKUP_VALUE, not LKD.