# -*- coding: utf-8 -*-
"""SCP 전체 프로세스, 화면 흐름, BATCH JOB, 엔진 취합 생성기 (2026-12-15, 사용자 요청: SSP_FLOW 참고해 SCP 전체 프로세스, flow, UI flow 정리 + UI, BATCH JOB, 엔진 취합)

  python tools/Analysis/scp_flow.py [--out <폴더>]   (기본 = Doc/화면분석서/SCP_FLOW)

원천(전부 파일, DB 스냅샷 기계 추출):
  화면    _analysis/Screen_POPUP_SP_Tables_Matrix.xlsx(SCP 행) + Doc/asisfacts/screens/SCP*/(endpoints, flow, commented_calls, files)
          Doc/tobefacts/db/menu.csv(Supply 메뉴 트리) + Doc/tobefacts/screens/<ID>/(endpoints, procedures_dts) + proc_meta.csv
  SP 본문 Doc/asisfacts/db/modules/dbo.<SP>.sql (ssp_flow.parse_sp 재사용: 읽기 FROM/JOIN, 쓰기 INSERT/UPDATE/MERGE/DELETE/TRUNCATE, 중첩 EXEC 깊이 3)
  배치    Doc/asisfacts/ref_ssp/prod_jobs.csv, prod_job_calltree.csv, prod_job_dayorder.csv, batch_list.csv, if_prc.csv (SCP_SSP_Batch List_261103 추출본)
          <out>/_src/tobe_scheduler_jobs.csv (사내 ZIOUI1 ALL_SCHEDULER_JOBS 스냅샷) + Doc/PERF_점검/BATCH/SCP/_대상목록_SCP_BATCH.md(클라우드 소요 분)
  엔진    Doc/VMO_ROLES/dbeng/batch_chain_<엔진>_<일자>.csv (tools/Role/dbeng/batch_chain.py 산출) + <out>/_src/tobe_engine_callers.csv
산출: README.md, SCP_OVERVIEW.md, SCP_PROCESS_FLOW.md, SCP_UI_FLOW.md, SCP_BATCH_FLOW.md, SCP_ENGINE_FLOW.md, SCP_FLOW.html, scp_*.csv
한계: SP 본문 없는 SP, 동적 SQL 안 테이블은 매트릭스 참조 테이블(R?)만. 업무 순서는 운영 잡 시각과 데이터 의존에서 뽑음. 승인 절차는 담당자 확인 필요
"""
import argparse, csv, glob, html, io, json, os, re, sys, time, collections

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ssp_flow as SF  # parse_sp, sp_body, norm_name, rd, DB_OBJECTS, MATRIX 재사용

ROOT = SF.ROOT
rd = SF.rd
REF = os.path.join(ROOT, 'Doc', 'asisfacts', 'ref_ssp')
SCREENS = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens')
TSCREENS = os.path.join(ROOT, 'Doc', 'tobefacts', 'screens')
MENU = os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'menu.csv')
PROC_META = os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'proc_meta.csv')
CHAIN_DIR = os.path.join(ROOT, 'Doc', 'VMO_ROLES', 'dbeng')
PERF_LIST = os.path.join(ROOT, 'Doc', 'PERF_점검', 'BATCH', 'SCP', '_대상목록_SCP_BATCH.md')
SYS_NAMES = {'ERP', 'NERP', 'SCS', 'OWMS', 'IWMS', 'MES', 'GMES', 'PLM', 'FP', 'DW', 'BPS', 'QMS', 'MRP', 'SALES'}  # 외부 시스템 이름(ssp_batch_flow EXT_SYS + BPS, QMS, MRP)
ENGINES = ['PR_SCP_ENG_CONTROL', 'PR_SCP_ENG_CONTROL_OPTRUN', 'PR_SCP_ENG_CONTROL_N']
LOG_RX = re.compile(r'^(PR_SCM_SYS_LOG|PR_SCP_SYS_LOG|SCM_ADM_SAVE_MAIL_SEND_BATCH_LOG)', re.I)

GROUP_ORDER = ['Supply Master', 'Supply Plan', 'OPT Plan', 'Validation', 'Capa Plan', 'Waterfall', 'SCM Supply', 'Shipping Master', 'SupplyPopup', '(TO-BE 메뉴 없음)']
STAGE_OF_GROUP = {'Supply Master': '1 기준정보', 'Shipping Master': '1 기준정보', 'Supply Plan': '3 계획 수립, 조회', 'OPT Plan': '3 계획 수립, 조회', 'Capa Plan': '3 계획 수립, 조회',
                  'Validation': '4 검증, 비교', 'Waterfall': '4 검증, 비교', 'SCM Supply': '3 계획 수립, 조회', 'SupplyPopup': '팝업'}

JOB_GROUPS = [  # (그룹, 정규식: 잡 이름 + 호출 프로시저 문자열, 위에서부터 첫 일치). I/F 방향은 if_prc.csv(S/R) 를 먼저 봄
    ('G 알림, 감시(메일, SMS)', r'HEALTH_CHK|CHECK_SMS|ENGINE_OVER|MAIL'),
    ('A 외부 수신(RFC, I/F, DNM 적재)', r'JOB_RFC|_XIF_.*_R\b|_IF_\w*_R\b|_DNM_|_R$'),
    ('E 계획 버전, 엔진 실행', r'PLAN_ID|PLAN_\w*_CREATION|ENG_CONTROL|OPMZ|_EGN_|OPT_ENG'),
    ('C KPI, BI(유관부서 제공)', r'_KPI_|_BI_'),
    ('B 기준정보 복사, 동기화', r'_MST_|COPY_FROM|SYNC|_CAPA'),
    ('F 송신 I/F(SCP → 외부)', r'_IF_\w*_S\b|_XIF_\w*_S\b|_S$|_SEND\b|_IF_SCS'),
    ('D 분석, PSI, 리포트 생성', r'_ANL_|_RPT_|_XLS_|PSI|_PLN_|CUTOFF|BOH|LGTM|ALLO'),
    ('G 알림, 감시(메일, SMS)', r'SMS'),
]


def job_group(text, if_dirs=()):
    if re.search(JOB_GROUPS[0][1], text, re.I): return JOB_GROUPS[0][0]
    if 'S' in if_dirs: return 'F 송신 I/F(SCP → 외부)'
    if 'R' in if_dirs: return 'A 외부 수신(RFC, I/F, DNM 적재)'
    for g, rx in JOB_GROUPS[1:]:
        if re.search(rx, text, re.I): return g
    return 'H 기타'


def classify(t):
    if re.match(r'^(SCM_)?SCP_|^SCM_SCP|^SCP\d', t): return 'SCP'
    if re.match(r'^(SCM_)?SSP_|^SCM_SSP', t): return 'SSP'
    if re.match(r'^SCM_(MST|ADM|SYS|COM|CMM)_|^TB_FX_', t): return '공통(마스터, 시스템)'
    if re.match(r'^SCM_DNM_', t): return '외부 연계 실적, 재고, 계획(SCM_DNM)'
    if re.match(r'^(SCM_)?DM_|^SCM_DM', t): return 'DM'
    if re.match(r'^(SCM_)?FP_|^SCM_FP', t): return 'FP'
    if re.match(r'^XIF_|^IF_', t) or re.search(r'NERP|_IF_', t): return '인터페이스(XIF)'
    return '기타'


SCP_ENTITY = [  # SCP 테이블 업무 묶음(SCP_/SCM_SCP_ 접두 뗀 이름 기준, 위에서부터 첫 일치)
    ('엔진 입력(ENG_IN)', r'^ENG_IN|_IN_|^EGN_IN'), ('엔진 결과(ENG_OUT)', r'^ENG_OUT|_OUT_|^EGN_OTPT|^OTPT'),
    ('생산계획(PRODUCTION_PLAN)', r'PRODUCTION_PLAN|PROD_PLAN'), ('출하계획(SHIPMENT_PLAN)', r'SHIPMENT_PLAN|SHIP_PLAN'),
    ('PSI', r'PSI'), ('RTF 시뮬레이션', r'RTF'), ('재고(BOH, STOCK)', r'BOH|STOCK|ONHAND|INVENTORY'),
    ('CAPA, TACT TIME, 가동시간', r'CAPA|TACT|WORKING_TIME|LOSS_TIME'), ('BOM, BOD', r'BOM|BOD'),
    ('수요(DEMAND)', r'DEMAND|DMD'), ('문제 리포트(PROBLEM)', r'PROBLEM'), ('리포트(RPT, DIO)', r'^RPT|DIO'),
    ('계획 버전(PLAN_VERSION)', r'PLAN_VERSION|PLAN_MST|^PLAN'), ('마스터(MST)', r'^MST_'),
]


def entity_of(t):
    x = re.sub(r'^(SCM_)?SCP_', '', t)
    for en, rx in SCP_ENTITY:
        if re.search(rx, x): return en
    return '기타 SCP 표'


def cell(s):
    return str(s if s is not None else '').replace('|', '/').replace('\n', ' ').strip()


def mid(s):
    return re.sub(r'[^A-Za-z0-9_]', '_', str(s))


def q(s):
    return html.escape(str(s)).replace('"', '&quot;')


def wcsv(path, header, rows):
    with io.open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f); w.writerow(header); w.writerows(rows)


def sp_kind(sp):
    u = sp.upper()
    if re.search(r'_GET_|_SEARCH|_SELECT|_FIND', u): return 'GET'
    if re.search(r'_SAVE_|_INSERT|_UPDATE|_DELETE|_UPLOAD|_CONFIRM|_CANCEL|_RUN\b|_CREATE|_COPY|_APPLY|_EXEC', u): return 'SAVE'
    if re.search(r'_LIST', u): return 'GET'
    return '기타'


# ── 엔진 체인 파일(가장 최근 일자)
def chain_csv(entry):
    c = sorted(glob.glob(os.path.join(CHAIN_DIR, f'batch_chain_{entry}_2*.csv')))
    c = [p for p in c if re.search(re.escape(entry) + r'_\d{8}\.csv$', p)]
    return c[-1] if c else ''


