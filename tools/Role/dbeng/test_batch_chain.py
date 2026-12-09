# -*- coding: utf-8 -*-
"""batch_chain.py 시험
  python tools/Role/dbeng/test_batch_chain.py        픽스처 2개(중첩 호출, IF 분기) 정적 시험
  python tools/Role/dbeng/test_batch_chain.py --db   + 사내 ZIOUI1 PR_SCP_ENG_CONTROL 원문 대조(조회만)
기대 줄 번호는 픽스처 원문에서 문구로 찾아 씀(손으로 적은 줄 번호 없음)
"""
import sys, os, re, shutil, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import batch_chain as bc

FAIL = []


def chk(name, cond, detail=''):
    print('[%s] %s%s' % ('PASS' if cond else 'FAIL', name, (' · ' + str(detail)) if detail else ''))
    if not cond:
        FAIL.append(name)


def ln_of(path, needle, nth=1):
    hit = 0
    for i, tx in enumerate(open(path, encoding='utf-8').read().split('\n'), 1):
        s = tx.strip()
        if s.startswith(needle):
            hit += 1
            if hit == nth:
                return i
    raise AssertionError('%s 에 %s 없음' % (path, needle))


def run_fixture(name, entry, grep):
    d = tempfile.mkdtemp(prefix='bchain_')
    src = os.path.join(d, 'src')
    os.makedirs(src)
    fx = os.path.join(HERE, name)
    shutil.copy(fx, src)
    res, ch = bc.run([entry, '--src-dir', src, '--out-dir', os.path.join(d, 'out'), '--date', '20991231', '--grep', grep])
    return fx, res, ch, d


def tokenizer():
    t = bc.tokenize("a := 'x''y'; -- PR_A(1);\n/* PR_B; */ b := q'[PR_C(1);]'; PR_D;")
    ids = [v for k, v, _ in t if k == 'I']
    strs = [v for k, v, _ in t if k == 'S']
    chk('토큰: 주석 안 이름 빠짐', 'PR_A' not in ids and 'PR_B' not in ids, ids)
    chk('토큰: 문자열 값 보존', strs == ["x'y", 'PR_C(1);'], strs)
    chk('토큰: 줄 번호', [ln for k, v, ln in t if v == 'PR_D'] == [2])
    r = bc.render(bc.tokenize("$$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2)"))
    chk('식 원문: $$ 이름, 문자열 점, 점 이름 보존', r == "$$PLSQL_UNIT || '.' || UTL_CALL_STACK.SUBPROGRAM(1)(2)", r)


def nested():
    fx, res, ch, d = run_fixture('batch_chain_fixture_nested.sql', 'PR_FX_TOP', 'PR_FX_|PKG_FX')
    L = lambda s, n=1: ln_of(fx, s, n)
    exp = [('1', 'PR_FX_MID', L('PR_FX_MID(p_div);'), 'PR_FX_TOP', 'Start', '펼침'),
           ('1.1', 'PKG_FX.P_LEAF', L("PKG_FX.P_LEAF(p_div, 'N');"), '', '', '펼침'),
           ('1.1.1', 'P_HELPER', L('P_HELPER;'), '', '', '하위 호출 없음'),
           ('1.1.2', 'PR_FX_NOWHERE', L('PR_FX_NOWHERE(p_a);'), '', '', '원문 없음'),
           ('1.2', 'PR_FX_TOP', L('PR_FX_TOP(p_div);'), '', '', '순환(펼치지 않음)'),
           ('2', 'PKG_FX.P_LEAF', L('PKG_FX.P_LEAF', 1), 'PR_FX_TOP', 'Step 2', '펼침'),
           ('2.1', 'P_HELPER', L('P_HELPER;'), '', '', '하위 호출 없음'),
           ('2.2', 'PR_FX_NOWHERE', L('PR_FX_NOWHERE(p_a);'), '', '', '원문 없음'),
           ('3', 'PR_FX_TOP2', L('PR_FX_TOP2;'), 'PR_FX_TOP', 'Step 2', '원문 없음')]
    got = [(r['step'], r['callee'], r['line'], r['prog'], r['msg'], r['state']) for r in ch.rows]
    chk('중첩: 행 수', len(got) == len(exp), '%d/%d' % (len(got), len(exp)))
    for e, g in zip(exp, got):
        chk('중첩: 단계 %s %s' % (e[0], e[1]), e == g, g if e != g else '')
    chk('중첩: 순번 1..N', [r['seq'] for r in ch.rows] == list(range(1, len(ch.rows) + 1)))
    chk('중첩: 깊이', [r['depth'] for r in ch.rows] == [1, 2, 3, 3, 2, 1, 2, 2, 1], [r['depth'] for r in ch.rows])
    chk('중첩: 주석, 문자열 속 호출 없음', not any(r['callee'] in ('PR_FX_GHOST', 'PR_FX_GHOST2', 'PR_FX_Q') for r in ch.rows))
    chk('중첩: DBMS_OUTPUT 내장 1건 제외', ch.builtin == 1, ch.builtin)
    chk('중첩: 원문 대조 일치', res['check']['match'], res['check'])
    chk('중첩: 원문 대조 줄 수 6', res['check']['grep_call_lines'] == 6, res['check']['grep_call_lines'])
    chk('중첩: md, csv 생성', os.path.exists(os.path.join(d, 'out', 'batch_chain_PR_FX_TOP_20991231.md'))
        and os.path.exists(os.path.join(d, 'out', 'batch_chain_PR_FX_TOP_20991231.csv')))
    shutil.rmtree(d, ignore_errors=True)


