# -*- coding: utf-8 -*-
"""LOOKUP 이관(MSSQL → Oracle) 쿼리 생성과 로컬 검증. VMW 업무 'LOOKUP 이관' 의 단계 LK.gen · LK.verify 가 부름
  python lookup_migrate.py gen    --module <단위>   쿼리 파일 4개 + _statements.json 생성
  python lookup_migrate.py verify --module <단위>   AS-IS 개발 MSSQL 에서 생성 쿼리 실행 → ZIOUI1 에서 백업, MERGE, 확인, 복원 실행 → ROLLBACK
  python lookup_migrate.py reply  --module <단위> [회신 파일 또는 폴더 ...]   회신된 [M1] [M3] [O1] [O2] [O3] 결과 → 유형별 건수 비교 Excel. DB 접속 없음
     회신 파일 기본 위치 = 출력 폴더의 '회신' 폴더. 읽는 형식 = html htm csv tsv txt log lst out md xlsx
     종료 코드 0 = PASS · 1 = FAIL · 3 = 입력 오류 · 4 = ERROR(빠진 결과 또는 끝나지 않은 파일)
  python lookup_migrate.py selftest                 reply 자기 시험. DB 접속 없음
  단위 =LOOKUP_GROUP(COMMON, DM, SCP, SSP) 1개 또는 묶음(DM_SSP). ALL 이 들어 있으면 그룹 조건 없음
  입력 = quick.json 'lookupmig' 업무의 inputsFile(_inputs.json). 출력 폴더 = 그 파일이 있는 폴더(경로는 quick.json 1곳)
  변환 규칙(2026-11-25 11:22 ZIOUI1, LGCE_SCMDEV 실측 근거, Doc/통합테스트_SSP SSP LOOKUP 이관과 같음)
    키 SEGMENT1~5 '' → '-' · ATTRIBUTE1~15 '' → ' ' · DESCRIPTION 등 '' → NULL
    VALID_YN 대문자, 상세 NULL/'' → '/' · 일시 초 단위 · 작은따옴표 두 번 · & ? : CR LF TAB → CHR()"""
import sys, os, io, re, json, datetime, collections
# 2026-12-03 VMO 20261202234731_SELF_2: 프로젝트 루트 = vibe_ctx.project_root(), 도구 폴더 = vibe_ctx.tools_root()(NSCM = 종전 값). import 실패 = 종전 계산
import os as _vc_os, sys as _vc_sys
_HARNESS_DIR = _vc_os.path.join(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__)))), 'Harness')
try:
    if _HARNESS_DIR not in _vc_sys.path:
        _vc_sys.path.append(_HARNESS_DIR)
    import vibe_ctx as _vc
    ROOT = _vc.project_root()
    TOOLS = _vc.tools_root()
except Exception:
    ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    TOOLS = _vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.dirname(_vc_os.path.abspath(__file__))))
CHAIN_ID = 'lookupmig'
GROUPS = ['COMMON', 'DM', 'SCP', 'SSP']
ATTR = ['ATTRIBUTE%d' % i for i in range(1, 16)]
SEG = ['SEGMENT%d' % i for i in range(1, 6)]
MASTER = ['LOOKUP_TYPE', 'DESCRIPTION', 'LOOKUP_GROUP', 'VALID_YN'] + SEG + ['CREATED_BY', 'CREATION_DATE', 'LAST_UPDATED_BY', 'LAST_UPDATE_DATE'] + ATTR
DETAIL = ['LOOKUP_TYPE'] + SEG + ['DISPLAY_SEQ', 'VALID_YN', 'DESCRIPTION', 'CREATED_BY', 'CREATION_DATE', 'LAST_UPDATED_BY', 'LAST_UPDATE_DATE'] + ATTR
DATES = {'CREATION_DATE', 'LAST_UPDATE_DATE'}
NUMS = {'DISPLAY_SEQ'}
TM, TD = 'SCM_ADM_LOOKUP_MASTER', 'SCM_ADM_LOOKUP_MASTER_DETAIL'
LINE = '-- ' + '=' * 110


class InputError(Exception):
    pass


# ---------------------------------------------------------------- 입력
def item_def():
    q = json.load(io.open(os.path.join(TOOLS, 'VibeManager', 'quick.json'), encoding='utf-8-sig'))
    for g in q.get('groups', []):
        for it in g.get('items', []):
            if it.get('chainId') == CHAIN_ID:
                return it
    raise InputError('quick.json 에 chainId %s 업무 없음' % CHAIN_ID)


def input_default(name):
    """quick.json lookupmig jobInputs 의 default 값. 없으면 ''"""
    for x in item_def().get('jobInputs', []):
        if x.get('name') == name:
            return x.get('default') or ''
    return ''


def unit_dir(unit):
    rel = item_def().get('inputsFile') or ''
    if '${id}' not in rel:
        raise InputError('quick.json lookupmig inputsFile 에 ${id} 없음')
    return os.path.join(ROOT, os.path.dirname(rel.replace('${id}', unit)))


def split_list(s):
    if isinstance(s, list):
        s = ','.join(s)
    return [x for x in re.split(r'[\s,]+', str(s or '').strip()) if x]


WORD_OK = {'AND', 'OR', 'NOT', 'IN', 'LIKE', 'IS', 'NULL', 'BETWEEN', 'ESCAPE', 'UPPER', 'LOWER', 'LTRIM', 'RTRIM'}
BAD_TEXT = [(';', '세미콜론'), ('&', '앰퍼샌드'), ('?', '물음표'), (':', '콜론'), ('--', '주석'), ('/*', '주석'), ('"', '큰따옴표'), ('||', '문자 연결'), ('[', '대괄호')]


def check_where(text, alias, cols):
    """추가 조건 검사. MSSQL 과 Oracle 양쪽에서 같은 뜻으로 도는 문장만 받음(컬럼, 비교, AND OR NOT IN LIKE IS NULL BETWEEN, UPPER LOWER LTRIM RTRIM)"""
    w = str(text or '').strip()
    if not w:
        return ''
    if w.count("'") % 2:
        raise InputError('추가 조건 작은따옴표 짝이 맞지 않음: %s' % w)
    bare = re.sub(r"'[^']*'", "''", w)
    if re.search(r"\bN''", bare, re.I):
        raise InputError("추가 조건에 N'…' 사용 불가(Oracle 에서 다른 뜻): %s" % w)
    if '&' in w:
        raise InputError('추가 조건에 앰퍼샌드(&) 사용 불가(작은따옴표 안 포함, Oracle 실행 도구가 변수로 읽음): %s' % w)
    for ch, nm in BAD_TEXT:
        if ch in bare:
            raise InputError('추가 조건에 %s(%s) 사용 불가: %s' % (nm, ch, w))
    for c in DATES:
        if re.search(r'\b%s\b' % c, bare, re.I):
            raise InputError('추가 조건에 일시 컬럼 %s 사용 불가(MSSQL 과 Oracle 의 문자 → 일시 변환이 다름): %s' % (c, w))
    if bare.count('(') != bare.count(')'):
        raise InputError('추가 조건 괄호 짝이 맞지 않음: %s' % w)
    for q, c in re.findall(r'\b([A-Za-z_]\w*)\s*\.\s*([A-Za-z_]\w*)', bare):
        if q.upper() != alias:
            raise InputError('추가 조건 별칭은 %s. 만 씀(%s.%s): %s' % (alias, q, c, w))
    for tok in re.findall(r'[A-Za-z_]\w*', re.sub(r'\b%s\s*\.' % alias, ' ', bare, flags=re.I)):
        u = tok.upper()
        if u in WORD_OK or u in cols:
            continue
        raise InputError('추가 조건에 쓸 수 없는 낱말 %s(쓸 수 있는 것 = %s 컬럼, %s): %s' % (tok, alias, ', '.join(sorted(WORD_OK)), w))
    return w


def ymd(s):
    d = re.findall(r'\d+', str(s or ''))
    if len(d) >= 3 and len(d[0]) == 4:
        return '%04d%02d%02d' % (int(d[0]), int(d[1]), int(d[2]))
    if len(d) == 1 and len(d[0]) == 8:
        return d[0]
    return datetime.date.today().strftime('%Y%m%d')


def q(s):
    return "'" + str(s).replace("'", "''") + "'"


def load_spec(unit):
    unit = unit.strip().upper()
    parts = [p for p in unit.split('_') if p]
    bad = [p for p in parts if p not in GROUPS + ['ALL']]
    if not parts or bad:
        raise InputError('단위 %s: 그룹은 %s 또는 ALL 만 씀(틀린 값 %s)' % (unit, ', '.join(GROUPS), bad))
    f = os.path.join(unit_dir(unit), '_inputs.json')
    inp = json.load(io.open(f, encoding='utf-8-sig')) if os.path.exists(f) else {}
    types = split_list(inp.get('types'))
    # 2026-12-03 VMO 20261201174708_SELF: 입력에 exclude 키가 없으면 quick.json lookupmig jobInputs exclude 의 default 를 씀. 빈 값으로 저장한 입력은 빈 목록 유지
    excl = split_list(inp['exclude'] if 'exclude' in inp else input_default('exclude'))
    for t in types + excl:
        if not re.match(r'^[A-Za-z0-9_.\-]+$', t):
            raise InputError('LOOKUP_TYPE 값에 쓸 수 없는 글자: %s' % t)
    day = ymd(inp.get('date'))
    tag = str(inp.get('bkTag') or '').strip().upper() or 'BK' + day
    if not re.match(r'^[A-Z][A-Z0-9_]{0,29}$', tag):
        raise InputError('백업 꼬리 이름은 영문 대문자로 시작, 영문 대문자 숫자 _ 30자 이내: %s' % tag)
    groups = None if 'ALL' in parts else [g for g in GROUPS if g in parts]
    whereM = check_where(inp.get('whereM'), 'M', set(MASTER))
    whereD = check_where(inp.get('whereD'), 'D', set(DETAIL))
    return dict(unit=unit, dir=unit_dir(unit), groups=groups, types=types, exclude=excl, whereM=whereM, whereD=whereD,
                day=day, tag=tag, bkM='%s_%s' % (TM, tag), bkD='%s_%s' % (TD, tag), verify=str(inp.get('verify') or 'Y').upper() != 'N', inputs=inp)


