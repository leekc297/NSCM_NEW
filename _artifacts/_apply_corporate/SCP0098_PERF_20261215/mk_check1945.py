import io, re
P = r'C:/Projects/NSCM/Doc/PERF_점검/UI/SCP0098/'
s = io.open(P + 'UI_적용점검_SCP0098_20261215_1810.sql', encoding='utf-8', newline='').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
rep('-- UI_적용점검_SCP0098_20261215_1810 (클라우드 PKG_SCP0098 에 1354, 1458, 1650, 1715 판 중 어디까지 들어갔는지 확인)',
    '-- UI_적용점검_SCP0098_20261215_1945 (클라우드 PKG_SCP0098 에 1354, 1458, 1650, 1715, 1945 판 중 어디까지 들어갔는지 확인)')
s = s.replace('1810_RESULT.log', '1945_RESULT.log').replace('APPLY_STAGE_1810', 'APPLY_STAGE_1945')
rep('-- 사내 기준 = ZIOUI1 PKG_SCP0098 BODY LAST_DDL 2026-12-15 17:10:28 (1715 판까지 반영), 조회 2026-12-15 18:05',
    '-- 사내 기준 = ZIOUI1 PKG_SCP0098 BODY LAST_DDL 2026-12-15 19:37:52 (1945 판까지 반영), 조회 2026-12-15 19:45')
rep('    -- 변경 표시 8종 (줄 단위 건수)', '    -- 변경 표시 9종 (줄 단위 건수)')
rep('    -- 단계 5개 x 표시 8종 기대 건수 (사내 BEFORE, AFTER, AFTER3, AFTER6, AFTER7 원문에서 셈)', '    -- 단계 6개 x 표시 9종 기대 건수 (사내 BEFORE, AFTER, AFTER3, AFTER6, AFTER7, AFTER8 원문에서 셈)')
rep('    PROCEDURE SETV(P_I PLS_INTEGER, A1 NUMBER, A2 NUMBER, A3 NUMBER, A4 NUMBER, A5 NUMBER, A6 NUMBER, A7 NUMBER, A8 NUMBER) IS',
    '    PROCEDURE SETV(P_I PLS_INTEGER, A1 NUMBER, A2 NUMBER, A3 NUMBER, A4 NUMBER, A5 NUMBER, A6 NUMBER, A7 NUMBER, A8 NUMBER, A9 NUMBER) IS')
rep('        EXPV(P_I)(5) := A5; EXPV(P_I)(6) := A6; EXPV(P_I)(7) := A7; EXPV(P_I)(8) := A8;',
    '        EXPV(P_I)(5) := A5; EXPV(P_I)(6) := A6; EXPV(P_I)(7) := A7; EXPV(P_I)(8) := A8; EXPV(P_I)(9) := A9;')
rep("    MK(7) := '[E20261215-SCP0098NOYM]';    MK(8) := '[E20261215-SCP0098DS2]';",
    "    MK(7) := '[E20261215-SCP0098NOYM]';    MK(8) := '[E20261215-SCP0098DS2]';   MK(9) := '[E20261215-SCP0098KMLD]';")
for a, b in (('SETV(1, 0,0,0,0,0,0,0,0)', 'SETV(1, 0,0,0,0,0,0,0,0,0)'), ('SETV(2, 1,0,0,0,0,0,0,0)', 'SETV(2, 1,0,0,0,0,0,0,0,0)'),
             ('SETV(3, 1,4,0,0,0,0,0,0)', 'SETV(3, 1,4,0,0,0,0,0,0,0)'), ('SETV(4, 1,4,2,3,2,0,0,0)', 'SETV(4, 1,4,2,3,2,0,0,0,0)'),
             ('SETV(5, 1,4,1,2,2,3,2,1)', 'SETV(5, 1,4,1,2,2,3,2,1,0)')):
    rep(a, b)
rep("LENV(5) := 172778; YMV(5) := 1; DSV(5) := 1;\n",
    "LENV(5) := 172778; YMV(5) := 1; DSV(5) := 1;\n    STG(6) := '5 1945 판(일 칸 = 월 값 x 일 곱할 값)';   SETV(6, 1,3,1,1,2,1,2,1,7); LENV(6) := 174091; YMV(6) := 1; DSV(6) := 1;\n")
rep("    NXT(1) := '1354 V2 → 1458 → 1650 → 1715 판 20 파일 차례로 실행';\n    NXT(2) := '1458 → 1650 → 1715 판 20 파일 차례로 실행';\n    NXT(3) := '1650 → 1715 판 20 파일 차례로 실행';\n    NXT(4) := '1715 판 20 파일 실행';\n    NXT(5) := '추가 실행 없음';",
    "    NXT(1) := '1354 V2 → 1458 → 1650 → 1715 → 1945 판 20 파일 차례로 실행';\n    NXT(2) := '1458 → 1650 → 1715 → 1945 판 20 파일 차례로 실행';\n    NXT(3) := '1650 → 1715 → 1945 판 20 파일 차례로 실행';\n    NXT(4) := '1945 판 20 파일 실행';\n    NXT(5) := '1945 판 20 파일 실행';\n    NXT(6) := '추가 실행 없음';")
