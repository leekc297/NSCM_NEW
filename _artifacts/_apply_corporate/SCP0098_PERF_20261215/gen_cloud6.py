# 클라우드 20 파일 생성: 앞 판(1458) 머리, 끝 틀 재사용 + AFTER3 → AFTER6 구간 패치
import io, difflib, re, os, shutil
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0098_PERF_20261215/'
OLD = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1458'
NEW = r'C:/Projects/NSCM/_artifacts/_deploy_packages/SCP0098_CLOUD_DB_MOD_20261215_1650'
a = io.open(D + 'PKG_SCP0098.BODY.AFTER3.sql', encoding='utf-8', newline='').read()
b = io.open(D + 'PKG_SCP0098.BODY.AFTER6.sql', encoding='utf-8', newline='').read()
al = a.splitlines(keepends=True); bl = b.splitlines(keepends=True)
sm = difflib.SequenceMatcher(None, al, bl, autojunk=False)
hunks = []
for g in sm.get_grouped_opcodes(3):
    i1, i2, j1, j2 = g[0][1], g[-1][2], g[0][3], g[-1][4]
    o = ''.join(al[i1:i2]); n = ''.join(bl[j1:j2])
    # 기준 문구가 1건이 될 때까지 앞뒤 줄을 늘림
    while a.count(o) != 1:
        i1 = max(0, i1 - 1); j1 = max(0, j1 - 1); i2 += 1; j2 += 1
        o = ''.join(al[i1:i2]); n = ''.join(bl[j1:j2])
    hunks.append((i1, i2, j1, j2, o, n))
# 시뮬레이션
t = a
for h in hunks:
    assert t.count(h[4]) == 1
    p = t.index(h[4]); t = t[:p] + h[5] + t[p + len(h[4]):]
assert t == b, 'simulation mismatch'
delta = len(b) - len(a)
M = {k: b.count(k) for k in ('[E20261215-SCP0098ITEMNM]', '[E20261215-SCP0098DAYJOIN]', '[E20261215-SCP0098PVKEY]', '[E20261215-SCP0098NOCALC]')}
print('hunks', len(hunks), 'delta', delta, M)
def q(s):
    for o, c in (('~', '~'), ('!', '!'), ('#', '#'), ('^', '^')):
        if (c + "'") not in s:
            return "q'" + o + s + c + "'"
    raise SystemExit('no quote')
def lit(var, s):
    # 한 리터럴 32K 제한 대비 2만 자씩
    out = ['    %s := NULL;' % var]
    for k in range(0, len(s), 20000):
        out.append('    %s := %s || %s;' % (var, var, q(s[k:k + 20000])))
    return '\n'.join(out)
old20 = io.open(OLD + '/A_DB/20_PKG_PKG_SCP0098.sql', encoding='utf-8', newline='').read()
head = old20[:old20.index('    v_new := v_src;\n')]
tail = old20[old20.index('    hunk(7);\n') + len('    hunk(7);\n'):]
# 머리 고침
hl = head.split('\n')
hl[0] = '-- 20_PKG_PKG_SCP0098 (2026-12-15 16:50 · 클라우드 원문 위 %d구간만 교체. 12-15 15:12 적용한 SCP0098_CLOUD_DB_MOD_20261215_1458 20_PKG_PKG_SCP0098 뒤에 실행' % len(hunks)
head = '\n'.join(hl)
head = head.replace("* 앞 변경 표시 [E20261215-SCP0098CAPAYMD] 1건이 있어야 진행함.", "* 앞 변경 표시 [E20261215-SCP0098NOCALC] 4건이 있어야 진행함.")
head = re.sub(r'FETCHED=2026-12-15 14:58:07', 'FETCHED=2026-12-15 16:38:24', head)
head = head.replace('SCP0098_CLOUD_DB_MOD_20261215_1458', 'SCP0098_CLOUD_DB_MOD_20261215_1650')
# 본문 패치 블록 주석 줄 교체
pb = head.index('/* PACKAGE BODY PKG_SCP0098')
pe = head.index('DECLARE', pb)
head = head[:pb] + ('/* PACKAGE BODY PKG_SCP0098 — 수정분만 패치 · 기준본 = 사내 12-15 14:57:24 적용본 _artifacts\\_apply_corporate\\SCP0098_PERF_20261215\\PKG_SCP0098.BODY.AFTER3.sql\n'
    ' * 변경 %d개 구간 · 변경 표시 [E20261215-SCP0098ITEMNM] 품목 이름 조인, [E20261215-SCP0098DAYJOIN] 라인 x 일 기준 표, [E20261215-SCP0098PVKEY] 피벗 번호 키\n'
    ' * 가드: [E20261215-SCP0098PVKEY] %d건이면 SKIP · [E20261215-SCP0098NOCALC] 4건이 아니거나 이번 변경 표시가 1건이라도 있으면 중단 · 구간 기준 문구가 1건이 아니면 중단 */\n') % (len(hunks), M['[E20261215-SCP0098PVKEY]']) + head[pe:]
