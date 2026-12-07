# SAMWON samwon_*.json 건수 대조 (P7, 2026-12-05)

- 근거: `Doc/vm_multi_project/p0/samwon_tool_review.md` 145행 "새 파서 결과와 화면 941, DW 2,352, 함수 349, SQL 4,213 행 대조"
- 새 파서: 팩 `tools/packs/asis-lang/powerbuilder/parser`(pbscript.js, srd.js, sql.js). `crosscheck_pb.py` 의 `collect`, `run_a` 로 실행
- 기존 JSON: `C:\Projects\SAMWON_PartnerERP\docs\samwon_*.json` 5종(func_spec, screen_list, dw_table_map, function_list, sql_inventory). 읽기만 함
- 원본: `C:\Projects\SAMWON_PartnerERP\asis_source` 3,864파일(srd 2,352, srw 941, srf 349, sru 139, srs 64, srm 11, srp 6, sra 1, srj 1), zip 1개 제외
- 실측: 2026-12-05 12:20:44~12:21:07, 해석 3,864파일 6.8초, 해석 오류 0건
- 대조 스크립트: `%TEMP%\cc_samwon\count_compare.py`(저장소 밖), 결과 `%TEMP%\cc_samwon\result.json`

## 1. 건수 대조 결과

| 항목 | 기존 JSON | 새 파서 | 차이 | 결과 |
|---|---:|---:|---:|---|
| 화면(func_spec 행) | 941 | srw 941 | 0 | 일치. 화면파일 이름 집합 차이 0건 |
| 화면(screen_list 행) | 941 | srw 941 | 0 | 일치. 화면파일 이름 집합 차이 0건 |
| DW(dw_table_map 행) | 2,352 | srd 2,352 | 0 | 일치. DataWindow명 집합 차이 0건 |
| DW SQL종류 | SQL 1,600, 없음 723, SP 25, PBSELECT 4 | SQL 1,600, 없음 723, SP 25, PBSELECT 4 | 0 | 일치. DW 별 종류 차이 0건 |
| 함수(function_list 행) | 349 | srf 349 | 0 | 일치. 함수명 집합 차이 0건 |
| SQL(sql_inventory 행) | 4,213 | 4,198 | 15 | 차이 15건. 원인 2절 |
| SP 호출 곳 | 43 | 43 | 0 | 건수 일치. 이름 차이 3절 |
| SP 이름 종 수 | 12 | 28 | 16 | 한글 SP 이름 잘림. 원인 3절 |

- 새 파서 SQL 4,198 = sql_inventory 와 같은 종류(SELECT, INSERT, UPDATE, DELETE, SP)만 센 값. 새 파서는 COMMIT 560, ROLLBACK 291, DISCONNECT 47, FETCH 32, CLOSE 31, CONNECT 21, EXEC 18, CURSOR 15, OPEN 15, DYNAMIC 1 도 행으로 내고, 전 종류 합은 5,229임

## 2. SQL 차이 15건

| 유형 | 종류 | 기존 JSON | 새 파서 | 차이 |
|---|---|---:|---:|---:|
| datawindow | SELECT | 1,604 | 1,604 | 0 |
| datawindow | SP | 25 | 25 | 0 |
| window | SELECT | 1,243 | 1,231 | 12 |
| window | INSERT | 332 | 332 | 0 |
| window | UPDATE | 450 | 450 | 0 |
| window | DELETE | 192 | 192 | 0 |
| window | SP | 17 | 17 | 0 |
| function | SELECT | 263 | 260 | 3 |
| function | INSERT | 38 | 38 | 0 |
| function | UPDATE | 33 | 33 | 0 |
| function | DELETE | 4 | 4 | 0 |
| userobject | SELECT, INSERT, UPDATE, SP | 6, 1, 1, 1 | 6, 1, 1, 1 | 0 |
| menu | SELECT | 2 | 2 | 0 |
| application | UPDATE | 1 | 1 | 0 |

- 원인: 커서 선언(`DECLARE ... CURSOR FOR SELECT`)을 기존 도구는 SELECT 로, 새 파서는 CURSOR 로 분류함
- 기존 도구 `scripts/pb-analysis/lib/pbscript.js` 126행: `if (/^select\b/i.test(sel)) a.sql.push({ kind: 'SELECT', tables: extractTables(sel), text: st.text });`
- 새 파서 `tools/packs/asis-lang/powerbuilder/parser/sql.js` 161행: `[new RegExp('^declare\\s+' + ID + '+\\s+(?:dynamic\\s+)?cursor\\s+for(?!' + ID + ')', 'iu'), 'CURSOR'],`
- sql_inventory 에서 종류 SELECT 이고 SQL 이 `DECLARE` 로 시작하는 행 15건(window 12, function 3). 새 파서 CURSOR 행 15건(window 12, function 3)과 오브젝트, 문장 앞부분 일치
- 15건 위치(새 파서 줄 번호): f_create_last_menu_view.srf 39, f_data_backup.srf 36·104, w_cm_master_215.srw 25, w_hr_master_115.srw 24, w_pr_input_027_new.srw 356, w_pr_input_027_new_org.srw 289, w_pr_input_290.srw 94, w_pr_input_467.srw 355, w_pr_input_490.srw 240, w_pr_input_490_bak.srw 180, w_pr_plan_070.srw 92, w_pr_plan_140.srw 417, w_sa_stock_020.srw 486·777
- 예: w_cm_master_215.srw 25행 `DECLARE dc_select CURSOR FOR`
- 새 파서 CURSOR 15건을 SELECT 로 더하면 4,198 + 15 = 4,213 으로 sql_inventory 와 일치함