def mpred(sp):
    """마스터 조건(별칭 M). MSSQL 과 Oracle 같은 문장"""
    c = []
    if sp['groups']:
        c.append('M.LOOKUP_GROUP IN (%s)' % ', '.join(q(g) for g in sp['groups']))
    if sp['types']:
        c.append('M.LOOKUP_TYPE IN (%s)' % ', '.join(q(t) for t in sp['types']))
    if sp['whereM']:
        c.append('(%s)' % sp['whereM'])
    return ' AND '.join(c) if c else '1 = 1'


def excl_pred(sp, al='D'):
    return ('%s.LOOKUP_TYPE NOT IN (%s)' % (al, ', '.join(q(t) for t in sp['exclude']))) if sp['exclude'] else ''


def dpred(sp, mtab, nolock):
    """상세 조건(별칭 D). mtab = 마스터 테이블 이름"""
    h = ' WITH (NOLOCK)' if nolock else ''
    c = ['D.LOOKUP_TYPE IN (SELECT M.LOOKUP_TYPE FROM %s M%s WHERE %s)' % (mtab, h, mpred(sp))]
    if sp['exclude']:
        c.append(excl_pred(sp))
    if sp['whereD']:
        c.append('(%s)' % sp['whereD'])
    return '\n   AND '.join(c)


def describe(sp):
    a = ['그룹 = %s' % (', '.join(sp['groups']) if sp['groups'] else '조건 없음(전체 그룹)')]
    a.append('LOOKUP_TYPE = %s' % (', '.join(sp['types']) if sp['types'] else '조건 없음'))
    if sp['whereM']:
        a.append('마스터 추가 조건 = %s' % sp['whereM'])
    if sp['whereD']:
        a.append('상세 추가 조건 = %s' % sp['whereD'])
    a.append('상세 제외 유형 = %s' % (', '.join(sp['exclude']) if sp['exclude'] else '없음'))
    return a


# ---------------------------------------------------------------- MERGE 생성 쿼리(MSSQL)
ESC = [('CHAR(39)', 'CHAR(39) + CHAR(39)')] + [('CHAR(%d)' % n, "CHAR(39) + ' || CHR(%d) || ' + CHAR(39)" % n) for n in (38, 63, 58, 13, 10, 9)]


def esc(v):
    s = v
    for a, b in ESC:
        s = 'REPLACE(%s, %s, %s)' % (s, a, b)
    return s


def value(al, c, detail):
    x = '%s.%s' % (al, c)
    if c in SEG:
        return "CASE WHEN DATALENGTH(%s) = 0 THEN N'-' ELSE %s END" % (x, x)
    if c in ATTR:
        return "CASE WHEN DATALENGTH(%s) = 0 THEN N' ' ELSE %s END" % (x, x)
    if c == 'VALID_YN':
        return ("CASE WHEN %s IS NULL OR DATALENGTH(%s) = 0 THEN N'/' ELSE UPPER(%s) END" % (x, x, x)) if detail else ("UPPER(CASE WHEN DATALENGTH(%s) = 0 THEN NULL ELSE %s END)" % (x, x))
    if c == 'LOOKUP_TYPE':
        return x
    return "CASE WHEN DATALENGTH(%s) = 0 THEN NULL ELSE %s END" % (x, x)


def lit(al, c, detail):
    x = '%s.%s' % (al, c)
    if c in DATES:
        return ("CASE WHEN %s IS NULL THEN 'NULL' ELSE 'TO_DATE(' + CHAR(39) + CONVERT(VARCHAR(8), %s, 112) + REPLACE(CONVERT(VARCHAR(8), %s, 108), CHAR(58), SPACE(0)) + CHAR(39) + ', ' + CHAR(39) + 'YYYYMMDDHH24MISS' + CHAR(39) + ')' END" % (x, x, x))
    if c in NUMS:
        return "CASE WHEN %s IS NULL THEN 'NULL' ELSE CONVERT(VARCHAR(20), %s) END" % (x, x)
    v = value(al, c, detail)
    return "CASE WHEN %s IS NULL THEN 'NULL' ELSE CHAR(39) + %s + CHAR(39) END" % (v, esc(v))


def stmt(tb, cols, keys, al, detail):
    sel = ["       + %s%s + ' AS %s'" % ("', ' + " if i else '', lit(al, c, detail), c) for i, c in enumerate(cols)]
    on = ' AND '.join('T.%s = S.%s' % (k, k) for k in keys)
    upd = ', '.join('T.%s = S.%s' % (c, c) for c in cols if c not in keys)
    head = "SELECT CAST('MERGE INTO %s T USING (SELECT ' AS NVARCHAR(MAX))\n" % tb
    tail = ("       + ' FROM DUAL) S ON (%s) WHEN MATCHED THEN UPDATE SET %s WHEN NOT MATCHED THEN INSERT (%s) VALUES (%s)' + CHAR(59) AS SQL_TEXT\n"
            % (on, upd, ', '.join(cols), ', '.join('S.' + c for c in cols)))
    return head + '\n'.join(sel) + '\n' + tail


def m2(sp):
    m = stmt(TM, MASTER, ['LOOKUP_TYPE'], 'M', False)
    d = stmt(TD, DETAIL, ['LOOKUP_TYPE'] + SEG, 'D', True)
    m = m.replace(' AS SQL_TEXT\n', ' AS SQL_TEXT\n     , 1 AS ORD, M.LOOKUP_TYPE AS K0' + ''.join(', CAST(NULL AS NVARCHAR(200)) AS K%d' % i for i in range(1, 6)) + '\n')
    d = d.replace(' AS SQL_TEXT\n', ' AS SQL_TEXT\n     , 2 AS ORD, D.LOOKUP_TYPE AS K0' + ''.join(', D.SEGMENT%d AS K%d' % (i, i) for i in range(1, 6)) + '\n')
    m += '  FROM dbo.%s M WITH (NOLOCK)\n WHERE %s\n' % (TM, mpred(sp))
    d += '  FROM dbo.%s D WITH (NOLOCK)\n WHERE %s\n' % (TD, dpred(sp, 'dbo.' + TM, True))
    body = '\n'.join('       ' + l for l in (m + 'UNION ALL\n' + d).rstrip('\n').split('\n'))
    return 'SELECT X.SQL_TEXT\n  FROM (\n' + body + '\n       ) X\n ORDER BY X.ORD, X.K0, X.K1, X.K2, X.K3, X.K4, X.K5'


# ---------------------------------------------------------------- 문장
def statements(sp):
    P, bkM, bkD = mpred(sp), sp['bkM'], sp['bkD']
    scope = ('SELECT M.LOOKUP_TYPE FROM %s M WHERE %s\n                          UNION\n                         SELECT M.LOOKUP_TYPE FROM %s M WHERE %s' % (TM, P, bkM, P))
    ex = ('\n   AND ' + excl_pred(sp)) if sp['exclude'] else ''
    exB = ('\n   AND ' + excl_pred(sp, 'B')) if sp['exclude'] else ''
    S = collections.OrderedDict()
    S['B1'] = 'CREATE TABLE %s AS\nSELECT *\n  FROM %s' % (bkM, TM)
    S['B2'] = 'CREATE TABLE %s AS\nSELECT *\n  FROM %s' % (bkD, TD)
    S['B3'] = ('SELECT (SELECT COUNT(*) FROM %s) AS MASTER_CNT\n     , (SELECT COUNT(*) FROM %s) AS MASTER_BK_CNT\n'
               '     , (SELECT COUNT(*) FROM %s) AS DETAIL_CNT\n     , (SELECT COUNT(*) FROM %s) AS DETAIL_BK_CNT\n'
               '     , (SELECT COUNT(*) FROM %s M WHERE %s) AS SCOPE_MASTER_BK_CNT\n'
               '     , (SELECT COUNT(*) FROM %s D WHERE %s) AS SCOPE_DETAIL_BK_CNT\n  FROM DUAL') % (TM, bkM, TD, bkD, bkM, P, bkD, dpred(sp, bkM, False))
    S['M1'] = ('SELECT (SELECT COUNT(*) FROM dbo.%s M WITH (NOLOCK) WHERE %s) AS MASTER_CNT\n'
               '     , (SELECT COUNT(*) FROM dbo.%s D WITH (NOLOCK) WHERE %s) AS DETAIL_CNT') % (TM, P, TD, dpred(sp, 'dbo.' + TM, True))
    S['M3'] = ('SELECT M.LOOKUP_TYPE\n     , M.LOOKUP_GROUP\n     , M.VALID_YN\n     , (SELECT COUNT(*)\n          FROM dbo.%s D WITH (NOLOCK)\n         WHERE D.LOOKUP_TYPE = M.LOOKUP_TYPE%s%s) AS DETAIL_CNT\n'
               '  FROM dbo.%s M WITH (NOLOCK)\n WHERE %s\n ORDER BY M.LOOKUP_TYPE') % (TD, ex, (' AND (%s)' % sp['whereD']) if sp['whereD'] else '', TM, P)
    S['M2'] = m2(sp)
    S['O1'] = ('SELECT (SELECT COUNT(*) FROM %s M WHERE %s) AS MASTER_CNT\n'
               '     , (SELECT COUNT(*) FROM %s D WHERE %s) AS DETAIL_CNT\n  FROM DUAL') % (TM, P, TD, dpred(sp, TM, False))
    S['O2'] = ('SELECT M.LOOKUP_TYPE\n     , M.LOOKUP_GROUP\n     , M.VALID_YN\n     , (SELECT COUNT(*)\n          FROM %s D\n         WHERE D.LOOKUP_TYPE = M.LOOKUP_TYPE%s%s) AS DETAIL_CNT\n'
               '     , (SELECT MAX(D.LAST_UPDATE_DATE)\n          FROM %s D\n         WHERE D.LOOKUP_TYPE = M.LOOKUP_TYPE) AS LAST_UPDATE_DATE\n  FROM %s M\n WHERE %s\n ORDER BY M.LOOKUP_TYPE') % (TD, ex, (' AND (%s)' % sp['whereD']) if sp['whereD'] else '', TD, TM, P)
    S['O3'] = 'SELECT D.VALID_YN\n     , COUNT(*) AS CNT\n  FROM %s D\n WHERE %s\n GROUP BY D.VALID_YN\n ORDER BY D.VALID_YN' % (TD, dpred(sp, TM, False))
    S['R1'] = 'DELETE FROM %s D\n WHERE D.LOOKUP_TYPE IN (%s)%s' % (TD, scope, ex)
    S['R2'] = 'INSERT INTO %s\nSELECT B.*\n  FROM %s B\n WHERE B.LOOKUP_TYPE IN (%s)%s' % (TD, bkD, scope, exB)
    S['R3'] = ('DELETE FROM %s T\n WHERE T.LOOKUP_TYPE IN (%s)\n   AND NOT EXISTS (SELECT 1\n                     FROM %s B\n                    WHERE B.LOOKUP_TYPE = T.LOOKUP_TYPE)') % (TM, scope, bkM)
    S['R4'] = ('MERGE INTO %s T\nUSING (SELECT B.*\n         FROM %s B\n        WHERE B.LOOKUP_TYPE IN (%s)) S\n   ON (T.LOOKUP_TYPE = S.LOOKUP_TYPE)\n'
               ' WHEN MATCHED THEN UPDATE SET %s\n WHEN NOT MATCHED THEN INSERT (%s)\n VALUES (%s)') % (
        TM, bkM, scope, '\n                          , '.join('T.%s = S.%s' % (c, c) for c in MASTER if c != 'LOOKUP_TYPE'), ', '.join(MASTER), ', '.join('S.' + c for c in MASTER))
    def mins(a, b, tb_a, tb_b, detail):
        w = ' WHERE X.LOOKUP_TYPE IN (%s)%s' % (scope, (' AND ' + excl_pred(sp, 'X')) if (detail and sp['exclude']) else '')
        return ('(SELECT COUNT(*)\n          FROM (SELECT X.* FROM %s X%s\n                MINUS\n                SELECT X.* FROM %s X%s)) AS %s') % (tb_a, w, tb_b, w, a + '_' + b)
    S['R5'] = ('SELECT ' + '\n     , '.join([mins('MASTER', 'ONLY_NOW', TM, bkM, False), mins('MASTER', 'ONLY_BK', bkM, TM, False),
                                          mins('DETAIL', 'ONLY_NOW', TD, bkD, True), mins('DETAIL', 'ONLY_BK', bkD, TD, True)]) + '\n  FROM DUAL')
    return S


