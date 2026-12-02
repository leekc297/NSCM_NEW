# -*- coding: utf-8 -*-
"""케이스 정의 → 클라우드 전달 SQL, 목록 xlsx, README(Doc/verify/_common/SSP_BATCH_VT)"""
import os, re, csv, sys, json, shutil, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vt
import fix6_lines
OUT = vt.OUT; KIND = vt.KIND
HEAD = 'SET DEFINE OFF\nSET SERVEROUTPUT ON SIZE UNLIMITED\nSET LINESIZE 250\nSET PAGESIZE 300\nSET TAB OFF\nSET SQLBLANKLINES ON\nALTER SESSION SET CURRENT_SCHEMA = SCM_MGR;\n'
GNAME = {'CUTOFF': '81, 82 CUTOFF', 'P40': '40 출하계획', 'PACKER': 'Packer 출하계획', 'EE': '전극 출하계획', 'ALLESS': '통합 스냅샷, ESS 확정', 'RCV_WMS': '수신 I/F(OWMS, IWMS, FP)', 'RCV_MES': '수신 I/F(MES)',
         'RCV_SCS': '수신 I/F(SCS)', 'ERP': 'ERP 문서, PO 수신', 'SEND': '송신, 동기화', 'KPI': 'KPI, BI', 'SMS': '문자, 로그', 'MAIL': '메일', 'DNM': '재고와 실적 가공, 러너'}


