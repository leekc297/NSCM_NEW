# SSP batch validation points: 28 SPs, all read in full

Paths:
- Sources: `C:\Users\LG\AppData\Local\Temp\claude\47795e279550c665\1a09d305-77b0-4b44-9014-2c212ef299f2\scratchpad\bjsrc\*.sql`
- NOT NULL, PK and width facts marked **[M]** come from an old mirror (May 2026): `C:\Projects\NSCM\_artifacts\cloud-to-local-mirror\clean\04_tables_0*.sql`. Re-check them against ALL_TAB_COLUMNS before use.
- The mirror has no INF_MGR `XIF_*` tables and no GTT DDL. Source column widths, NOT NULLs and GTT ON COMMIT modes are therefore unverified.

## 0. Common facts (apply to every row unless stated)

| Topic | Fact |
|---|---|
| Log | PR_SCP_SYS_LOG_BATCH / PR_SCM_SYS_LOG_BATCH are both autonomous and COMMIT, so START/ERROR rows survive a rollback. Table **SCM_SYS_LOG_BATCH**, key PROGRAM_NAME = SP name. |
| Sequences | Normal: START → TXN (or APPEND) → END. Error in SPs with RETURN: START → ERROR, no END. Error in SPs without RETURN (SCS `*_R`, CELL_CAR): START → ERROR → END. |
| Swallowing | No RAISE_APPLICATION_ERROR and no re-RAISE in any of the 28. Every WHEN OTHERS swallows. RUNJOB and SYSTEMEXECLOG have no handler, so they propagate. |
| Skip is invisible in the log | A skip still writes TXN and END. TXN LOG_COUNT is hard-coded 1 or a post-COMMIT SQL%ROWCOUNT, so it proves nothing. **Judge by target rows, XIF PROC_FLAG and lookup SEGMENT5/ATTRIBUTE1.** |
| External | No mail, SMS, UTL_* or `@dblink` text in any of the 28 (SMS lines in WS_CALL_BATCH are commented out). `*_SN` = synonyms. INF_MGR is confirmed by header comment for MES_WIP_LOT, IWMS_STOCK_EE, DW_SHIP_CHANGE and CELL_CAR only. Others unverified. Outbound interface-table inserts (a downstream system may pick them up): XIF_ERP_SHIP_PLAN_CONFIRM_S, XIF_SCS_PACK_SHIP_PLAN_S, XIF_DW_SHIP_CHANGE_HISTORY_S, XIF_DM_SSPM_CELL_CAR_S. |
| Lookup PK trap [M] | SCM_ADM_LOOKUP_MASTER_DETAIL PK = LOOKUP_TYPE + SEGMENT1..5. Setting **SEGMENT5 changes the PK**: back up the whole row. Two rows that differ only in SEGMENT5 make the SP's UPDATE fail with ORA-00001 → ERROR. |
| FN_GET_LOOKUP_VALUE / FN_LIST_LOOKUP_VALUE (mirror) | Read **SCM_CODE_LOOKUP_VALUE** (LOOKUP_TYPE_CODE, SEGMENT1 → SEGMENT2, ACTIVE_FLAG='Y'), not the ADM lookup. Not found → NULL. |
| Purge side effects | Even a fully skipped run executes the old-data DELETEs (listed per SP) and COMMITs. Back up those ranges. |

`IF_STOCK_CHECK` below means LOOKUP_TYPE='IF_STOCK_CHECK', with keys written SEG1/SEG2/SEG3 and SEGMENT4 = company.

## 1. SP summary