# ---------------------------------------------------------------- 파일
def block(key, title, notes, sql):
    out = [LINE, '-- [%s] %s' % (key, title)] + ['-- ' + n for n in notes] + [LINE, sql + ';', '']
    return '\n'.join(out)


def head(sp, n, title, lines):
    a = [LINE, '-- LOOKUP 이관 %s/4 · %s' % (n, title), '-- 단위 : %s · 작성 %s' % (sp['unit'], datetime.datetime.now().strftime('%Y-%m-%d %H:%M'))]
    a += ['-- 대상 : ' + x for x in describe(sp)]
    a += ['-- ' + x for x in lines] + [LINE, '', '']
    return '\n'.join(a)


def reply_lines(sp, keys):
    """2026-12-03 VMO 20261201175303_SELF: 회신 저장 형식(열 이름, 파일 이름 키)과 회신 폴더 1줄씩. reply 가 읽는 COLS, RE_NAME, '회신' 폴더와 같음"""
    fmt = ', '.join('[%s] %s(%s)' % (k, '%s_%s.csv' % (sp['unit'], k), ' '.join(COLS[k])) for k in keys)
    rel = os.path.relpath(os.path.join(sp['dir'], '회신'), ROOT).replace(os.sep, '/')
    return ['회신 저장 : 결과마다 파일 1개, 파일 이름에 키 포함, 열 이름 줄 포함(%s). 형식 = html, csv, tsv, txt, xlsx 중 하나' % fmt,
            '회신 폴더 : %s (결과 비교 = python lookup_migrate.py reply --module %s)' % (rel, sp['unit'])]


def gen(unit):
    sp = load_spec(unit)
    S = statements(sp)
    os.makedirs(sp['dir'], exist_ok=True)
    stamp = datetime.datetime.now().strftime('%H%M')
    base = 'LOOKUP_이관_%s_%s_%s' % (sp['unit'], sp['day'], stamp)
    files = []
    def w(n, kind, body):
        f = os.path.join(sp['dir'], '%s_%d_%s.sql' % (base, n, kind))
        io.open(f, 'w', encoding='utf-8', newline='\r\n').write(body)
        files.append(f)
    w(1, '백업_ORACLE', head(sp, 1, 'Oracle(클라우드 QA) LOOKUP 테이블 백업', [
        '순서 : [B1] · [B2] 백업 테이블 생성 → [B3] 건수 확인 → 2/4 파일(MSSQL) 실행',
        '백업 범위 : 두 테이블 전체 행. 4/4 복원 파일은 이 백업에서 이번 대상 유형만 되돌림',
        '주의 : CREATE TABLE 은 실행하면 바로 반영됨. 같은 이름 테이블이 있으면 ORA-00955 로 멈춤. 그때는 [B3] 로 건수만 확인하고 진행',
        '백업 테이블 : %s, %s' % (sp['bkM'], sp['bkD'])])
      + block('B1', '마스터 백업', [], S['B1']) + '\n' + block('B2', '상세 백업', [], S['B2']) + '\n'
      + block('B3', '백업 건수 확인', ['확인 : MASTER_CNT = MASTER_BK_CNT, DETAIL_CNT = DETAIL_BK_CNT. SCOPE_* = 이번 대상의 백업 건수'], S['B3']))
    w(2, 'MERGE생성_MSSQL', head(sp, 2, 'MSSQL(클라우드 QA) 에서 실행 · Oracle MERGE INTO 문장 생성', [
        '앞 단계 : 1/4 파일로 Oracle QA 백업을 끝낸 뒤 실행',
        '사용 : [M1] 건수 확인 → [M2] 실행 → 결과 열 SQL_TEXT 전체 복사 → Oracle QA 새 탭에 붙여 스크립트 실행(DBeaver Alt+X)',
        '       → 3/4 파일 [O1] ~ [O3] 확인 → COMMIT. 되돌릴 때는 4/4 파일',
        '결과 행 : 마스터 1행 = MERGE 1문장, 상세 1행 = MERGE 1문장. 마스터가 먼저 나옴',
        '변환 : 상세 키 SEGMENT1~5 빈 문자열 → \'-\', ATTRIBUTE1~15 빈 문자열 → 공백 1자, DESCRIPTION 등 빈 문자열 → NULL',
        '       VALID_YN 대문자. 상세 VALID_YN 빈 값 → \'/\'. 일시 = 초 단위. 작은따옴표 두 번, & ? : 줄바꿈 탭 → CHR()',
        'MERGE 동작 : 키가 있으면 키 외 전 열 UPDATE, 없으면 INSERT. Oracle 에만 있는 행은 지우지 않음',
        '조건 값 : MSSQL 은 대소문자를 가리지 않고 Oracle 은 가림. 1/3/4 파일(Oracle)도 같은 조건을 쓰므로 값은 데이터와 같은 대소문자로 씀',
        'IF_STOCK_CHECK 를 상세 제외에 두는 이유 : SEGMENT5(일자)가 키라서 MERGE 하면 일자 다른 행이 하나 더 생김(2026-11-25 SSP 로컬 시험 123묶음 중 14묶음)']
        + reply_lines(sp, ['M1', 'M3']))
      + block('M1', '건수 확인(MSSQL) : [M2] 결과 행 수 = MASTER_CNT + DETAIL_CNT', [], S['M1']) + '\n'
      + block('M3', '유형별 상세 건수(MSSQL) : Oracle 실행 뒤 3/4 파일 [O2] 결과와 비교', [], S['M3']) + '\n'
      + block('M2', 'Oracle MERGE INTO 문장 생성(조회 문장. MSSQL 데이터는 바뀌지 않음)', [], S['M2']))
    w(3, '확인_ORACLE', head(sp, 3, 'Oracle(클라우드 QA) 확인 쿼리 · 조회 문장', [
        '순서 : [O1] 실행 전 건수 기록 → 2/4 파일 [M2] 결과(MERGE 문장) 실행 → [O1] · [O2] · [O3] 다시 실행 → 맞으면 COMMIT',
        'DBeaver 자동 커밋이 켜져 있으면 MERGE 문장마다 바로 반영됨. 확인 뒤 반영하려면 수동 커밋으로 바꾸고 실행']
        + reply_lines(sp, ['O1', 'O2', 'O3']))
      + block('O1', '대상 건수', ['확인 : MERGE 뒤 MASTER_CNT ≥ 2/4 파일 [M1] MASTER_CNT, DETAIL_CNT ≥ [M1] DETAIL_CNT. Oracle 에만 있는 행은 지우지 않으므로 같거나 많음'], S['O1']) + '\n'
      + block('O2', '유형별 상세 건수', ['확인 : 2/4 파일 [M3] 와 유형별 비교. MSSQL 에 있는 유형은 DETAIL_CNT 가 같거나 많음'], S['O2']) + '\n'
      + block('O3', '상세 VALID_YN 값', ['확인 : Y, N, / 만 나옴(소문자 y 없음)'], S['O3']) + '\n'
      + '\n'.join([LINE, '-- [O4] 반영 : 위 결과가 맞으면 아래 COMMIT 실행. 맞지 않으면 ROLLBACK 실행 후 결과 회신', '-- COMMIT 뒤 되돌릴 때는 4/4 복원 파일 실행', LINE, '-- COMMIT;', '']))
    w(4, '복원_ORACLE', head(sp, 4, 'Oracle(클라우드 QA) 복원 · 이관 결과를 되돌릴 때만 실행', [
        '범위 : 지금 대상 조건에 맞는 유형 + 백업 때 대상 조건에 맞던 유형. 다른 유형은 건드리지 않음',
        '순서 : [R1] → [R2] → [R3] → [R4] → [R5] 확인 → COMMIT(맞지 않으면 ROLLBACK)',
        '결과 : 이관으로 새로 생긴 유형과 행은 지워지고, 백업 때 행이 돌아옴. 상세 제외 유형은 지금 값 그대로 둠',
        '백업 테이블 : %s, %s' % (sp['bkM'], sp['bkD'])])
      + block('R1', '상세 삭제(변경 문장)', [], S['R1']) + '\n'
      + block('R2', '상세 복원(변경 문장) : [R1] 과 같은 범위의 백업 행', [], S['R2']) + '\n'
      + block('R3', '마스터 삭제(변경 문장) : 백업에 없는 유형만', [], S['R3']) + '\n'
      + block('R4', '마스터 복원(변경 문장) : 백업 값으로 덮어씀', [], S['R4']) + '\n'
      + block('R5', '복원 확인', ['확인 : 네 값이 모두 0'], S['R5']) + '\n'
      + '\n'.join([LINE, '-- [R6] 반영 : [R5] 가 모두 0 이면 아래 COMMIT 실행', LINE, '-- COMMIT;', '']))
    meta = dict(unit=sp['unit'], at=datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'), base=base, files=[os.path.basename(f) for f in files],
                bkM=sp['bkM'], bkD=sp['bkD'], scope=describe(sp), exclude=sp['exclude'], verify=sp['verify'], statements=S)
    io.open(os.path.join(sp['dir'], '_statements.json'), 'w', encoding='utf-8').write(json.dumps(meta, ensure_ascii=False, indent=1))
    for f in files:
        print('[OUT]', os.path.relpath(f, ROOT).replace(os.sep, '/'))
    print('대상 :', ' · '.join(describe(sp)))
    return 0