def w(rel, s):
    f = os.path.join(OUT, rel); os.makedirs(os.path.dirname(f), exist_ok=True)
    s = wrap(s)
    with open(f, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(s)


def wrap(s):
    """SQL*Plus 한 줄 2,499자 한도. 긴 줄은 작은따옴표 밖의 공백에서 나눔"""
    out = []
    for ln in s.split('\n'):
        while len(ln.encode('utf-8')) > 2000:
            inq = False; cut = 0
            for i, ch in enumerate(ln[:1600]):
                if ch == "'":
                    inq = not inq
                if ch == ' ' and re.match(r' (AND|FROM|WHERE|UNION|OR|JOIN|ORDER|GROUP|SELECT|VALUES|SET) ', ln[i:i + 9]) and i > 400:
                    cut = i
            if not cut:
                cut = ln.rfind(',', 400, 1500) + 1
            if not cut:
                break
            out.append(ln[:cut]); ln = '      ' + ln[cut:].lstrip()
        out.append(ln)
    return '\n'.join(out)


def results():
    """사내 실행 결과. 시험 엔진이 있으면 DB 에서 읽어 facts/results.csv 에 남기고, 없으면 그 파일을 씀"""
    f = os.path.join(vt.FACTS, 'results.csv'); R = {}
    try:
        cx, c = vt.db()
        c.execute("""select l.case_id,l.run_no,l.status,l.result,l.run_err,l.note,to_char(l.start_dt,'yyyy-mm-dd hh24:mi:ss'),round((l.end_dt-l.start_dt)*86400),
          (select nvl(sum(b.diff_cnt),0) from zz_sspvt_bk b where b.case_id=l.case_id and b.run_no=l.run_no),
          (select listagg(substr(g.name,1,60)||'='||substr(g.actual,1,60),' / ' on overflow truncate) within group(order by g.seq) from zz_sspvt_log g where g.case_id=l.case_id and g.run_no=l.run_no and g.kind='CHECK' and g.result='FAIL')
          from zz_sspvt_ledger l where l.case_id<>'BLOCK' order by l.case_id,l.run_no""")
        rows = [[str(x.read()) if hasattr(x, 'read') else ('' if x is None else str(x)) for x in r] for r in c.fetchall()]
        if rows:
            with open(f, 'w', encoding='utf-8-sig', newline='') as fh:
                x = csv.writer(fh); x.writerow(['case', 'run', 'status', 'result', 'err', 'note', 'start', 'sec', 'diff', 'fails']); x.writerows(rows)
    except Exception as e:
        print('결과 조회 안 됨', str(e)[:100])
    if os.path.exists(f):
        for r in csv.DictReader(open(f, encoding='utf-8-sig')):
            R[r['case']] = r
    return R


def rtext(x, r):
    if x.get('skip'):
        return x['skip']
    if x['kind'] == 4:
        return '사내 실행 안 함(종류 4는 파싱만)'
    if x.get('inhouse') == 'N':
        return '사내 실행 안 함: ' + x.get('why', '')
    if not r:
        return '미실행'
    return {'RESTORED': r['result'], 'NODATA': '대상 없음', 'SRCDIFF': '원문 다름', 'ABORT': '중지'}.get(r['status'], r['status'] + ' ' + r['result'])


def case_head(x):
    L = [f"-- {x['id']} [{KIND[x['kind']]}] {x['sp']}", f"-- 내용: {x['title']}", f"-- 조건(원문 {x['line']}줄): {' '.join(str(x['cond']).split())[:600]}", f"-- 데이터 변경: {' '.join(str(x['force']).split())[:600]}", f"-- 기대 결과: {' '.join(str(x['expect']).split())[:600]}"]
    if x.get('when'):
        L.append('-- 실행 가능 시각: ' + x['when'])
    if x.get('sends'):
        L.append('-- 외부 송신: ' + x['sends'])
    if x.get('defect'):
        L.append('-- SP 결함: ' + ' '.join(x['defect'].split()))
    L.append('-- 방식: ' + ('배치가 COMMIT 하지 않아 판정 뒤 ROLLBACK 함' if x.get('mode') == 'TXN' else '바꾸기 전 행을 백업 테이블에 두고 2_RESTORE 로 되돌림'))
    return '\n'.join(L) + '\n'


def dup_rows(LR):
    """SP, 공백 뺀 원문 줄, 조건이 같은 목록 행 묶음(2행 이상)"""
    d = {}
    for h, _xs in LR:
        d.setdefault((h['sp'], re.sub(r'\s+', '', str(h['line'])), str(h['cond'])), []).append(h)
    return [(k, v) for k, v in d.items() if len(v) > 1]


def dup_check(LR, apart):
    """같은 지점 묶음을 출력하고, APART 에 없는 행이 든 묶음이 있으면 멈춤"""
    D = dup_rows(LR); bad = []
    for (sp, line, cond), v in D:
        ids = ', '.join(x['id'] for x in v); new = [x['id'] for x in v if x['id'] not in apart]
        print('같은 지점 묶음', sp, line, '/', ' '.join(cond.split())[:100], '/', ids, '/', 'APART 에 없음 ' + ', '.join(new) if new else 'APART')
        if new:
            bad.append(ids)
    print('목록 중복', len(bad), '묶음, APART', len(D) - len(bad), '묶음')
    if bad:
        raise SystemExit('저장하지 않음. 목록 중복 ' + str(len(bad)) + '묶음(' + ' | '.join(bad) + '). dedup.py 의 MERGE 또는 APART 에 적은 뒤 다시 실행')


def apart_rows(apart):
    """중복 정리 시트의 APART 행. apart 가 {VT 번호: 사유} 면 사유를, 집합이면 사유 미기재로 적음"""
    why = apart if isinstance(apart, dict) else {}
    return [['다른 지점으로 남김', i, i, why.get(i) or '사유 미기재'] for i in sorted(apart)]


def main():
    import dedup
    dup_check(dedup.rows(vt.cases())[0], dedup.APART)  # 기존 파일을 지우기 전에 확인
    if os.path.isdir(os.path.join(OUT, 'cases')):
        shutil.rmtree(os.path.join(OUT, 'cases'))
    for f in os.listdir(OUT) if os.path.isdir(OUT) else []:
        if f.startswith('ALL_') and f.endswith('.sql'):
            os.remove(os.path.join(OUT, f))
    eng = open(os.path.join(vt.HERE, 'engine.sql'), encoding='utf8').read(); parts = [p.strip() for p in re.split(r'^/\s*$', eng, flags=re.M) if p.strip()]; S = HEAD.replace('SET SERVEROUTPUT', 'SET SERVEROUTPUT')
    S = '-- 시험 엔진 설치. SCM_MGR 로 1회 실행. 운영 DB(OCGSCMP)에서는 케이스가 실행되지 않음\n' + S
    for p in parts:
        if p.upper().startswith('CREATE TABLE'):
            S += "\nBEGIN\n  EXECUTE IMMEDIATE q'~" + p + "~';\nEXCEPTION\n  WHEN OTHERS THEN IF SQLCODE <> -955 THEN RAISE; END IF;\nEND;\n/\n"
        else:
            S += '\n' + p + '\n/\n'
    S += "\nSELECT NAME, TYPE, LINE, TEXT FROM USER_ERRORS WHERE NAME = 'ZZ_SSPVT';\nSELECT OBJECT_NAME, OBJECT_TYPE, STATUS FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME LIKE 'ZZ\\_SSPVT%' ESCAPE '\\' AND OBJECT_NAME NOT LIKE 'ZZ\\_SSPVT\\_B\\_%' ESCAPE '\\' ORDER BY 2, 1;\n"
    w('00_SETUP.sql', S)
    allc = vt.cases(); sps = sorted({x['sp'] for x in allc})
    fps = ' UNION ALL\n'.join(f"  SELECT '{s}' AS SP, {vt.fp(s)[0] or 0} AS LN, {vt.fp(s)[1] or 0} AS CH FROM DUAL" for s in sps)
    insp = ', '.join("'" + x + "'" for x in sps + ['ZZ_SSPVT'])
    w('02_PRECHECK.sql', '-- 실행 전 점검(조회 전용)\n' + HEAD + f"""
PROMPT 1. DB 이름(OCGSCMP 로 시작하면 실행하지 않음)과 시험일
SELECT SYS_CONTEXT('USERENV', 'DB_NAME') AS DB_NAME, TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS NOW_DT FROM DUAL;

PROMPT 2. 켜져 있는 SSP 잡. 0건이어야 함. 나오면 시험 동안 끔
SELECT JOB_NAME, ENABLED, STATE, TO_CHAR(NEXT_RUN_DATE, 'YYYY-MM-DD HH24:MI') AS NEXT_RUN FROM ALL_SCHEDULER_JOBS WHERE OWNER = 'SCM_MGR' AND ENABLED = 'TRUE' AND (JOB_NAME LIKE '%SSP%' OR UPPER(JOB_ACTION) LIKE '%SSP%');

PROMPT 3. 시험 대상 프로그램 컴파일 상태. 0건이어야 함
SELECT OBJECT_NAME, OBJECT_TYPE, STATUS FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND STATUS = 'INVALID' AND OBJECT_NAME IN ({insp});

PROMPT 4. 원문이 시험 작성 때(사내 2026-11-30)와 다른 프로그램. 나오면 그 프로그램 케이스는 중지됨
WITH F AS (
{fps}
)
SELECT F.SP, F.LN AS EXPECT_LINES, X.LN AS LINES, F.CH AS EXPECT_CHARS, X.CH AS CHARS
  FROM F LEFT JOIN (SELECT NAME, COUNT(*) AS LN, SUM(LENGTH(REPLACE(TEXT, CHR(13)))) AS CH FROM ALL_SOURCE WHERE OWNER = 'SCM_MGR' AND TYPE = 'PROCEDURE' GROUP BY NAME) X ON X.NAME = F.SP
 WHERE F.LN > 0 AND (X.LN IS NULL OR X.LN <> F.LN OR X.CH <> F.CH)
 ORDER BY 1;

PROMPT 5. 원복하지 않은 케이스. 0건이어야 함(BLOCK 은 발송 차단 중이라는 뜻)
SELECT CASE_ID, RUN_NO, STATUS, RESULT, TO_CHAR(START_DT, 'YYYY-MM-DD HH24:MI:SS') AS START_DT FROM ZZ_SSPVT_LEDGER WHERE STATUS IN ('RUNNING', 'RAN');

PROMPT 6. 당일 진행 표시(81, 82와 전극)
SELECT '81_82' AS DIV, CURRENT_PLAN_DATE_YN AS CUR, COUNT(*) AS CNT FROM SSP_MST_SHIP_PLAN_SCHEDULE WHERE PLAN_START_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD') GROUP BY CURRENT_PLAN_DATE_YN
UNION ALL
SELECT 'EE', CURRENT_PLAN_DATE_YN, COUNT(*) FROM SSP_MST_SHIP_PLAN_SCHEDULE_EE WHERE PLAN_START_YYYYMMDD = TO_CHAR(SYSDATE, 'YYYYMMDD') GROUP BY CURRENT_PLAN_DATE_YN;

PROMPT 7. 담당자에게 중지를 확인받을 것: ERP, SCS, FP, PSCM 송신 배치와 문자 송신 프로그램(종류 4 케이스를 실행할 때)
""")
    w('01_BLOCK_SEND.sql', '-- 문자, 메일 수신자를 백업하고 막음. 시험 시작 때 1회\n' + HEAD + "\nBEGIN\n  ZZ_SSPVT.P_BLOCK;\nEND;\n/\n\nSELECT 'SMS' AS KIND, COUNT(*) AS ACTIVE_CNT FROM SCM_ADM_RECIPIENT_LIST WHERE CATEGORY_ID IN (45, 52, 57, 67, 75, 106) AND VALID_YN = 'Y'\nUNION ALL\nSELECT 'LOOKUP', COUNT(*) FROM SCM_ADM_LOOKUP_MASTER_DETAIL WHERE VALID_YN = 'Y' AND LOOKUP_TYPE IN ('SPEED_CALL_CATEGORY_ID', 'WARNING_MAIL_SEND', 'WARNING_MAIL_SEND_40', 'SHIP_REQ_DEL_MAIL_SEND', 'WARNING_MAIL_SEND_SCSBOH_40', 'SHIP_PLAN_INTER_COM_MAIL_SEND');\n")
    w('98_UNBLOCK_SEND.sql', '-- 문자, 메일 수신자를 되돌림. 시험이 끝난 뒤 1회\n' + HEAD + "\nBEGIN\n  ZZ_SSPVT.P_UNBLOCK;\nEND;\n/\nSELECT CASE_ID, RUN_NO, STATUS FROM ZZ_SSPVT_LEDGER WHERE CASE_ID = 'BLOCK' ORDER BY RUN_NO DESC;\n")
    w('99_RESTORE_ALL.sql', '-- 원복하지 않은 케이스를 나중 것부터 전부 되돌림(비상용)\n' + HEAD + "\nBEGIN\n  ZZ_SSPVT.P_RESTORE_ALL;\nEND;\n/\nSELECT CASE_ID, RUN_NO, STATUS FROM ZZ_SSPVT_LEDGER WHERE STATUS IN ('RUNNING', 'RAN');\n")
    w('97_REPORT.sql', '-- 케이스별 판정과 원복 결과(마지막 실행 기준)\n' + HEAD + """
SELECT CASE_ID, KIND, SUBSTR(SP_NAME, 1, 45) AS SP_NM, STATUS, RESULT, TO_CHAR(START_DT, 'MM-DD HH24:MI:SS') AS START_DT, ROUND((END_DT - START_DT) * 86400) AS SEC
     , (SELECT SUM(B.DIFF_CNT) FROM ZZ_SSPVT_BK B WHERE B.CASE_ID = L.CASE_ID AND B.RUN_NO = L.RUN_NO) AS RESTORE_DIFF
     , SUBSTR(RUN_ERR, 1, 90) AS RUN_ERR
  FROM ZZ_SSPVT_LEDGER L
 WHERE RUN_NO = (SELECT MAX(RUN_NO) FROM ZZ_SSPVT_LEDGER M WHERE M.CASE_ID = L.CASE_ID)
 ORDER BY CASE_ID;

SELECT KIND, RESULT, STATUS, COUNT(*) AS CNT FROM ZZ_SSPVT_LEDGER L WHERE CASE_ID <> 'BLOCK' AND RUN_NO = (SELECT MAX(RUN_NO) FROM ZZ_SSPVT_LEDGER M WHERE M.CASE_ID = L.CASE_ID) GROUP BY KIND, RESULT, STATUS ORDER BY 1, 2, 3;

PROMPT 불일치한 확인 항목
SELECT CASE_ID, SUBSTR(NAME, 1, 60) AS CHECK_NM, SUBSTR(EXPECT, 1, 50) AS EXPECT, SUBSTR(ACTUAL, 1, 80) AS ACTUAL FROM ZZ_SSPVT_LOG G WHERE RESULT = 'FAIL' AND RUN_NO = (SELECT MAX(RUN_NO) FROM ZZ_SSPVT_LEDGER M WHERE M.CASE_ID = G.CASE_ID) ORDER BY SEQ;
""")
    w('99_CLEANUP.sql', '-- 시험 엔진과 백업 테이블 삭제. 원복하지 않은 케이스나 발송 차단이 남아 있으면 멈춤\n' + HEAD + """
DECLARE
  N NUMBER;
BEGIN
  SELECT COUNT(*) INTO N FROM ZZ_SSPVT_LEDGER WHERE STATUS IN ('RUNNING', 'RAN');
  IF N > 0 THEN RAISE_APPLICATION_ERROR(-20900, '원복하지 않은 것이 ' || N || '건 있음. 98_UNBLOCK_SEND.sql, 99_RESTORE_ALL.sql 먼저 실행'); END IF;
  FOR T IN (SELECT TABLE_NAME FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME LIKE 'ZZ\\_SSPVT\\_%' ESCAPE '\\') LOOP
    EXECUTE IMMEDIATE 'DROP TABLE SCM_MGR.' || T.TABLE_NAME || ' PURGE';
  END LOOP;
  EXECUTE IMMEDIATE 'DROP PACKAGE SCM_MGR.ZZ_SSPVT';
END;
/
""")
    for g in vt.GROUPS:
        cs = [x for x in vt.load(g) if not x.get('skip')]
        if not cs:
            continue
        for tag, sel in (('', [x for x in cs if x['kind'] != 4]), ('_KIND4', [x for x in cs if x['kind'] == 4])):
            if not sel:
                continue
            body = f"-- {GNAME[g]} 케이스 {len(sel)}건을 차례로 실행하고 건마다 바로 되돌림\n" + ('-- 종류 4(제외): 계획, 확정, 송신 자료가 생겼다가 지워짐. 02_PRECHECK 7번의 송신 배치 중지를 확인한 뒤 실행\n' if tag else '') + HEAD
            for x in sel:
                body += f"\nPROMPT {x['id']}\n" + case_head(x) + vt.block(x) + f"\n/\nBEGIN\n  ZZ_SSPVT.P_RESTORE('{x['id']}');\nEND;\n/\n"
            w(f'ALL_{g}{tag}.sql', body)
        for x in cs:
            w(f"cases/{g}/{x['id']}_1_RUN.sql", case_head(x) + HEAD + '\n' + vt.block(x) + '\n/\n')
            w(f"cases/{g}/{x['id']}_2_RESTORE.sql", f"-- {x['id']} 원복과 대조. 차이 0건이면 원복 완료\n" + HEAD + f"\nBEGIN\n  ZZ_SSPVT.P_RESTORE('{x['id']}');\nEND;\n/\nSELECT TAB, CNT AS BACKUP_CNT, RESTORED_YN, DIFF_CNT, SUBSTR(WHERE_SQL, 1, 120) AS WHERE_SQL FROM ZZ_SSPVT_BK WHERE CASE_ID = '{x['id']}' AND RUN_NO = (SELECT MAX(RUN_NO) FROM ZZ_SSPVT_LEDGER WHERE CASE_ID = '{x['id']}') ORDER BY N;\n")
    xlsx(allc)
    long = [(f, max(len(l.encode()) for l in open(os.path.join(d, f), encoding='utf8'))) for d, _s, fs in os.walk(OUT) for f in fs if f.endswith('.sql')]
    print('SQL', len(long), '한 줄 2,400바이트 넘는 파일', [x for x in long if x[1] > 2400][:10])


def xlsx(allc):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
    from openpyxl.utils import get_column_letter
    R = results(); jobs = {}
    for r in csv.DictReader(open(os.path.join(vt.FACTS, 'src_hash.csv'), encoding='utf-8-sig')):
        jobs[r['sp']] = r['jobs'].replace('|', ', ')
    wb = Workbook(); thin = Side(style='thin', color='BFBFBF'); bd = Border(thin, thin, thin, thin); hf = PatternFill('solid', fgColor='1F4E78')

    def sheet(ws, head, rows, widths, fills=None):
        ws.append(head)
        for r in rows:
            ws.append([('' if v is None else (v if isinstance(v, (int, float)) else str(v)[:32000])) for v in r])
        for c in ws[1]:
            c.font = Font(name='맑은 고딕', size=10, bold=True, color='FFFFFF'); c.fill = hf; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True); c.border = bd
        for row in ws.iter_rows(min_row=2):
            for c in row:
                c.font = Font(name='맑은 고딕', size=9); c.alignment = Alignment(vertical='top', wrap_text=True); c.border = bd
                if fills and c.value in fills:
                    c.fill = PatternFill('solid', fgColor=fills[c.value])
        for i, x in enumerate(widths, 1):
            ws.column_dimensions[get_column_letter(i)].width = x
        ws.freeze_panes = 'D2' if len(head) > 8 else 'A2'; ws.auto_filter.ref = ws.dimensions; ws.row_dimensions[1].height = 30

    def txt(x, ops):
        return '\n'.join((f"{s[1]} / {s[2]}" if s[0] in ('backup', 'var', 'eq', 'ge', 'same', 'changed') else ' '.join(str(v) for v in s[1:])) for s in x['steps'] if s[0] in ops)
    import dedup
    LR, ctl = dedup.rows(allc); no = {}
    u = lambda xs, k: chr(10).join(dict.fromkeys(str(x.get(k) or '').strip() for x in xs if str(x.get(k) or '').strip()))
    ws = wb.active; ws.title = '목록'; rows = []
    for n, (h, xs) in enumerate(LR, 1):
        for x in xs:
            no[x['id']] = n
        res = list(dict.fromkeys(rtext(x, R.get(x['id'])) for x in xs))
        rows.append([n, GNAME[h['group']], h['sp'], h.get('jobs') or jobs.get(h['sp'], ''), '강제 불가' if h.get('skip') else f"{h['kind']}. {KIND[h['kind']]}", u(xs, 'title'), h['line'], u(xs, 'force'), u(xs, 'expect'), u(xs, 'when'), u(xs, 'sends'), u(xs, 'v12'),
                     ', '.join(x['id'] for x in xs), len(xs), res[0] if len(res) == 1 else chr(10).join(f"{x['id']} {rtext(x, R.get(x['id']))}" for x in xs), chr(10).join(dict.fromkeys(v for x in xs for v in (x.get('defect', ''), x.get('why', '')) if v))])
    sheet(ws, ['No', '묶음', '배치 SP', '잡', '종류', 'VALIDATION', '원문 줄', '강제 방법', '기대 결과', '실행 가능 시각', '외부 송신', 'V12 사전점검 No', 'VT 번호', '케이스 수', '사내 실행 결과', '비고, SP 결함'], rows,
          [5, 16, 34, 34, 11, 50, 12, 46, 46, 22, 26, 10, 22, 8, 22, 44], {'PASS': 'C6EFCE', 'FAIL': 'FFC7CE', '미실행': 'FFEB9C'})
    ws = wb.create_sheet('목록별쿼리'); rows = []
    for n, x in enumerate(allc, 1):
        r = R.get(x['id'], {})
        rows.append([no.get(x['id'], '대조'), x['id'], GNAME[x['group']], x['sp'], x.get('jobs') or jobs.get(x['sp'], ''), f"{x['kind']}. {KIND[x['kind']]}", x['title'], x['line'], x['cond'], x['force'], txt(x, ('dml',)), x['expect'],
                     '\n'.join(' '.join('' if v is None else str(v) for v in s) for s in x['steps'] if s[0] in ('same', 'changed', 'eq', 'ge', 'log', 'raised', 'outlike', 'sms')),
                     '' if x.get('skip') else ('ROLLBACK' if x.get('mode') == 'TXN' else '백업 테이블로 원복'), '\n'.join(f"{s[1]}: {s[2]}" for s in x['steps'] if s[0] == 'backup'), x.get('sends', ''), x.get('when', ''), x.get('v12', ''),
                     rtext(x, r), r.get('start', ''), r.get('diff', ''), '\n'.join(v for v in (x.get('defect', ''), x.get('why', ''), r.get('note', ''), r.get('fails', '')) if v), '' if x.get('skip') else f"cases/{x['group']}/{x['id']}_1_RUN.sql"])
    sheet(ws, ['목록 No', 'VT 번호', '묶음', '배치 SP', '잡', '종류', 'VALIDATION', '원문 줄', '조건 원문', '데이터 변경', '변경 SQL', '기대 결과', '판정 항목', '원복 방식', '원복 대상', '외부 송신', '실행 가능 시각', 'V12 사전점검 No', '사내 실행 결과', '실행 시각', '원복 차이', '비고, SP 결함', '실행 파일'], rows,
          [5, 13, 16, 34, 34, 9, 40, 10, 44, 36, 50, 36, 50, 14, 40, 24, 20, 10, 18, 18, 8, 40, 32], {'PASS': 'C6EFCE', 'FAIL': 'FFC7CE', '미실행': 'FFEB9C'})
    ws = wb.create_sheet('대조용 케이스')
    sheet(ws, ['VT 번호', '묶음', '배치 SP', '내용', '강제 방법', '기대 결과', '사내 실행 결과'], [[x['id'], GNAME[x['group']], x['sp'], x['title'], x['force'], x['expect'], rtext(x, R.get(x['id']))] for x in ctl], [14, 18, 38, 56, 46, 46, 18], {'PASS': 'C6EFCE'})
    ws = wb.create_sheet('중복 정리'); rows = [['제거', i, k, why] for i, (k, why) in dedup.DROP.items()]
    for h, xs in LR:
        if len(xs) > 1:
            rows.append(['목록 1행으로 합침', ', '.join(x['id'] for x in xs[1:]), h['id'], f"{h['sp']} 원문 {h['line']}줄 같은 지점의 값 변형 {len(xs)}건"])
    for x in ctl:
        rows.append(['VALIDATION 목록에서 뺌', x['id'], '', '정상 처리 대조용'])
    rows += apart_rows(dedup.APART)
    sheet(ws, ['구분', '대상 VT', '남는 VT', '사유'], rows, [24, 40, 20, 80])
    ws = wb.create_sheet('SP별 요약'); rows = []
    for sp in sorted({x['sp'] for x in allc} | set(jobs)):
        L = [x for x in allc if x['sp'] == sp]; k = [sum(1 for x in L if x['kind'] == i and not x.get('skip')) for i in (1, 2, 3, 4)]; res = [rtext(x, R.get(x['id'])) for x in L if x['kind'] != 4 and not x.get('skip')]
        rows.append([sp, jobs.get(sp, ''), *k, sum(1 for x in L if x.get('skip')), res.count('PASS'), res.count('FAIL'), sum(1 for v in res if v not in ('PASS', 'FAIL')), '' if L else '케이스 없음(호출용 SP, 목록 시트의 부모 SP 에서 확인)'])
    sheet(ws, ['배치 SP', '잡', '건너뜀', '오류', '알림', '제외', '발생 불가, 강제 불가', '사내 PASS', '사내 FAIL', '사내 그 밖', '비고'], rows, [42, 60, 8, 8, 8, 8, 12, 10, 10, 10, 50])
    ws = wb.create_sheet('원복 대상 테이블'); T = {}
    for x in allc:
        for s in x['steps']:
            if s[0] == 'backup':
                T.setdefault(s[1], []).append(x['id'])
    sheet(ws, ['테이블', '케이스 수', '케이스'], [[t, len(set(v)), ', '.join(sorted(set(v)))] for t, v in sorted(T.items())], [40, 10, 140])
    f = os.path.join(vt.FACTS, 'defect_asis.csv')
    if os.path.exists(f):
        D = list(csv.reader(open(f, encoding='utf-8'))); ws = wb.create_sheet('SP 결함 대조'); sheet(ws, D[0], D[1:], [6, 44, 70, 26, 60, 14, 36], {'전환 차이': 'FFC7CE', '미확인': 'FFEB9C'})
    ws = wb.create_sheet('분기 배정'); rows = []
    for g in vt.GROUPS:
        f = os.path.join(vt.HERE, 'cases', g + '_cover.csv')
        if os.path.exists(f):
            for r in csv.DictReader(open(f, encoding='utf-8-sig')):
                rows.append([g, r.get('sp'), fix6_lines.m(r.get('sp'), r.get('line')), r.get('text'), r.get('verdict'), ', '.join(dict.fromkeys(dedup.DROP.get(i.strip(), (i.strip(),))[0] for i in (r.get('case_id') or '').split(','))), r.get('reason')])
    sheet(ws, ['묶음', 'SP', '원문 줄', '원문', '판정', 'VT 번호', '사유'], rows, [12, 40, 10, 80, 12, 20, 60])
    os.makedirs(OUT, exist_ok=True)
    dup_check(LR, dedup.APART)
    for nm in ('SSP_BATCH_VALIDATION_LIST.xlsx', 'SSP_BATCH_VALIDATION_LIST_v2.xlsx', 'SSP_BATCH_VALIDATION_LIST_v3.xlsx'):  # 열려 있으면 다음 이름
        try:
            wb.save(os.path.join(OUT, nm)); print('저장', nm); break
        except PermissionError:
            print('열려 있어 저장 안 됨', nm)
    print('목록', len(LR), '행, 목록별쿼리', len(allc), '건, 대조용', len(ctl))


if __name__ == '__main__':
    main()