def branches():
    fx, res, ch, d = run_fixture('batch_chain_fixture_if.sql', 'PR_FX_IF', 'PR_FX_')
    L = lambda s: ln_of(fx, s)
    exp = [('PR_FX_A', L('PR_FX_A(p_type);'), 'N', '', 'N', '1'),
           ('PR_FX_B', L('PR_FX_B(p_type);'), 'Y', "IF P_TYPE IN ('FN', 'PR')", 'N', '1'),
           ('PR_FX_C', L('PR_FX_C;'), 'Y', "IF P_TYPE IN ('FN', 'PR') > IF V_X > 0", 'N', '1'),
           ('PR_FX_D', L('PR_FX_D(p_type);'), 'Y', "ELSIF P_TYPE = 'MA'", 'N', '1'),
           ('PR_FX_E', L('PR_FX_E(p_type);'), 'Y', "ELSE (P_TYPE IN ('FN', 'PR'))", 'N', '1'),
           ('PR_FX_F', L("WHEN 'SE' THEN PR_FX_F(p_type);"), 'Y', "CASE P_TYPE WHEN 'SE'", 'N', '1'),
           ('PR_FX_G', L('PR_FX_G(r.n);'), 'N', '', 'Y', '1'),
           ('PR_FX_H', L('PR_FX_H(p_type);'), 'N', '', 'N', '2'),
           ('PR_FX_I', L('PR_FX_I(SQLERRM);'), 'Y', 'EXCEPTION WHEN OTHERS', 'N', '2'),
           ('PR_FX_J', L('PR_FX_J(p_type);'), 'N', '', 'N', '2')]
    got = [(r['callee'], r['line'], r['in_branch'], r['branch'], r['in_loop'], r['msg']) for r in ch.rows]
    chk('분기: 행 수', len(got) == len(exp), '%d/%d' % (len(got), len(exp)))
    for e, g in zip(exp, got):
        chk('분기: %s' % e[0], e == g, g if e != g else '')
    chk('분기: 순번 단계 1..10', [r['step'] for r in ch.rows] == [str(i) for i in range(1, 11)])
    chk('분기: PROGRAM_NAME 변수 선언값', all(r['prog'] == 'PR_FX_IF' for r in ch.rows), {r['prog'] for r in ch.rows})
    chk('분기: 원문 대조 일치 10줄', res['check']['match'] and res['check']['grep_call_lines'] == 10, res['check'])
    shutil.rmtree(d, ignore_errors=True)


def db():
    res, ch = bc.run(['PR_SCP_ENG_CONTROL', '--depth', '1', '--out-dir', tempfile.mkdtemp(prefix='bchain_db_')])
    c = res['check']
    chk('DB: PR_SCP_ENG_CONTROL 원문 대조 일치', c['match'], c)
    print('  원문 패턴 줄 %d, 호출 줄 %d, 추출기 %d' % (c['raw_lines'], c['grep_call_lines'], c['extractor_lines']))


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    tokenizer()
    nested()
    branches()
    if '--db' in sys.argv:
        db()
    print('결과: FAIL %d건' % len(FAIL) + ((' · ' + ', '.join(FAIL)) if FAIL else ''))
    sys.exit(1 if FAIL else 0)