# ---------------------------------------------------------------- 로컬 검증
def verify(unit):
    sp = load_spec(unit)
    mf = os.path.join(sp['dir'], '_statements.json')
    meta = json.load(io.open(mf, encoding='utf-8'))
    if not sp['verify']:
        print('[SKIP] 입력 로컬 검증 = N. 검증하지 않음(미검증)')
        return 0
    S = meta['statements']
    sys.path.insert(0, os.path.join(TOOLS, 'DbConn'))
    import dbconn
    log = []
    def P(*a):
        s = ' '.join(str(x) for x in a); print(s, flush=True); log.append(s)
    fail = []
    a = dbconn.connect('asis'); a.timeout = 600; ac = a.cursor()
    ac.execute("SELECT DB_NAME(), CONVERT(VARCHAR(19), GETDATE(), 120)"); P('AS-IS', tuple(ac.fetchone()), '(개발 DB. 클라우드 QA MSSQL 아님)')
    ac.execute(S['M1']); mc, dc = ac.fetchone(); P('[M1] MASTER_CNT', mc, '· DETAIL_CNT', dc)
    ac.execute(S['M3']); m3 = ac.fetchall(); P('[M3] 유형', len(m3))
    t0 = datetime.datetime.now(); ac.execute(S['M2']); rows = [r[0] for r in ac.fetchall()]
    P('[M2] 결과 행', len(rows), '· 걸린 시간', round((datetime.datetime.now() - t0).total_seconds(), 1), '초')
    if len(rows) != mc + dc: fail.append('[M2] 행 수 %d ≠ [M1] %d' % (len(rows), mc + dc))
    if any(r is None for r in rows): fail.append('[M2] NULL 행 %d' % sum(1 for r in rows if r is None))
    bad = [r for r in rows if r and re.search(r"[?&:\r\n\t]", r)]
    if bad: fail.append('[M2] 문장 안 ? & : 줄바꿈 탭 남은 행 %d' % len(bad))
    if sp['types']:
        found = {r[0] for r in m3}; miss = [t for t in sp['types'] if t not in found]
        if miss: P('  [주의] AS-IS 개발 DB 에 없는 LOOKUP_TYPE', miss)
    io.open(os.path.join(sp['dir'], meta['base'] + '_검증_MERGE문장.sql'), 'w', encoding='utf-8', newline='\n').write('\n'.join(r for r in rows if r) + '\n')
    t = dbconn.connect('tobe'); t.autocommit = False; tc = t.cursor()
    tc.execute("SELECT TO_CHAR(SYSDATE,'YYYY-MM-DD HH24:MI:SS'), SYS_CONTEXT('USERENV','CURRENT_SCHEMA') FROM DUAL"); P('TO-BE ZIOUI1', tc.fetchone())
    for tb, cols in ((TM, MASTER), (TD, DETAIL)):
        tc.execute("SELECT column_name FROM all_tab_columns WHERE owner = 'SCM_MGR' AND table_name = :t", t=tb); oc = {r[0] for r in tc.fetchall()}
        ac.execute("SELECT name FROM sys.columns WHERE object_id = OBJECT_ID('dbo.' + ?)", tb); acs = {r[0].upper() for r in ac.fetchall()}
        if oc != set(cols) or not set(cols) <= acs:
            fail.append('%s 컬럼 다름: Oracle 만 %s · 생성기 만 %s · AS-IS 에 없음 %s' % (tb, sorted(oc - set(cols)), sorted(set(cols) - oc), sorted(set(cols) - acs)))
    if fail:
        for f in fail: P('[FAIL]', f)
        return finish(sp, meta, log, fail, a, t)
    vt = 'VT' + datetime.datetime.now().strftime('%H%M%S')
    sub = lambda s: s.replace(meta['bkD'], '%s_%s' % (TD, vt)).replace(meta['bkM'], '%s_%s' % (TM, vt))
    made = []
    try:
        for k in ('B1', 'B2'):
            tc.execute(sub(S[k])); made.append(k); P('[%s] 시험 백업 생성(시험 이름 꼬리 %s)' % (k, vt))
        tc.execute(sub(S['B3'])); b3 = tc.fetchone(); P('[B3]', b3)
        if b3[0] != b3[1] or b3[2] != b3[3]: fail.append('[B3] 백업 건수 다름 %s' % (b3,))
        tc.execute(S['O1']); o1a = tc.fetchone(); P('[O1] 실행 전', o1a)
        err = collections.Counter(); ex = {}; ok = 0; t0 = datetime.datetime.now()
        body = [r.rstrip().rstrip(';') for r in rows if r]
        for i in range(0, len(body), 200):
            ch = body[i:i + 200]
            try:
                tc.execute('BEGIN\n' + ';\n'.join(ch) + ';\nEND;'); ok += len(ch)
            except Exception:
                for r in ch:
                    try: tc.execute(r); ok += 1
                    except Exception as e:
                        k = str(e).split('\n')[0][:100]; err[k] += 1; ex.setdefault(k, r[:300])
        P('MERGE 실행', len(body), '문장 · 성공', ok, '· 오류', sum(err.values()), '· 걸린 시간', round((datetime.datetime.now() - t0).total_seconds(), 1), '초')
        for k, n in err.items(): fail.append('MERGE 오류 %d건 %s · 예 %s' % (n, k, ex[k][:200]))
        tc.execute(S['O1']); o1b = tc.fetchone(); P('[O1] 실행 뒤(트랜잭션 안)', o1b)
        if o1b[0] < mc or o1b[1] < dc: fail.append('[O1] 실행 뒤 건수 < [M1] (%s < %s)' % (o1b, (mc, dc)))
        tc.execute(S['O2']); P('[O2] 유형', len(tc.fetchall()))
        tc.execute(S['O3']); P('[O3] VALID_YN', tc.fetchall())
        compare(sp, S, ac, tc, P, fail)
        for k in ('R1', 'R2', 'R3', 'R4'):
            tc.execute(sub(S[k])); P('[%s] 처리 행 %d' % (k, tc.rowcount))
        tc.execute(sub(S['R5'])); r5 = tc.fetchone(); P('[R5]', r5)
        if any(r5): fail.append('[R5] 복원 확인 0 아님 %s' % (r5,))
    except Exception as e:
        fail.append('실행 오류 %s' % str(e).split('\n')[0][:200])
    finally:
        t.rollback(); tc.execute(S['O1']); o1c = tc.fetchone(); P('ROLLBACK 뒤 [O1]', o1c)
        for k, tb in (('B2', TD), ('B1', TM)):
            if k in made:
                try: tc.execute('DROP TABLE %s_%s PURGE' % (tb, vt)); P('시험 백업 삭제', '%s_%s' % (tb, vt))
                except Exception as e: fail.append('시험 백업 삭제 실패 %s_%s %s' % (tb, vt, str(e)[:100]))
    return finish(sp, meta, log, fail, a, t)


