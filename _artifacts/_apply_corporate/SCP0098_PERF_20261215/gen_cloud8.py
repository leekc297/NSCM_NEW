# 클라우드 20 파일 생성(1945 판): 1715 판 20 파일 머리, 끝 틀 재사용 + AFTER7 → AFTER8 구간 패치
import io, difflib, re, os, shutil
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0098_PERF_20261215/'
OLD = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1715'
NEW = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1945'
a = io.open(D + 'PKG_SCP0098.BODY.AFTER7.sql', encoding='utf-8', newline='').read()
b = io.open(D + 'PKG_SCP0098.BODY.AFTER8.sql', encoding='utf-8', newline='').read()
al = a.splitlines(keepends=True); bl = b.splitlines(keepends=True)
sm = difflib.SequenceMatcher(None, al, bl, autojunk=False)
hunks = []
for g in sm.get_grouped_opcodes(3):
    i1, i2, j1, j2 = g[0][1], g[-1][2], g[0][3], g[-1][4]
    o = ''.join(al[i1:i2]); n = ''.join(bl[j1:j2])
    while a.count(o) != 1:
        i1 = max(0, i1 - 1); j1 = max(0, j1 - 1); i2 += 1; j2 += 1
        o = ''.join(al[i1:i2]); n = ''.join(bl[j1:j2])
    hunks.append((i1, i2, j1, j2, o, n))
t = a
for h in hunks:
    assert t.count(h[4]) == 1
    p = t.index(h[4]); t = t[:p] + h[5] + t[p + len(h[4]):]
assert t == b, 'simulation mismatch'
delta = len(b) - len(a)
KM = '[E20261215-SCP0098KMLD]'; FA = '[E20261215-SCP0098FACTOR]'
nk, fa_a, fa_b = b.count(KM), a.count(FA), b.count(FA)
print('hunks', len(hunks), 'delta', delta, 'KMLD', nk, 'FACTOR', fa_a, '->', fa_b)
def q(s):
    for o, c in (('~', '~'), ('!', '!'), ('#', '#'), ('^', '^')):
        if (c + "'") not in s:
            return "q'" + o + s + c + "'"
    raise SystemExit('no quote')
def lit(var, s):
    out = ['    %s := NULL;' % var]
    for k in range(0, len(s), 20000):
        out.append('    %s := %s || %s;' % (var, var, q(s[k:k + 20000])))
    return '\n'.join(out)
old20 = io.open(OLD + '/A_DB/20_PKG_PKG_SCP0098.sql', encoding='utf-8', newline='').read()
g0 = old20.index("    IF cnt(v_src, '[E20261215-SCP0098FACTOR]') = 3 THEN")
head = old20[:g0]
last = old20.rindex('    hunk(')
tail = old20[old20.index('\n', last) + 1:]
tail = tail[tail.index('    END IF;\n') + len('    END IF;\n'):]   # 1715 판 조립 뒤 확인 버림
hl = head.split('\n')
hl[0] = '-- 20_PKG_PKG_SCP0098 (2026-12-15 19:45 · 클라우드 원문 위 %d구간만 교체. 12-15 17:53 적용한 SCP0098_CLOUD_DB_MOD_20261215_1715 20_PKG_PKG_SCP0098 뒤에 실행' % len(hunks)
head = '\n'.join(hl)
head = head.replace("* 앞 변경 표시 [E20261215-SCP0098PVKEY] 2건이 있어야 진행함.", "* 앞 변경 표시 [E20261215-SCP0098FACTOR] 3건이 있어야 진행함.")
head = head.replace('FETCHED=2026-12-15 17:10:28', 'FETCHED=2026-12-15 19:37:52')
head = head.replace('SCP0098_CLOUD_DB_MOD_20261215_1715 · 생성', 'SCP0098_CLOUD_DB_MOD_20261215_1945 · 생성').replace('· 2026-12-15 17:15\n', '· 2026-12-15 19:45\n')
pb = head.index('/* PACKAGE BODY PKG_SCP0098'); pe = head.index('DECLARE', pb)
head = head[:pb] + ('/* PACKAGE BODY PKG_SCP0098 — 수정분만 패치 · 기준본 = 사내 12-15 17:10:28 적용본 _artifacts\\_apply_corporate\\SCP0098_PERF_20261215\\PKG_SCP0098.BODY.AFTER7.sql\n'
    ' * 변경 %d개 구간 · 변경 표시 [E20261215-SCP0098KMLD] 결과 일 칸 = 품목 x 월 값(KM) x 라인 x 일 곱할 값(LD), 품목 x 일 769,032행 피벗 없앰\n'
    ' * 가드: [E20261215-SCP0098KMLD] %d건이면 SKIP · [E20261215-SCP0098FACTOR] %d건이 아니거나 KMLD 가 1건이라도 있으면 중단 · SCP_MST_CAPA PK 7칸이 아니면 중단 · 구간 기준 문구가 1건이 아니면 중단 */\n') % (len(hunks), nk, fa_a) + head[pe:]