rep("    FOR I IN 1 .. 8 LOOP\n        CUR(I) := CNT_LINE(MK(I));\n        W('VQ|R3|' || MK(I) || '|' || CUR(I) || '건|1715 판 기대 ' || EXPV(5)(I) || '건');",
    "    FOR I IN 1 .. 9 LOOP\n        CUR(I) := CNT_LINE(MK(I));\n        W('VQ|R3|' || MK(I) || '|' || CUR(I) || '건|1945 판 기대 ' || EXPV(6)(I) || '건');")
s = s.replace("1715 판 기대 1건(LINE 프로시저 1곳만 남음)", "1715, 1945 판 기대 1건(LINE 프로시저 1곳만 남음)").replace("'건|1715 판 기대 1건');\n    W('VQ|R3|본문", "'건|1715, 1945 판 기대 1건');\n    W('VQ|R3|본문")
rep("사내 1715 판 172778자 3197줄(", "사내 1945 판 174091자 3196줄(")
rep("    FOR S IN 1 .. 5 LOOP\n        OK := TRUE;\n        FOR I IN 1 .. 8 LOOP", "    FOR S IN 1 .. 6 LOOP\n        OK := TRUE;\n        FOR I IN 1 .. 9 LOOP")
rep("        FOR S IN 1 .. 5 LOOP\n            V_TMP := NULL;\n            FOR I IN 1 .. 8 LOOP", "        FOR S IN 1 .. 6 LOOP\n            V_TMP := NULL;\n            FOR I IN 1 .. 9 LOOP")
# R5 임시 표 구조 블록 제거(1815 v2 로 따로 확인), 대신 R8 원장 PK
a = s.index('    -- R5 임시 표 구조'); b = s.index('    -- R6 백업 표')
s = s[:a] + ("    -- R5 원장 SCP_MST_CAPA PK (1945 판 일 칸 계산 전제: 품목 x 월 1행)\n"
 "    SELECT LISTAGG(CC.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY CC.POSITION) INTO V_TMP\n"
 "      FROM ALL_CONSTRAINTS C JOIN ALL_CONS_COLUMNS CC ON CC.OWNER = C.OWNER AND CC.CONSTRAINT_NAME = C.CONSTRAINT_NAME\n"
 "     WHERE C.OWNER = 'SCM_MGR' AND C.TABLE_NAME = 'SCP_MST_CAPA' AND C.CONSTRAINT_TYPE = 'P';\n"
 "    W('VQ|R5|SCP_MST_CAPA PK|' || NVL(V_TMP, '없음') || '|기대 DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM');\n"
 "    IF NVL(V_TMP, '-') <> 'DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM' THEN N_BAD := N_BAD + 1; END IF;\n\n") + s[b:]
a = s.index('    -- R7 1715 판'); b = s.index("    W('VQ|END|")
s = s[:a] + ("    -- R7 대표 문구(표시가 맞아도 본문이 바뀌었는지 한 번 더 확인)\n"
 "    W('VQ|R7|곱할 값 계산 줄(A.FACTOR)|' || CNT_LINE('* A.FACTOR') || '건|1715 판 1건, 1945 판 0건');\n"
 "    W('VQ|R7|품목 라인 배정 존재 확인(NO_UNNEST)|' || CNT_LINE('/*+ NO_UNNEST */') || '건|1715, 1945 판 1건');\n"
 "    W('VQ|R7|일 칸 곱(KM.M_)|' || CNT_LINE('KM.M_') || '건|1945 판 1건, 그 전 0건');\n"
 "    W('VQ|R7|라인 x 일 곱할 값 피벗(PIVOT ( MAX(FACTOR))|' || CNT_LINE('PIVOT ( MAX(FACTOR)') || '건|1945 판 1건, 그 전 0건');\n"
 "    W('VQ|R7|V_CALC_D 줄|' || CNT_LINE('V_CALC_D') || '건|1945 판 3건, 그 전 0건');\n\n") + s[b:]
s = s.replace("'VQ|END|이상 ' || N_BAD || '건|점검 7개'", "'VQ|END|이상 ' || N_BAD || '건|점검 R1~R7'")
io.open(P + 'UI_적용점검_SCP0098_20261215_1945.sql', 'w', encoding='utf-8', newline='').write(s)
print(len(s))