def compare(sp, S, ac, tc, P, fail):
    """MERGE 뒤 Oracle 값 = AS-IS 값(변환 규칙 적용) 인지 행, 칸 단위 대조"""
    def norm(c, v, detail):
        if isinstance(v, datetime.datetime): return v.replace(microsecond=0)
        if v is None: return '/' if (detail and c == 'VALID_YN') else None
        if not isinstance(v, str): return int(v)
        if c in SEG and v == '': return '-'
        if c in ATTR and v == '': return ' '
        if c == 'VALID_YN': return v.upper() or ('/' if detail else None)
        return None if v == '' else v
    P_ = mpred(sp)
    for tb, cols, detail in ((TM, MASTER, False), (TD, DETAIL, True)):
        kc = ['LOOKUP_TYPE'] + (SEG if detail else [])
        w = dpred(sp, 'dbo.' + TM, True) if detail else P_
        ac.execute('SELECT %s FROM dbo.%s %s WITH (NOLOCK) WHERE %s' % (', '.join(('D.' if detail else 'M.') + c for c in cols), tb, 'D' if detail else 'M', w))
        exp = {}
        for r in ac.fetchall():
            v = [norm(c, r[i], detail) for i, c in enumerate(cols)]; exp[tuple(v[cols.index(k)] for k in kc)] = v
        types = sorted({k[0] for k in exp})
        got = {}
        for i in range(0, len(types), 500):
            part = types[i:i + 500]
            tc.execute('SELECT %s FROM %s WHERE LOOKUP_TYPE IN (%s)' % (', '.join(cols), tb, ', '.join(':%d' % (j + 1) for j in range(len(part)))), part)
            for r in tc.fetchall():
                v = [(x.replace(microsecond=0) if isinstance(x, datetime.datetime) else (int(x) if isinstance(x, (int, float)) else x)) for x in r]; got[tuple(v[cols.index(k)] for k in kc)] = v
        miss = [k for k in exp if k not in got]
        diff = collections.Counter(); dx = {}
        for k in exp:
            if k in got:
                for i, c in enumerate(cols):
                    if exp[k][i] != got[k][i]: diff[c] += 1; dx.setdefault(c, (k, exp[k][i], got[k][i]))
        P('  대조 %s : AS-IS %d행 · Oracle 에 없음 %d · 값 다른 칸 %d' % (tb, len(exp), len(miss), sum(diff.values())))
        if miss: fail.append('%s MERGE 뒤 Oracle 에 없는 행 %d (예 %s)' % (tb, len(miss), miss[:3]))
        for c, n in diff.items(): fail.append('%s %s 값 다름 %d (예 %s)' % (tb, c, n, str(dx[c])[:160]))


def finish(sp, meta, log, fail, a, t):
    try: a.close(); t.close()
    except Exception: pass
    res = 'PASS' if not fail else 'FAIL'
    for f in fail: log.append('[FAIL] ' + f)
    log.append('결과 : %s · 실패 %d건' % (res, len(fail)))
    f = os.path.join(sp['dir'], meta['base'] + '_검증.txt')
    io.open(f, 'w', encoding='utf-8').write('\n'.join(['LOOKUP 이관 로컬 검증 ' + datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        '방식 : AS-IS 개발 MSSQL 에서 [M1] [M3] [M2] 실행 → ZIOUI1 에서 시험 이름 백업 생성 → MERGE → [O1]~[O3] → 대조 → [R1]~[R5] → ROLLBACK → 시험 백업 삭제',
        '대상 : ' + ' · '.join(meta['scope'])] + log) + '\n')
    print('[OUT]', os.path.relpath(f, ROOT).replace(os.sep, '/'))
    print('결과 :', res)
    return 0 if not fail else 1


# ---------------------------------------------------------------- 회신 결과 → 비교 Excel (2026-12-01)
REPLY_EXT = ('.html', '.htm', '.csv', '.tsv', '.txt', '.log', '.lst', '.out', '.md', '.xlsx')
COLS = {'M1': ['MASTER_CNT', 'DETAIL_CNT'], 'O1': ['MASTER_CNT', 'DETAIL_CNT'],
        'M3': ['LOOKUP_TYPE', 'LOOKUP_GROUP', 'VALID_YN', 'DETAIL_CNT'],
        'O2': ['LOOKUP_TYPE', 'LOOKUP_GROUP', 'VALID_YN', 'DETAIL_CNT', 'LAST_UPDATE_DATE'], 'O3': ['VALID_YN', 'CNT']}
KEYS = ['M1', 'M3', 'O1', 'O2', 'O3']
KTITLE = {'M1': 'MSSQL 건수', 'M3': 'MSSQL 유형별 상세 건수', 'O1': 'Oracle 건수', 'O2': 'Oracle 유형별 상세 건수', 'O3': 'Oracle 상세 VALID_YN'}
ROWNO = {'', '#', 'NO', 'NO.', 'ROWNUM', '순번'}
RE_LABEL = re.compile(r'^(?:SQL>\s*|\d+\s+)?(?:PROMPT\s+)?[^\w\[]*\[([A-Z]\d)\]')
RE_ROWCNT = re.compile(r'^\(?\s*(\d[\d,]*)\s*(?:rows?\b|row\(s\)|개(?:의)?\s*행|행)', re.I)
RE_NAME = re.compile(r'(?<![A-Za-z0-9])(M1|M3|O1|O2|O3)(?![A-Za-z0-9])')
RE_ERR = re.compile(r'ORA-\d{5}|SP2-\d{4}|\bMsg \d+, Level|메시지 \d+, 수준')
RE_INLINE = re.compile(r'MASTER_CNT\s*[=:]?\s*(\d[\d,]*)\D+?DETAIL_CNT\s*[=:]?\s*(\d[\d,]*)')


def read_bytes(b):
    if b[:2] in (b'\xff\xfe', b'\xfe\xff'):
        return b.decode('utf-16', 'replace')
    for e in ('utf-8-sig', 'cp949'):
        try:
            return b.decode(e)
        except UnicodeDecodeError:
            pass
    return b.decode('utf-8', 'replace')


def html_text(s):
    """HTML → 줄 글(표는 탭 구분 줄). 닫히지 않은 표와 문서는 2번째 값에 적음"""
    import html as H
    bad = []
    n1, n2 = len(re.findall(r'<table\b', s, re.I)), len(re.findall(r'</table\s*>', s, re.I))
    if n1 != n2:
        bad.append('HTML 표 시작 %d개, 끝 %d개' % (n1, n2))
    if re.search(r'<html\b', s, re.I) and not re.search(r'</html\s*>', s, re.I):
        bad.append('HTML 끝(</html>) 없음')

    def clean(x):
        return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]*>', ' ', x)).replace('\xa0', ' ')).strip()

    def table(m):
        out = []
        for r in re.findall(r'<tr\b[^>]*>(.*?)(?=<tr\b|</tr|</table|\Z)', m.group(1), re.S | re.I):
            cells = re.findall(r'<t[hd]\b[^>]*>(.*?)(?=</t[hd]|<t[hd]\b|\Z)', r, re.S | re.I)
            if cells:
                out.append('\t'.join(clean(c) for c in cells))
        return '\n\n' + '\n'.join(out) + '\n\n'
    s = re.sub(r'<(style|script|head)\b.*?</\1\s*>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<table\b[^>]*>(.*?)(?:</table\s*>|\Z)', table, s, flags=re.S | re.I)
    s = re.sub(r'</?(?:br|p|div|h\d|pre|hr)\b[^>]*>', '\n', s, flags=re.I)
    return '\n'.join(ln if '\t' in ln else clean(ln) for ln in s.split('\n')), bad


def load_reply(f):
    """파일 → (줄 글, 끝나지 않은 사유 목록)"""
    ext = os.path.splitext(f)[1].lower()
    if ext == '.xlsx':
        import openpyxl
        try:
            wb = openpyxl.load_workbook(f, data_only=True)
        except Exception as e:
            return '', ['Excel 파일을 열지 못함: %s' % str(e)[:80]]
        out = []
        for ws in wb.worksheets:
            out.append('[%s]' % ws.title)
            for r in ws.iter_rows(values_only=True):
                v = ['' if c is None else re.sub(r'\s+', ' ', str(c)) for c in r]
                out.append('\t'.join(v) if any(v) else '')
            out.append('')
        return '\n'.join(out), []
    with open(f, 'rb') as fp:
        b = fp.read()
    if not b.strip():
        return '', ['빈 파일(0행)']
    s = read_bytes(b).replace('\r\n', '\n').replace('\r', '\n')
    if ext in ('.html', '.htm') or re.match(r'\s*(?:<!doctype html|<html\b)', s, re.I):
        return html_text(s)
    return s, []


def cells_of(line, d):
    if d == '|':
        x = line.strip()
        x = x[1:] if x.startswith('|') else x
        x = x[:-1] if x.endswith('|') else x
        return [c.strip() for c in x.split('|')]
    if d == 'ws':
        return line.split()
    if d == '\t':
        return [c.strip().strip('"') for c in line.split('\t')]
    import csv
    return [c.strip() for c in next(csv.reader([line], delimiter=d), [])]


def delim_of(line):
    return next((d for d in ('|', '\t', ',', ';') if d in line), 'ws')


def header_of(line):
    """열 이름 줄이면 (종류, 구분자, 열 이름). M1 과 O1 은 열이 같아 'x1' 로 둠"""
    if len(line) > 400 or 'CNT' not in line.upper():
        return None
    d = delim_of(line)
    c = [x.upper().strip('"') for x in cells_of(line, d)]
    real = [x for x in c if x not in ROWNO]
    for k, name in (('O2', 'O2'), ('M3', 'M3'), ('O3', 'O3'), ('M1', 'x1')):
        if real == COLS[k]:
            return name, d, c
    return None


def to_int(v):
    x = str('' if v is None else v).strip().replace(',', '')
    return int(float(x)) if re.match(r'^\d+(\.0+)?$', x) else None


def clean_val(v):
    x = str('' if v is None else v).strip()
    return '' if x.upper() in ('NULL', '(NULL)', '[NULL]') else x