guard = ("    IF cnt(v_src, '{km}') = {nk} THEN\n"
"        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0098 — {nh}개 구간 이미 반영 · 원문 무변경');\n"
"        RETURN;\n"
"    END IF;\n"
"    IF cnt(v_src, '{fa}') <> {fa_a} OR cnt(v_src, '{km}') <> 0 THEN\n"
"        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0098 앞 변경 표시 [E20261215-SCP0098FACTOR] ' || cnt(v_src, '{fa}') || '건({fa_a} 기대), 이번 변경 표시 KMLD ' || cnt(v_src, '{km}') || '건(0 기대). 1715 판 20 파일 적용 여부 확인. 원문 무변경');\n"
"    END IF;\n"
"    DECLARE\n"
"        g_pk VARCHAR2(4000);\n"
"    BEGIN   /* 일 칸 = 월 값 x 일 곱할 값 계산은 GT_SCP0098_MEAS_CAPA 품목 x 월 1행 전제. 원장 SCP_MST_CAPA PK 가 7칸이어야 함 */\n"
"        SELECT LISTAGG(CC.COLUMN_NAME, ',') WITHIN GROUP (ORDER BY CC.POSITION) INTO g_pk\n"
"          FROM ALL_CONSTRAINTS C\n"
"          JOIN ALL_CONS_COLUMNS CC ON CC.OWNER = C.OWNER AND CC.CONSTRAINT_NAME = C.CONSTRAINT_NAME\n"
"         WHERE C.OWNER = 'SCM_MGR' AND C.TABLE_NAME = 'SCP_MST_CAPA' AND C.CONSTRAINT_TYPE = 'P';\n"
"        IF NVL(g_pk, '-') <> 'DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM' THEN\n"
"            RAISE_APPLICATION_ERROR(-20015, '중단 — SCM_MGR.SCP_MST_CAPA PK ' || NVL(g_pk, '없음') || ' (DIVISION_ID,PLANT_ID,FACTORY_ID,OPERATION_ID,LINE_ID,ITEM_ID,YYYYMM 기대). 원문 무변경');\n"
"        END IF;\n"
"    END;\n").format(km=KM, nk=nk, nh=len(hunks), fa=FA, fa_a=fa_a)
body = ['    v_new := v_src;\n']
for k, (i1, i2, j1, j2, o, n) in enumerate(hunks, 1):
    body.append('\n    -- 변경 %d: 기준본 L%d~%d → 사내 L%d~%d (삭제 %d줄 · 추가 %d줄)\n' % (k, i1 + 1, i2, j1 + 1, j2, i2 - i1, j2 - j1))
    body.append(lit('v_o', o) + '\n'); body.append(lit('v_n', n) + '\n'); body.append('    hunk(%d);\n' % k)
fin = ("    IF cnt(v_new, '{km}') <> {nk} OR cnt(v_new, '{fa}') <> {fb} OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> {dl} THEN\n"
       "        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0098 조립 뒤 변경 표시 KMLD ' || cnt(v_new, '{km}') || '({nk} 기대), FACTOR ' || cnt(v_new, '{fa}') || '({fb} 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '({dl} 기대). 원문 무변경');\n"
       "    END IF;\n").format(km=KM, nk=nk, fa=FA, fb=fa_b, dl=delta)
tail = re.sub(r'패치 \d+개 구간 적용 가능\(길이 차 -?\d+\)', '패치 %d개 구간 적용 가능(길이 차 %d)' % (len(hunks), delta), tail)
tail = re.sub(r'패치 \d+개 구간 적용 ·', '패치 %d개 구간 적용 ·' % len(hunks), tail)
out = head + guard + ''.join(body) + fin + tail
if not os.path.isdir(NEW):
    shutil.copytree(OLD, NEW)
io.open(NEW + '/A_DB/20_PKG_PKG_SCP0098.sql', 'w', encoding='utf-8', newline='').write(out)
for f in ('A_DB/00_PRECHECK_CLOUD.sql', 'A_DB/05_BACKUP_CLOUD.sql', 'A_DB/40_GRANT_SCP0098.sql', 'A_DB/90_VERIFY.sql', 'A_DB/99_ROLLBACK.sql'):
    p = NEW + '/' + f; s = io.open(p, encoding='utf-8', newline='').read()
    s = s.replace('202612151715', '202612151945').replace('SCP0098_CLOUD_DB_MOD_20261215_1715', 'SCP0098_CLOUD_DB_MOD_20261215_1945').replace('FETCHED=2026-12-15 17:10:28', 'FETCHED=2026-12-15 19:37:52')
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('written', len(out))