def main(out_dir):
    import openpyxl
    t_gen = time.strftime('%Y-%m-%d %H:%M')
    os.makedirs(out_dir, exist_ok=True)
    src_dir = os.path.join(out_dir, '_src')

    # ═════ 1. 메뉴(TO-BE Supply 트리) ═════
    all_menu = rd(MENU)
    by_id = {r['mnu_id']: r for r in all_menu}
    kids = collections.defaultdict(list)
    for r in all_menu: kids[r.get('uppr_mnu_id') or ''].append(r)
    groups = set()
    stack = ['Supply']
    while stack:
        g = stack.pop(); groups.add(g)
        for k in kids.get(g, []):
            if kids.get(k['mnu_id']): stack.append(k['mnu_id'])
    extra = set()
    for r in all_menu:  # SCP 접두 화면의 부모 메뉴(Shipping_Master, SCM Supply, SupplyPopup)는 SCP 접두 화면만 범위
        if r['mnu_id'].upper().startswith('SCP') and r.get('uppr_mnu_id') and r['uppr_mnu_id'] not in groups: extra.add(r['uppr_mnu_id'])
    menus = {}
    for r in all_menu:
        if ((r.get('uppr_mnu_id') in groups) or (r.get('uppr_mnu_id') in extra and r['mnu_id'].upper().startswith('SCP'))) and not kids.get(r['mnu_id']):
            menus[r['mnu_id'].split('_')[0].upper() if re.match(r'^[A-Z]{3}\d{4}', r['mnu_id'].upper()) else r['mnu_id'].upper()] = r
    def gname(gid): return (by_id.get(gid, {}).get('mnu_desc') or gid)

    # ═════ 2. 화면 인벤토리 ═════
    wb = openpyxl.load_workbook(SF.MATRIX, read_only=True)
    mrows = list(wb['화면_SP_Tables_매트릭스'].iter_rows(values_only=True)); MH = mrows[0]
    irows = list(wb['화면_인벤토리'].iter_rows(values_only=True)); IH = irows[0]
    def sid_of(x): return str(x).split('_')[0].upper()
    mat = [dict(zip(MH, r)) for r in mrows[1:] if r[1] == 'SCP' or sid_of(r[MH.index('화면 ID')]) in menus]
    inv = [dict(zip(IH, r)) for r in irows[1:] if r[1] == 'SCP' or sid_of(r[IH.index('화면 ID')]) in menus]
    packs = {d.upper() for d in os.listdir(SCREENS) if d.upper().startswith('SCP')}
    tpacks = {d.upper() for d in os.listdir(TSCREENS) if d.upper().startswith('SCP') or d.upper() in menus}
    ids = set(packs) | {sid_of(r['화면 ID']) for r in inv} | {k for k in menus if re.match(r'^[A-Z]{3}\d{4}', k)} | tpacks
    screens = collections.OrderedDict()

    def asis_meta(sid):
        """AS-IS 폴더(Analysis/Master/..), 클래스 이름, 팝업 경로 여부 = files.csv"""
        fs = [x.get('file') or '' for x in rd(os.path.join(SCREENS, sid, 'files.csv')) if (x.get('variant') or 'current') == 'current']
        folder = ''; name = ''
        for f in fs:
            parts = f.replace('\\', '/').split('/')
            if 'GSCM.SCP.Forms.UIL' in f or any(p.upper().startswith(sid) for p in parts):
                for i, p in enumerate(parts):
                    if p.upper().startswith(sid + '_') and not name:
                        name = p[len(sid) + 1:]; folder = parts[i - 1] if i > 0 else ''
        pop = bool(fs) and all('popup' in f.lower() for f in fs)
        return folder, name, pop

    inv_by = {}
    for r in inv:
        s = sid_of(r['화면 ID'])
        inv_by.setdefault(s, r)
    for sid in sorted(ids):
        folder, cname, pop = asis_meta(sid) if sid in packs else ('', '', False)
        r = inv_by.get(sid, {})
        full = str(r.get('화면 ID') or '')
        name = full[len(sid) + 1:] if '_' in full else (cname or '')
        m = menus.get(sid)
        grp = gname(m['uppr_mnu_id']) if m else '(TO-BE 메뉴 없음)'
        typ = 'Popup' if (pop or str(r.get('유형') or '').upper().startswith('POPUP') or grp == 'SupplyPopup') else (r.get('유형') or 'Main')
        screens[sid] = {'id': sid, 'name': name or cname, 'asis_folder': folder, 'type': typ,
                        'parent': sid_of(r['부모']) if r.get('부모') not in (None, '', 'None') else '',
                        'popups': [sid_of(x) for x in re.split(r'[,\s/]+', str(r.get('POPUP 목록') or '')) if re.match(r'^[A-Z]{3}\d{4}', str(x).upper())],
                        'asis_pack': 'Y' if sid in packs else 'N', 'tobe_pack': 'Y' if sid in tpacks else 'N',
                        'tobe_menu': m['mnu_id'] if m else '', 'tobe_group': grp, 'tobe_desc': (m or {}).get('mnu_desc', ''),
                        'route': (m or {}).get('route_path') or (m or {}).get('mnu_url') or '', 'use_yn': (m or {}).get('use_yn', ''),
                        'sort': int(m['sort_ord']) if m and str(m.get('sort_ord') or '').isdigit() else 999,
                        'sps': collections.OrderedDict(), 'tobe_sps': collections.OrderedDict(), 'entries': collections.OrderedDict(), 'tobe_calls': []}

    # 화면 → SP(매트릭스)
    for r in mat:
        sid = sid_of(r['화면 ID']); sp = (r['SP 실명'] or '').strip()
        if sid not in screens or not sp or sp.startswith('('): continue
        try: mt = {t.upper() for t in json.loads(r['참조 테이블 (JSON)'] or '[]')}
        except Exception: mt = set()
        e = screens[sid]['sps'].setdefault(sp.upper(), {'in_matrix': True, 'in_endpoints': False, 'matrix_tables': set()})
        e['matrix_tables'] |= mt
        for p in re.split(r'[,\s/]+', str(r.get('호출 POPUP') or '')):
            if re.match(r'^[A-Z]{3}\d{4}', p.upper()) and sid_of(p) not in screens[sid]['popups']: screens[sid]['popups'].append(sid_of(p))
    # 화면 → SP(endpoints) 교차검증 + 주석 호출뿐인 매트릭스 SP 제외
    cross = []
    for sid, s in screens.items():
        ep = set()
        for r in rd(os.path.join(SCREENS, sid, 'endpoints.csv')):
            if (r.get('variant') or 'current') != 'current': continue
            m_ = re.match(r'^SP\s+([A-Za-z0-9_.]+)', r.get('sp_or_sql') or '')
            if m_: ep.add(m_.group(1).split('.')[-1].upper())
        for sp in ep:
            s['sps'].setdefault(sp, {'in_matrix': False, 'in_endpoints': False, 'matrix_tables': set()})['in_endpoints'] = True
        com = {(r.get('key') or r.get('candidate') or '').split('.')[-1].upper() for r in rd(os.path.join(SCREENS, sid, 'commented_calls.csv'))}
        only_com = sorted(sp for sp, e in s['sps'].items() if e['in_matrix'] and sp not in ep and sp in com)
        for sp in only_com: del s['sps'][sp]
        mset = {sp for sp, e in s['sps'].items() if e['in_matrix']}
        cross.append([sid, s['asis_pack'], len(mset) + len(only_com), len(ep), ' '.join(sorted(mset - ep)), ' '.join(sorted(ep - mset)), len(mset & ep), ' '.join(only_com)])
        # AS-IS 화면 동작(flow.csv): 진입점 → 경로 → SP
        for r in rd(os.path.join(SCREENS, sid, 'flow.csv')):
            if (r.get('variant') or 'current') != 'current' or r.get('entry_kind') == 'unreached': continue
            m_ = re.match(r'^SP\s+([A-Za-z0-9_.]+)', r.get('sp_or_sql') or '')
            spn = m_.group(1).split('.')[-1].upper() if m_ else (r.get('endpoint') or '').split('.')[-1].upper()
            key = (r.get('entry_kind'), r.get('entry'))
            ent = s['entries'].setdefault(key, [])
            item = (spn, r.get('path') or '', r.get('status') or '', r.get('line') or '')
            if item not in ent: ent.append(item)
    # TO-BE 화면 호출(endpoints, procedures_dts, proc_meta)
    pm = collections.defaultdict(list)
    for r in rd(PROC_META):
        mid_ = (r.get('menu_id') or '').upper()
        if mid_ in screens and r.get('proc'): pm[mid_].append((r.get('sheet') or '', r.get('btn') or '', ((r.get('pkg') or '') + '.' if r.get('pkg') else '') + r['proc'], r.get('use_yn') or ''))
    for sid, s in screens.items():
        tdir = os.path.join(TSCREENS, sid)
        for r in rd(os.path.join(tdir, 'endpoints.csv')):
            if r.get('commented') == '1': continue
            s['tobe_calls'].append((r.get('sheet') or '', r.get('action') or '', r.get('url') or '', r.get('kind') or '', f"{os.path.basename(r.get('file') or '')}:{r.get('line') or ''}"))
        for r in rd(os.path.join(tdir, 'procedures_dts.csv')):
            for h in (r.get('sp_hints') or '').split():
                if not h.upper().startswith('PKG_'): s['tobe_sps'].setdefault(h.upper(), set()).add(r.get('sheet') or '')
        for sheet, btn, proc, use in pm.get(sid, []):
            s['tobe_sps'].setdefault(proc.split('.')[-1].upper(), set()).add(f'{sheet}:{btn}')
        s['proc_meta'] = pm.get(sid, [])
        refs = collections.Counter()
        for r in rd(os.path.join(tdir, 'asis_refs.csv')):
            for x in re.findall(r'\b([A-Z]{3}\d{4})\b', (r.get('screen_ids') or '').upper()):
                if x != sid: refs[x] += 1
        s['asis_refs'] = refs

    # ═════ 3. SP 본문(읽기, 쓰기) ═════
    objs = {r['name'].upper(): r['type'].strip() for r in rd(SF.DB_OBJECTS) if r.get('type', '').strip() in ('U', 'V', 'SN')}
    nonobj = collections.Counter()
    def only_obj(names):
        keep = set()
        for t in names:
            if t in objs: keep.add(t)
            else: nonobj[t] += 1
        return keep
    sp_cache = {}
    def info(sp):
        sp = sp.upper()
        if sp not in sp_cache:
            x = SF.parse_sp(sp); x['reads'] = only_obj(x['reads']); x['writes'] = only_obj(x['writes']); x['body'] = SF.sp_body(sp) is not None
            sp_cache[sp] = x
        return sp_cache[sp]
    for s in screens.values():
        for sp, e in s['sps'].items():
            x = info(sp)
            e['reads'] = set(x['reads']); e['writes'] = set(x['writes']); e['body'] = x['body']
            e['matrix_only'] = {t for t in only_obj(e['matrix_tables']) if t not in e['reads'] and t not in e['writes']}
    def owner(sid):
        s = screens[sid]
        return s['parent'] if s['type'] == 'Popup' and s['parent'] in screens else sid
    s_w = collections.defaultdict(set); s_r = collections.defaultdict(set)
    for sid, s in screens.items():
        o = owner(sid)
        for sp, e in s['sps'].items():
            for t in e['writes']: s_w[t].add(o)
            for t in (e['reads'] - e['writes']) | e['matrix_only']: s_r[t].add(o)
    log_tab = lambda t: bool(re.search(r'_LOG\b|_LOG_|SYS_LOG|_HIST$|_H$', t))

    # ═════ 4. 엔진 ═════
    eng = {}
    for en in ENGINES:
        p = chain_csv(en)
        eng[en] = {'csv': os.path.relpath(p, ROOT).replace('\\', '/') if p else '', 'rows': rd(p) if p else []}
    callers = rd(os.path.join(src_dir, 'tobe_engine_callers.csv'))
    eng_sps = collections.OrderedDict()
    for en in ENGINES:
        for r in eng[en]['rows']:
            c = (r.get('호출 SP') or '').split('.')[-1].upper()
            if c and not LOG_RX.match(c): eng_sps.setdefault(c, set()).add(en)
    # 엔진 SP: TO-BE Oracle 원문 스냅샷(_src/oracle/<SP>.sql)이 있으면 그 원문을 먼저 파싱(하위 호출은 체인 행으로 따로 셈). 객체 = AS-IS 카탈로그 합 TO-BE tables.csv
    tobe_tabs = {r['table_name'].upper() for r in rd(os.path.join(ROOT, 'Doc', 'tobefacts', 'db', 'tables.csv')) if r.get('table_name')}
    from sp_dml_check import writes as _writes
    def ora_info(sp):
        p = os.path.join(src_dir, 'oracle', sp + '.sql')
        if not os.path.exists(p): return None
        b = SF.strip_comments(io.open(p, encoding='utf-8').read())
        w = set(); r_ = set()
        try: w |= {t.upper().split('.')[-1] for t in _writes(b)}
        except Exception: pass
        for rx in (SF.RX_DEL, SF.RX_TRUNC):
            for m in rx.finditer(b):
                t = SF.norm_name(m.group(1))
                if t: w.add(t)
        for m in SF.RX_READ.finditer(b):
            t = SF.norm_name(m.group(1))
            if t and not t.startswith('FN_'): r_.add(t)
        keep = lambda s: {t for t in s if t in objs or t in tobe_tabs}
        return {'writes': keep(w), 'reads': keep(r_), 'body': True, 'src': 'oracle'}
    eng_w = collections.defaultdict(set); eng_r = collections.defaultdict(set); eng_nobody = []; eng_src = {}
    for c in list(eng_sps) + ENGINES:
        x = ora_info(c) or info(c)
        eng_src[c] = x.get('src', 'asis') if x['body'] else ''
        if not x['body']: eng_nobody.append(c); continue
        for t in x['writes']: eng_w[t].add(c)
        for t in x['reads'] - x['writes']: eng_r[t].add(c)

    # SSP 화면이 읽는 표(SSP_FLOW 산출) — 엔진, 잡이 쓴 표를 SSP 화면이 읽는지 대조
    ssp_r = collections.defaultdict(set)
    for r in rd(os.path.join(ROOT, 'Doc', '화면분석서', 'SSP_FLOW', 'ssp_screen_sp_table.csv')):
        if r.get('table') and r.get('rw') in ('R', 'R?'): ssp_r[r['table'].upper()].add(r['screen_id'])

    # ═════ 5. 배치(운영 잡) ═════
    pj = [r for r in rd(os.path.join(REF, 'prod_jobs.csv')) if (r.get('module') or '').startswith('SCP')]
    ctree = collections.defaultdict(list)
    for r in rd(os.path.join(REF, 'prod_job_calltree.csv')): ctree[r['job']].append(r)
    dayorder = [r for r in rd(os.path.join(REF, 'prod_job_dayorder.csv')) if (r.get('module') or '').startswith('SCP')]
    blist = {r['procedure'].strip().upper(): r for r in rd(os.path.join(REF, 'batch_list.csv')) if r.get('procedure')}
    ifp = collections.defaultdict(set)
    for r in rd(os.path.join(REF, 'if_prc.csv')):
        if r.get('procedure') and r.get('if_table'): ifp[r['procedure'].strip().upper()].add(f"{r.get('if')}:{r['if_table'].strip()}")
    tj = rd(os.path.join(src_dir, 'tobe_scheduler_jobs.csv'))
    perf = {}
    if os.path.exists(PERF_LIST):
        for ln in io.open(PERF_LIST, encoding='utf-8'):
            c_ = [x.strip() for x in ln.strip().strip('|').split('|')]
            if len(c_) >= 6 and re.match(r'^\d+$', c_[0]) and c_[1].upper().startswith('PR_'):
                perf[c_[1].upper()] = {'rank': c_[0], 'runs': c_[2], 'avg': c_[3], 'max': c_[4], 'state': c_[5]}
    def job_procs(r):
        ps = [p.strip().upper() for p in re.split(r'[/,\n]', r.get('call_procedure') or '') if re.match(r'^\s*[A-Za-z_][\w]*\s*$', p or '')]
        for c in ctree.get(r['job'], []):
            p = re.sub(r'^[└\s]+', '', c['procedure']).strip().upper()
            if p and re.match(r'^[A-Z_][\w]*$', p) and p not in ps: ps.append(p)
        return ps
    GENERIC = re.compile(r'^PR_SCM_SYS_RFC_CALL', re.I)  # 여러 잡이 같이 부르는 RFC 호출기 = 프로시저 대조에서 뺌, 인자(XIF 표)로 대조
    def tobe_jobs(r, procs):
        j = r['job'].replace('JOB.', '').upper()
        jn = re.sub(r'[^A-Z0-9]+', '_', j).strip('_')
        hit = [t for t in tj if t['job_name'].upper().rstrip('_') == jn]
        if hit: return hit
        hit = [t for t in tj if t['job_name'].upper().endswith(j) or t['job_name'].upper() == 'JOB_' + j or t['job_name'].upper().rstrip('_') == 'JOB_' + jn]
        if hit: return hit
        params = set(re.findall(r"'(XIF_[A-Z0-9_]+)'", ' '.join([r.get('job_content') or ''] + [c.get('args') or '' for c in ctree.get(r['job'], [])]).upper()))
        if params:
            return [t for t in tj if any("'" + p + "'" in (t.get('job_action') or '').upper() for p in params)]
        sp = [p for p in procs if not GENERIC.match(p)][:1]
        if sp:
            return [t for t in tj if re.search(r'\b' + re.escape(sp[0]) + r'\b', (t.get('job_action') or '').upper())]
        return []
    jobs = []
    for r in pj:
        procs = job_procs(r)
        direct = [p for p in re.split(r'\s*/\s*', (r.get('call_procedure') or '').upper()) if p.strip()]
        tjs = tobe_jobs(r, procs)
        w = set(); rr = set()
        for p in procs:
            x = info(p); w |= x['writes']; rr |= x['reads']
        rr -= w
        g = job_group(r['job'] + ' ' + ' '.join(procs), {x.split(':')[0] for p in direct for x in ifp.get(p.strip(), set())})
        eng_call = [c for c in ctree.get(r['job'], []) if 'ENG_CONTROL' in c['procedure'].upper()]
        jobs.append({'sheet': r['sheet'], 'no': r['no'], 'module': r['module'], 'job': r['job'], 'note': r.get('note') or '', 'cycle': r.get('cycle') or '', 'time': r.get('time') or '',
                     'if': r.get('if') or '', 'procs': procs, 'direct': direct, 'group': g, 'writes': w, 'reads': rr,
                     'tobe': tjs, 'eng_args': '; '.join(c.get('vars') or c.get('args') or '' for c in eng_call),
                     'ora': ' / '.join(f"{p}:{(blist.get(p, {}).get('dev_ora_1028') or '목록 없음')}" for p in direct[:6]),
                     'perf': ' / '.join(f"{p} 평균 {perf[p]['avg']}분, 최대 {perf[p]['max']}분" for p in procs if p in perf and perf[p]['avg']),
                     'iftab': ' '.join(sorted({x for p in procs for x in ifp.get(p, set())}))})
    b_w = collections.defaultdict(set); b_r = collections.defaultdict(set)
    for j in jobs:
        for t in j['writes']: b_w[t].add(j['job'])
        for t in j['reads']: b_r[t].add(j['job'])

    # ═════ 6. CSV ═════
    wcsv(os.path.join(out_dir, 'scp_screen_inventory.csv'),
         ['screen_id', 'asis_name', 'asis_folder', 'type', 'parent', 'popups', 'asis_pack', 'tobe_pack', 'tobe_menu', 'tobe_group', 'tobe_desc', 'route', 'use_yn', 'asis_sp', 'tobe_sp', 'asis_entries', 'tobe_calls'],
         [[s['id'], s['name'], s['asis_folder'], s['type'], s['parent'], ' '.join(s['popups']), s['asis_pack'], s['tobe_pack'], s['tobe_menu'], s['tobe_group'], s['tobe_desc'], s['route'], s['use_yn'],
           len(s['sps']), len(s['tobe_sps']), len(s['entries']), len(s['tobe_calls'])] for s in screens.values()])
    rows = []
    for s in screens.values():
        for sp, e in s['sps'].items():
            src = 'matrix+endpoints' if e['in_matrix'] and e['in_endpoints'] else ('matrix' if e['in_matrix'] else 'endpoints')
            tabs = [(t, 'W') for t in sorted(e['writes'])] + [(t, 'R') for t in sorted(e['reads'] - e['writes'])] + [(t, 'R?') for t in sorted(e['matrix_only'])]
            if not tabs: rows.append([s['id'], s['name'], sp, sp_kind(sp), src, 'Y' if e['body'] else 'N', '', '', ''])
            for t, rw in tabs: rows.append([s['id'], s['name'], sp, sp_kind(sp), src, 'Y' if e['body'] else 'N', t, rw, classify(t)])
    wcsv(os.path.join(out_dir, 'scp_screen_sp_table.csv'), ['screen_id', 'screen_name', 'sp', 'sp_kind', 'sp_source', 'body_found', 'table', 'rw', 'table_domain'], rows)
    wcsv(os.path.join(out_dir, 'scp_crosscheck.csv'), ['screen_id', 'asis_pack', 'matrix_sp', 'endpoints_sp', 'only_matrix', 'only_endpoints', 'both', 'excluded_commented_only'], cross)
    ui_rows = []
    for s in screens.values():
        for (k, en), items in s['entries'].items():
            for spn, path, st, line in items: ui_rows.append([s['id'], 'AS-IS', k, en, path, spn, sp_kind(spn) if spn else '', st, line])
        for sheet, act, url, kind, where in s['tobe_calls']: ui_rows.append([s['id'], 'TO-BE', kind, f'{sheet} {act}'.strip(), url, '', '', '', where])
    wcsv(os.path.join(out_dir, 'scp_ui_actions.csv'), ['screen_id', 'side', 'entry_kind', 'entry', 'path_or_url', 'sp', 'sp_kind', 'status', 'line'], ui_rows)
    wcsv(os.path.join(out_dir, 'scp_batch_inventory.csv'),
         ['sheet', 'no', 'module', 'job', 'group', 'note', 'cycle', 'time', 'call_procedure', 'procs_all', 'tobe_jobs', 'tobe_enabled', 'tobe_last_start', 'asis_oracle_state_1028', 'engine_args', 'if_tables', 'cloud_duration', 'writes', 'reads'],
         [[j['sheet'], j['no'], j['module'], j['job'], j['group'], j['note'], j['cycle'], j['time'], ' / '.join(j['direct']), ' '.join(j['procs']),
           ' '.join(t['job_name'] for t in j['tobe']), ' '.join(t['enabled'] for t in j['tobe']), ' '.join(t['last_start'] or '-' for t in j['tobe']), j['ora'], j['eng_args'], j['iftab'], j['perf'],
           len(j['writes']), len(j['reads'])] for j in jobs])
    bt = []
    for j in jobs:
        for t in sorted(j['writes']): bt.append([j['job'], t, 'W', classify(t), ' '.join(sorted(s_r.get(t, set())))])
        for t in sorted(j['reads']): bt.append([j['job'], t, 'R', classify(t), ' '.join(sorted(s_w.get(t, set())))])
    wcsv(os.path.join(out_dir, 'scp_batch_sp_table.csv'), ['job', 'table', 'rw', 'table_domain', 'screens_read_or_write'], bt)
    es = []
    for en in ENGINES:
        for r in eng[en]['rows']:
            es.append([en, r.get('순번'), r.get('단계'), r.get('깊이'), r.get('호출자'), r.get('호출 SP'), r.get('원문 줄'), r.get('분기 안'), r.get('분기 조건'), r.get('반복 안'), r.get('직전 LOG_MESSAGE'), r.get('상태')])
    wcsv(os.path.join(out_dir, 'scp_engine_steps.csv'), ['engine', 'seq', 'step', 'depth', 'caller', 'callee', 'line', 'in_branch', 'branch', 'in_loop', 'prev_log_message', 'state'], es)
    links = []
    for t in sorted(set(b_w) | set(eng_w)):
        if log_tab(t): continue
        for sid in sorted(s_r.get(t, set())):
            links.append([t, classify(t), ' '.join(sorted(b_w.get(t, set()))), ' '.join(sorted(eng_w.get(t, set()))), sid, screens[sid]['tobe_group']])
    wcsv(os.path.join(out_dir, 'scp_screen_batch_links.csv'), ['table', 'table_domain', 'written_by_jobs', 'written_by_engine_sp', 'read_by_screen', 'screen_tobe_group'], links)

    # ═════ 7. 문서 ═════
    ctx = dict(t_gen=t_gen, screens=screens, jobs=jobs, eng=eng, eng_sps=eng_sps, eng_w=eng_w, eng_r=eng_r, eng_nobody=eng_nobody, callers=callers, s_w=s_w, s_r=s_r, b_w=b_w, b_r=b_r,
               owner=owner, log_tab=log_tab, ssp_r=ssp_r, eng_src=eng_src, dayorder=dayorder, tj=tj, cross=cross, nonobj=nonobj, links=links, out_dir=out_dir, perf=perf, objs=objs)
    docs = [('SCP_OVERVIEW.md', doc_overview(ctx)), ('SCP_PROCESS_FLOW.md', doc_process(ctx)), ('SCP_ENGINE_FLOW.md', doc_engine(ctx)),
            ('SCP_BATCH_FLOW.md', doc_batch(ctx)), ('SCP_UI_FLOW.md', doc_ui(ctx))]
    for fn, lines in docs:
        io.open(os.path.join(out_dir, fn), 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
    io.open(os.path.join(out_dir, 'README.md'), 'w', encoding='utf-8', newline='\n').write('\n'.join(doc_readme(ctx)) + '\n')
    build_html(out_dir, [('README.md', '원천, 수치')] + [(fn, t) for fn, t in zip([d[0] for d in docs], ['전체 지도', '업무 순서, 데이터 흐름', '엔진', 'BATCH JOB', '화면 흐름'])])
    print(json.dumps({'out': os.path.relpath(out_dir, ROOT), 'screens': len(screens), 'asis_pack': sum(s['asis_pack'] == 'Y' for s in screens.values()),
                      'tobe_menu': sum(bool(s['tobe_menu']) for s in screens.values()), 'jobs': len(jobs), 'tobe_job_hit': sum(bool(j['tobe']) for j in jobs),
                      'engine_rows': {k: len(v['rows']) for k, v in eng.items()}, 'ui_rows': len(ui_rows), 'links': len(links)}, ensure_ascii=False))


# ───────────────────────── 문서: 전체 지도 ─────────────────────────
def stage_of(s):
    if s['type'] == 'Popup': return '팝업'
    return STAGE_OF_GROUP.get(s['tobe_group'], 'AS-IS 전용')


def doc_overview(c):
    S = c['screens']; J = c['jobs']
    grp_cnt = collections.Counter(s['tobe_group'] for s in S.values())
    jg = collections.Counter(j['group'] for j in J)
    eng_jobs = [j for j in J if j['eng_args']]
    n_pop = sum(s['type'] == 'Popup' for s in S.values())
    out_tabs = sorted({x.split(':', 1)[1] for j in J if j['group'].startswith('F') for x in j['iftab'].split() if x.startswith('S:')})
    in_sys = set()
    for j in J:
        if not j['group'].startswith('A'): continue
        if 'RFC' in j['job'].upper() or any('RFC' in p for p in j['procs']): in_sys.add('ERP')
        for p in j['procs'] + [x.split(':', 1)[-1] for x in j['iftab'].split()]:
            for m in re.finditer(r'(?:_DNM_|XIF_)([A-Z]+)_', p.upper()):
                if m.group(1) in SYS_NAMES: in_sys.add('ERP' if m.group(1) == 'NERP' else m.group(1))
    in_sys = sorted(in_sys) or ['미확인']
    out_sys = sorted({m.group(1) for t in out_tabs for m in [re.match(r'^XIF_([A-Z]+)_', t)] if m}) or ['송신 I/F 표 미확인']
    L = [f'# SCP 전체 지도 ({c["t_gen"]} 생성, tools/Analysis/scp_flow.py)', '',
         f'- 화면 {len(S)}(AS-IS 화면 소스 있음 {sum(s["asis_pack"] == "Y" for s in S.values())}, TO-BE 메뉴 있음 {sum(bool(s["tobe_menu"]) for s in S.values())}, 팝업 {n_pop})',
         f'- 운영 BATCH JOB {len(J)}(Daily/Weekly {sum(j["sheet"] == "Daily/Weekly" for j in J)}, RealTime {sum(j["sheet"] == "RealTime" for j in J)}, Monthly {sum(j["sheet"] == "Monthly" for j in J)}), TO-BE 스케줄러 잡과 이름 또는 프로시저로 맞은 잡 {sum(bool(j["tobe"]) for j in J)}',
         f'- 엔진 진입 프로시저 3종: ' + ', '.join(f'{k} 호출 행 {len(v["rows"])}' for k, v in c['eng'].items()),
         f'- 엔진을 부르는 운영 잡 {len(eng_jobs)}, 화면 SCP0134(Plan Management) 실행 버튼 A01, A02', '',
         '## 1. 전체 흐름', '',
         '```mermaid', 'flowchart LR']
    L += ['  EXT["외부 시스템<br/>' + q(', '.join(in_sys)) + '"]',
          f'  A["A 외부 수신 잡 {jg.get("A 외부 수신(RFC, I/F, DNM 적재)", 0)}<br/>SCM_DNM 적재"]',
          f'  B["B 기준정보 복사, 동기화 잡 {jg.get("B 기준정보 복사, 동기화", 0)}"]',
          f'  M["기준정보 화면 {grp_cnt.get("Supply Master", 0)}<br/>(Supply Master)"]',
          f'  E["E 계획 버전, 엔진 실행 잡 {jg.get("E 계획 버전, 엔진 실행", 0)}<br/>PR_SCP_ENG_CONTROL"]',
          '  U134["SCP0134 Plan Management<br/>A01 엔진 재수립, A02 버전 생성"]',
          f'  D["D 분석, PSI, 리포트 잡 {jg.get("D 분석, PSI, 리포트 생성", 0)}"]',
          f'  P["계획 조회 화면<br/>Supply Plan {grp_cnt.get("Supply Plan", 0)}, OPT Plan {grp_cnt.get("OPT Plan", 0)}, Capa Plan {grp_cnt.get("Capa Plan", 0)}"]',
          f'  V["검증, 비교 화면<br/>Validation {grp_cnt.get("Validation", 0)}, Waterfall {grp_cnt.get("Waterfall", 0)}"]',
          f'  F["F 송신 I/F 잡 {jg.get("F 송신 I/F(SCP → 외부)", 0)}"]', '  OUT["외부 시스템<br/>' + q(', '.join(out_sys)) + '"]']
    e_ssp = {t: c['ssp_r'][t] for t in c['eng_w'] if t in c['ssp_r'] and not c['log_tab'](t) and not classify(t).startswith('공통')}
    if e_ssp: L += [f'  SSP["SSP 화면 {len({x for v in e_ssp.values() for x in v})}"]']
    L += ['  EXT --> A --> M', '  A --> B --> M', '  M --> E', '  U134 --> E', '  E --> D --> P', '  E --> P', '  P --> V', '  D --> F --> OUT']
    if e_ssp: L += [f'  E -->|표 {len(e_ssp)}| SSP']
    L += ['```', '',
          '- 외부 시스템(수신) = 수신 잡의 프로시저, I/F 표 이름 안 DNM_<시스템>_, XIF_<시스템>_ 중 시스템 이름 목록(SYS_NAMES)에 든 것과 RFC 잡(ERP)에서 뽑음\n- 상자 숫자 = 이번 생성 실측 건수(운영 잡 그룹은 잡 이름과 호출 프로시저 이름 규칙으로 나눔, 규칙 = scp_flow.py JOB_GROUPS)',
          '- 송신 외부 시스템 = 송신 잡 프로시저의 I/F 표(if_prc.csv 방향 S) 이름에서 뽑음: ' + (', '.join(out_tabs) or '없음'),
          ('- 엔진 → SSP = 엔진 SP 가 쓰는 SCP, DM 표를 SSP 화면이 읽는 연결(공통 마스터 제외) ' + str(len(e_ssp)) + '표: ' + ', '.join(f'{t}({", ".join(sorted(v))})' for t, v in sorted(e_ssp.items()))) if e_ssp else '- 엔진 SP 가 쓰는 표를 읽는 SSP 화면 0건(SSP_FLOW ssp_screen_sp_table.csv 대조)', '',
          '## 2. 업무 단계별 화면 수', '', '| TO-BE 메뉴 그룹 | 업무 단계 | 화면 수 | 화면 |', '|---|---|---|---|']
    for g in GROUP_ORDER:
        ss = [s for s in S.values() if s['tobe_group'] == g]
        if not ss: continue
        L.append(f'| {g} | {STAGE_OF_GROUP.get(g, "AS-IS 전용")} | {len(ss)} | ' + ', '.join(f'{s["id"]} {cell(s["tobe_desc"] or s["name"])}' for s in sorted(ss, key=lambda x: (x['sort'], x['id']))) + ' |')
    L += ['', '## 3. BATCH JOB 그룹별 건수', '', '| 그룹 | Daily/Weekly | RealTime | Monthly | 합계 |', '|---|---|---|---|---|']
    for g in sorted(jg):
        L.append(f'| {g} | ' + ' | '.join(str(sum(1 for j in J if j['group'] == g and j['sheet'] == sh)) for sh in ('Daily/Weekly', 'RealTime', 'Monthly')) + f' | {jg[g]} |')
    L += ['', '## 4. 문서 목록', '',
          '- [SCP_PROCESS_FLOW.md](SCP_PROCESS_FLOW.md) 업무 순서(주간 잡 시간표), 메뉴 구조, 화면 간 데이터 의존, 배치 → 화면 데이터 연결',
          '- [SCP_ENGINE_FLOW.md](SCP_ENGINE_FLOW.md) 엔진 진입점(화면, 잡), 엔진 단계, 분기 조건, 엔진이 쓰는 표와 읽는 화면',
          '- [SCP_BATCH_FLOW.md](SCP_BATCH_FLOW.md) 운영 잡 전체(주기, 시각, 호출 프로시저, TO-BE 스케줄러 상태, 클라우드 소요)',
          '- [SCP_UI_FLOW.md](SCP_UI_FLOW.md) 화면별 버튼, 이벤트 → SP → 표, TO-BE 호출, 팝업, 배치 연결',
          '- 근거 CSV: scp_screen_inventory.csv, scp_screen_sp_table.csv, scp_ui_actions.csv, scp_batch_inventory.csv, scp_batch_sp_table.csv, scp_engine_steps.csv, scp_screen_batch_links.csv, scp_crosscheck.csv']
    return L


# ───────────────────────── 문서: 프로세스 ─────────────────────────
DAYS = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']


def doc_process(c):
    S = c['screens']; J = c['jobs']; jmap = {j['job']: j for j in J}
    L = [f'# SCP 업무 순서, 데이터 흐름 ({c["t_gen"]} 생성)', '',
         '- 업무 순서 근거 = 운영 잡 요일, 시각(SCP_SSP_Batch List_261103 Daily/Weekly 시트 추출본 prod_job_dayorder.csv)과 화면, 잡 SP 본문의 표 쓰기 → 읽기 의존',
         '- 화면 간 선후 = 화면 A 가 쓰는 SCP 표를 화면 B 가 읽으면 A → B. 공통 마스터, 로그 표 제외', '',
         '## 1. TO-BE 메뉴 구조', '', '```mermaid', 'flowchart LR', '  SUP["Supply"]']
    for g in GROUP_ORDER:
        ss = sorted([s for s in S.values() if s['tobe_group'] == g and s['tobe_menu']], key=lambda x: (x['sort'], x['id']))
        if not ss: continue
        L.append(f'  SUP --> G_{mid(g)}["{q(g)} ({len(ss)})"]')
        for s in ss: L.append(f'  G_{mid(g)} --> M_{mid(s["id"])}["{s["id"]}<br/>{q((s["tobe_desc"] or s["name"])[:28])}"]')
    L += ['```', '', f'- TO-BE 메뉴가 없는 AS-IS 화면 {sum(1 for s in S.values() if not s["tobe_menu"])}건은 UI 흐름 문서 3절 표에 있음', '']
    # 주간 순서
    L += ['## 2. 주간 운영 순서(요일별 SCP 잡)', '', '- 같은 시각 잡은 같은 줄. 잡 그룹 앞 글자 = 전체 지도 3절 그룹', '']
    by_day = collections.defaultdict(list)
    for r in c['dayorder']: by_day[r['day']].append(r)
    for d in DAYS:
        rs = sorted(by_day.get(d, []), key=lambda r: (r['time'], int(r['seq']) if str(r['seq']).isdigit() else 0))
        if not rs: continue
        L += [f'### {d} ({len(rs)}회)', '', '| 시각 | 잡 | 그룹 | 내용 |', '|---|---|---|---|']
        for r in rs:
            j = jmap.get(r['job'])
            L.append(f"| {r['time']} | {r['job']}{(' (' + r['nth_run'] + '번째)') if r.get('nth_run') else ''} | {(j or {}).get('group', '')[:1]} | {cell((j or {}).get('note', ''))} |")
        L.append('')
    # 계획 주기 흐름 mermaid: 엔진 잡 요일
    ej = [j for j in J if j['eng_args']]
    L += ['## 3. 계획 생성 주기(엔진 잡)', '', '| 잡 | 주기 | 시각 | 엔진 인자 | 내용 |', '|---|---|---|---|---|']
    for j in sorted(ej, key=lambda x: x['job']): L.append(f"| {j['job']} | {cell(j['cycle'])} | {cell(j['time'])} | {cell(j['eng_args'])} | {cell(j['note'])} |")
    # plan_type ↔ 잡 이름 단계(SCMPROD_PLAN_<단계>_<사업부>_Creation) 대응과 요일 분포
    pt = collections.OrderedDict()
    for j in sorted(ej, key=lambda x: x['job']):
        m_ = re.search(r"PLAN_([A-Z]+)_([A-Z0-9_]+?)_CREATION", j['job'].upper()); t_ = re.search(r"p_plan_type\s*=\s*'(\w+)'", j['eng_args'])
        if not m_ or not t_: continue
        e_ = pt.setdefault(t_.group(1), {'stage': set(), 'days': collections.Counter(), 'div': set()})
        e_['stage'].add(m_.group(1)); e_['div'].add(m_.group(2))
        for d in re.split(r'[,\s]+', j['cycle']):
            if d: e_['days'][d] += 1
    DORD = '월화수목금토일'
    L += ['', '| plan_type | 잡 이름 단계 | 잡 수 | 사업부 | 요일별 잡 수 |', '|---|---|---|---|---|']
    for k, e_ in pt.items():
        L.append(f"| {k} | {', '.join(sorted(e_['stage']))} | {sum(e_['days'].values())} | {', '.join(sorted(e_['div']))} | " + ', '.join(f'{d} {e_["days"][d]}' for d in DORD if e_['days'][d]) + ' |')
    if pt:
        L += ['', '```mermaid', 'flowchart LR']
        for k, e_ in pt.items():
            ds = [d for d in DORD if e_['days'][d]]
            L.append(f'  T_{k}["{k} {"/".join(sorted(e_["stage"]))}<br/>{ds[0]}~{ds[-1]}요일"]')
        order_ = [k for k in ('PR', 'MA', 'SE', 'FN') if k in pt]
        for a_, b_ in zip(order_, order_[1:]): L.append(f'  T_{a_} --> T_{b_}')
        L += ['```', '', '- 화살표 = 같은 주 안 요일 순서(PR → MA → SE → FN). TE 는 시험 계획이라 화살표 없음']
    miss_pt = [x for x in ('PR', 'MA', 'SE', 'FN', 'TM', 'BF', 'TE') if x not in pt]
    L += ['', '- plan_type 이름 = 잡 이름 단계에서 확인함. 엔진 원문 분기에 나오지만 운영 잡이 없는 값: ' + (', '.join(miss_pt) or '없음') + '(이름 미확인)', '']
    # 화면 간 데이터 의존
    owner = c['owner']; pair = collections.defaultdict(set)
    for t, ws in c['s_w'].items():
        if classify(t) != 'SCP' or c['log_tab'](t): continue
        for a in ws:
            for b in c['s_r'].get(t, set()):
                if a != b: pair[(a, b)].add(t)
    L += ['## 4. 화면 간 데이터 의존(쓰는 화면 → 읽는 화면)', '', f'- 간선 {len(pair)}. 라벨 = 공유 SCP 표 수', '', '```mermaid', 'flowchart LR']
    used = sorted({x for p in pair for x in p})
    for g in GROUP_ORDER:
        ss = [x for x in used if S[x]['tobe_group'] == g]
        if not ss: continue
        L.append(f'  subgraph SG_{mid(g)}["{q(g)}"]')
        for x in ss: L.append(f'    N_{x}["{x}<br/>{q((S[x]["tobe_desc"] or S[x]["name"])[:22])}"]')
        L.append('  end')
    for (a, b), ts in sorted(pair.items()): L.append(f'  N_{a} -->|{len(ts)}| N_{b}')
    L += ['```', '', '| 쓰는 화면 | 읽는 화면 | 공유 SCP 표 |', '|---|---|---|']
    for (a, b), ts in sorted(pair.items()): L.append(f'| {a} | {b} | {", ".join(sorted(ts))} |')
    # 배치 → 화면
    L += ['', '## 5. BATCH JOB, 엔진 → 화면 데이터 연결', '', '- 잡, 엔진 하위 SP 가 쓰는 표를 화면 SP 가 읽는 연결. 로그 표 제외. 전체 행 = scp_screen_batch_links.csv', '',
          '| 표 | 도메인 | 쓰는 잡 | 쓰는 엔진 SP | 읽는 화면 |', '|---|---|---|---|---|']
    agg = collections.OrderedDict()
    for t, dom, jw, ew, sid, g in c['links']: agg.setdefault((t, dom, jw, ew), []).append(sid)
    for (t, dom, jw, ew), sids in agg.items():
        L.append(f'| {t} | {dom} | {cell(jw) or "-"} | {cell(ew) or "-"} | {", ".join(sids)} |')
    return L


# ───────────────────────── 문서: 엔진 ─────────────────────────
def doc_engine(c):
    E = c['eng']; S = c['screens']
    L = [f'# SCP 엔진 흐름 ({c["t_gen"]} 생성)', '',
         '- 원천: 사내 ZIOUI1 SCM_MGR 원문을 tools/Role/dbeng/batch_chain.py 로 펼친 호출 순서(깊이 8). 파일: ' + ', '.join(f'[{os.path.basename(v["csv"])}](../../../{v["csv"]})' for v in E.values() if v['csv']),
         '- 엔진 = 계획 버전 1건(사업부, 계획명, plan_type, 차수)의 입력 데이터 준비 → 최적화 엔진 실행 → 결과 표 생성 → 후처리(리포트, CUTOFF, 송신)까지 돌리는 프로시저', '',
         '## 1. 엔진 진입점', '', '```mermaid', 'flowchart LR',
         '  JOB["운영 잡 SCMPROD_PLAN_*_Creation"] -->|modeling_id, plan_type| ENG["PR_SCP_ENG_CONTROL"]',
         '  ASIS["AS-IS SCP0015 Plan Management<br/>SCP0015_SAVE_PLAN_MST_RUN"] --> ENG',
         '  UI["TO-BE SCP0134 Plan Management<br/>PKG_SCP0134.P_SCP0134_SAVE_PLAN_MANAGEMENT_ACTV_RUN"]',
         '  UI -->|A01 Engine Run| OPT["PR_SCP_ENG_CONTROL_OPTRUN<br/>기존 버전을 Engine Run 단계부터 재실행"]',
         '  UI -->|A02 Ver. Create| ENG', '  UI -->|A03 Ver. Cancel| CAN["SCM_MST_PLAN_DETAIL<br/>PLAN_STATUS -1 UPDATE"]',
         '  UI -->|A04 Ship Req. Create| SRQ["PR_SCP_ANL_SHIP_REQ_GEN_FIXED"]',
         '  WATCH["TO-BE 잡 JOB_ENGINE_OVER_10M<br/>시작 10~25분 미종료 계획 SMS"] -.-> ENG', '```', '',
         '| 호출 위치 | 줄 | 원문 |', '|---|---|---|']
    for r in c['callers']:
        if r['name'] in ENGINES: continue
        L.append(f"| {r['name']} {r['type']} | {r['line']} | `{cell(r['text'])[:140]}` |")
    L += ['', '- PKG_SCP0015 575줄 = P_RAISE_NOT_MIGRATED 로 막혀 있어 TO-BE 엔진 실행 화면은 SCP0134 임',
          '- 위 표에서 주석, 변수 선언 줄(예 PKG_SCP0009 v_program_name)은 호출이 아님. 실제 호출 = PKG_SCP0134 403줄, 409줄',
          '- AS-IS 운영 잡에서 엔진을 부르는 잡과 인자는 SCP_PROCESS_FLOW.md 3절', '']
    # 단계표
    for en in ENGINES:
        rows = E[en]['rows']
        d1 = [r for r in rows if r.get('깊이') == '1']
        L += [f'## 2-{ENGINES.index(en) + 1}. {en} 1단계 호출 {len(d1)}건(전체 펼친 행 {len(rows)})', '']
        if en == 'PR_SCP_ENG_CONTROL_N':
            L += ['- 원문 호출 줄 25건 중 21건은 여러 줄 주석 안(선행 프로시저 미이관 표시). 살아 있는 호출만 아래 표에 있음', '']
        L += ['| 단계 | 호출 SP | 원문 줄 | 실행 조건 | 직전 로그 단계 | 하위 행 |', '|---|---|---|---|---|---|']
        sub = collections.Counter(r['단계'].split('.')[0] for r in rows)
        for r in d1:
            L.append(f"| {r['단계']} | {r['호출 SP']} | {r['원문 줄']} | {cell(r['분기 조건']) if r['분기 안'] == 'Y' else '항상'} | {cell(r['직전 LOG_MESSAGE'])[:60]} | {sub[r['단계']] - 1} |")
        L.append('')
    # 엔진 단계 흐름 mermaid (ENG_CONTROL)
    d1 = [r for r in E['PR_SCP_ENG_CONTROL']['rows'] if r.get('깊이') == '1' and not r['호출 SP'].upper().startswith('SCM_ADM_SMS')]
    L += ['## 2-4. PR_SCP_ENG_CONTROL 단계 흐름(SMS 호출 제외)', '', '```mermaid', 'flowchart TB']
    prev = 'S0'; L.append('  S0(["시작: modeling_id, plan_type"])')
    for r in d1:
        k = 'S' + mid(r['단계'])
        cond = cell(r['분기 조건'])[:48] if r['분기 안'] == 'Y' else ''
        L.append(f'  {k}["{q(r["호출 SP"])}<br/>{q(cond)}"]'); L.append(f'  {prev} --> {k}'); prev = k
    L += [f'  {prev} --> SX(["끝: 계획 상태 갱신, SMS"])', '```', '']
    # 엔진이 쓰는 표 → 화면
    L += ['## 3. 엔진 하위 SP 가 쓰는 표와 읽는 화면', '',
          f'- 엔진 체인 3종의 하위 SP {len(c["eng_sps"])}개(로그 SP 제외)와 진입 3종을 파싱. TO-BE Oracle 원문 스냅샷(_src/oracle) {sum(v == "oracle" for v in c["eng_src"].values())}개: {", ".join(k for k, v in c["eng_src"].items() if v == "oracle")}. 나머지는 AS-IS 본문',
          f'- 본문 없는 SP {len(c["eng_nobody"])}개(패키지 안 하위 프로그램, 미조회): {", ".join(c["eng_nobody"]) or "-"}',
          '- Oracle 원문 파싱 표는 AS-IS 객체 카탈로그 또는 TO-BE tables.csv 에 있는 이름만 남김(뷰, 임시 표 일부 빠짐)', '',
          '| 표 | 도메인 | 쓰는 엔진 SP | 읽는 SCP 화면 | 읽는 SSP 화면 |', '|---|---|---|---|---|']
    for t in sorted(c['eng_w'], key=lambda x: (classify(x) != 'SCP', x)):
        if c['log_tab'](t): continue
        L.append(f"| {t} | {classify(t)} | {', '.join(sorted(c['eng_w'][t]))} | {', '.join(sorted(c['s_r'].get(t, set()))) or '-'} | {', '.join(sorted(c['ssp_r'].get(t, set()))) or '-'} |")
    L += ['', '## 4. 엔진이 읽는 입력 표와 그 표를 쓰는 화면, 잡', '', '| 표 | 도메인 | 읽는 엔진 SP 수 | 쓰는 화면 | 쓰는 잡 |', '|---|---|---|---|---|']
    for t in sorted(c['eng_r'], key=lambda x: (classify(x) != 'SCP', x)):
        if c['log_tab'](t) or t in c['eng_w']: continue
        ws = c['s_w'].get(t, set()); bj = c['b_w'].get(t, set())
        if not ws and not bj: continue
        L.append(f"| {t} | {classify(t)} | {len(c['eng_r'][t])} | {', '.join(sorted(ws)) or '-'} | {', '.join(sorted(bj)) or '-'} |")
    L += ['', '- 쓰는 화면, 잡이 없는 입력 표는 표에서 뺌(외부 적재 원본, 마스터). 전체 = scp_engine_steps.csv 와 SP 본문']
    return L


# ───────────────────────── 문서: 배치 ─────────────────────────
def doc_batch(c):
    J = c['jobs']
    L = [f'# SCP BATCH JOB ({c["t_gen"]} 생성)', '',
         '- 원천: SCP_SSP_Batch List_261103(운영 LGCE_SCMPROD 잡 목록) 추출본 prod_jobs.csv, prod_job_calltree.csv, batch_list.csv(TO-BE 객체 상태 10-28), 사내 ZIOUI1 스케줄러 잡 스냅샷 _src/tobe_scheduler_jobs.csv(2026-12-15 21:28), 클라우드 소요 분 = Doc/PERF_점검/BATCH/SCP/_대상목록_SCP_BATCH.md',
         f'- 잡 {len(J)}, TO-BE 스케줄러 잡과 맞음 {sum(bool(j["tobe"]) for j in J)}, 못 맞음 {sum(not j["tobe"] for j in J)}, TO-BE 잡 사용 TRUE {sum(any(t["enabled"] == "TRUE" for t in j["tobe"]) for j in J)}', '']
    for g in sorted({j['group'] for j in J}):
        js = [j for j in J if j['group'] == g]
        L += [f'## {g} ({len(js)})', '', '| 시트 | 잡 | 주기 | 시각 | 호출 프로시저 | TO-BE 잡(사용) | TO-BE 객체 상태 | 클라우드 소요 | 쓰는 표 수 | 내용 |', '|---|---|---|---|---|---|---|---|---|---|']
        for j in sorted(js, key=lambda x: (x['sheet'], x['time'], x['job'])):
            tob = ', '.join(f"{t['job_name']}({t['enabled']})" for t in j['tobe']) or '없음'
            L.append(f"| {j['sheet']} | {j['job']} | {cell(j['cycle'])} | {cell(j['time'])} | {cell(' / '.join(j['direct']))} | {cell(tob)} | {cell(j['ora'])} | {cell(j['perf']) or '-'} | {len(j['writes'])} | {cell(j['note'])} |")
        L.append('')
    miss = [j for j in J if not j['tobe']]
    L += ['## TO-BE 스케줄러 잡과 맞지 않은 운영 잡', '', '- 잡 이름 끝 일치, 첫 호출 프로시저가 TO-BE 잡 본문에 있는지로 대조함', '', '| 잡 | 호출 프로시저 |', '|---|---|']
    for j in miss: L.append(f"| {j['job']} | {cell(' / '.join(j['direct']))} |")
    # SCP 관련 TO-BE 잡 중 운영 목록에 없는 것
    used = {t['job_name'] for j in J for t in j['tobe']}
    extra = [t for t in c['tj'] if t['job_name'] not in used and re.search(r'SCP|SCMPROD_PLAN|ENGINE|OPT_', (t['job_name'] + ' ' + (t.get('job_action') or '')).upper())]
    L += ['', f'## 운영 목록에 없는 TO-BE SCP 관련 스케줄러 잡 ({len(extra)})', '', '| 잡 | 사용 | 상태 | 반복 | 마지막 시작 |', '|---|---|---|---|---|']
    for t in extra: L.append(f"| {t['job_name']} | {t['enabled']} | {t['state']} | {cell(t['repeat_interval'])[:80]} | {t['last_start'] or '-'} |")
    return L


# ───────────────────────── 문서: 화면 흐름 ─────────────────────────
def doc_ui(c):
    S = c['screens']; owner = c['owner']
    L = [f'# SCP 화면 흐름 ({c["t_gen"]} 생성)', '',
         '- AS-IS = 화면 소스(.cs)의 버튼, 이벤트에서 SP 까지 따라간 경로(Doc/asisfacts/screens/<ID>/flow.csv, 도달 못 한 코드 제외)',
         '- TO-BE = 화면 코드 호출(Doc/tobefacts/screens/<ID>/endpoints.csv)과 시트별 프로시저(procedures_dts.csv, proc_meta.csv)',
         '- 표 = SP 본문 쓰기(W), 읽기(R), 매트릭스 참조만(R?)', '',
         '## 1. 화면 공통 동작(TO-BE)', '', '```mermaid', 'sequenceDiagram', '  participant U as 사용자', '  participant UI as SCP 화면', '  participant BE as BE call-proc', '  participant DB as Oracle PKG_SCPxxxx',
         '  U->>UI: 메뉴 열기', '  UI->>BE: /admin/menu/<ID>/search-conditions, /column', '  BE-->>UI: 조회조건, 컬럼 메타', '  U->>UI: 조회조건 입력, Search', '  UI->>BE: /<ID>/<sheet>/SEARCH/call-proc',
         '  BE->>DB: P_<ID>_GET_*', '  DB-->>UI: 결과 커서', '  U->>UI: 편집, Save 또는 실행 버튼', '  UI->>BE: /<ID>/<sheet>/SAVE 또는 EXECUTE/call-proc', '  BE->>DB: P_<ID>_SAVE_* 또는 배치 프로시저', '  DB-->>UI: RESULT_CODE, 메시지', '```', '',
         '## 2. 화면 목록', '', '| 화면 | 이름 | TO-BE 메뉴 그룹 | 유형 | AS-IS 폴더 | AS-IS SP | AS-IS 동작 | TO-BE 호출 | TO-BE SP | 팝업 |', '|---|---|---|---|---|---|---|---|---|---|']
    order = sorted(S.values(), key=lambda s: (GROUP_ORDER.index(s['tobe_group']) if s['tobe_group'] in GROUP_ORDER else 99, s['sort'], s['id']))
    for s in order:
        L.append(f"| [{s['id']}](#{s['id'].lower()}) | {cell(s['tobe_desc'] or s['name'])} | {s['tobe_group']} | {s['type']} | {s['asis_folder'] or '-'} | {len(s['sps'])} | {len(s['entries'])} | {len(s['tobe_calls'])} | {len(s['tobe_sps'])} | {', '.join(s['popups']) or '-'} |")
    rev = collections.defaultdict(set)
    for x in S.values():
        for k in (x.get('asis_refs') or {}): rev[k].add(x['id'])
    L += ['', '## 3. 화면별 흐름', '']
    for s in order:
        sid = s['id']
        L += [f'### {sid}', '', f"- 이름: AS-IS {s['name'] or '-'}, TO-BE {s['tobe_desc'] or '-'}(메뉴 {s['tobe_menu'] or '없음'}, 그룹 {s['tobe_group']}, 경로 {s['route'] or '-'}, 사용 {s['use_yn'] or '-'})",
              f"- 유형 {s['type']}{(', 부모 ' + s['parent']) if s['parent'] else ''}, 팝업 {', '.join(s['popups']) or '없음'}, AS-IS 소스 {s['asis_pack']}, TO-BE 소스 {s['tobe_pack']}"]
        # 데이터 입출력
        wt = sorted({t for e in s['sps'].values() for t in e['writes'] if not c['log_tab'](t)})
        rt = sorted({t for e in s['sps'].values() for t in (e['reads'] - e['writes']) | e['matrix_only'] if not c['log_tab'](t)})
        fromb = sorted({t for t in rt if (t in c['b_w'] or t in c['eng_w']) and not classify(t).startswith('공통')})
        tob = sorted({x for t in wt if not classify(t).startswith('공통') for x in c['s_r'].get(t, set()) if x != owner(sid)})
        if rev.get(sid): L.append('- TO-BE 화면에서 이 AS-IS 화면을 참조함(asis_refs.csv): ' + ', '.join(sorted(rev[sid])))
        if s.get('asis_refs'): L.append('- AS-IS 참조 화면(TO-BE 소스 asis_refs.csv 언급 수): ' + ', '.join(f'{k} {v}' for k, v in s['asis_refs'].most_common()))
        L.append(f"- 쓰는 표 {len(wt)}, 읽는 표 {len(rt)}. 잡, 엔진이 만든 표를 읽음(공통 마스터 제외) {len(fromb)}" + (f": {', '.join(fromb)}" if fromb else '') + (f". 쓴 표(공통 마스터 제외)를 읽는 다른 화면: {', '.join(tob)}" if tob else ''))
        # mermaid: 동작 → SP
        if s['entries']:
            L += ['', '```mermaid', 'flowchart LR', f'  SCR["{sid}"]']
            spn_ids = {}
            for i, ((k, en), items) in enumerate(s['entries'].items()):
                L.append(f'  E{i}["{q(k)}: {q(en)[:40]}"]'); L.append(f'  SCR --> E{i}')
                for spn, path, st, line in items:
                    if not spn: continue
                    if spn not in spn_ids:
                        spn_ids[spn] = f'P{len(spn_ids)}'; e = s['sps'].get(spn)
                        lab = f'{q(spn)}' + (f'<br/>W {len(e["writes"])}, R {len(e["reads"] - e["writes"])}' if e else '')
                        L.append(f'  {spn_ids[spn]}[("{lab}")]')
                    L.append(f'  E{i} --> {spn_ids[spn]}')
            L += ['```']
            L += ['', '| AS-IS 진입 | 이벤트, 버튼 | 경로 | SP | 종류 | 줄 |', '|---|---|---|---|---|---|']
            for (k, en), items in s['entries'].items():
                for spn, path, st, line in items: L.append(f'| {k} | {cell(en)} | {cell(path)} | {spn or "-"} | {sp_kind(spn) if spn else "-"} | {line} |')
        if s['tobe_calls'] or s['tobe_sps']:
            L += ['', '| TO-BE 호출 | 시트, 동작 | URL | 위치 |', '|---|---|---|---|']
            for sheet, act, url, kind, where in s['tobe_calls']: L.append(f'| {kind} | {cell(sheet)} {cell(act)} | {cell(url)} | {where} |')
            if s['tobe_sps']: L.append('', ) ; L.append('- TO-BE SP: ' + ', '.join(f"{sp}({', '.join(sorted(x for x in v if x))})" for sp, v in s['tobe_sps'].items()))
        if s['sps']:
            L += ['', '| AS-IS SP | 종류 | 쓰는 표 | 읽는 표 |', '|---|---|---|---|']
            for sp, e in s['sps'].items():
                L.append(f"| {sp} | {sp_kind(sp)} | {', '.join(sorted(e['writes'])) or '-'} | {', '.join(sorted((e['reads'] - e['writes']) | e['matrix_only'])) or '-'} |")
        L.append('')
    return L


# ───────────────────────── README ─────────────────────────
def doc_readme(c):
    S = c['screens']; J = c['jobs']
    cr = c['cross']
    return [f'# SCP 흐름 산출물 ({c["t_gen"]}, 생성기 tools/Analysis/scp_flow.py)', '',
            '## 범위',
            f'- 화면 {len(S)} = AS-IS 화면 소스 SCP*({sum(s["asis_pack"] == "Y" for s in S.values())}) 합 매트릭스 SCP 인벤토리 합 TO-BE Supply 메뉴 트리 화면 합 TO-BE 화면 소스 SCP*({sum(s["tobe_pack"] == "Y" for s in S.values())})',
            '- SCP0005, SCP0028, SCP0033 은 TO-BE Shipping Master 메뉴라 SSP_FLOW 에도 있음',
            f'- BATCH JOB {len(J)} = 운영 잡 목록 module SCP, SCP(SSP), SCP(FP) 행', '- 엔진 = PR_SCP_ENG_CONTROL, PR_SCP_ENG_CONTROL_OPTRUN, PR_SCP_ENG_CONTROL_N', '',
            '## 원천',
            '- 화면 → SP: _analysis/Screen_POPUP_SP_Tables_Matrix.xlsx 합 Doc/asisfacts/screens/<ID>/endpoints.csv. 매트릭스에만 있고 AS-IS 코드에서 주석 호출뿐인 SP 는 뺌',
            '- 화면 동작: Doc/asisfacts/screens/<ID>/flow.csv(AS-IS), Doc/tobefacts/screens/<ID>/endpoints.csv, procedures_dts.csv(TO-BE), Doc/tobefacts/db/proc_meta.csv',
            '- SP → 표: Doc/asisfacts/db/modules/dbo.<SP>.sql 본문, 중첩 EXEC 깊이 3. AS-IS 객체 카탈로그에 없는 이름(커서, 임시 표, 별칭) 제외',
            '- 배치: Doc/asisfacts/ref_ssp/prod_jobs.csv 외(원본 SCP_SSP_Batch List_261103.xlsx), TO-BE 스케줄러 = _src/tobe_scheduler_jobs.csv(사내 ZIOUI1 2026-12-15 21:28 조회)',
            '- 엔진: Doc/VMO_ROLES/dbeng/batch_chain_<엔진>_20261215.csv(사내 ZIOUI1 원문 2026-12-15 조회), 호출 위치 = _src/tobe_engine_callers.csv', '',
            '## 수치(이번 생성 실측)',
            f'- 화면 {len(S)}: TO-BE 메뉴 있음 {sum(bool(s["tobe_menu"]) for s in S.values())}, 팝업 {sum(s["type"] == "Popup" for s in S.values())}, AS-IS 동작(버튼, 이벤트) {sum(len(s["entries"]) for s in S.values())}, TO-BE 호출 {sum(len(s["tobe_calls"]) for s in S.values())}',
            f'- 화면 SP {len({sp for s in S.values() for sp in s["sps"]})}, 본문 없음 {len({sp for s in S.values() for sp, e in s["sps"].items() if not e["body"]})}',
            f'- 교차검증: endpoints 에만 있는 SP 가 있는 화면 {sum(1 for x in cr if x[5])}, 매트릭스에만 있는 SP 가 있는 화면 {sum(1 for x in cr if x[4])}, 주석 호출뿐이라 뺀 SP {sum(len(x[7].split()) for x in cr)}',
            f'- 운영 잡 {len(J)}, TO-BE 스케줄러 잡과 맞음 {sum(bool(j["tobe"]) for j in J)}',
            f'- 엔진 펼친 행: ' + ', '.join(f'{k} {len(v["rows"])}' for k, v in c['eng'].items()),
            f'- 잡, 엔진 → 화면 데이터 연결 행 {len(c["links"])}',
            f'- 본문 정규식이 잡았지만 객체 카탈로그에 없는 이름 {len(c["nonobj"])}종 제외', '',
            '## 한계',
            '- 업무 순서는 운영 잡 시각과 표 의존에서 뽑음. 승인, 확정 같은 사람 절차는 담당자 확인 필요',
            '- SP 본문은 AS-IS(MSSQL) 기준. TO-BE PKG 안에서 바뀐 표 읽기, 쓰기는 엔진 체인(Oracle 원문)만 반영',
            '- plan_type 값(PR, MA, SE, FN, TM, BF, TE)별 업무 이름은 미확인',
            '- SCP 용 PI 프로세스 자료, 통합테스트 시나리오는 원천에 없음(SSP_FLOW 의 SSP_REF_PROCESS.md, SSP_OVERVIEW.md 에 해당하는 문서 없음)', '',
            '## 파일',
            '- [SCP_FLOW.html](SCP_FLOW.html) 브라우저 보기(왼쪽 목차, Mermaid 그림)',
            '- [SCP_OVERVIEW.md](SCP_OVERVIEW.md), [SCP_PROCESS_FLOW.md](SCP_PROCESS_FLOW.md), [SCP_ENGINE_FLOW.md](SCP_ENGINE_FLOW.md), [SCP_BATCH_FLOW.md](SCP_BATCH_FLOW.md), [SCP_UI_FLOW.md](SCP_UI_FLOW.md)',
            '- CSV: scp_screen_inventory, scp_screen_sp_table, scp_crosscheck, scp_ui_actions, scp_batch_inventory, scp_batch_sp_table, scp_engine_steps, scp_screen_batch_links']


# ───────────────────────── HTML ─────────────────────────
def md_inline(s):
    s = html.escape(s)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>', s)
    return s


def md2html(md, prefix):
    out = []; lines = md.split('\n'); i = 0; toc = []
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```mermaid'):
            j = i + 1; buf = []
            while j < len(lines) and not lines[j].startswith('```'): buf.append(lines[j]); j += 1
            out.append('<pre class="mermaid">' + html.escape('\n'.join(buf)) + '</pre>'); i = j + 1; continue
        m = re.match(r'^(#{1,4})\s+(.*)', ln)
        if m:
            lv = len(m.group(1)); txt = m.group(2); hid = prefix + '-' + re.sub(r'[^0-9A-Za-z가-힣]+', '-', txt).strip('-').lower()
            if re.match(r'^SCP\d{4}$', txt) or re.match(r'^[A-Z]{3}\d{4}$', txt): hid = txt.lower()
            out.append(f'<h{lv} id="{hid}">{md_inline(txt)}</h{lv}>')
            if lv <= 2: toc.append((lv, txt, hid))
            i += 1; continue
        if ln.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'): rows.append(lines[i]); i += 1
            hdr = [x.strip() for x in rows[0].strip().strip('|').split('|')]
            out.append('<table><tr>' + ''.join(f'<th>{md_inline(h)}</th>' for h in hdr) + '</tr>')
            for r in rows[2:]:
                out.append('<tr>' + ''.join(f'<td>{md_inline(x.strip())}</td>' for x in r.strip().strip('|').split('|')) + '</tr>')
            out.append('</table>'); continue
        if ln.startswith('- '):
            out.append('<ul>')
            while i < len(lines) and lines[i].startswith('- '): out.append(f'<li>{md_inline(lines[i][2:])}</li>'); i += 1
            out.append('</ul>'); continue
        if ln.strip(): out.append(f'<p>{md_inline(ln)}</p>')
        i += 1
    return '\n'.join(out), toc


def build_html(out_dir, docs):
    secs = []; nav = []
    for fn, title in docs:
        md = io.open(os.path.join(out_dir, fn), encoding='utf-8').read()
        md = re.sub(r'\]\((SCP_[A-Z_]+)\.md\)', r'](#doc-\1)', md)
        body, toc = md2html(md, mid(fn[:-3]).lower())
        secs.append(f'<section id="doc-{fn[:-3]}" class="doc">{body}</section>')
        nav.append(f'<div class="ng"><a class="nd" href="#doc-{fn[:-3]}">{html.escape(title)}</a>' + ''.join(f'<a class="ni" href="#{h}">{html.escape(t[:40])}</a>' for lv, t, h in toc if lv == 2) + '</div>')
    page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>SCP 흐름</title>
<style>body{{margin:0;font-family:Segoe UI,Malgun Gothic,sans-serif;color:#222;background:#fafafa}} nav{{position:fixed;top:0;left:0;bottom:0;width:260px;overflow:auto;background:#f0f3f8;border-right:1px solid #ccd;padding:8px;font-size:13px}}
nav a{{display:block;text-decoration:none;color:#1f3b73;padding:2px 4px}} nav a.nd{{font-weight:600;margin-top:8px}} nav a.ni{{padding-left:14px;color:#333}} main{{margin-left:280px;padding:10px 20px}}
table{{border-collapse:collapse;font-size:12px;margin:6px 0}} th,td{{border:1px solid #ccc;padding:2px 6px;vertical-align:top}} th{{background:#eef}} pre.mermaid{{background:#fff;border:1px solid #ddd;padding:6px;overflow:auto}} code{{background:#eee;padding:0 3px}} section.doc{{border-bottom:3px solid #99a;padding-bottom:20px;margin-bottom:20px}}</style></head>
<body><nav>{''.join(nav)}</nav><main>{''.join(secs)}</main>
<script src="https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.9.1/mermaid.min.js"></script><script>mermaid.initialize({{startOnLoad:true,maxTextSize:900000,maxEdges:5000,securityLevel:'loose'}});</script></body></html>'''
    io.open(os.path.join(out_dir, 'SCP_FLOW.html'), 'w', encoding='utf-8', newline='\n').write(page)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'Doc', '화면분석서', 'SCP_FLOW'))
    a = ap.parse_args()
    main(a.out)