# 기존 가드 블록(v_src 만든 뒤 ~ v_new := v_src 앞) 교체
g0 = head.index("    IF cnt(v_src, '[E20261215-SCP0098NOCALC]') = 4 THEN")
head = head[:g0] + (
"    IF cnt(v_src, '[E20261215-SCP0098PVKEY]') = %d THEN\n"
"        DBMS_OUTPUT.PUT_LINE('> SKIP  PACKAGE BODY PKG_SCP0098 — %d개 구간 이미 반영 · 원문 무변경');\n"
"        RETURN;\n"
"    END IF;\n"
"    IF cnt(v_src, '[E20261215-SCP0098NOCALC]') <> 4 OR cnt(v_src, '[E20261215-SCP0098PVKEY]') <> 0 OR cnt(v_src, '[E20261215-SCP0098DAYJOIN]') <> 0 OR cnt(v_src, '[E20261215-SCP0098ITEMNM]') <> 0 THEN\n"
"        RAISE_APPLICATION_ERROR(-20014, '중단 — PACKAGE BODY PKG_SCP0098 앞 변경 표시 [E20261215-SCP0098NOCALC] ' || cnt(v_src, '[E20261215-SCP0098NOCALC]') || '건(4 기대), 이번 변경 표시 PVKEY ' || cnt(v_src, '[E20261215-SCP0098PVKEY]') || ', DAYJOIN ' || cnt(v_src, '[E20261215-SCP0098DAYJOIN]') || ', ITEMNM ' || cnt(v_src, '[E20261215-SCP0098ITEMNM]') || '건(0 기대). 1458 판 20 파일 적용 여부 확인. 원문 무변경');\n"
"    END IF;\n") % (M['[E20261215-SCP0098PVKEY]'], len(hunks))
body = ['    v_new := v_src;\n']
for k, (i1, i2, j1, j2, o, n) in enumerate(hunks, 1):
    body.append('\n    -- 변경 %d: 기준본 L%d~%d → 사내 L%d~%d (삭제 %d줄 · 추가 %d줄)\n' % (k, i1 + 1, i2, j1 + 1, j2, i2 - i1, j2 - j1))
    body.append(lit('v_o', o) + '\n'); body.append(lit('v_n', n) + '\n'); body.append('    hunk(%d);\n' % k)
fin = ("    IF cnt(v_new, '[E20261215-SCP0098PVKEY]') <> {p} OR cnt(v_new, '[E20261215-SCP0098DAYJOIN]') <> {d} OR cnt(v_new, '[E20261215-SCP0098ITEMNM]') <> {i} OR DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src) <> {dl} THEN\n"
       "        RAISE_APPLICATION_ERROR(-20012, '중단 — PACKAGE BODY PKG_SCP0098 조립 뒤 변경 표시 PVKEY ' || cnt(v_new, '[E20261215-SCP0098PVKEY]') || '({p} 기대), DAYJOIN ' || cnt(v_new, '[E20261215-SCP0098DAYJOIN]') || '({d} 기대), ITEMNM ' || cnt(v_new, '[E20261215-SCP0098ITEMNM]') || '({i} 기대), 길이 차 ' || (DBMS_LOB.GETLENGTH(v_new) - DBMS_LOB.GETLENGTH(v_src)) || '({dl} 기대). 원문 무변경');\n"
       "    END IF;\n").format(p=M['[E20261215-SCP0098PVKEY]'], d=M['[E20261215-SCP0098DAYJOIN]'], i=M['[E20261215-SCP0098ITEMNM]'], dl=delta)
t0 = tail.index('    END IF;\n') + len('    END IF;\n')   # 앞 판 조립 뒤 확인 블록 버림
tail = fin + tail[t0:]
tail = tail.replace('패치 7개 구간 적용 가능(변경 표시 4건, 길이 차 274)', '패치 %d개 구간 적용 가능(길이 차 %d)' % (len(hunks), delta)).replace('패치 7개 구간 적용 ·', '패치 %d개 구간 적용 ·' % len(hunks))
out = head + ''.join(body) + tail
if not os.path.isdir(NEW):
    shutil.copytree(OLD, NEW)
io.open(NEW + '/A_DB/20_PKG_PKG_SCP0098.sql', 'w', encoding='utf-8', newline='').write(out)
print('written', len(out), [l for l in out.split('\n') if '7개' in l or '274' in l][:5])