def read_table(L, i, kind, d, cols, head=None):
    """열 이름 다음 줄부터 빈 줄까지 읽음. 고정 폭(밑줄 있는 출력)은 밑줄 위치로 자름. SQL*Plus 쪽 나눔(열 이름 되풀이)은 이어 읽음"""
    n, flags, rows, spans, short = len(L), [], [], None, 0
    if head is not None and i < n and d in ('ws', '\t') and re.match(r'^[-\s]+$', L[i]) and len(L[i].split()) == len(cols):
        spans = [m.start() for m in re.finditer(r'-+', L[i].expandtabs(8))]
        i += 1

    def split(ln):
        if spans:
            x = ln.expandtabs(8)
            return [x[a:b].strip() for a, b in zip(spans, spans[1:] + [None])]
        return ln.split(None, len(cols) - 1) if d == 'ws' else cells_of(ln, d)

    def record(c):
        r = dict(zip(cols, [clean_val(x) for x in c] + [''] * (len(cols) - len(c))))
        for k in cols:
            if k.endswith('CNT'):
                r[k] = to_int(r[k])
        ok = len(c) >= len(cols) and all(r[k] is not None for k in cols if k.endswith('CNT')) and bool(r.get('LOOKUP_TYPE', 'x'))
        return r, ok

    def again(j):
        """j = 되풀이된 열 이름 줄. 다음 쪽이면 첫 값 줄 번호, 다시 실행한 결과면 None"""
        k = j + (2 if spans else 1)
        if k >= n or not rows:
            return None
        first, ok = record(split(L[k].rstrip()))
        return k if ok and first['LOOKUP_TYPE'] not in {r['LOOKUP_TYPE'] for r in rows} else None
    while i < n:
        ln = L[i].rstrip()
        if not ln.strip():
            j = i
            while j < n and not L[j].strip():
                j += 1
            h = header_of(L[j]) if spans and j < n else None
            k = again(j) if h and h[0] == kind and kind in ('M3', 'O2') else None
            if k is None:
                break
            i = k
            continue
        if RE_LABEL.match(ln.strip()) or RE_ROWCNT.match(ln.strip()) or RE_ERR.search(ln):
            break
        if '-' in ln and re.match(r'^[\s|+:-]+$', ln):
            i += 1
            continue
        h = header_of(ln)
        if h:
            k = again(i) if h[0] == kind and kind in ('M3', 'O2') else None
            if k is None:
                break
            i = k
            continue
        r, ok = record(split(ln))
        if not ok and head is None:
            break
        if not ok:
            # 구분자 없는 글은 값 줄이 아닌 문장이 이어 붙을 수 있어 마지막 줄일 때만 모자란 줄로 셈
            if d == 'ws' and not spans and any(x.strip() for x in L[i + 1:]):
                break
            short += 1
        else:
            rows.append(r)
        i += 1
    if short:
        flags.append('칸이 모자라거나 건수가 숫자가 아닌 줄 %d' % short)
    j = i
    while j < n and not L[j].strip():
        j += 1
    m = RE_ROWCNT.match(L[j].strip()) if j < n else None
    if m and to_int(m.group(1)) != len(rows):
        flags.append('표시된 행 수 %s, 읽은 행 %d' % (m.group(1), len(rows)))
    if head is not None and not rows and not (m and to_int(m.group(1)) == 0):
        flags.append('열 이름만 있고 값 줄 없음')
    return dict(rows=rows, flags=flags, next=i)


def parse_reply(name, text):
    """줄 글 → (결과 목록 [{key, rows, flags}], 표시만 있고 결과가 없는 것)"""
    L = text.split('\n')
    res, label, seen, ctx, i, n = [], None, [], None, 0, len(L)
    while i < n:
        ln = L[i].rstrip()
        m = RE_LABEL.match(ln.strip())
        if m:
            label = m.group(1)
            if label in COLS:
                seen.append(label)
                mi = RE_INLINE.search(ln) if label in ('M1', 'O1') else None
                if mi:
                    res.append(dict(key=label, rows=[dict(MASTER_CNT=to_int(mi.group(1)), DETAIL_CNT=to_int(mi.group(2)))], flags=[]))
                else:
                    j = i + 1
                    while j < n and not L[j].strip():
                        j += 1
                    if j < n and not header_of(L[j]):   # 열 이름 없이 값만 붙인 회신
                        t = read_table(L, j, label, delim_of(L[j]), COLS[label])
                        if t['rows']:
                            res.append(dict(key=label, rows=t['rows'], flags=t['flags']))
                            i = t['next']
                            continue
            i += 1
            continue
        if 'NOLOCK' in ln.upper():
            ctx = 'M1'
        elif ln.strip().rstrip(';').upper() == 'FROM DUAL':
            ctx = 'O1'
        h = header_of(ln)
        if not h:
            i += 1
            continue
        kind, d, cols = h
        t = read_table(L, i + 1, 'M1' if kind == 'x1' else kind, d, cols, head=ln)
        if kind == 'x1':
            kind = label if label in ('M1', 'O1') else ctx or 'x1'
        res.append(dict(key=kind, rows=t['rows'], flags=t['flags']))
        ctx = label = None
        i = max(t['next'], i + 1)
    kinds = {r['key'] for r in res}
    nm = RE_NAME.search(name)
    ms, orc = bool(re.search('MSSQL', name, re.I)), bool(re.search('ORACLE', name, re.I))
    for r in res:
        if r['key'] == 'x1':
            if nm and nm.group(1) in ('M1', 'O1'):
                r['key'] = nm.group(1)
            elif 'M3' in kinds and not kinds & {'O2', 'O3'}:
                r['key'] = 'M1'
            elif kinds & {'O2', 'O3'} and 'M3' not in kinds:
                r['key'] = 'O1'
            elif ms != orc:
                r['key'] = 'M1' if ms else 'O1'
    got = {r['key'] for r in res}
    return res, [k for k in KEYS if k in seen and k not in got]


def collect(paths):
    out = []
    for p in paths:
        if os.path.isdir(p):
            for dp, _, fs in os.walk(p):
                out += [os.path.join(dp, f) for f in fs if f.lower().endswith(REPLY_EXT)]
        elif os.path.isfile(p):
            if not p.lower().endswith(REPLY_EXT):
                raise InputError('읽지 않는 파일 형식: %s(읽는 형식 %s)' % (p, ' '.join(REPLY_EXT)))
            out.append(p)
        else:
            raise InputError('회신 파일 없음: %s' % p)
    skip = re.compile(r'(_검증\.txt|_회신비교(_\d+)?\.xlsx)$')
    out = {os.path.abspath(f) for f in out if not skip.search(f) and not os.path.basename(f).startswith('~$')}
    return sorted(out, key=lambda f: (os.path.getmtime(f), f))


