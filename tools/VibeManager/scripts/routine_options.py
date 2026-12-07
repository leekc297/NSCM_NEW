# -*- coding: utf-8 -*-
"""작업 고르기 Routine work 입력 POPUP 의 선택 목록(2026-12-04 사용자 지시 'BATCH JOB 속도개선 = JOB NAME, PKG, SP 를 1개 이상 입력 또는 선택,
  UI 속도개선 = UI_ID, 조회/저장 구분, 어떤 부분인지 입력. 값 입력, 선택은 VS Code 상단 입력 상자 대신 POPUP')
  출처 = 사내 ZIOUI1(SCM_MGR) 조회만
    batch   = ALL_SCHEDULER_JOBS(JOB 이름, 상태, 마지막 시작, 걸린 시간, JOB 안 프로시저) + SCM_SYS_LOG_BATCH 최근 30일 PROGRAM_NAME(건수, 마지막 시각)
    screens = SCM_ADM_MNU_M 화면(MNU_TP_CD SCREEN, POPUP · USE_YN Y)
    parts   = SCM_ADM_MNU_BTN_MPG_M 화면별 시트, 버튼, 호출 프로시저(USE_YN Y) · 구분 = 조회, 저장, 기타
  출력 = .vibe/prompt_catalog/routine_options.json (임시 파일에 쓴 뒤 바꿔치기)
  사용: python routine_options.py [--root <프로젝트 루트>]
  SCM_SYS_LOG_BATCH 는 195,627행(2026-11-22 통계), 인덱스 없음 → 최근 30일 조건 1번 읽기"""
import sys, os, io, re, json, time, datetime

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
if '--root' in sys.argv:
    ROOT = os.path.abspath(sys.argv[sys.argv.index('--root') + 1])
OWNER = 'SCM_MGR'
KEYWORDS = {'BEGIN', 'END', 'NULL', 'COMMIT', 'ROLLBACK', 'RAISE', 'RETURN', 'IF', 'THEN', 'ELSE', 'ELSIF', 'LOOP', 'EXIT', 'DECLARE', 'EXCEPTION', 'WHEN', 'OTHERS',
            'DBMS_OUTPUT.PUT_LINE', 'DBMS_LOCK.SLEEP', 'DBMS_SESSION.SLEEP', 'SYSDATE', 'TRUNC', 'TO_CHAR', 'TO_DATE', 'NVL', 'SUBSTR', 'INTO', 'VALUES', 'SELECT', 'AND', 'OR'}
READ_BTN = re.compile(r'^(SEARCH|GET|RETRIEVE|EXCEL|SPREAD_TITLE|FORM_DATA|SP_VER|TITLE|MEASURE_SELECT|COLUMN_SETUP|CHECK|IF_CHECK)|CHECK$', re.I)  # CHECK 로 시작, 끝 = 확인 조회
READ_API = re.compile(r'_(GET|SEARCH|POPUP|LIST|SELECT|COMBO|CALENDAR)(_|$)', re.I)
WRITE_BTN = re.compile(r'(SAVE|INSERT|DELETE|UPLOAD|CONFIRM|APPROVE|REJECT|CANCEL|COMPLETE|REQUEST|TRANSFER|FIX|UNFIX|UNSET|EXECUTE|CUTOFF|MERGE|SET_|SYNC|STOP|ADD|NEW|REPLACE|STATUS_UPDATE)', re.I)


def kind_of(btn, api):
    b, a = (btn or '').upper(), (api or '').upper()
    if READ_BTN.search(b) or (not WRITE_BTN.search(b) and READ_API.search(a)):
        return '조회'
    if WRITE_BTN.search(b) or re.search(r'_(SAVE|INS|UPD|DEL|MERGE)', a):
        return '저장'
    return '기타'


def lob(v):
    return v.read() if hasattr(v, 'read') else (v or '')


def procs_in(action):
    a = re.sub(r'--[^\n]*', ' ', re.sub(r'/\*.*?\*/', ' ', action.upper(), flags=re.S))
    out = []
    for n in re.findall(r'\b([A-Z][A-Z0-9_$#]*(?:\.[A-Z][A-Z0-9_$#]*)?)\s*[(;]', a):
        if n in KEYWORDS or n.split('.')[0] in ('DBMS_OUTPUT', 'DBMS_LOCK', 'DBMS_SESSION', 'DBMS_SCHEDULER', 'DBMS_STATS', 'UTL_MAIL'):
            continue
        if n not in out:
            out.append(n)
    return out


