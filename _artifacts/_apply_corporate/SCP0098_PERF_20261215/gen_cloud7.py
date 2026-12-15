# 클라우드 20 파일 생성(1715 판): 1650 판 20 파일 머리, 끝 틀 재사용 + AFTER6 → AFTER7 구간 패치
import io, difflib, re, os, shutil
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0098_PERF_20261215/'
OLD = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1650'
NEW = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1715'
a = io.open(D + 'PKG_SCP0098.BODY.AFTER6.sql', encoding='utf-8', newline='').read()
b = io.open(D + 'PKG_SCP0098.BODY.AFTER7.sql', encoding='utf-8', newline='').read()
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
K = ['[E20261215-SCP0098FACTOR]', '[E20261215-SCP0098NOYM]', '[E20261215-SCP0098DS2]']
M = {k: b.count(k) for k in K}
print('hunks', len(hunks), 'delta', delta, M, 'PVKEY', b.count('[E20261215-SCP0098PVKEY]'))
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
g0 = old20.index("    IF cnt(v_src, '[E20261215-SCP0098PVKEY]') = 2 THEN")
head = old20[:g0]
last = old20.rindex('    hunk(')
tail = old20[old20.index('\n', last) + 1:]
tail = tail[tail.index('    END IF;\n') + len('    END IF;\n'):]   # 1650 판 조립 뒤 확인 버림
hl = head.split('\n')
hl[0] = '-- 20_PKG_PKG_SCP0098 (2026-12-15 17:15 · 클라우드 원문 위 %d구간만 교체. 12-15 16:45 적용한 SCP0098_CLOUD_DB_MOD_20261215_1650 20_PKG_PKG_SCP0098 뒤에 실행' % len(hunks)
head = '\n'.join(hl)
head = head.replace("* 앞 변경 표시 [E20261215-SCP0098NOCALC] 4건이 있어야 진행함.", "* 앞 변경 표시 [E20261215-SCP0098PVKEY] 2건이 있어야 진행함.")
head = head.replace('FETCHED=2026-12-15 16:38:24', 'FETCHED=2026-12-15 17:10:28')
head = head.replace('SCP0098_CLOUD_DB_MOD_20261215_1650 · 생성', 'SCP0098_CLOUD_DB_MOD_20261215_1715 · 생성').replace('· 2026-12-15 16:50\n', '· 2026-12-15 17:15\n')
pb = head.index('/* PACKAGE BODY PKG_SCP0098'); pe = head.index('DECLARE', pb)
head = head[:pb] + ('/* PACKAGE BODY PKG_SCP0098 — 수정분만 패치 · 기준본 = 사내 12-15 16:38:24 적용본 _artifacts\\_apply_corporate\\SCP0098_PERF_20261215\\PKG_SCP0098.BODY.AFTER6.sql\n'
    ' * 변경 %d개 구간 · 변경 표시 [E20261215-SCP0098FACTOR] 곱할 값 라인 x 일 1번 계산, [E20261215-SCP0098NOYM] 품목 월별 목록 쓰기 없앰, [E20261215-SCP0098DS2] 품목 기준 INSERT 표본 추정\n'
    ' * 가드: [E20261215-SCP0098FACTOR] %d건이면 SKIP · [E20261215-SCP0098PVKEY] 2건이 아니거나 이번 변경 표시가 1건이라도 있으면 중단 · 구간 기준 문구가 1건이 아니면 중단 */\n') % (len(hunks), M[K[0]]) + head[pe:]
guard = ("    IF cnt(v_src, '%s') = %d THEN\n"
"        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0098 — %d개 구간 이미 반영 · 원문 무변경');\n"
"        RETURN;\n"
"    END IF;\n"
"    IF cnt(v_src, '[E20261215-SCP0098PVKEY]') <> 2 OR cnt(v_src, '%s') <> 0 OR cnt(v_src, '%s') <> 0 OR cnt(v_src, '%s') <> 0 THEN\n"
"        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0098 앞 변경 표시 [E20261215-SCP0098PVKEY] ' || cnt(v_src, '[E20261215-SCP0098PVKEY]') || '건(2 기대), 이번 변경 표시 FACTOR ' || cnt(v_src, '%s') || ', NOYM ' || cnt(v_src, '%s') || ', DS2 ' || cnt(v_src, '%s') || '건(0 기대). 1650 판 20 파일 적용 여부 확인. 원문 무변경');\n"
"    END IF;\n") % (K[0], M[K[0]], len(hunks), K[0], K[1], K[2], K[0], K[1], K[2])
body = ['    v_new := v_src;\n']
for k, (i1, i2, j1, j2, o, n) in enumerate(hunks, 1):
    body.append('\n    -- 변경 %d: 기준본 L%d~%d → 사내 L%d~%d (삭제 %d줄 · 추가 %d줄)\n' % (k, i1 + 1, i2, j1 + 1, j2, i2 - i1, j2 - j1))
    body.append(lit('v_o', o) + '\n'); body.append(lit('v_n', n) + '\n'); body.append('    hunk(%d);\n' % k)
fin = ("    IF cnt(v_new, '{a}') <> {x} OR cnt(v_new, '{b}') <> {y} OR cnt(v_new, '{c}') <> {z} OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> {dl} THEN\n"
       "        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0098 조립 뒤 변경 표시 FACTOR ' || cnt(v_new, '{a}') || '({x} 기대), NOYM ' || cnt(v_new, '{b}') || '({y} 기대), DS2 ' || cnt(v_new, '{c}') || '({z} 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '({dl} 기대). 원문 무변경');\n"
       "    END IF;\n").format(a=K[0], b=K[1], c=K[2], x=M[K[0]], y=M[K[1]], z=M[K[2]], dl=delta)
tail = re.sub(r'패치 \d+개 구간 적용 가능\(길이 차 -?\d+\)', '패치 %d개 구간 적용 가능(길이 차 %d)' % (len(hunks), delta), tail)
tail = re.sub(r'패치 \d+개 구간 적용 ·', '패치 %d개 구간 적용 ·' % len(hunks), tail)
out = head + guard + ''.join(body) + fin + tail
if not os.path.isdir(NEW):
    shutil.copytree(OLD, NEW)
io.open(NEW + '/A_DB/20_PKG_PKG_SCP0098.sql', 'w', encoding='utf-8', newline='').write(out)
for f in ('00_README.md', 'A_DB/00_PRECHECK_CLOUD.sql', 'A_DB/05_BACKUP_CLOUD.sql', 'A_DB/40_GRANT_SCP0098.sql', 'A_DB/90_VERIFY.sql', 'A_DB/99_ROLLBACK.sql'):
    p = NEW + '/' + f; s = io.open(p, encoding='utf-8', newline='').read()
    s = s.replace('202612151650', '202612151715').replace('SCP0098_CLOUD_DB_MOD_20261215_1650', 'SCP0098_CLOUD_DB_MOD_20261215_1715').replace('FETCHED=2026-12-15 16:38:24', 'FETCHED=2026-12-15 17:10:28')
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('written', len(out))