def analyze(meta, files):
    """회신 파일 → 비교 결과. 같은 결과가 여러 번이면 늦은 것(파일 수정 시각, 파일 안 순서)을 씀. DB 접속 없음"""
    hits, frows = collections.defaultdict(list), []
    for f in files:
        nm = os.path.basename(f)
        text, bad = load_reply(f)
        res, lost = parse_reply(nm, text)
        other = sorted({b for b in re.findall(r'LOOKUP_이관_[A-Z_]+_\d{8}_\d{4}', text + ' ' + nm) if b != meta['base']})
        errs = sum(1 for x in text.split('\n') if RE_ERR.search(x))
        why = list(bad) + ['[%s] 표시만 있고 결과 없음' % k for k in lost]
        why += ['다른 쿼리 묶음의 회신: %s' % ', '.join(other)] if other else []
        why += ['오류 문구 %d줄' % errs] if errs else []
        for r in res:
            nk = 'M1 또는 O1' if r['key'] == 'x1' else r['key']
            why += ['[%s] %s' % (nk, x) for x in r['flags']]
            if bad and r is res[-1]:
                r['flags'] = r['flags'] + bad
            if r['key'] == 'x1':
                why.append('건수 결과가 MSSQL 인지 Oracle 인지 알 수 없음(MASTER_CNT %s)' % (r['rows'][0]['MASTER_CNT'] if r['rows'] else '-'))
            else:
                hits[r['key']].append(dict(r, file=nm))
        if not res and not why:
            why.append('M1, M3, O1, O2, O3 결과를 찾지 못함')
        frows.append(dict(file=nm, at=datetime.datetime.fromtimestamp(os.path.getmtime(f)).strftime('%Y-%m-%d %H:%M:%S'), size=os.path.getsize(f),
                          keys=', '.join('%s %d행' % ('M1/O1' if r['key'] == 'x1' else r['key'], len(r['rows'])) for r in res) or '없음', why=why))
    use = {k: (hits[k][-1] if hits[k] else None) for k in KEYS}
    R = {k: (use[k]['rows'] if use[k] else []) for k in KEYS}
    one = {k: (R[k][-1] if R[k] else None) for k in ('M1', 'O1')}
    inc = {k: bool(use[k] and use[k]['flags']) for k in KEYS}
    err = ['[%s] %s 회신 없음' % (k, KTITLE[k]) for k in KEYS if use[k] is None]
    err += ['%s: %s' % (r['file'], w) for r in frows for w in r['why']]
    fail, checks = [], []

    def chk(name, a, b, ok, dest):
        checks.append([name, a, b, '맞음' if ok else '다름'])
        if not ok:
            dest.append('%s: %s / %s' % (name, a, b))
        return ok
    END = '(회신이 끝까지 저장됐는지)'
    for k, k1 in (('M3', 'M1'), ('O2', 'O1')):
        dup = [t for t, c in collections.Counter(r['LOOKUP_TYPE'] for r in R[k]).items() if c > 1]
        if dup:
            err.append('[%s] 같은 유형이 두 번 나옴 %d건(예 %s)' % (k, len(dup), dup[0]))
        if use[k] and one[k1]:
            sm = sum(r['DETAIL_CNT'] for r in R[k])
            ok1 = chk('[%s] 유형 수 = [%s] MASTER_CNT%s' % (k, k1, END), len(R[k]), one[k1]['MASTER_CNT'], len(R[k]) == one[k1]['MASTER_CNT'], err)
            ok2 = chk('[%s] 상세 건수 합 = [%s] DETAIL_CNT%s' % (k, k1, END), sm, one[k1]['DETAIL_CNT'], sm == one[k1]['DETAIL_CNT'], err)
            inc[k] = inc[k] or not ok1 or not ok2
        else:
            inc[k] = True   # 결과가 없거나, 끝까지 저장됐는지 확인할 건수 결과가 없음
    if use['O3'] and one['O1']:
        sm = sum(r['CNT'] for r in R['O3'])
        chk('[O3] 건수 합 = [O1] DETAIL_CNT' + END, sm, one['O1']['DETAIL_CNT'], sm == one['O1']['DETAIL_CNT'], err)
    if one['M1'] and one['O1']:
        for c in ('MASTER_CNT', 'DETAIL_CNT'):
            chk('[O1] %s ≥ [M1] %s' % (c, c), one['O1'][c], one['M1'][c], one['O1'][c] >= one['M1'][c], fail)
    badyn = [r for r in R['O3'] if r['VALID_YN'] not in ('Y', 'N', '/')]
    if use['O3']:
        chk('[O3] VALID_YN 값은 Y, N, / 만', ', '.join(r['VALID_YN'] or '빈 값' for r in R['O3']), 'Y, N, /', not badyn, fail)
    m, o = {r['LOOKUP_TYPE']: r for r in R['M3']}, {r['LOOKUP_TYPE']: r for r in R['O2']}
    last = {k: (R[k][-1]['LOOKUP_TYPE'] if R[k] and inc[k] else None) for k in ('M3', 'O2')}
    up = {k.upper(): k for k in o}
    rows = []
    for t in sorted(set(m) | set(o)):
        a, b, note = m.get(t), o.get(t), []
        if t in meta['exclude']:
            note.append('상세 제외 유형')
        if a and b:
            vd = [c for c in ('LOOKUP_GROUP', 'VALID_YN') if (a[c].upper() if c == 'VALID_YN' else a[c]) != b[c]]
            j = 'Oracle 적음' if b['DETAIL_CNT'] < a['DETAIL_CNT'] else '값 다름' if vd else '일치' if b['DETAIL_CNT'] == a['DETAIL_CNT'] else 'Oracle 많음'
            note += ['%s MSSQL %s, Oracle %s' % (c, a[c] or '빈 값', b[c] or '빈 값') for c in vd]
            if j != '일치' and t in last.values():
                note.append('끝나지 않은 결과의 마지막 줄(%s)' % j)
                j = '미검증'
        elif a:
            j = '미검증' if inc['O2'] else 'Oracle 없음'
            if inc['O2']:
                note.append('Oracle 회신이 없거나 끝까지 저장됐는지 확인되지 않음')
            if t.upper() in up:
                note.append('대소문자만 다른 유형 %s 있음' % up[t.upper()])
        else:
            j = '미검증' if inc['M3'] else 'Oracle 에만 있음'
            if inc['M3']:
                note.append('MSSQL 회신이 없거나 끝까지 저장됐는지 확인되지 않음')
        rows.append(dict(type=t, a=a, b=b, j=j, note=', '.join(note)))
    cnt = collections.Counter(r['j'] for r in rows)
    ask = next((split_list(x.split('=', 1)[1]) for x in meta['scope'] if x.startswith('LOOKUP_TYPE =') and '조건 없음' not in x), [])
    mu = {k.upper() for k in m}
    miss_types = [t for t in ask if t.upper() not in mu] if use['M3'] else []
    if miss_types:
        (err if inc['M3'] else fail).append('입력한 LOOKUP_TYPE 중 MSSQL 결과에 없음 %d건: %s' % (len(miss_types), ', '.join(miss_types)))
    for j in ('Oracle 없음', 'Oracle 적음', '값 다름'):
        if cnt[j]:
            fail.append('%s %d건: %s' % (j, cnt[j], ', '.join(r['type'] for r in rows if r['j'] == j)))
    if cnt['미검증']:
        err.append('미검증 유형 %d건' % cnt['미검증'])
    return dict(hits=hits, use=use, R=R, one=one, rows=rows, cnt=cnt, miss_types=miss_types, files=frows, checks=checks, err=err, fail=fail,
                badyn=badyn, result='ERROR' if err else 'FAIL' if fail else 'PASS')