## 3. SP 이름 차이

- 원인: 기존 도구 `lib/sql.js` 69행 `const m = /\b(?:exec(?:ute)?|procedure\s+for)\s+([\w.\[\]"]+)/i.exec(text);`. `\w` 가 한글을 받지 않아 첫 한글 앞에서 이름이 끊김
- 새 파서 `parser/sql.js` 10행 `const NAME = '[\\p{L}\\p{N}_$#.\\[\\]"]+';`, 118행 RE_SP 에 `iu` 플래그. 한글 이름 전체를 읽음
- 한글이 든 SP 호출 곳: 새 파서 24곳 20종(DW 22곳, 스크립트 2곳)
- 기존 JSON 의 잘린 이름 4종 24곳: `SP_PR_CREATE_PLAN_` 20, `SP_PU_` 2, `SP_PR_CREATE_PROC_PLAN_NEW_` 1, `SP_PR_CREATE_PLAN_AGV` 1
- samwon_tool_review.md 4절은 잘린 이름을 끝이 `_` 인 3종으로 적음. `SP_PR_CREATE_PLAN_AGV` 는 끝이 `V` 라 그 3종에서 빠졌음. 이번 대조로 4종 확인함
- 양쪽 같은 이름 8종: SP_DW_PR_INPUT_270_T3_1, SP_HR_MEMBER_DELETE, SP_MONITORING_1, SP_PR_CREATE_PROC_PLAN, SP_PR_CREATE_PROC_PLAN_GONGJUNG, SP_PR_CREATE_PROC_PLAN_STS5, SP_PU_READY_MAT1, SP_RECOMPILE_INVALID_OBJECT
- 종 수: 기존 12 = 같은 이름 8 + 잘린 이름 4. 새 파서 28 = 같은 이름 8 + 한글 이름 20

| 기존 JSON 잘린 이름 | 곳 | 새 파서 이름(곳) |
|---|---:|---|
| SP_PR_CREATE_PLAN_ | 20 | 파트별_생산계획계산(w_pr_input_420.srw 414행), 파트별_생산계획계산_NEW, 파트별_생산계획계산_NEW_231102, 파트별_생산계획계산_NEW2_오전오후, 파트별_생산계획계산_파트그룹_250114, 파트별_생산계획계산_가공생산진척관리_230315, 파트별_생산계획계산_생산준비등록_NEW_250201(2), 파트별_생산계획계산_생산준비등록_품목구분별_250201, 파트별_생산계획계산_생산준비등록_상세, 파트별_생산계획계산_세트출하실적, 가공공정_파트별_생산계획계산_211117, 가공공정_파트별_생산계획계산_211210(2), 공정별_생산계획계산_211222, 공정별_생산계획계산_220112(3), 공정별_생산계획계산_220114, 자재창고_이동계획_250203. 앞에 SP_PR_CREATE_PLAN_ 붙음 |
| SP_PR_CREATE_PLAN_AGV | 1 | SP_PR_CREATE_PLAN_AGV이동계획_NEW_210928(dw_pr_input_530_t1.srd) |
| SP_PU_ | 2 | SP_PU_자재입고현황_250603(dw_pr_input_010_part_t1.srd), SP_PU_소싱자재입고현황(dw_sourcing_input_010_part_t1.srd) |
| SP_PR_CREATE_PROC_PLAN_NEW_ | 1 | SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만(w_pr_master_270.srw 208행) |

- 원본 인용: w_pr_master_270.srw 208행 `DECLARE PROC1 PROCEDURE FOR SP_PR_CREATE_PROC_PLAN_NEW_제조5팀만;`

## 4. 대조하지 않은 것

- sql_inventory 의 테이블, 위치 열 값 대조 안 함. 건수 대조 범위 밖
- dw_columns 72,351행, export_truncated 434행, module_summary 72행 대조 안 함. 145행 대조 목록에 없음
- 기존 도구 재실행 안 함. 저장소에 있는 JSON 판 그대로 읽음