| SP | Params | COMMIT / rollback | Writes (backup) |
|---|---|---|---|
| PR_SSP_XIF_OWMS_STOCK_R | none | COMMIT 731 / ROLLBACK 748 | SSP_DNM_OWMS_STOCK (also DELETE &gt;30d by CREATION_DATE), XIF_OWMS_STOCK_R_SN (UPDATE; **DELETE IF_RCV_DATE&lt;SYSDATE-2**), ADM lookup (PLAN_AUTO/OWMS/81_82 and PLAN_40/OWMS/40) |
| PR_SSP_XIF_OWMS_STOCK_REST_R | none | COMMIT 705 / ROLLBACK 728 | SSP_DNM_OWMS_STOCK, XIF_OWMS_STOCK_R_SN, SSP_ANL_OWMS_STOCK_C2. Reads lookup only. |
| PR_SSP_XIF_OWMS_STOCK_EE_R | none | COMMIT 496 / ROLLBACK 512 | SSP_DNM_OWMS_STOCK_EE (DEL &gt;3 months), XIF_OWMS_STOCK_EE_R_SN (DEL &gt;30d), lookup PLAN_EE/OWMS/EE |
| PR_SSP_XIF_IWMS_STOCK_EE_R | none | COMMIT 343 / ROLLBACK 358 | SSP_DNM_IWMS_STOCK_EE (DEL &gt;3 months), XIF_IWMS_STOCK_EE_R_SN (DEL &gt;100d), lookup PLAN_EE/IWMS/EE |
| PR_SSP_XIF_MES_WIP_LOT_40_R | none | COMMIT 936 / ROLLBACK 955 | SSP_DNM_GMES_STOCK_40 (DEL &gt;3 months), XIF_MES_WIP_LOT_R_SN (DEL &gt;30d), lookup IF_STOCK_CHECK PLAN_40/MES_W,MES_F/40, **inserts lookup MES_POUCH_OPERATION and POUCH_WH_IN_DAY** |
| PR_SSP_XIF_MES_WIP_LOT_8X_R | none | COMMIT 726 / ROLLBACK 744 | SSP_DNM_GMES_STOCK_81_82 (DEL &gt;3 months), XIF_MES_WIP_LOT_R_SN and XIF_MES_WIP_BOXLOT_R_SN (DEL &gt;30d), lookup PLAN_AUTO/MES_W/81_82 |
| PR_SSP_XIF_MES_WIP_LOT_EE_R | none | COMMIT 635 / ROLLBACK 653 | SSP_DNM_GMES_STOCK_EE (DEL &gt;3 months), XIF_MES_WIP_LOT_R_SN (DEL &gt;30d, shared with 40/8X), lookup PLAN_EE/MES/EE |
| PR_SSP_XIF_OWMS_SHIP_RESULT_R | none | COMMIT 406 / ROLLBACK 422 | SSP_DNM_SHIP_RESULT_OWMS, XIF_OWMS_SHIP_RESULT_R_SN (DEL &gt;30d). GT_TMP not deleted on entry. |
| PR_SSP_XIF_OWMS_SHIP_RETURN_R | none | COMMIT 306 / ROLLBACK 321 | SSP_DNM_SHIP_RETURN_OWMS, XIF_OWMS_SHIP_RETURN_R_SN (DEL &gt;30d) |
| PR_SSP_XIF_SCS_PROD_PLAN_R | none | COMMIT 210 / ROLLBACK 216 | SCM_DNM_SCS_PROD_PLAN, XIF_SCS_PROD_PLAN_R_SN (DEL &gt;90d) |
| PR_SSP_XIF_SCS_STOCK_RSLT_SUM_R | none | COMMIT 194 / ROLLBACK 202 | SCM_DNM_SCS_STOCK, XIF_SCS_STOCK_RSLT_SUM_R_SN (DEL &gt;90d) |
| PR_SSP_XIF_SCS_SHIP_RSLT_SUM_R | none | COMMIT 388 / **no rollback in handler** | SCM_DNM_SCS_SHIP_RESULT, XIF_SCS_SHIP_RSLT_SUM_R_SN (DEL &gt;90d) |
| PR_SSP_XIF_SCS_ASSY_RSLT_SUM_R | none | COMMIT 421 / ROLLBACK 442; **calls BOX at 430** | SCM_DNM_SCS_PROD_RESULT, XIF_SCS_ASSY_RSLT_SUM_R_SN (DEL &gt;90d), plus all of BOX |
| PR_SSP_XIF_SCS_BOX_RSLT_SUM_R | none | COMMIT 281 / ROLLBACK 287 | SCM_DNM_SCS_PROD_RESULT, XIF_SCM_SCS_BOX_RESULT_R_SN (DEL &gt;90d) |
| PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82 | P_COMPANY_ID, P_IF_ID (unused), O_ERRFLAG OUT, O_ERRDESC OUT | **no COMMIT, no ROLLBACK** | XIF_SCS_PACK_SHIP_PLAN_S_SN (outbound), SCP_PLN_INTERFACE_SEND_H, sequence SEQ1_XIF_SCS |
| PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S | none | COMMIT 510 / ROLLBACK TO SAVEPOINT 540 | XIF_DW_SHIP_CHANGE_HISTORY_S_SN (outbound; DEL &gt;90d) |
| PR_SSP_XIF_FP_AMEND_SHIPAVAL | none | COMMIT 212 / ROLLBACK 228 | SSP_DNM_FP_AMEND_SHIPAVAL (DEL PLAN_DATE &gt;1 month), XIF_FP_AMEND_SHIPAVAL_R_SN (DEL &gt;14d) |
| PR_SSP_DNM_FORMATION_POST_CELL | none | **no COMMIT, no ROLLBACK** (caller decides) | SSP_DNM_FORMATION_POST_CELL (MERGE + anti-join DELETE of the whole table) |
| PR_SSP_DNM_FP_PLAN_FROZEN | none | COMMIT 221 / no rollback | SSP_DNM_FP_PLAN_FROZEN (MERGE + anti-join DELETE of the whole table) |
| PR_SSP_DNM_MES_WIP_HISTORY | none | COMMIT 146 / no rollback | SSP_DNM_MES_WIP_HISTORY |
| PR_SSP_DNM_STOCK | none | COMMIT 449 / no rollback | SSP_DNM_STOCK_C (anti-join DELETE at the cutoff; DEL &lt; cutoff-30) |
| PR_SSP_DNM_TABLE_COMPRESS | none | COMMIT per day in loops, and 360 / ROLLBACK 383 | SSP_ANL_SHIP_PLAN_40, _EE, _C, _P and SSP_ANL_STOCK_EE_C, each moved to its `_COM` table; SSP_ANL_OWMS_STOCK_C2 (DEL &gt;3 months) |
| PR_SSP_INT_SYSTEMEXEC_RUNJOB | P_JOBID DEFAULT '' (prefix LIKE) | COMMIT 186, also via EXECLOG per job / no handler | SSP_INT_SYSTEMEXE, SSP_INT_SYSTEMEXELOG, plus the called SP |
| PR_SSP_INT_SYSTEMEXECLOG | 7 IN params | COMMIT 55 (not autonomous: commits the caller's work) | SSP_INT_SYSTEMEXELOG (DEL EXECENDDTTM &lt; TRUNC-10) |
| PR_SSP_MST_WS_CALL_BATCH | P_TYPE, P_BATCH_ID DEFAULT '' | COMMIT 792 / ROLLBACK 819 | SSP_ANL_SHIP_CONFIRM (**DELETE for CHANGE_TYPE N**), SSP_ANL_SHIP_CONFIRM_CHG_REQ, _CHG_REQ_DE, SSP_MST_WS_CALL, XIF_ERP_SHIP_PLAN_CONFIRM_S_SN (outbound), 2 sequences |
| PR_DM_SSP_SYNC | P_DIVISION_ID | COMMIT 693 / ROLLBACK 699 and 724 | DM_PLN_MKT_FCST_CONFIRM (DELETE + INSERT), DM_PLN_MKT_FCST |
| PR_DM_TO_XIF_DM_SSPM_CELL_CAR_S | none | COMMIT 95 / ROLLBACK 99 | XIF_DM_SSPM_CELL_CAR_S_SN (outbound, full append each run), sequence |
| PR_SSP_ANL_INVENTORY_RAW | P_DIVISION_ID | COMMIT 404 / ROLLBACK 430 | SSP_ANL_INVENTORY_RAW (DELETE + INSERT for the plan; DEL &gt;30d, SEQ=1) |

## 2. Validation points

### PR_SSP_XIF_OWMS_STOCK_R

Run guard `222: IF C1.STOCK_CNT = 0 AND V_COUNT = 0 THEN`

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 173-177 | Loop source: `NVL(PROC_FLAG,'N')='N' AND MASTER_IF_SEQ LIKE '%'||YYMMDD||'%' AND IF_RCV_DATE = today` | SKIP (0 rows) | UPDATE today's XIF rows: PROC_FLAG='Y', or IF_RCV_DATE=SYSDATE-1 | SSP_DNM_OWMS_STOCK unchanged; lookup unchanged |
| 162-164, 222 | **Receive vs sent**: COUNT(*) per ATTRIBUTE5+MASTER_IF_SEQ vs SUM of distinct TO_NUMBER(ATTRIBUTE6) | SKIP | UPDATE ATTRIBUTE6 = COUNT+1 on all rows of one MASTER_IF_SEQ (or delete 1 row). ATTRIBUTE6 NULL or ATTRIBUTE5 NULL also trips. Any one bad MASTER_IF_SEQ blocks the company+SUBSTR(GROUP_SEQ,5,6) group (SUM&gt;0) | PROC_FLAG stays 'N' |
| 162 | `B.IF_CNT = 0 THEN 0` (sent 0 = passes) | pass path | ATTRIBUTE6='0' on all rows | Not merged (473/540), but PROC_FLAG='Y' and lookup 'Y' |
| 210-222 | **Already done today**: IF_STOCK_CHECK PLAN_AUTO/OWMS/81_82, SEGMENT4=company, `SEGMENT5=today AND ATTRIBUTE1='Y'` count&gt;0 | SKIP | UPDATE that row SEGMENT5=today, ATTRIBUTE1='Y' | PROC_FLAG stays 'N' |
| 224-242, 681-705 | Flag row absent: UPDATE hits 0 rows | weak guard | Delete/rename SEGMENT4 on both lookup rows | Data processed but no done-flag written. No error. |
| 78, 118 | `COUNT(ITEM_ID IS NULL AND ATTRIBUTE5 = V_ST00 / 'G870') &gt; 0` → dummy-fills the XIF row with STOCK_QTY=0 | data-repair gate | Set ITEM_ID=NULL on one G870 row | XIF row becomes ITEM_ID='AMHODNBEV-A1-040', PALLET_ID='PPHQ01YB19MD001', PLANT_ID='G871'. Not date- or PROC_FLAG-filtered: hits every such row. V_ST00 comes from SCM_CODE_LOOKUP_VALUE (…STOCK_R, ST_COMPANY); NULL disables the first block |
| 473, 540 | `ATTRIBUTE6 &lt;&gt; '0'` (NULL also excluded) | SILENT-EXCLUDE | as above | Row missing in target, PROC_FLAG 'Y' |
| 533-536 | Virtual-site row: `V.VALID_YN='Y'`, `C.SCM_SITE_ID=V.ATTRIBUTE9` | SILENT-EXCLUDE | SCM_MST_SITE VALID_YN='N' on the virtual site | Virtual row missing, real row present |
| 671-677 | PROC_FLAG update by IF_SEQ, but GTT holds MAX(IF_SEQ) per group | SILENT (inverse) | Duplicate one row with a different IF_SEQ | The non-max duplicate stays 'N' |
| 746-757 | WHEN OTHERS | ERRLOG | (a) ATTRIBUTE6='ABC' on one of today's N rows → ORA-01722; (b) ATTRIBUTE8=NULL → CUTOFF_DATE ORA-01400 [M]; (c) ITEM_ID NULL for a company other than V_ST00/G870 → ORA-01400 [M] | ERROR, no END; everything rolled back, including the 78/118 fills |
| 50-51 | Declaration-section function call: an exception there is **not** caught | propagates | unverified how to force | No START row |

### PR_SSP_XIF_OWMS_STOCK_REST_R

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 84-87, 115 | Same loop source plus `A.COMPANY_ID = V_G670` | SKIP | SCM_CODE_LOOKUP_VALUE (PR_SSP_XIF_OWMS_STOCK_REST_R, SEGMENT1='G670') ACTIVE_FLAG='N' → V_G670 NULL → 0 rows | Nothing processed |
| 69-74, 189 | Count check `V_STOCK_CNT = 0` | SKIP | As STOCK_R, for company V_G670 | PROC_FLAG 'N' |
| 160-174, 189 | `(V_COMPANY_ID = V_G670 OR V_CUTOFF_DATE != V_TMP_CUTOFF_DATE)`: runs only if the **main job is already done** (PLAN_AUTO/OWMS/81_82, SEG5=today, ATTR1='Y') or MAX(ATTRIBUTE8) ≠ yesterday | SKIP | Lookup ATTRIBUTE1='N' for company V_G670 AND XIF ATTRIBUTE8 = TO_CHAR(SYSDATE-1). ATTRIBUTE8 all NULL also skips | PROC_FLAG 'N' |
| 591-604 | `V_S_CNT = 0` on SSP_ANL_OWMS_STOCK_C2 joined to SCM_MST_SITE (COMPANY_ID=V_COMPANY_ID, PLAN_START=today, CUTOFF_DATE=yesterday, PLANT_ID=V_G673) | SKIP (C2 insert only) | INSERT one C2 row with those keys | C2 unchanged, SSP_DNM_OWMS_STOCK still merged |
| 689 | V_COMPANY_ID empty (main flag not Y) → 0 rows | SILENT-EXCLUDE | Lookup not Y, and ATTRIBUTE8≠yesterday | C2 gets 0 rows |
| 692 | V_G673 NULL | SILENT-EXCLUDE | Code lookup 'G673' ACTIVE_FLAG='N' | C2 0 rows |
| 383, 450 | `ATTRIBUTE6 &lt;&gt; '0'` | SILENT-EXCLUDE | ATTRIBUTE6='0' | as above |
| 726 | WHEN OTHERS | ERRLOG | ATTRIBUTE6='ABC', or ATTRIBUTE8 NULL with lookup='Y' → ORA-01400 [M]. C2.FROM_SITE NOT NULL [M] but 684-692 makes NULL unlikely | ERROR, no END, rollback |
| 129-130 | Lookup calls outside the inner block | propagates | unverified | No START |

### PR_SSP_XIF_OWMS_STOCK_EE_R and PR_SSP_XIF_IWMS_STOCK_EE_R

| Line (OWMS_EE / IWMS) | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 65-67 / 60-62 | `NVL(PROC_FLAG,'N')='N' AND IF_SEQ LIKE '%YYMMDD%' AND IF_RCV_DATE=today` | SKIP | PROC_FLAG='Y' or IF_RCV_DATE=SYSDATE-1 | Target unchanged |
| 51-55, 114 / 45-49, 130 | COUNT(*) ≠ SUM(distinct ATTRIBUTE6) per ATTRIBUTE5 | SKIP | ATTRIBUTE6=count+1 on all rows; NULL also trips | PROC_FLAG 'N', lookup unchanged |
| 102-114 / 118-130 | Already done: PLAN_EE/**OWMS**/EE or PLAN_EE/**IWMS**/EE, SEG5=today, ATTR1='Y' | SKIP | UPDATE lookup row | PROC_FLAG 'N' |
| 293 / 102 | `ATTRIBUTE6 &lt;&gt; '0'` | SILENT-EXCLUDE | ATTRIBUTE6='0' | OWMS_EE: PROC_FLAG becomes **'Y'**. IWMS: stays **'N'** (never selected), lookup still 'Y' |
| 287-291 / none | ELECTRODE_OWMS_PLANT_MAPPING (SEG1=PROD_GROUP, SEG2=PLANT_ID, SEG3=site) and SITE_TYPE='PLANT'. VALID_YN is not checked | SILENT-EXCLUDE | Change lookup SEGMENT2 (PK) or XIF PLANT_ID='ZZZZ' | Not merged, PROC_FLAG 'Y' |
| none / 191-194 | `S.PLANT_ID=X.PLANT_ID, SITE_TYPE='PLANT', OPERATION_GROUP='A', OSP_YN='N'` | SILENT-EXCLUDE | XIF PLANT_ID='ZZZZ' or SITE.OSP_YN='Y' | Not merged, PROC_FLAG 'Y' |
| 510 / 355 | WHEN OTHERS | ERRLOG | ATTRIBUTE8='20261399' → ORA-01843; ATTRIBUTE8 NULL → YYYYMMDD ORA-01400 [M]; ATTRIBUTE6='ABC' → ORA-01722; PALLET_ID NULL → ORA-01400 [M]; IWMS also LOT_ID NULL | ERROR, no END, rollback |

### PR_SSP_XIF_MES_WIP_LOT_40_R / 8X_R / EE_R

| Line 40 / 8X / EE | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 147-152 / 172-176 / 146-147 | Loop source. 40: SUM_DATE=today, DB_TYPE in CELL/FORM/PACK, factory join, DIVISION '40' or (82 &amp; V_G184 &amp; CMS1%) or OMS4%, SHOP_GROUP A/P. 8X: DIVISION≠'40' or V_G182/CMS1% or OMS4%. EE: DB_TYPE in ELTR/CELL | SKIP | XIF SUM_DATE=yesterday for the company; or (40/8X) AREAID='ZZ' | Target unchanged |
| 164 / – / – | `COMPANY_CODE IN FN_LIST_LOOKUP_VALUE('PR_SSP_XIF_MES_WIP_LOT_40_R','ESOC_ESNJ')` | SKIP | SCM_CODE_LOOKUP_VALUE ACTIVE_FLAG='N' | No company processed |
| 118-120, 191 / 143-145, 249 / 130-132, 208 | COUNT(*) ≠ SUM_COUNT per company+IF_ID+SUM_COUNT. SUM_COUNT=0 passes, NULL fails | SKIP | SUM_COUNT = SUM_COUNT+1 on one whole IF_ID group (or delete 1 row). Two different SUM_COUNTs in one IF_ID also fail. Already-'Y' rows still count | PROC_FLAG 'N', flag not set |
| 153-162 / 177-186 / 148-157 | Already done. 40: PLAN_40/(MES_W,MES_F)/40. 8X: PLAN_AUTO/MES_W/81_82. EE: PLAN_EE/MES/EE. SEG5=today and ATTR1='Y' | SKIP (excluded in the loop query) | UPDATE lookup | PROC_FLAG 'N' |
| 178-191 / 236-249 / 196-208 | Same check again (V_COUNT) | SKIP, redundant | EE only: reachable when NERP_CONV_MASTER maps the code (148 compares the raw code, 204 the converted one) | as above |
| – / 192-226 / 163-187 | Zero-stock notice: IF_ID in lookup ATTRIBUTE2 list, SEG5≠today, ATTR1='Y', **PROC_FLAG='N', SUM_COUNT=0, COMPANY_CODE IS NULL** | loop-entry gate | INSERT XIF row IF_ID=`&lt;token&gt;_OSCM_SCM_WIP_LOT`, SUM_DATE=today, SUM_COUNT=0, COMPANY_CODE NULL, PROC_FLAG 'N' (EE: DB_TYPE='ELTR'); to block, set PROC_FLAG='Y' | Company enters the loop with CHECK_CNT 0 |
| 588-594 / 332-338 / 368-372 | `PROC_FLAG='N'` (NULL excluded). 40/8X `PRODID NOT LIKE 'APC%'`; EE `LIKE 'APC%'` | SILENT-EXCLUDE | PROC_FLAG=NULL or change PRODID | Row not in target, PROC_FLAG unchanged |
| – / – / 369 | `COMPANY_CODE = REC_STOCK.COMPANY_ID` compares **raw** to **converted** code | SILENT-EXCLUDE (likely bug) | NERP_CONV_MASTER CODETYPE='COMPANY_ID', OLD_VALUE1=raw code, NEW_VALUE1 different, ATTRIBUTE5 '1ST' | 0 rows loaded |
| 654, 722, 794 / 423, 499 / 432 | `SUM_COUNT &lt;&gt; '0'` | SILENT-EXCLUDE | SUM_COUNT=0 | Not merged, PROC_FLAG 'Y' |
| 655-659, 723-727 / – / – | `PROCID NOT IN` MES_STOCK_EXCEPT_OPERATION, VALID_YN='Y' | SILENT-EXCLUDE | INSERT lookup SEGMENT1=PROCID, VALID_YN='Y' | Lot missing |
| 728-736 / – / – | Pouch: EXISTS MES_POUCH_OPERATION VALID_YN='Y' (SEG1='P', SEG2=PROCID) | SILENT-EXCLUDE | VALID_YN='N' (auto-create at 351 ignores VALID_YN, so it is not re-created) | Pouch lot missing |
| 343-358, 495-502 | Auto-create lookup only if absent | gate | Delete the lookup row | New row 'System Auto Create' |
| 642-650 etc. / 416-422 / 428-430 | Master joins: SCP_MST_FINAL_ITEM, SCM_MST_SITE (PLANT), CELL_TYPE_CODE VALID_YN='Y' (40); 8X 'A' rows need BOXLOT MASTER_IF_SEQ | SILENT-EXCLUDE | PRODID not in FINAL_ITEM, or delete the BOXLOT row | Not merged, PROC_FLAG 'Y' |
| – / 686 / 600 | `FN_GET_SSP_IF_GMES_STOCK_CHECK('8X'/'EE',…)='Y'`: every 4-char token in lookup ATTRIBUTE2 must have an IF_ID prefix received today (mirror copy is uncompiled conversion text; live body unverified) | SKIP (done-flag only) | Append ',ZZZZ' to ATTRIBUTE2 | Data merged, SEG5/ATTR1 **not** set |
| 903 / – / – | 40 sets the flag unconditionally, even with 0 merged rows | note | – | – |
| 950 / 740 / 649 | WHEN OTHERS | ERRLOG | 40: LOTID_RT NULL → LOT_ID ORA-01400 [M]; two MODLIDs for the same item+lot → ORA-00001 (or 30926 if target exists); SCM_MST_OPERATION.OPERATION_NAME NULL on a new PROCID → lookup SEGMENT3 ORA-01400 [M]. 8X: BOXID NULL ('A') or LOTID NULL ('P') → ORA-01400 [M]. EE: MODLID NULL → MODEL_ID ORA-01400 [M]; LOTID NULL | ERROR, no END, rollback |
| 44 (40) | V_G184 lookup outside the block, before START | propagates | unverified | No START |
| 54 (8X) | V_G182 lookup outside the block, after START | propagates | unverified | START only |

### PR_SSP_XIF_OWMS_SHIP_RESULT_R / SHIP_RETURN_R

| Line (RESULT / RETURN) | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 121 / 108 | `NVL(PROC_FLAG,'N')='N'` | SKIP (0 rows) | PROC_FLAG='Y' | Target unchanged |
| 235, 290 / 176, 213 | `ATTRIBUTE6 &lt;&gt; '0'` (NULL excluded) | SILENT-EXCLUDE | ATTRIBUTE6='0' | Not merged, PROC_FLAG 'Y' |
| 230-236 / 172-177 | Electrode item needs ELECTRODE_OWMS_PLANT_MAPPING (no VALID_YN check) | SILENT-EXCLUDE | PLANT_ID='ZZZZ' | as above |
| 284, 292 / 211, 215 | Non-electrode: FN_GET_SCM_SITE_ID_PLANT must be NOT NULL (SCM_MST_SITE PLANT, VALID_YN='Y') | SILENT-EXCLUDE | SCM_MST_SITE.VALID_YN='N' for PLANT_ID+OPERATION_GROUP, or PLANT_ID='ZZZZ' | as above |
| 102 / – | `LOT_QTY &lt; 0 THEN 0` | data repair | LOT_QTY=-5 | Target LOT_QTY 0 |
| 129-136 / – | TO_SITE fallback '-' (REP_YN='Y', VALID_YN='Y') | fallback | SCM_MST_SITE_CUSTOMER.VALID_YN='N' | TO_SITE='-' |
| 420 / 319 | WHEN OTHERS | ERRLOG | RESULT: GRADE NULL, CAPACITY_GRADE NULL, LOT_ID NULL or PALLET_ID NULL → ORA-01400 [M]. RETURN: GRADE or PALLET_ID NULL → ORA-01400 [M]. ITEM_ID &gt;20 chars → ORA-12899 [M] (must still pass the site gate) | ERROR, no END, rollback |

### SCS receivers

| SP | Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|---|
| PROD_PLAN_R | 41-52 | `NVL(PROC_FLAG,'N')='N'`→'P', loop on 'P' (leftover P also runs) | SKIP | PROC_FLAG='Y' | APPEND LOG_COUNT=0, DESCRIPTION='if_seq = ' |
| | 120-122 | DIVISION_ID, SCM_SITE_ID, PACK_MODEL_CODE `IS NOT NULL` | SILENT-EXCLUDE | Set PACK_MODEL_CODE=NULL | Not merged, PROC_FLAG 'Y' |
| | 214 | WHEN OTHERS | ERRLOG | PLAN_VERSION 9 chars → ORA-12899 (CUTOFF_DATE/PLAN_VERSION width 8 [M]); DIVISION_ID 11 chars [M]. No NOT NULL in target [M] | ERROR **and END**; flag rolls back to N |
| STOCK_RSLT_SUM_R | 40-50 / 113-115 | Same; DIVISION_ID, SCM_SITE_ID, MODEL_CODE NOT NULL | SKIP / SILENT-EXCLUDE | MODEL_CODE=NULL | as above |
| | 200 | WHEN OTHERS | ERRLOG | CELL_PACK='AB' → ORA-12899 (width 1 [M]); STOCK_DATE 9 chars | ERROR + END |
| SHIP_RSLT_SUM_R | 238-239 | `NVL(PROC_FLAG,'N')='N' AND IF_RCV_DATE &lt;= SYSDATE - 5/1440` | SKIP | IF_RCV_DATE=SYSDATE | APPEND LOG_COUNT=0, flag N |
| | 244-249 | Equality on six keys incl. **ATTR_05**: NULL in any drops the row | SILENT-EXCLUDE | ATTR_05=NULL | Never merged, flag stays **N** forever |
| | 251 | RANK=1: latest IF_SEQ only | SILENT-EXCLUDE | Two rows same keys + ATTR_01, different IF_SEQ | Older not merged, flag stays N |
| | 288-292 | NOT NULL guards | unreachable after 244-249 | – | – |
| | 376-379 | Flag update needs `F.PROC_FLAG='N'` | SILENT (inverse) | PROC_FLAG=NULL | Merged but flag stays NULL; reprocessed every run |
| | 392 | WHEN OTHERS, **no ROLLBACK** | ERRLOG | SHIP_DATE 9 chars → ORA-12899 [M] | ERROR + END; transaction left open: caller must ROLLBACK |
| ASSY_RSLT_SUM_R | 48-50 | N→P | SKIP | PROC_FLAG='Y' | APPEND if_seq empty |
| | 92-95 | SCS_ASSY_PACKER match (SEG1=DIVISION_ID, SEG2=PACKER_CODE; no VALID_YN) | SILENT-EXCLUDE | Lookup SEGMENT2 changed (PK) | Not merged, PROC_FLAG 'Y' (except line 250 rows) |
| | 250-251 | DIVISION_ID='82' and PROD_DATE &lt; '20220517' (hard-coded) | gate | PROD_DATE='20220101' | Merged by the second loop. LOG_COUNT reset at 241, so APPEND shows second-loop count only |
| | 178-180, 340-342 | NOT NULL guards | SILENT-EXCLUDE | PACK_MODEL_CODE=NULL | PROC_FLAG 'Y' |
| | 430 | Calls BOX, whose errors are swallowed inside | – | Break BOX | ASSY still logs APPEND 'INSERT INTO scm_dnm_scs_prod_result (Box)'. ASSY error before 430 → BOX not run |
| | 440 | WHEN OTHERS | ERRLOG | PROD_DATE 9 chars → ORA-12899 [M] | ERROR + END |
| BOX_RSLT_SUM_R | 48-51 | `NVL(PROC_FLAG,'N')='N' AND BOXING_DATE &gt;= '20220517'` (NULL fails) | SKIP | BOXING_DATE='20220516' | Flag stays N |
| | 105-110 | **NOT EXISTS** SCS_ASSY_PACKER | SILENT-EXCLUDE | INSERT lookup SEG1=division, SEG2=packer | Not merged, PROC_FLAG 'Y' |
| | 199-201 | NOT NULL guards | SILENT-EXCLUDE | PACK_MODEL_CODE=NULL | PROC_FLAG 'Y' |
| | 285 | WHEN OTHERS | ERRLOG | BOXING_DATE 9 chars, e.g. '202611301' → ORA-12899 [M] | ERROR + END |

Width triggers assume the XIF source column is wide enough (unverified).

### PR_SSP_XIF_SCS_PACK_SHIP_PLAN_S_82

Called from PR_SSP_PLN_SHIP_PLAN_CUTOFF line 448; its OUT values are unused there per the caller's comment.

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 214-217 | `PLAN_START_YYYYMMDD = SYSDATE-1 AND MEASURE='SHIP_PLAN' AND QTY &gt; 0 AND COMPANY_ID = P_COMPANY_ID` | SKIP (0 rows) | QTY=0, or call with a company that has no plan | TXN LOG_COUNT=0, END LOG_COUNT=0. **SEND_H row is still inserted** |
| 189-196 | Site: DIVISION '82', PLANT, VALID_YN='Y', OSP_YN='Y', OPERATION_GROUP='P' | SILENT-EXCLUDE | SCM_MST_SITE.OSP_YN='N' or VALID_YN='N' for FROM_SITE | TXN LOG_COUNT drops |
| 171, 206, 209, 212 | Outer joins VALID_YN/USE_YN='Y' | null-out only | VALID_YN='N' | ATTR_03 NULL / FCST_TYPE raw |
| 62-63 | O_ERRFLAG/O_ERRDESC set to NULL and **never set on error** | ineffective OUT | – | Caller cannot detect failure |
| 278 | WHEN OTHERS, no rollback | ERRLOG | unverified (XIF DDL unavailable). Candidate: long value in a narrow XIF column such as PROJECT_CODE→ATTR_02 | ERROR, no END; transaction open |

### PR_SSP_XIF_DW_SHIP_CHANGE_HISTORY_S

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 383, 496 | `HISTORY_SEQ &gt; V_MAX_H_SEQ` (already sent) | SKIP | INSERT one target row with a huge HISTORY_SEQ | 0 rows inserted |
| 383, 496 | MAX is **NULL if the target is empty** (the 0 default is overwritten) → nothing ever sent | SKIP (self-lock) | Back up and empty the target; the 90-day purge at 499 can cause this naturally | 0 rows, TXN still logged |
| 341 | `T0.CHANGE_TYPE='C'` | SILENT-EXCLUDE | SSP_ANL_SHIP_CONFIRM.CHANGE_TYPE='N' | Row not sent |
| 378 | First history with QTY=0 excluded | SILENT-EXCLUDE | H_SEQ=1 row QTY=0 | Not sent |
| 495 | Join SCM_MST_DIVISION | SILENT-EXCLUDE | Division absent | Not sent |
| 335-340 | T3 STATUS 'A', VALID_YN 'Y' outer join | null-out only | VALID_YN='N' | CHANGE_TYPE='System Create' |
| 533 | WHEN OTHERS | ERRLOG | SSP_ANL_SHIP_CONFIRM_H.YYYYMMDD='20261399' on a row with T0.CHANGE_TYPE='C' → ORA-01843. Scans all history, not only new rows | ERROR, no END |

GT_XDSCH is not deleted on entry. If it is ON COMMIT PRESERVE (unverified), use a new session per run.

### PR_SSP_XIF_FP_AMEND_SHIPAVAL

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 117-118 | `PROC_FLAG='N' AND IF_RCV_DATE = today` (NULL flag excluded; yesterday's N rows never processed, purged after 14d) | SKIP | PROC_FLAG='Y', or IF_RCV_DATE=SYSDATE-1 | Target unchanged, flag unchanged |
| 125 | `V_INX &lt;= V_MAX_NUM` (0 = no loop) | SKIP | same | same |
| 226 | WHEN OTHERS | ERRLOG | SITE_ID, ITEM_ID or MODEL_ID NULL on a **new-key** row → ORA-01400 [M] | ERROR, no END, rollback |

### PR_SSP_DNM_*

| SP | Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|---|
| FORMATION_POST_CELL | 90-93 | DIVISION_ID='40', PLAN_DATE today..+60 | SKIP → **DELETEs the whole target** (143) | View base tables unverified | Target empties (uncommitted) |
| | 100-102 | `CELL_ITEM_ID IS NULL` removed | SILENT-EXCLUDE | Null item in view source | Row missing |
| | 176 | WHEN OTHERS, no rollback | ERRLOG | SCM_SITE_ID or LINE_ID NULL from view → ORA-01400 [M] | ERROR, no END |
| FP_PLAN_FROZEN | 124 | FP_PRODUCTION_TYPE NOT IN TEST, REWORK, M/C | SILENT-EXCLUDE | Type='TEST' | Row deleted from target (193) |
| | 128-140 | Site PLANT, VALID_YN='Y' (122, 130); 7 divisions; PLAN_DATE -2..+58; PLAN_QTY&gt;0; PLAN_IN_QTY&gt;0 | SILENT-EXCLUDE | SCM_MST_SITE.VALID_YN='N', or PLAN_QTY=0 | Row removed. 0 rows → whole target deleted and committed |
| | 224 | WHEN OTHERS, no rollback | ERRLOG | OPERATION_ID, SITE_ID or COMPANY_ID NULL → ORA-01400 [M]; two PLAN_DATEs same day with different times → ORA-00001/30926 (grouped by DATE, keyed by day) | ERROR, no END |
| MES_WIP_HISTORY | 76-86 | Factory join; site PLANT/VALID_YN='Y'; ATTRIBUTE7 NOT NULL; PROCID='A3000'; CALDATE today-3..today 00:00 | SKIP / SILENT-EXCLUDE | ATTRIBUTE7=NULL, PROCID='X', or SCM_MST_SITE.VALID_YN='N' | No new or updated rows (no DELETE here) |
| | 149 | WHEN OTHERS | ERRLOG | WIPQTY2_ED NULL on a single-row group → ORA-01400 [M]; PRODID NULL → ORA-01400 | ERROR, no END |
| STOCK | 66-72 | MAX(CUTOFF_DATE) from SCM_DNM_STOCK_SN, division 81/82, `CUTOFF_DATE+1 &gt; TRUNC-3 AND &lt;= TRUNC`, STOCK_TYPE INVENTORY/WIP; none → NULL | SKIP (**stock not arrived**) | Shift CUTOFF_DATE 10 days back on those rows (base table; large) | SSP_DNM_STOCK_C unchanged, TXN LOG_COUNT=1 |
| | 125-130 | SCM_MST_DIVISION VALID_YN='Y', ATTRIBUTE3 in 81/82/40; CUTOFF_DATE equal; ITEM_ID NOT NULL | SILENT-EXCLUDE | SCM_MST_DIVISION.VALID_YN='N' | That division's rows at the cutoff are **deleted** from STOCK_C (405) |
| | 169-176, 187 | Site backfill: VALID_YN='Y', LOCATION_CODE list, VMI_YN | SILENT | SSP_MST_LOCATION VALID_YN='N' | SCM_SITE_ID stays '-' |
| | 452 | WHEN OTHERS, no rollback | ERRLOG | PLANT_ID or STORAGE_ID NULL in view → ORA-01400 [M]; two SCM_MST_ITEM rows same key, different APPLIED_MODEL, with the target existing → ORA-30926 | ERROR, no END |
| TABLE_COMPRESS | 67, 127, 188, 249, 310 | MIN(PLAN_START_YYYYMMDD) &lt;= SYSDATE-91; empty table → NULL → skip | SKIP ×5 | Currently old data: needs none older than 91d. To run it instead, INSERT one row dated SYSDATE-95 | `_COM` unchanged |
| | 76, 86 | SCM_SYS_CALENDAR_M has no rows in range | SKIP | Delete or shift calendar rows | same |
| | 100, 161, 222, 283 | Division list (P block has none) | SILENT-EXCLUDE | Old row with another division | Never moved; MIN sticks and **blocks** later archiving for that table |
| | 380 | WHEN OTHERS | ERRLOG | Oldest PLAN_START='20261399'-style invalid date as MIN, e.g. '20201399' in SSP_ANL_SHIP_PLAN_40 → TO_DATE ORA-01843 at 65. Duplicate key in `_COM` if a PK exists (unverified) | ERROR, no END; earlier days already committed; later blocks not run |

### PR_SSP_INT_SYSTEMEXEC_RUNJOB / SYSTEMEXECLOG

| Line | Condition | Kind | Force (SSP_INT_SYSTEMEXE, JOBID) | Observe |
|---|---|---|---|---|
| 63 | USEYN='Y' | SKIP | USEYN='N' | No SYSTEMEXELOG row |
| 64-66 | EXECSTAT='N', or 'Y' and &gt; 30 min past NEXTEXECDTTM | SKIP (running) | EXECSTAT='Y', NEXTEXECDTTM=SYSDATE-10/1440. To force a rerun: SYSDATE-40/1440. EXECSTAT NULL, or 'Y' with NEXTEXECDTTM NULL: never runs | same |
| 67-69 | NEXTEXECDTTM &lt;= SYSDATE or NULL | SKIP (schedule) | NEXTEXECDTTM=SYSDATE+1 | same |
| 70-71 | JOBID LIKE P_JOBID||'%', SP_GROUP='SSP' | SKIP | SP_GROUP='X' | same. Prefix match: pass a full, non-prefix JOBID or other jobs run |
| 104 | 0 rows | SKIP | – | same |
| 126-129, 153 | O_ERRFLAG not 'N'/NULL → 'F' | ERROR flag | SP returning ERRFLAG='Y' | SYSTEMEXELOG EXECRSLTCODE='F', ERRMSG; **EXECSTAT stays 'Y'**, NEXTEXECDTTM not advanced (retries after 30 min) |
| 114, 123, 136 | No handler | RAISE (propagates) | SPNAME='NO_SUCH_SP' → PLS-00201/ORA-06550; SPNAME &gt;50 chars → ORA-06502 on FETCH (column 100 [M]) | Exception to caller, no log row; EXECSTAT='Y' uncommitted |
| LOG 26-55 | No handler | RAISE | JOBID NULL → ORA-01400 [M]; ERRMSG &gt;1000 chars → ORA-12899 [M] | Propagates |

The job SP must accept (JOBID IN, OUT, OUT). None of my other SPs has that signature. The live SSP_INT_SYSTEMEXE contents are unverified, and the mirror body of FN_GET_SSP_INT_JOBNEXTTIME is broken text (live unverified).

### PR_SSP_MST_WS_CALL_BATCH

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 157 / 689 | P_TYPE='IN' else (**any other value or NULL = OUT**) | branch guard | P_TYPE='XX', P_BATCH_ID NULL | 0 rows, TXN logged |
| 187-190 | `CHANGE_REQ_STATUS='D' AND VALID_YN='Y' AND CHANGE_TYPE&lt;&gt;'P' AND CREATION_DATE &lt;= today-2` | SKIP | CREATION_DATE=SYSDATE-1, or VALID_YN='N', or STATUS&lt;&gt;'D' | Request unchanged |
| 185-186 | INNER JOIN SSP_ANL_SHIP_CONFIRM | SILENT-EXCLUDE | CONFIRM_ID missing | Draft never cleaned |
| 211 / 219 | CHANGE_TYPE C restores, **N deletes SSP_ANL_SHIP_CONFIRM** | branch | – | ATTRIBUTE1='Batch_Deleted', VALID_YN='N' |
| 100-101 | `CHANGE_TYPE='C' AND ERP_STATUS&lt;&gt;'C'` | SKIP (IF only) | SSP_ANL_SHIP_CONFIRM.ERP_STATUS='C' | Request cancelled, no XIF or SSP_MST_WS_CALL row |
| 599-600 | `D.NEW_YN='N' AND NVL(ATTRIBUTE1,'N')='Y'` | SILENT-EXCLUDE | DE.NEW_YN='Y' only | SSP_MST_WS_CALL inserted, 0 XIF rows |
| 603-604 | JOIN SCM_MST_DIVISION (EE uses ORIGIN_FROM_DIVISION_ID) | SILENT-EXCLUDE | DE.ORIGIN_FROM_DIVISION_ID='ZZ' with DIVISION_ID='EE' | same |
| 112-116 | OUT: `BATCH_ID=P AND BACK_PROCESS_FLAG='N' AND WS_CALL_FLAG&lt;&gt;'N'` | SKIP (already done / not called) | BACK_PROCESS_FLAG='Y' or WS_CALL_FLAG='N' | No restore. **756-772 still set BACK_PROCESS_FLAG='Y' and TRANSFER_FLAG='Y'** for the batch |
| 710 | `WS_CALL_FLAG='E'` → restore to D | error handling | SSP_MST_WS_CALL.WS_CALL_FLAG='E', run OUT | CONFIRM.SHIPMENT_STATUS='D', REQ.VALID_YN='Y', ATTRIBUTE1='Batch_Deleted-ERROR'. The 'N' set at 742 is overwritten with 'Y' at 756 |
| 814 | WHEN OTHERS | ERRLOG | Unverified (XIF DDL unavailable). Candidate: second ELECTRODE_SHIP_FROM_TO row with the same SEG2/3/5 and ATTRIBUTE1 → duplicate rows → ORA-00001 only if the XIF table has a PK | ERROR, no END, rollback |

IN processes **all** eligible drafts, so back up whole sets. The ERP call itself happens outside (UI batch reads WS_CALL_FLAG='N'): block that batch while testing.

### PR_DM_SSP_SYNC

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 112-121, 125 | DM_SSP_SYNC_OPTION, SEGMENT1=P_DIVISION_ID, VALID_YN='Y' missing (NO_DATA_FOUND) or `V_SYNC_DAY_CNT &lt; 1` | SKIP + log | VALID_YN='N', or SEGMENT2='0' (PK) | No 'INVALID' row is written: START, then **LOG_TYPE='END', DESCRIPTION='LOOKUP 정보가 없습니다.'**; ROLLBACK 724 |
| 112 | Not NO_DATA_FOUND → outer handler | ERRLOG | SEGMENT2='ABC' (ORA-01722 or 06502), or a second valid row with a different SEGMENT3 (ORA-01422) | ERROR, no END |
| 199-212 | SITE_TYPE='SALES', QTY&lt;&gt;0, FCST_TYPE&lt;&gt;'-', SHIPMENT_STATUS='C', BIZ_TYPE='A', CHANGE_TYPE='C', DM_MST_ITEM_SINGLE_V FORECAST_INFO_BIZ_TYPE NOT NULL, BOD + route joins | SILENT-EXCLUDE | SSP_ANL_SHIP_CONFIRM.SHIPMENT_STATUS='D' (1 row) | Row missing in DM_PLN_MKT_FCST_CONFIRM |
| 244-251 | ERP_SSP_TYPE VALID_YN='Y'; EXFACTORY_STATUS not D90/D10 (NULL=D90); CONFIRM_ID LIKE 'C%'; ORDER_TYPE not ZKM/ZKN | SILENT-EXCLUDE | Lookup VALID_YN='N' | SHIP_RESULT_QTY NULL |
| 298-310 | MEASURE='RTF', QTY&lt;&gt;0, SO_QTY token count matches SO_NO | SILENT-EXCLUDE | SO_QTY NULL | SALES_RESULT_QTY NULL |
| 394-395 | ETA &gt;= this Monday, SALES_RESULT_QTY=0 | SILENT-EXCLUDE | – | Not in MKT_FCST |
| 434, 607 | ATTRIBUTE3 / ATTRIBUTE2 numeric regex | SILENT-EXCLUDE | ATTRIBUTE3='abc' | Reset skipped |
| 545-549 | Carry-over row removed if CONFIRM_ID is in GT_DS_SSP | SILENT-EXCLUDE | – | – |
| 698 | WHEN OTHERS | ERRLOG | One qualifying SSP_ANL_SHIP_CONFIRM row with ETA_DATE=NULL and YYYYMMDD in range → ETA ORA-01400 [M]; DM_PLN_MKT_FCST.ATTRIBUTE1='abc' with numeric ATTRIBUTE3, YYYYMMDD &gt;= Monday → CAST ORA-01722 at 424 | ERROR (SQL_ERR_* filled), no END, rollback |

If the lookup passes, it deletes and rebuilds the current month ±, so back up both DM tables for the division.

### PR_DM_TO_XIF_DM_SSPM_CELL_CAR_S

No guard and no WHERE: the whole SCM_MST_SITE_ITEM is appended each run.

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 74-76 | ATTRIBUTE8 numeric regex | null-out | ATTRIBUTE8='abc' | KWH_* NULL |
| 73 | CELL_PER_MODULE=0 or NULL → MODULE_CAR 0 | divide guard | CELL_PER_MODULE=0 | MODULE_CAR=0 |
| 98 | WHEN OTHERS | ERRLOG | ATTRIBUTE8='99999999999999999999' (20 digits) × CELL_PER_CAR → ORA-01438 only if KWH_* is NUMBER(20,10)-like (unverified) | ERROR **and END**; rollback |

No TXN log; LOG_COUNT always 0.

### PR_SSP_ANL_INVENTORY_RAW

| Line | Condition | Kind | Force | Observe |
|---|---|---|---|---|
| 75-89 | No `PLAN_TYPE='SP' AND CONFIRM_FLAG='Y'` row in SSP_PLAN_VERSION_V → NULLs (MAX, no NO_DATA_FOUND) | no-plan | P_DIVISION_ID='ZZ' → no F or O rows → nothing. Real division with CONFIRM_FLAG='N' in the view's base table (unverified) → F rows get PLAN_START NULL → ORA-01400 [M] | 'ZZ': target unchanged. Real division: ERROR, no END |
| 207, 219 | CUTOFF_DATE &gt; SYSDATE-5 | SILENT-EXCLUDE (stock not arrived) | Shift CUTOFF_DATE in the view base (unverified) | No 'F' rows. **Existing plan rows are still deleted (307)** |
| 217 | SCM_SITE_ID IS NOT NULL | SILENT-EXCLUDE | – | Row missing |
| 270-272 | SSP_ANL_OWMS_STOCK_C matching plan/type/seq | SILENT-EXCLUDE | Change SEQ on the C rows | No 'O' rows |
| 290-302 | LOT_ID_YEAR, LOT_ID_MONTH lookups VALID_YN='Y', year window, LOT_ID NOT NULL | SILENT-EXCLUDE | LOT_ID_MONTH row VALID_YN='N' | Lots of that month missing |
| 390 | PROD_DATE in SCM_SYS_CALENDAR_M | SILENT-EXCLUDE | Lot with day '99' (SSP_ANL_OWMS_STOCK_C.LOT_ID chars 6-7) | Lot missing |
| 427 | WHEN OTHERS | ERRLOG | FROM_SITE NULL on a current SSP_ANL_OWMS_STOCK_C row (if the column allows it, unverified) → ORA-01400 [M] | ERROR, no END, rollback |

## 3. Test-safety notes

- **The three OWMS_STOCK/REST and MES SPs share source tables.** Skipped runs still purge: OWMS_STOCK_R deletes interface rows older than 2 days.
- **Uncommitted endings:** FORMATION_POST_CELL and PACK_SHIP_PLAN_S_82 (success and error), SCS_SHIP_RSLT_SUM_R and the DNM_* SPs (error path). Issue ROLLBACK/COMMIT explicitly in the test session.
- **Empty-source wipe:** FORMATION_POST_CELL and FP_PLAN_FROZEN.
- **bj3.txt omits** all loop-entry 0-row skips, WHERE gates, WHEN OTHERS and the three flag-only outcomes listed above.