def reply_xlsx(meta, A, dst):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
    fill, thin = PatternFill('solid', fgColor='D9E1F2'), Border(*[Side(style='thin', color='BFBFBF')] * 4)
    red = {'ERROR', 'FAIL', '다름', 'Oracle 없음', 'Oracle 적음', '값 다름', '미검증', '회신 없음', '확인 필요'}
    wb = Workbook()
    wb.remove(wb.active)

    def sheet(name, hd, data, width):
        ws = wb.create_sheet(name)
        ws.append(hd)
        for r in data:
            ws.append([re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', v)[:32000] if isinstance(v, str) else v for v in r])
        for k, row in enumerate(ws.iter_rows()):
            for c in row:
                if isinstance(c.value, str) and c.value[:1] == '=':
                    c.data_type = 's'
                c.font = Font(name='맑은 고딕', size=9, bold=k == 0, color='B00020' if k and c.value in red else '000000')
                c.alignment = Alignment(wrap_text=True, vertical='center' if k == 0 else 'top')
                c.border = thin
                if k == 0:
                    c.fill = fill
        for k, w in enumerate(width, 1):
            ws.column_dimensions[get_column_letter(k)].width = w
        ws.freeze_panes = 'A2'
        if data:
            ws.auto_filter.ref = ws.dimensions

    def v(x, c):
        return x[c] if x else ''
    S = [['결과', A['result']], ['단위', meta['unit']], ['쿼리 묶음', meta['base']], ['쿼리 생성', meta['at']]]
    S += [['대상', x] for x in meta['scope']] + [['작성', datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')]]
    for k in KEYS:
        u, txt = A['use'][k], '회신 없음'
        if u:
            txt = '%s, %d행' % (u['file'], len(u['rows']))
            if A['one'].get(k):
                txt += ', MASTER_CNT %s, DETAIL_CNT %s' % (A['one'][k]['MASTER_CNT'], A['one'][k]['DETAIL_CNT'])
            if len(A['hits'][k]) > 1:
                txt += ', 회신 %d번 중 마지막' % len(A['hits'][k])
        S.append(['[%s] %s' % (k, KTITLE[k]), txt])
    if len(A['hits']['O1']) > 1 and A['hits']['O1'][0]['rows']:
        x = A['hits']['O1'][0]
        S.append(['[O1] 첫 회신', '%s, MASTER_CNT %s, DETAIL_CNT %s' % (x['file'], x['rows'][0]['MASTER_CNT'], x['rows'][0]['DETAIL_CNT'])])
    S += [['유형 ' + k, A['cnt'].get(k, 0)] for k in ('일치', 'Oracle 많음', 'Oracle 적음', 'Oracle 없음', '값 다름', 'Oracle 에만 있음', '미검증')]
    S += [['ERROR 사유', x] for x in A['err']] + [['FAIL 사유', x] for x in A['fail']]
    sheet('요약', ['항목', '값'], S, [34, 110])

    def line(n, r):
        a, b = r['a'], r['b']
        return [n, r['type'], v(a or b, 'LOOKUP_GROUP'), v(a, 'VALID_YN'), v(b, 'VALID_YN'), v(a, 'DETAIL_CNT'), v(b, 'DETAIL_CNT'),
                (b['DETAIL_CNT'] - a['DETAIL_CNT']) if a and b else '', v(b, 'LAST_UPDATE_DATE'), r['j'], r['note']]
    hd = ['No', 'LOOKUP_TYPE', 'LOOKUP_GROUP', 'MSSQL VALID_YN', 'Oracle VALID_YN', 'MSSQL 상세 건수', 'Oracle 상세 건수', '차이(Oracle - MSSQL)', 'Oracle LAST_UPDATE_DATE', '판정', '비고']
    wd = [6, 36, 14, 10, 10, 12, 12, 14, 22, 16, 50]
    sheet('유형별 비교', hd, [line(n, r) for n, r in enumerate(A['rows'], 1)], wd)
    miss = [['Oracle 결과에 없음', r['type'], r['a']['DETAIL_CNT'], r['j'], r['note']] for r in A['rows'] if r['a'] and not r['b']]
    miss += [['입력한 유형이 MSSQL 결과에 없음', t, '', '확인 필요', ''] for t in A['miss_types']]
    sheet('빠진 키', ['No', '구분', 'LOOKUP_TYPE', 'MSSQL 상세 건수', '판정', '비고'], [[n] + x for n, x in enumerate(miss, 1)], [6, 30, 36, 14, 14, 50])
    less = [r for r in A['rows'] if r['a'] and r['b'] and r['b']['DETAIL_CNT'] < r['a']['DETAIL_CNT']]
    sheet('Oracle 적은 유형', hd, [line(n, r) for n, r in enumerate(less, 1)], wd)
    sheet('VALID_YN', ['Oracle 상세 VALID_YN', '건수', '판정'], [[r['VALID_YN'] or '빈 값', r['CNT'], '다름' if r in A['badyn'] else '맞음'] for r in A['R']['O3']], [22, 12, 10])
    sheet('건수 확인', ['확인', '값', '기준', '판정'], A['checks'], [60, 20, 20, 10])
    sheet('회신 파일', ['파일', '수정 시각', '크기(바이트)', '읽은 결과', '상태', '끝나지 않음, 확인할 것'],
          [[r['file'], r['at'], r['size'], r['keys'], '확인 필요' if r['why'] else '정상', '\n'.join(r['why'])] for r in A['files']], [60, 20, 12, 40, 12, 70])
    for n in range(1, 10):
        f = dst if n == 1 else '%s_%d.xlsx' % (dst[:-5], n)
        try:
            wb.save(f)
            return f
        except PermissionError:
            continue
    raise InputError('Excel 저장 실패(열려 있음): %s' % dst)


def reply(unit, paths):
    unit = unit.strip().upper()
    d = unit_dir(unit)
    mf = os.path.join(d, '_statements.json')
    if not os.path.exists(mf):
        raise InputError('_statements.json 없음. gen 을 먼저 실행: %s' % mf)
    with io.open(mf, encoding='utf-8') as fp:
        meta = json.load(fp)
    src = paths or [os.path.join(d, '회신')]
    files = collect(src)
    if not files:
        raise InputError('회신 파일 0개: %s' % ', '.join(src))
    A = analyze(meta, files)
    f = reply_xlsx(meta, A, os.path.join(d, meta['base'] + '_회신비교.xlsx'))
    print('[OUT]', os.path.relpath(f, ROOT).replace(os.sep, '/'))
    print('대상 :', ' · '.join(meta['scope']), '· 쿼리 묶음', meta['base'])
    for r in A['files']:
        print('[파일]', r['file'], '·', r['keys'])
    print('유형 :', ' · '.join('%s %d' % x for x in sorted(A['cnt'].items())) or '0건')
    for x in A['err']:
        print('[ERROR]', x)
    for x in A['fail']:
        print('[FAIL]', x)
    print('결과 :', A['result'])
    return {'PASS': 0, 'FAIL': 1, 'ERROR': 4}[A['result']]


def selftest():
    import tempfile, shutil, openpyxl
    meta = dict(unit='SSP', base='LOOKUP_이관_SSP_20261125_1344', at='t', scope=['그룹 = SSP', 'LOOKUP_TYPE = 조건 없음', '상세 제외 유형 = IF_STOCK_CHECK'], exclude=['IF_STOCK_CHECK'])
    T = [('A_TYPE', 'SSP', 'Y', 3), ('B_TYPE', 'SSP', 'Y', 5), ('IF_STOCK_CHECK', 'SSP', 'N', 0)]

    def tot(t): return (len(t), sum(r[3] for r in t))
    def orows(t): return [tuple(r) + ('2026-11-25 13:44:08',) for r in t]
    def sep(h, rows, s='\t'): return '\n'.join(s.join(str(c) for c in r) for r in [h] + rows) + '\n'
    def tab(h, rows): return '<table>' + ''.join('<tr>' + ''.join('<td>%s</td>' % c for c in r) + '</tr>' for r in [h] + rows) + '</table>'
    def md(h, rows): return sep(h, [['---'] * len(h)] + rows, ' | ') + '\n'

    def fixed(h, rows, page=0):
        w = [max(len(str(x)) for x in c) + 2 for c in zip(*([h] + rows))]
        def f(r): return ' '.join(str(x).ljust(k) for x, k in zip(r, w)).rstrip()
        hd = [f(h), ' '.join('-' * k for k in w)]
        out = list(hd)
        for k, r in enumerate(rows):
            if page and k and k % page == 0:
                out += [''] + hd
            out.append(f(r))
        return '\n'.join(out) + '\n\n%d rows selected.\n\n' % len(rows)
    def ora(t, mk): return '[O1]\n' + mk(COLS['O1'], [tot(t)]) + '\n[O2]\n' + mk(COLS['O2'], orows(t)) + '\n[O3]\n' + mk(COLS['O3'], [('N', 0), ('Y', tot(t)[1])])
    def mss(t, mk): return '[M1]\n' + mk(COLS['M1'], [tot(t)]) + '\n[M3]\n' + mk(COLS['M3'], t)
    def html(t): return '<html><body>' + ora(t, tab).replace('[O', '<p>[O').replace(']\n', ']</p>') + '</body></html>'
    M, OH = mss(T, sep), html(T)
    C1 = sep(COLS['M1'], [tot(T)], ',')
    big = [('T%02d' % k, 'SSP', 'Y', k) for k in range(1, 31)]
    less = [T[0], ('B_TYPE', 'SSP', 'Y', 4), T[2]]
    cases = [
        ('탭 글 + HTML', {'m.txt': M, 'o.html': OH}, 'PASS', {'일치': 3}),
        ('고정 폭, SQL*Plus 쪽 나눔 30유형', {'m.txt': mss(big, fixed), 'o.log': ora(big, lambda h, r: fixed(h, r, 14))}, 'PASS', {'일치': 30}),
        ('CSV 5개, 파일 이름으로 구분', {'M1.csv': C1, 'M3.csv': sep(COLS['M3'], T, ','), 'O1.csv': C1, 'O2.csv': sep(COLS['O2'], orows(T), ','), 'O3.csv': 'VALID_YN,CNT\nY,8\n'}, 'PASS', {'일치': 3}),
        ('막대 표', {'m.md': mss(T, md), 'o.md': ora(T, md)}, 'PASS', {'일치': 3}),
        ('열 이름 없이 값만', {'m.txt': '[M1]\n3\t8\n\n[M3]\n' + sep(T[0], T[1:]), 'o.html': OH}, 'PASS', {'일치': 3}),
        ('한 줄 건수', {'m.txt': '[M1] MASTER_CNT 3 · DETAIL_CNT 8\n[M3]\n' + sep(COLS['M3'], T), 'o.html': OH}, 'PASS', {'일치': 3}),
        ('Oracle 에 유형 없음', {'m.txt': M, 'o.html': html(T[:1] + T[2:])}, 'FAIL', {'일치': 2, 'Oracle 없음': 1}),
        ('Oracle 적음', {'m.txt': M, 'o.html': html(less)}, 'FAIL', {'일치': 2, 'Oracle 적음': 1}),
        ('Oracle 많음, Oracle 에만 있음', {'m.txt': M, 'o.html': html([('A_TYPE', 'SSP', 'Y', 9)] + T[1:] + [('Z', 'SSP', 'Y', 1)])}, 'PASS', {'일치': 2, 'Oracle 많음': 1, 'Oracle 에만 있음': 1}),
        ('마스터 VALID_YN 다름', {'m.txt': M, 'o.html': html([('A_TYPE', 'SSP', 'N', 3)] + T[1:])}, 'FAIL', {'일치': 2, '값 다름': 1}),
        ('상세 VALID_YN 소문자', {'m.txt': M, 'o.html': OH.replace('<td>Y</td><td>8</td>', '<td>y</td><td>8</td>')}, 'FAIL', {'일치': 3}),
        ('HTML 중간에 끊김', {'m.txt': M, 'o.html': OH[:OH.index('B_TYPE') + 8]}, 'ERROR', {'일치': 1, '미검증': 2}),
        ('글 중간에 끊김(건수 합으로 찾음)', {'m.txt': M.split('IF_STOCK')[0], 'o.html': OH}, 'ERROR', {'일치': 2, '미검증': 1}),
        ('HTML 끝만 없음', {'m.txt': M, 'o.html': OH.replace('</html>', '')}, 'ERROR', {'일치': 3}),
        ('표시된 행 수와 다름', {'m.txt': mss(T, fixed).replace('3 rows selected', '4 rows selected'), 'o.html': OH}, 'ERROR', {'일치': 3}),
        ('O3 없음', {'m.txt': M, 'o.html': OH.split('<p>[O3]')[0] + '</body></html>'}, 'ERROR', {'일치': 3}),
        ('Oracle 회신 없음', {'m.txt': M}, 'ERROR', {'미검증': 3}),
        ('빈 파일', {'m.txt': M, 'o.html': OH, 'z.log': ''}, 'ERROR', {'일치': 3}),
        ('MSSQL, Oracle 구분 안 되는 건수', {'m.txt': M, 'o.html': OH, 'q.csv': C1}, 'ERROR', {'일치': 3}),
        ('O1 두 번 = 마지막', {'m.txt': M, 'o.html': OH.replace('<p>[O1]</p>', '<p>[O1]</p>' + tab(COLS['O1'], [(1, 1)]) + '<p>[O1]</p>')}, 'PASS', {'일치': 3}),
        ('다른 묶음 회신', {'m.txt': M + '\nLOOKUP_이관_SSP_20261124_0900\n', 'o.html': OH}, 'ERROR', {'일치': 3}),
        ('오류 문구', {'m.txt': M, 'o.html': OH, 'e.log': 'ORA-00942: table or view does not exist\n'}, 'ERROR', {'일치': 3}),
    ]
    want_sheets = ['요약', '유형별 비교', '빠진 키', 'Oracle 적은 유형', 'VALID_YN', '건수 확인', '회신 파일']
    bad = 0
    for name, fs, want, cnt in cases:
        d = tempfile.mkdtemp(prefix='lkreply_')
        try:
            for k, b in fs.items():
                with io.open(os.path.join(d, k), 'w', encoding='utf-8', newline='\n') as fp:
                    fp.write(b)
            A = analyze(meta, collect([d]))
            wb = openpyxl.load_workbook(reply_xlsx(meta, A, os.path.join(d, 't_회신비교.xlsx')))
            n1 = sum(1 for r in A['rows'] if r['a'] and not r['b'])
            n2 = sum(1 for r in A['rows'] if r['a'] and r['b'] and r['b']['DETAIL_CNT'] < r['a']['DETAIL_CNT'])
            ok = (A['result'] == want and dict(A['cnt']) == cnt and wb.sheetnames == want_sheets and wb['유형별 비교'].max_row == len(A['rows']) + 1
                  and wb['빠진 키'].max_row == n1 + 1 and wb['Oracle 적은 유형'].max_row == n2 + 1 and wb['회신 파일'].max_row == len(fs) + 1)
            bad += not ok
            print('PASS' if ok else 'FAIL', name, '' if ok else (A['result'], dict(A['cnt']), A['err'], A['fail']))
        finally:
            shutil.rmtree(d, ignore_errors=True)
    print('selftest %d/%d' % (len(cases) - bad, len(cases)))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1:] == ['selftest']:
        sys.exit(selftest())
    if len(sys.argv) < 4 or sys.argv[1] not in ('gen', 'verify', 'reply') or sys.argv[2] != '--module':
        print(__doc__); sys.exit(2)
    try:
        if sys.argv[1] == 'reply':
            sys.exit(reply(sys.argv[3], sys.argv[4:]))
        sys.exit((gen if sys.argv[1] == 'gen' else verify)(sys.argv[3]))
    except InputError as e:
        print('[FAIL] 입력 오류 :', e); sys.exit(3)