def dur(v):
    if v is None:
        return ''
    s = int(v.total_seconds()) if hasattr(v, 'total_seconds') else 0
    return '%d초' % s if s < 60 else ('%d분 %d초' % (s // 60, s % 60) if s < 3600 else '%d시간 %d분' % (s // 3600, s % 3600 // 60))


def main():
    t0 = time.time()
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'DbConn'))
    import dbconn
    t = dbconn.connect('tobe')
    c = t.cursor()
    try:
        c.callTimeout = 120000
    except Exception:
        pass
    batch = {}

    # 2026-12-04 사용자 지시 '최근 실행 기록이 있는 것을 먼저': last = 마지막 실행 시각(JOB 마지막 시작, 배치 로그 마지막), on = 사용 중 JOB(ENABLED)
    def add(name, kind, desc, src, last='', on=False, first=False):
        e = batch.get(name)
        if not e:
            e = batch[name] = {'name': name, 'kind': kind, 'desc': [], 'src': [], 'last': '', 'on': False}
        if desc and desc not in e['desc']:
            e['desc'].insert(0, desc) if first else e['desc'].append(desc)
        if last and last > e['last']:
            e['last'] = last
        e['on'] = e['on'] or on
        if src not in e['src']:
            e['src'].append(src)

    c.execute("SELECT object_name, object_type, status, TO_CHAR(last_ddl_time, 'YYYY-MM-DD HH24:MI') FROM all_objects WHERE owner = :o AND object_type IN ('PROCEDURE', 'PACKAGE', 'FUNCTION')", o=OWNER)
    allobj = c.fetchall()
    objs = set(r[0] for r in allobj)  # JOB 안 글에서 뽑은 이름 중 실제 프로시저, 패키지만(컬럼, 함수 이름 같은 잡음 뺌)
    NAME = re.compile(r'^[A-Z][A-Z0-9_$#]*(\.[A-Z][A-Z0-9_$#]*)?$')
    c.execute("SELECT job_name, enabled, state, TO_CHAR(last_start_date, 'YYYY-MM-DD HH24:MI'), last_run_duration, job_action, comments "
              "FROM all_scheduler_jobs WHERE owner = :o ORDER BY job_name", o=OWNER)
    jobs = c.fetchall()
    for jn, en, st, ls, ld, act, cm in jobs:
        ps = [x for x in procs_in(lob(act)) if x.split('.')[0] in objs]
        bits = [st or '', ('마지막 %s' % ls) if ls else '', ('걸린 시간 %s' % dur(ld)) if ld is not None else '', ('실행 ' + ', '.join(ps[:4]) + (' 외 %d개' % (len(ps) - 4) if len(ps) > 4 else '')) if ps else '']
        add(jn, 'JOB', ' · '.join(b for b in bits if b), 'JOB', ls or '', str(en).upper() == 'TRUE')
        for p in [x for x in ps if x.split('.')[0] in objs]:
            add(p, 'PKG' if ('.' in p or p.startswith('PKG_')) else 'SP', 'JOB %s 안' % jn, 'JOB 안', ls or '')
    c.execute("SELECT program_name, COUNT(*), TO_CHAR(MAX(event_date), 'YYYY-MM-DD HH24:MI') FROM scm_mgr.scm_sys_log_batch "
              "WHERE event_date >= SYSDATE - 30 AND program_name IS NOT NULL GROUP BY program_name")
    logs = c.fetchall()
    for pn, n, last in logs:
        p = pn.strip().upper()
        if not NAME.match(p):
            continue  # '.P_...' 처럼 패키지 이름이 빠진 로그 글
        add(p, 'PKG' if ('.' in p or p.startswith('PKG_')) else 'SP', '배치 로그 30일 %d건 · 마지막 %s' % (n, last), '배치 로그', last or '', False, True)
    # 2026-12-04 사용자 지시 'BATCH JOB 팝업에 PKG 목록이 안 보임. 전체 DB 객체 중 PKG, SP, JOB 3개가 다 보이도록': 실행 기록이 없는 PACKAGE, PROCEDURE 도 전부(FUNCTION 은 뺌)
    npk = nsp = 0
    for on_, ot, st, ddl in allobj:
        if ot == 'FUNCTION':
            continue
        if ot == 'PACKAGE':
            npk += 1
        else:
            nsp += 1
        add(on_, 'PKG' if ot == 'PACKAGE' else 'SP', ('DB %s · 컴파일 %s' % ('PACKAGE' if ot == 'PACKAGE' else 'PROCEDURE', ddl)) + ('' if st == 'VALID' else ' · ' + st), 'DB 객체')
    c.execute("SELECT mnu_id, mnu_desc, mnu_tp_cd FROM scm_mgr.scm_adm_mnu_m WHERE mnu_tp_cd IN ('SCREEN', 'POPUP') AND use_yn = 'Y' ORDER BY mnu_id")
    screens = [{'id': r[0], 'name': r[1] or '', 'type': r[2]} for r in c.fetchall()]
    c.execute("SELECT mnu_id, sht_nm, mnu_btn_cd, api_id FROM scm_mgr.scm_adm_mnu_btn_mpg_m WHERE use_yn = 'Y' ORDER BY mnu_id, sht_nm, mnu_btn_cd")
    parts = {}
    for mid, sht, btn, api in c.fetchall():
        parts.setdefault(mid, []).append({'sht': sht or '', 'btn': btn or '', 'api': api or '', 'kind': kind_of(btn, api)})
    t.close()
    # 2026-12-04 사용자 지시 'BATCH JOB 이름 순으로 SORT': 정렬 = 이름 순(JOB, PKG, SP 섞음). 같은 이름이 없으므로 종류 순서는 쓰지 않음
    #   last(마지막 실행), on(사용 중 JOB)은 설명과 다음 판단용으로 남김
    bl = sorted(batch.values(), key=lambda e: e['name'])
    for e in bl:
        e['desc'] = ' · '.join(e['desc'][:3])
    out = {'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'src': 'ZIOUI1 SCM_MGR', 'batch': bl, 'screens': screens, 'parts': parts,
           'counts': {'packages': npk, 'procedures': nsp, 'jobs': len(jobs), 'logPrograms': len(logs), 'batch': len(bl), 'screens': len(screens), 'parts': sum(len(v) for v in parts.values())}}
    d = os.path.join(ROOT, '.vibe', 'prompt_catalog')
    os.makedirs(d, exist_ok=True)
    f = os.path.join(d, 'routine_options.json')
    with io.open(f + '.tmp', 'w', encoding='utf-8') as w:
        json.dump(out, w, ensure_ascii=False)
    os.replace(f + '.tmp', f)
    print('routine_options %s %.1f초' % (json.dumps(out['counts'], ensure_ascii=False), time.time() - t0))


if __name__ == '__main__':
    main()
