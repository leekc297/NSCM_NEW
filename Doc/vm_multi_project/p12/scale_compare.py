# -*- coding: utf-8 -*-
"""P12 등급 S, L 생성 결과 대 3.9.4 표 대조표(개선안 20261209033114_SELF, 2026-12-09)

근거
  Doc/VM_MULTI_PROJECT_PLAN_20261202.md 253~264줄 3.9.4 규모 등급 프로필 표
  506줄 P12 완료 조건 '두 프로젝트의 DB·권한·화면 차이가 3.9.4 표와 맞음'
  tools/catalog/scale_profiles.json items[].gen(등급별 생성 표·칸·패턴·시험 종류 권장안)
  Doc/vm_multi_project/p12/flow_test.py(시험 프로젝트 %TEMP%/vm_p12_mes_s, vm_p12_mes_l, 결정 L3, L8)

방법
  1 실제 값  생성 모듈(g2_scope, g3_model, profile, g4_db, g4_auth, g3b_tobe, vm-tobe-propose)을 파일 쓰기 없이 불러
             등급 S, L 의 범위, 모델, DB 설계, 권한·결재 설계, TO-BE 안을 만듦(node 보조 코드를 표준 입력으로 실행)
             G1 답 = 시험 프로젝트 vibe/project.json(G1 collect). 폴더가 없으면 flow_test.py 의 입력(GEN_FILL)과 같은 값
  2 산출물 대조  디스크 산출물이 있는 단계(scope.csv, model.json, db_design.json, auth_design.json, tobe_proposal.json)는
             1의 결과와 이름 목록을 대조. 차이는 disk_compare 에 남김
  3 기능 점검  3.9.4 항목 10종 문구를 기능 점검으로 나눔. 점검마다 S 기대, L 기대, S 실제, L 실제, 일치, why(근거 문구), 실제 근거
  4 불일치    점검이 어긋난 항목은 mismatches 에 원인 파일(1개 이상)과 함께 남김
  5 제안 차이  S, L TO-BE 권장안, 안 목록, 필요 기능, 필요 기능 충족표 차이(proposal_diff)

출력 Doc/vm_multi_project/p12/scale_compare.json
종료 코드 0 = 대조표 작성(불일치가 있어도 0) · --strict 일 때 불일치 1건 이상이면 1 · 2 = 실행 오류

사용
  python -u Doc/vm_multi_project/p12/scale_compare.py              대조표 작성
  python -u Doc/vm_multi_project/p12/scale_compare.py --strict     불일치 있으면 종료 코드 1
  python -u Doc/vm_multi_project/p12/scale_compare.py --selftest   판정 함수, 기대표, 출력 형식 자기 시험
"""
import datetime, json, os, subprocess, sys, tempfile, time

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'scale_compare.json')
TMP = tempfile.gettempdir()
PLAN_REF = 'Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.4(253~264줄)'
CASES = [
    {'key': 'S', 'root': os.path.join(TMP, 'vm_p12_mes_s')},
    {'key': 'L', 'root': os.path.join(TMP, 'vm_p12_mes_l')},
]
# flow_test.py GEN_FILL, CASES 와 같은 입력(시험 폴더가 없을 때만 씀)
DEFAULT_ANSWERS = {'domain': 'MES', 'industry': '금속가공', 'tenancy': 'single',
                   'modules': ['기준정보', '작업 지시', '생산 실적', '품질 검사', '재고', '설비', '모니터링'],
                   'langCurrency': '한국어만', 'regulation': ['없음'],
                   'tobeTech': 'react18-nscm, springboot35-mybatis, oracle19c, wijmo-flexgrid'}

G = 'tools/Harness/generative/'
PACK = 'tools/packs/domain/mes/'
CAT = 'tools/catalog/scale_profiles.json'

# node 보조 코드: 등급 1개의 생성 결과(파일 쓰기 없음)와 디스크 산출물 요약을 JSON 으로 냄
NODE_JS = r"""
'use strict';
const fs = require('fs'); const path = require('path');
const repo = process.argv[2]; const grade = process.argv[3]; const root = process.argv[4]; const defAns = JSON.parse(process.argv[5]);
const gen = p => require(path.join(repo, 'tools', 'Harness', 'generative', p));
const G1 = gen('g1_interview.js'), G2 = gen('g2_scope.js'), G3 = gen('g3_model.js'), G4 = gen('g4_db.js'), G4A = gen('g4_auth.js'), G3B = gen('g3b_tobe.js'), P = gen('profile.js'), G8 = gen('g8_test.js');
const T = require(path.join(repo, 'tools', 'VibeManager', 'vm-tobe-propose.js'));
const rj = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch (e) { return null; } };
const pj = path.join(root, 'vibe', 'project.json');
let project = rj(pj); let answersFrom; let g = {};
let answers;
if (project) { answers = G1.collect(project); answersFrom = pj; g = (project.generative && typeof project.generative === 'object') ? project.generative : project; }
else { answers = Object.assign({}, defAns, { scale: grade }); answersFrom = 'flow_test.py GEN_FILL 같은 값(시험 폴더 없음)'; }
if (String(answers.scale || '').toUpperCase() !== grade) throw new Error(`시험 폴더 등급 ${answers.scale} ≠ ${grade}: ${pj}`);
const overrides = g.profileOverrides;
const pack = G3.loadPackModel(answers.domain);
const scope = G2.build(answers, pack, { screensAdd: answers.screensAdd, screensExclude: answers.screensExclude });
const model = G3.build(answers, pack, scope.rows, { overrides });
const an = G3.analyze(model.entities, model.relations);
const prof = P.effective(grade, overrides, { regulation: answers.regulation });
const db = G4.build(model, prof, 'oracle19c');
const headers = db.tables.filter(t => t.kind === 'entity' && t.cols.some(x => /_STATUS$/.test(x.id))).map(t => ({ name: t.name }));
const auth = G4A.build(prof, 'oracle19c', { headers });
const seeds = G4A.seedRules(auth, scope.rows.map(r => ({ id: r['화면ID'], name: r['이름'] })));
const needs = G3B.needsOf(answers, prof, {});
const prop = T.propose({ needs, scale: grade, tenancy: answers.tenancy, org: g.org, fixed: g.tobeFixed }, {});
const rec = prop.plans.find(p => p.recommended) || null;
// 화면 패턴별 동작(min_grade)
const patDir = path.join(repo, 'tools', 'packs', 'domain', String(answers.domain).toLowerCase(), 'ui_patterns');
const patterns = {};
for (const f of fs.readdirSync(patDir).filter(f => f.endsWith('.json'))) { const j = rj(path.join(patDir, f)); if (j) patterns[j.key] = (j.actions || []).map(a => ({ id: a.id, label: a.label, min: a.min_grade })); }
// G8 시험 종류 = g8_test.js planFor(시험 등급 = 실효 프로필 test 항목, 범위 화면). 디스크 vibe/gen/test.json 이 있으면 facts 에서 그 결과를 먼저 씀
const tGrade = prof.items.test ? prof.items.test.grade : grade;
const gp = G8.planFor(tGrade, scope.rows.map(r => r['화면ID']));
const g8 = { grade: tGrade, kinds: gp.kinds, kindCases: Object.fromEntries(gp.plan.map(k => [k.kind, k.cases.length])), from: `g8_test.js planFor(시험 등급 ${tGrade}, ${gp.kindsFrom})` };
// 디스크 산출물
const dg = p => path.join(root, 'vibe', 'gen', p);
const disk = {};
if (fs.existsSync(dg('scope.csv'))) disk.scope = G2.readCsv(dg('scope.csv')).map(r => r['화면ID']);
const dm = rj(dg('model.json')); if (dm) disk.model = { entities: (dm.entities || []).map(e => e.id), gate: dm.gate === true, orphans: dm.orphans || [] };
const dd = rj(dg('db/db_design.json')); if (dd && dd.tables) disk.db = (dd.tables || []).map(t => t.name);
const da = rj(dg('auth/auth_design.json')); if (da && da.tables) disk.auth = { tables: da.tables.map(t => t.name), headerCols: (da.headers && da.headers[0] && da.headers[0].cols || []).map(c => c.id || c) };
const dt = rj(dg('tobe_proposal.json')); if (dt && dt.plans && dt.plans.length) disk.tobe = { recommended: dt.recommended, needs: (dt.needs || []).map(n => n.id), plans: dt.plans.map(p => p.id) };
const st = rj(dg('state.json')); if (st) disk.state = st;
const dtt = rj(dg('test.json')); if (dtt && Array.isArray(dtt.kinds)) disk.test = { grade: dtt.testGrade || null, kinds: dtt.kinds, kindCases: (dtt.counts && dtt.counts.kindCases) || null, status: dtt.status || '' };
const out = {
  grade, answers, answersFrom, root,
  profile: Object.fromEntries(Object.entries(prof.items).map(([k, v]) => [k, v.grade])),
  screens: scope.rows.map(r => ({ id: r['화면ID'], name: r['이름'], pattern: r['패턴'], module: r['모듈'] })),
  model: { entities: model.entities.map(e => e.id), relations: (model.relations || []).length, gate: an.gate, orphans: an.orphans || [] },
  db: { gate: db.gate, orgCols: db.orgCols, tables: db.tables.map(t => ({ name: t.name, kind: t.kind, cols: t.cols.map(c => c.id), pk: t.pk, fks: t.fks.length, indexes: t.indexes.map(i => ({ cols: i.cols, why: i.why || '' })), partition: t.partition || null })) },
  auth: { gate: auth.gate, tables: auth.tables.map(t => ({ name: t.name, cols: t.cols.map(c => c.id) })), headerCols: auth.headerCols, headers: auth.headers.map(h => h.name) },
  seeds: { roles: seeds.roles.map(r => r.ROLE_CD), buttons: [...new Set((seeds.roleButton || []).map(b => b.BTN_CD))], dataScope: !!seeds.dataScope },
  needs: needs.map(n => ({ id: n.id, required: !!n.required, source: n.source || '' })),
  tobe: { recommended: rec ? rec.id : '', short: prop.short || '', plans: prop.plans.map(p => ({ id: p.id, recommended: !!p.recommended, items: p.items, unmet: (p.coverage && p.coverage.unmet || []).map(u => u.id), met: p.coverage ? p.coverage.met : null, total: p.coverage ? p.coverage.total : null })) },
  patterns, g8, disk,
};
process.stdout.write(JSON.stringify(out));
"""


def run_node(grade, root):
    p = subprocess.run(['node', '-', REPO, grade, root, json.dumps(DEFAULT_ANSWERS, ensure_ascii=False)],
                       input=NODE_JS, capture_output=True, text=True, encoding='utf-8', cwd=REPO, timeout=300)
    if p.returncode != 0:
        raise RuntimeError('node 보조 코드 실패(등급 %s): %s' % (grade, (p.stderr or p.stdout)[-1500:]))
    return json.loads(p.stdout)


# ---------------------------------------------------------------- 실제 값 추출
def tbl(snap, name):
    for t in snap['db']['tables']:
        if t['name'] == name:
            return t
    return None


def has_tables(snap, names):
    have = set(t['name'] for t in snap['db']['tables']) | set(t['name'] for t in snap['auth']['tables'])
    return [n for n in names if n in have]


def screen_patterns(snap):
    return sorted(set(s['pattern'] for s in snap['screens']))


def screens_with(snap, pats):
    return [s['id'] for s in snap['screens'] if s['pattern'] in pats]


def action_screens(snap, action):
    """등급에서 그 동작(min_grade 이하)이 열리는 범위 화면"""
    gr = 'SMLE'.index(snap['grade'])
    out = []
    for s in snap['screens']:
        for a in snap['patterns'].get(s['pattern'], []):
            if a['id'] == action and a.get('min') in ('S', 'M', 'L', 'E') and 'SMLE'.index(a['min']) <= gr:
                out.append(s['id'])
    return out


def entity_tables(snap):
    return [t for t in snap['db']['tables'] if t['kind'] == 'entity']


COMPOSITE = ['result_input', 'field_input', 'plan_edit', 'gantt', 'kanban', 'calendar', 'monitoring', 'print']


def g8_kinds(snap):
    """G8 결과의 시험 종류와 근거. 디스크 vibe/gen/test.json(g8 실행 결과)이 있으면 그 값, 없으면 g8_test.js planFor 값.
    사례가 0건인 종류는 빼고(CRUD 는 3단계 실행이라 사례 수와 무관), 둘 다 없으면 빈 목록"""
    dt = (snap.get('disk') or {}).get('test')
    if dt:
        kinds, cases, src = dt['kinds'], dt.get('kindCases'), 'vibe/gen/test.json(G8 결과, 시험 등급 %s, %s)' % (dt.get('grade'), dt.get('status'))
    else:
        g8 = snap.get('g8') or {}
        kinds, cases, src = g8.get('kinds') or [], g8.get('kindCases'), g8.get('from', 'g8 없음')
    if cases is not None:
        kinds = [k for k in kinds if k == 'CRUD' or cases.get(k, 0) > 0]
    return kinds, '%s: %s%s' % (src, ','.join(kinds) or '없음', (' · 사례 ' + ', '.join('%s %s' % (k, v) for k, v in cases.items())) if cases else '')


def facts(snap):
    """점검 키 → (값 bool, 실제 근거 문구)"""
    ents = entity_tables(snap)
    f = {}
    org = snap['db']['orgCols']
    f['org.company'] = ('COMPANY_CD' in org, '업무 표 조직 칸 %s' % ','.join(org))
    f['org.plant'] = ('PLANT_CD' in org, '업무 표 조직 칸 %s' % ','.join(org))
    f['org.tenant'] = ('TENANT_ID' in org or 'GROUP_CD' in org, '업무 표 조직 칸 %s' % ','.join(org))
    x = has_tables(snap, ['TB_ROLE', 'TB_ROLE_MENU', 'TB_USER_ROLE'])
    f['auth.menu'] = (len(x) == 3, '권한 표 %s' % (','.join(x) or '없음'))
    x = has_tables(snap, ['TB_ROLE_BUTTON'])
    f['auth.button'] = (bool(x) and bool(snap['seeds']['buttons']), 'TB_ROLE_BUTTON %s, 시드 버튼 %d개' % ('있음' if x else '없음', len(snap['seeds']['buttons'])))
    x = has_tables(snap, ['TB_ROLE_DATA_SCOPE'])
    f['auth.scope'] = (bool(x) and snap['seeds']['dataScope'], 'TB_ROLE_DATA_SCOPE %s, 시드 데이터 범위 %s' % ('있음' if x else '없음', snap['seeds']['dataScope']))
    x = has_tables(snap, ['TB_SOD_RULE', 'TB_AUTH_DELEGATE', 'TB_APPR_LINE_ROLE'])
    f['auth.sod'] = (bool(x), '직무 분리·위임·결재선 표 %s' % (','.join(x) or '없음'))
    hc = snap['auth']['headerCols']
    ax = has_tables(snap, ['TB_APPR_DOC', 'TB_APPR_LINE', 'TB_APPR_HIST'])
    f['appr.any'] = (bool(hc) or bool(ax), '헤더 결재 칸 %s, 결재 표 %s' % (','.join(hc) or '없음', ','.join(ax) or '없음'))
    line = tbl(snap, 'TB_APPR_LINE')
    at = {t['name']: t for t in snap['auth']['tables']}
    f['appr.multi'] = ('TB_APPR_LINE' in at and 'STEP_NO' in at['TB_APPR_LINE']['cols'] and 'TB_APPR_DOC' in at,
                      'TB_APPR_DOC %s, TB_APPR_LINE.STEP_NO %s' % ('있음' if 'TB_APPR_DOC' in at else '없음', '있음' if 'TB_APPR_LINE' in at and 'STEP_NO' in at['TB_APPR_LINE']['cols'] else '없음'))
    x = has_tables(snap, ['TB_APPR_TEMPLATE', 'TB_APPR_RULE', 'TB_APPR_IF'])
    f['appr.engine'] = (bool(x), '결재 엔진·외부 연동 표 %s' % (','.join(x) or '없음'))
    reg = ['REG_ID', 'REG_DT', 'UPD_ID', 'UPD_DT']
    miss = [t['name'] for t in ents if not all(c in t['cols'] for c in reg)]
    f['audit.cols'] = (bool(ents) and not miss, '업무 표 %d개 중 등록·수정 칸 없는 표 %s' % (len(ents), ','.join(miss) or '0개'))
    hist = [t['name'] for t in snap['db']['tables'] if t['kind'] == 'hist']
    f['audit.hist'] = (bool(hist), '변경 이력 표 %d개' % len(hist))
    x = has_tables(snap, ['SYS_AUDIT_LOG'])
    f['audit.log'] = (bool(x), 'SYS_AUDIT_LOG %s' % ('있음' if x else '없음'))
    x = has_tables(snap, ['SYS_PRIV_ACCESS_LOG'])
    f['audit.priv'] = (bool(x), 'SYS_PRIV_ACCESS_LOG %s' % ('있음' if x else '없음'))
    sign = any('SIGN_ID' in t['cols'] for t in snap['db']['tables'])
    # 보관 정책 표(SYS_RETENTION_POLICY)는 L 등급 '보관 기간 정리 배치'로도 생기므로 전자서명 근거에서 뺌(20261209060258_SELF)
    x = has_tables(snap, ['TB_ESIGN'])
    # 보존 정책 표는 이력·감사 등급 E 일 때만 근거로 셈(g4_db.js:124 SIGN 칸과 같은 조건 · 20261209080103_SELF)
    audit_e = (snap.get('profile') or {}).get('audit') == 'E'
    rp = has_tables(snap, ['SYS_RETENTION_POLICY', 'TB_RETENTION_POLICY']) if audit_e else []
    f['audit.esign'] = (sign or bool(x) or bool(rp), '서명 칸 %s, 서명 표 %s, 이력·감사 E 보존 정책 표 %s' % ('있음' if sign else '없음', ','.join(x) or '없음', ','.join(rp) or '없음'))
    lang = [t['name'] for t in snap['db']['tables'] if t['kind'] == 'lang']
    x = has_tables(snap, ['SYS_LANG'])
    f['i18n.lang'] = (bool(x) and bool(lang), 'SYS_LANG %s, 다국어 표 %d개' % ('있음' if x else '없음', len(lang)))
    x = has_tables(snap, ['SYS_CURRENCY', 'SYS_EXCH_RATE', 'TB_CURRENCY', 'TB_TIMEZONE'])
    f['i18n.cur'] = (bool(x), '통화·시간대 표 %s' % (','.join(x) or '없음'))
    x = has_tables(snap, ['SYS_CODE_GRP', 'SYS_CODE'])
    f['code.grp'] = (len(x) == 2, '코드 표 %s' % (','.join(x) or '없음'))
    x = has_tables(snap, ['SYS_NUM_RULE', 'TB_NUM_RULE'])
    f['code.numrule'] = (bool(x), '번호 규칙 표 %s' % (','.join(x) or '없음'))
    xs = action_screens(snap, 'excel_up')
    f['if.excel'] = (bool(xs), '엑셀 업로드 동작 열린 화면 %d개%s' % (len(xs), (' (' + ','.join(xs) + ')') if xs else ''))
    x = has_tables(snap, ['TB_IF_FILE_LOG', 'SYS_IF_FILE_LOG'])
    f['if.file'] = (bool(x), '파일 연동 표 %s' % (','.join(x) or '없음'))
    x = has_tables(snap, ['TB_IF_MASTER', 'TB_IF_LOG', 'TB_BATCH_JOB', 'TB_BATCH_LOG'])
    bn = [n for n in snap['needs'] if n['id'] in ('api', 'batch')]
    f['if.api'] = (bool(x), 'API·배치 표 %s, 필요 기능 %s' % (','.join(x) or '없음', ','.join('%s(필수 %s)' % (n['id'], n['required']) for n in bn) or '없음'))
    x = has_tables(snap, ['TB_IF_QUEUE', 'TB_IF_RETRY'])
    f['if.mq'] = (bool(x), '메시지 큐 표 %s' % (','.join(x) or '없음'))
    sg = screens_with(snap, ['query_grid'])
    f['scr.grid'] = (bool(sg), '단일 그리드 화면 %d개' % len(sg))
    md = screens_with(snap, ['master_detail'])
    f['scr.md'] = (bool(md), '마스터-디테일 화면 %d개%s' % (len(md), (' (' + ','.join(md) + ')') if md else ''))
    cp = screens_with(snap, COMPOSITE)
    f['scr.composite'] = (bool(cp), '복합 패턴 화면 %d개%s' % (len(cp), (' (' + ','.join(cp) + ')') if cp else ''))
    ds = screens_with(snap, ['dashboard'])
    f['scr.dash'] = (bool(ds), '대시보드 화면 %d개%s' % (len(ds), (' (' + ','.join(ds) + ')') if ds else ''))
    x = has_tables(snap, ['TB_USER_GRID_LAYOUT', 'SYS_USER_GRID_LAYOUT'])
    f['scr.personal'] = (bool(x), '개인화 표 %s' % (','.join(x) or '없음'))
    x = has_tables(snap, ['TB_SCREEN_META', 'TB_COLUMN_META'])
    f['scr.meta'] = (bool(x), '화면 메타 표 %s' % (','.join(x) or '없음'))
    fk_t = [t for t in ents if t['fks']]
    fk_ix = [t['name'] for t in fk_t if any(i['why'] == 'FK 칸' for i in t['indexes'])]
    f['perf.fk'] = (len(fk_ix) == len(fk_t), 'FK 있는 업무 표 %d개 중 FK 칸 인덱스 %d개' % (len(fk_t), len(fk_ix)))
    qx = [t['name'] for t in ents if any(i['why'] in ('상태 칸', '필수 일자 칸') for i in t['indexes'])]
    f['perf.query'] = (bool(qx), '상태·필수 일자 칸 인덱스 있는 표 %d개' % len(qx))
    hx = [t['name'] for t in snap['db']['tables'] if t['kind'] == 'hist' and any(i['cols'] == ['HIST_DT'] for i in t['indexes'])]
    f['perf.hist'] = (bool(hx), '이력 표 일시 인덱스 %d개' % len(hx))
    x = has_tables(snap, ['SYS_RETENTION_POLICY', 'TB_RETENTION_POLICY'])
    f['perf.retention'] = (bool(x), '보관 정책 표 %s' % (','.join(x) or '없음'))
    pt = [t['name'] for t in snap['db']['tables'] if t['partition']]
    f['perf.partition'] = (bool(pt), '파티션 표 %d개' % len(pt))
    kinds, src = g8_kinds(snap)
    f['test.crud'] = ('CRUD' in kinds, src)
    f['test.auth'] = ('권한' in kinds, src)
    f['test.bulk'] = ('대량 데이터' in kinds and '동시성' in kinds, src)
    f['test.load'] = ('부하' in kinds or '장애 복구' in kinds, src)
    return f


# ---------------------------------------------------------------- 기대표(3.9.4 문구 → 기능 점검)
ITEMS = [
    ('orgKey', '조직 키', "S '회사 1' · L '회사 n + 사업장 n'"),
    ('auth', '권한', "S '역할(메뉴)' · L '역할 + 버튼 + 데이터 범위(사업장)'"),
    ('approval', '결재', "S '없음' · L '다단계 결재'"),
    ('audit', '이력·감사', "S '등록·수정 칸' · L '+ 감사 로그, 개인정보 접근 기록'"),
    ('i18n', '다국어·통화', "S '고정' · L '다국어'"),
    ('codeScheme', '코드·번호 체계', "S '단순 코드' · L '번호 규칙 엔진'"),
    ('interface', '인터페이스', "S '엑셀 업로드' · L '+ API 연동, 배치'"),
    ('screen', '화면', "S '단일 그리드, 기본 CRUD' · L '복합 레이아웃, 개인화, 대시보드'"),
    ('perf', '성능·운영', "S '기본 인덱스' · L '이력 분리, 보관 정책'"),
    ('test', '시험', "S 'CRUD' · L '+ 대량 데이터, 동시성'"),
]
# (항목, 점검 키, 점검 이름, S 기대, L 기대, why, 불일치 원인 파일)
CHECKS = [
    ('orgKey', 'org.company', '회사 칸', True, True, "S '회사 1', L '회사 n' = 업무 표에 회사 칸", [G + 'g4_db.js']),
    ('orgKey', 'org.plant', '사업장 칸', False, True, "S '회사 1' 사업장 없음, L '+ 사업장 n'", [G + 'g4_db.js']),
    ('orgKey', 'org.tenant', '테넌트·그룹 칸', False, False, "E '그룹·법인·사업장, 테넌트' 만 해당", [G + 'g4_db.js']),
    ('auth', 'auth.menu', '역할·메뉴 권한 표', True, True, "S '역할(메뉴)', L '역할 + ...'. scale_profiles auth.gen.S TB_ROLE, TB_ROLE_MENU, TB_USER_ROLE", [G + 'g4_auth.js', CAT]),
    ('auth', 'auth.button', '버튼 권한', False, True, "M '역할 + 버튼' 부터. L '역할 + 버튼 + ...'", [G + 'g4_auth.js', CAT]),
    ('auth', 'auth.scope', '데이터 범위(사업장)', False, True, "L '+ 데이터 범위(사업장)'", [G + 'g4_auth.js', CAT]),
    ('auth', 'auth.sod', '직무 분리·위임·결재선', False, False, "E '위 + 직무 분리, 위임, 결재선' 만 해당", [G + 'g4_auth.js', CAT]),
    ('approval', 'appr.any', '결재 칸·표 있음', False, True, "S '없음', L '다단계 결재'", [G + 'g4_auth.js', CAT]),
    ('approval', 'appr.multi', '다단계 결재(결재 문서, 결재선 단계)', False, True, "L '다단계 결재'. scale_profiles approval.gen.L TB_APPR_DOC, TB_APPR_LINE", [G + 'g4_auth.js', CAT]),
    ('approval', 'appr.engine', '결재 엔진·외부 결재 연동', False, False, "E '결재 엔진, 외부 결재 연동' 만 해당", [G + 'g4_auth.js', CAT]),
    ('audit', 'audit.cols', '등록·수정 칸', True, True, "S '등록·수정 칸', L 은 '+' 로 포함", [G + 'g4_db.js']),
    ('audit', 'audit.hist', '변경 이력 표', False, True, "M '+ 변경 이력 표' 부터. L '+' 로 포함", [G + 'g4_db.js']),
    ('audit', 'audit.log', '감사 로그', False, True, "L '+ 감사 로그'", [G + 'g4_db.js']),
    ('audit', 'audit.priv', '개인정보 접근 기록', False, True, "L '+ 개인정보 접근 기록'", [G + 'g4_db.js']),
    ('audit', 'audit.esign', '전자서명·보존 정책', False, False, "E '+ 전자서명, 보존 정책' 만 해당", [G + 'g4_db.js']),
    ('i18n', 'i18n.lang', '다국어 표', False, True, "S '고정', L '다국어'", [G + 'g4_db.js']),
    ('i18n', 'i18n.cur', '다통화·시간대', False, False, "E '다국어 + 다통화 + 시간대' 만 해당", [G + 'g4_db.js']),
    ('codeScheme', 'code.grp', '공통 코드 그룹', False, True, "S '단순 코드', M '공통 코드 그룹'. scale_profiles codeNumbering.gen.L inherits M", [G + 'g4_db.js', CAT]),
    ('codeScheme', 'code.numrule', '번호 규칙 엔진', False, True, "L '번호 규칙 엔진'", [G + 'g4_db.js']),
    ('interface', 'if.excel', '엑셀 업로드', True, True, "S '엑셀 업로드', L 은 '+' 로 포함", [PACK + 'ui_patterns/query_grid.json', PACK + 'ui_patterns/plan_edit.json']),
    ('interface', 'if.file', '파일 연동', False, True, "M '+ 파일 연동' 부터. scale_profiles interface.gen.M TB_IF_FILE_LOG", [G + 'g4_db.js', CAT]),
    ('interface', 'if.api', 'API 연동·배치', False, True, "L '+ API 연동, 배치'. scale_profiles interface.gen.L TB_IF_MASTER, TB_IF_LOG, TB_BATCH_JOB, TB_BATCH_LOG", [G + 'g4_db.js', G + 'g3b_tobe.js', CAT]),
    ('interface', 'if.mq', '메시지 큐·ERP 연동', False, False, "E '+ 메시지 큐, ERP·PLM·설비 연동' 만 해당", [G + 'g4_db.js', CAT]),
    ('screen', 'scr.grid', '단일 그리드 CRUD 화면', True, True, "S '단일 그리드, 기본 CRUD'. scale_profiles screen.gen.L patterns 에 '단일 그리드 CRUD' 포함", [PACK + 'modules.csv']),
    ('screen', 'scr.md', '마스터-디테일 화면', False, True, "M '마스터-디테일, 팝업' 부터. S '단일 그리드, 기본 CRUD'", [PACK + 'modules.csv']),
    ('screen', 'scr.composite', '복합 레이아웃 화면(실적 입력, 계획 편집, 간트 등)', False, True, "L '복합 레이아웃'. S '단일 그리드, 기본 CRUD'", [PACK + 'modules.csv']),
    ('screen', 'scr.dash', '대시보드 화면', False, True, "L '대시보드'", [PACK + 'modules.csv']),
    ('screen', 'scr.personal', '개인화(그리드 칸 순서·너비 저장)', False, True, "L '개인화'. scale_profiles screen.gen.L TB_USER_GRID_LAYOUT", [G + 'g4_db.js', CAT]),
    ('screen', 'scr.meta', '화면 메타 구동', False, False, "E '화면 메타 구동(권한·컬럼 동적)' 만 해당", [G + 'g4_db.js', CAT]),
    ('perf', 'perf.fk', '기본 인덱스(FK 칸)', True, True, "S '기본 인덱스'. scale_profiles perfOps.gen.S 'PK + 외래키 칸 인덱스'", [G + 'g4_db.js']),
    ('perf', 'perf.query', '조회 인덱스(상태·필수 일자 칸)', False, True, "M '조회 인덱스 설계' 부터. scale_profiles perfOps.gen.L inherits M", [G + 'g4_db.js']),
    ('perf', 'perf.hist', '이력 분리(이력 표 일시 인덱스)', False, True, "L '이력 분리'", [G + 'g4_db.js']),
    ('perf', 'perf.retention', '보관 정책', False, True, "L '보관 정책'. scale_profiles perfOps.gen.L ops '보관 기간 정리 배치'", [G + 'g4_db.js', CAT]),
    ('perf', 'perf.partition', '파티셔닝', False, False, "E '파티셔닝' 만 해당", [G + 'g4_db.js']),
    ('test', 'test.crud', 'CRUD 시험', True, True, "S 'CRUD', L 은 '+' 로 포함", [G + 'g8_test.js']),
    ('test', 'test.auth', '권한 시험', False, True, "M '+ 권한' 부터. scale_profiles test.gen.L kinds 권한 포함", [G + 'g8_test.js', CAT]),
    ('test', 'test.bulk', '대량 데이터·동시성 시험', False, True, "L '+ 대량 데이터, 동시성'", [G + 'g8_test.js', CAT]),
    ('test', 'test.load', '부하·장애 복구 시험', False, False, "E '+ 부하, 장애 복구' 만 해당", [G + 'g8_test.js', CAT]),
]


def judge(fs_, fl_):
    """기능 점검 판정. fs_, fl_ = facts(S), facts(L)"""
    items = []
    mism = []
    for key, label, quote in ITEMS:
        checks = []
        for it, ck, name, es, el, why, causes in CHECKS:
            if it != key:
                continue
            asv, asw = fs_[ck]
            alv, alw = fl_[ck]
            ok_s = asv == es
            ok_l = alv == el
            row = {'key': ck, 'name': name, 'S_expect': es, 'L_expect': el, 'S_actual': asv, 'L_actual': alv,
                   'S_evidence': asw, 'L_evidence': alw, 'match': ok_s and ok_l, 'why': why}
            checks.append(row)
            if not (ok_s and ok_l):
                side = ('S' if not ok_s else '') + ('L' if not ok_l else '')
                mism.append({'item': key, 'check': ck, 'name': name, 'grade': side,
                             'expect': {'S': es, 'L': el}, 'actual': {'S': asv, 'L': alv},
                             'evidence': {'S': asw, 'L': alw}, 'why': why, 'cause_files': causes})
        items.append({'key': key, 'label': label, 'quote': quote, 'plan': PLAN_REF,
                      'S_expect': '; '.join('%s=%s' % (c['name'], c['S_expect']) for c in checks),
                      'L_expect': '; '.join('%s=%s' % (c['name'], c['L_expect']) for c in checks),
                      'S_actual': '; '.join('%s=%s' % (c['name'], c['S_actual']) for c in checks),
                      'L_actual': '; '.join('%s=%s' % (c['name'], c['L_actual']) for c in checks),
                      'why': quote, 'match': all(c['match'] for c in checks), 'checks': checks})
    return items, mism


# ---------------------------------------------------------------- 제안 차이
def proposal_diff(s, l):
    out = []
    rs, rl = s['tobe']['recommended'], l['tobe']['recommended']
    if rs != rl:
        out.append({'kind': '권장안', 'S': rs or '없음', 'L': rl or '없음'})
    ps = [p['id'] for p in s['tobe']['plans']]
    pl = [p['id'] for p in l['tobe']['plans']]
    for x in pl:
        if x not in ps:
            out.append({'kind': '안 L 에만', 'S': '', 'L': x})
    for x in ps:
        if x not in pl:
            out.append({'kind': '안 S 에만', 'S': x, 'L': ''})
    ns = {n['id']: n for n in s['needs']}
    nl = {n['id']: n for n in l['needs']}
    for k in nl:
        if k not in ns:
            out.append({'kind': '필요 기능 L 에만', 'S': '', 'L': '%s(필수 %s, %s)' % (k, nl[k]['required'], nl[k]['source'])})
        elif ns[k]['required'] != nl[k]['required']:
            out.append({'kind': '필요 기능 필수 여부', 'S': '%s 필수 %s' % (k, ns[k]['required']), 'L': '%s 필수 %s' % (k, nl[k]['required'])})
    for k in ns:
        if k not in nl:
            out.append({'kind': '필요 기능 S 에만', 'S': '%s(필수 %s, %s)' % (k, ns[k]['required'], ns[k]['source']), 'L': ''})
    # 필요 기능 충족표: 권장안 기준 충족 못 한 기능
    def unmet(snap):
        for p in snap['tobe']['plans']:
            if p['recommended']:
                return p['unmet'], '%s/%s' % (p['met'], p['total'])
        return [], '-'
    us, ts = unmet(s)
    ul, tl = unmet(l)
    if ts != tl or sorted(us) != sorted(ul):
        out.append({'kind': '권장안 충족표', 'S': '%s 미충족 %s' % (ts, ','.join(us) or '없음'), 'L': '%s 미충족 %s' % (tl, ','.join(ul) or '없음')})
    return out


# ---------------------------------------------------------------- 디스크 산출물 대조
def disk_compare(snap):
    d = snap['disk']
    out = []
    checked = []
    if 'scope' in d:
        checked.append('scope.csv')
        a = [x['id'] for x in snap['screens']]
        if sorted(a) != sorted(d['scope']):
            out.append({'file': 'vibe/gen/scope.csv', 'gen_only': sorted(set(a) - set(d['scope'])), 'disk_only': sorted(set(d['scope']) - set(a))})
    if 'model' in d:
        checked.append('model.json')
        a = snap['model']['entities']
        if sorted(a) != sorted(d['model']['entities']):
            out.append({'file': 'vibe/gen/model.json', 'gen_only': sorted(set(a) - set(d['model']['entities'])), 'disk_only': sorted(set(d['model']['entities']) - set(a))})
        if d['model']['gate'] != snap['model']['gate']:
            out.append({'file': 'vibe/gen/model.json', 'gate': {'gen': snap['model']['gate'], 'disk': d['model']['gate']}})
    if 'db' in d:
        checked.append('db/db_design.json')
        a = [t['name'] for t in snap['db']['tables']]
        if sorted(a) != sorted(d['db']):
            out.append({'file': 'vibe/gen/db/db_design.json', 'gen_only': sorted(set(a) - set(d['db'])), 'disk_only': sorted(set(d['db']) - set(a))})
    if 'auth' in d:
        checked.append('auth/auth_design.json')
        a = [t['name'] for t in snap['auth']['tables']]
        if sorted(a) != sorted(d['auth']['tables']):
            out.append({'file': 'vibe/gen/auth/auth_design.json', 'gen_only': sorted(set(a) - set(d['auth']['tables'])), 'disk_only': sorted(set(d['auth']['tables']) - set(a))})
    if 'tobe' in d:
        checked.append('tobe_proposal.json')
        if d['tobe']['recommended'] != snap['tobe']['recommended']:
            out.append({'file': 'vibe/gen/tobe_proposal.json', 'recommended': {'gen': snap['tobe']['recommended'], 'disk': d['tobe']['recommended']}})
        a = [n['id'] for n in snap['needs']]
        if sorted(a) != sorted(d['tobe']['needs']):
            out.append({'file': 'vibe/gen/tobe_proposal.json', 'gen_only': sorted(set(a) - set(d['tobe']['needs'])), 'disk_only': sorted(set(d['tobe']['needs']) - set(a))})
    if 'test' in d:
        checked.append('test.json')
        a = snap['g8'].get('kinds') or []
        if a != d['test']['kinds']:
            out.append({'file': 'vibe/gen/test.json', 'kinds': {'gen': a, 'disk': d['test']['kinds']}})
    return checked, out


def step_status(snap):
    st = snap['disk'].get('state') or {}
    steps = st.get('steps') or {}
    if isinstance(steps, dict):
        return {k: (v.get('status') if isinstance(v, dict) else v) for k, v in steps.items()}
    if isinstance(steps, list):
        return {x.get('key') or x.get('step'): x.get('status') for x in steps if isinstance(x, dict)}
    return {}


def empty_fields(items):
    """항목·점검의 S·L 기대·실제·why 빈 칸 수"""
    n = 0
    for it in items:
        for k in ('S_expect', 'L_expect', 'S_actual', 'L_actual', 'why'):
            if it.get(k) in (None, ''):
                n += 1
        for c in it['checks']:
            for k in ('S_expect', 'L_expect', 'S_actual', 'L_actual', 'why', 'S_evidence', 'L_evidence'):
                if c.get(k) is None or c.get(k) == '':
                    n += 1
    return n


def main(strict=False):
    t0 = time.time()
    snaps = {}
    for c in CASES:
        snaps[c['key']] = run_node(c['key'], c['root'])
    s, l = snaps['S'], snaps['L']
    fs_, fl_ = facts(s), facts(l)
    items, mism = judge(fs_, fl_)
    pdiff = proposal_diff(s, l)
    disk = {}
    for k, sn in snaps.items():
        checked, diffs = disk_compare(sn)
        disk[k] = {'root': sn['root'], 'checked': checked, 'diffs': diffs, 'steps': step_status(sn)}
    out = {
        'proposal': '20261209033114_SELF',
        'generator': 'Doc/vm_multi_project/p12/scale_compare.py',
        'basis': PLAN_REF,
        'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'source': {k: {'answersFrom': v['answersFrom'], 'profile': v['profile'], 'screens': len(v['screens']),
                       'patterns': screen_patterns(v), 'db_tables': len(v['db']['tables']), 'auth_tables': len(v['auth']['tables']),
                       'g3_gate': v['model']['gate'], 'g3_orphans': v['model']['orphans'], 'g8': v['g8']['from']} for k, v in snaps.items()},
        'method': '생성 모듈을 파일 쓰기 없이 불러 등급 S, L 실제 값을 만들고 3.9.4 문구를 기능 점검 %d개로 나눠 판정. 디스크 산출물이 있는 단계는 이름 목록 대조' % len(CHECKS),
        'summary': {'items': len(items), 'match': sum(1 for i in items if i['match']), 'mismatch': sum(1 for i in items if not i['match']),
                    'mismatch_items': [i['key'] for i in items if not i['match']], 'checks': len(CHECKS), 'check_mismatch': len(mism),
                    'proposal_diff': len(pdiff), 'disk_diffs': sum(len(v['diffs']) for v in disk.values()),
                    'empty_fields': empty_fields(items)},
        'items': items,
        'mismatches': mism,
        'proposal_diff': pdiff,
        'disk_compare': disk,
        'sec': round(time.time() - t0, 1),
    }
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write('\n')
    sm = out['summary']
    print('3.9.4 항목 %d개 · 일치 %d · 불일치 %d (%s)' % (sm['items'], sm['match'], sm['mismatch'], ', '.join(sm['mismatch_items']) or '없음'))
    print('기능 점검 %d개 · 불일치 %d · 빈 칸 %d' % (sm['checks'], sm['check_mismatch'], sm['empty_fields']))
    for m in mism:
        print('  불일치 %s/%s %s 등급 %s · 기대 S=%s L=%s · 실제 S=%s L=%s · 원인 파일 %s' % (
            m['item'], m['check'], m['name'], m['grade'], m['expect']['S'], m['expect']['L'], m['actual']['S'], m['actual']['L'], ', '.join(m['cause_files'])))
    print('산출물 대조 차이 %d건(S 대조 %d개, L 대조 %d개) · TO-BE 제안 차이 %d건 · %.1f초' % (
        sm['disk_diffs'], len(disk['S']['checked']), len(disk['L']['checked']), sm['proposal_diff'], out['sec']))
    print('결과 %s' % os.path.relpath(OUT, REPO).replace('\\', '/'))
    return exit_code(strict, mism)


def exit_code(strict, mism):
    return 1 if (strict and mism) else 0


# ---------------------------------------------------------------- 자기 시험
def selftest():
    res = []

    def ok(c, n):
        res.append((bool(c), n))
        print('%s %s' % ('PASS' if c else 'FAIL', n))

    # S1 기대표 = 3.9.4 항목 10종, 항목마다 점검 1개 이상, why·원인 파일 빈 칸 0
    keys = [k for k, _, _ in ITEMS]
    ok(len(ITEMS) == 10 and all(any(c[0] == k for c in CHECKS) for k in keys)
       and all(c[5] and c[6] for c in CHECKS) and len(set(c[1] for c in CHECKS)) == len(CHECKS), 'S1 기대표 항목 10종, 점검마다 why·원인 파일')
    # S2 판정 함수 = 기대와 같은 사실이면 불일치 0
    base_s = {c[1]: (c[3], 'e') for c in CHECKS}
    base_l = {c[1]: (c[4], 'e') for c in CHECKS}
    items, mism = judge(base_s, base_l)
    ok(len(items) == 10 and not mism and all(i['match'] for i in items), 'S2 기대와 같은 사실 = 불일치 0')
    # S3 한 점검을 뒤집으면 그 항목만 불일치, 원인 파일 1개 이상
    bad_l = dict(base_l)
    bad_l['scr.personal'] = (False, 'e')
    items, mism = judge(base_s, bad_l)
    ok(len(mism) == 1 and mism[0]['item'] == 'screen' and mism[0]['grade'] == 'L' and mism[0]['cause_files']
       and [i['key'] for i in items if not i['match']] == ['screen'], 'S3 점검 1개 어긋남 = 그 항목만 불일치, 원인 파일 있음')
    # S4 빈 칸 검사
    ok(empty_fields(judge(base_s, base_l)[0]) == 0, 'S4 항목·점검 빈 칸 0')
    # S5 제안 차이
    snap = lambda rec, needs, unmet: {'tobe': {'recommended': rec, 'plans': [{'id': rec, 'recommended': True, 'unmet': unmet, 'met': 1, 'total': 2}]},
                                      'needs': [{'id': n, 'required': r, 'source': 'pack'} for n, r in needs]}
    pd = proposal_diff(snap('A', [('grid', True)], []), snap('B', [('grid', True), ('audit', True)], ['audit']))
    kinds = [x['kind'] for x in pd]
    ok('권장안' in kinds and '필요 기능 L 에만' in kinds and '권장안 충족표' in kinds and '안 L 에만' in kinds, 'S5 제안 차이(권장안, 필요 기능, 충족표, 안 목록)')
    ok(proposal_diff(snap('A', [('grid', True)], []), snap('A', [('grid', True)], [])) == [], 'S6 같은 제안 = 차이 0')
    # S7 실제 값 추출(node 보조 코드, 등급 S, 시험 폴더 없는 경로 = 기본 입력). 파일 쓰기 없음
    nofolder = os.path.join(TMP, 'vm_p12_scale_compare_selftest_none')
    try:
        sn = run_node('S', nofolder)
        f = facts(sn)
        ok(set(f) == set(c[1] for c in CHECKS) and sn['db']['orgCols'] == ['COMPANY_CD'] and not os.path.exists(nofolder)
           and sn['answersFrom'].startswith('flow_test.py'), 'S7 node 보조 코드 = 점검 키 전부, S 조직 칸 COMPANY_CD, 폴더 생성 0')
    except Exception as e:  # noqa
        ok(False, 'S7 node 보조 코드 실행: %s' % e)
    # S9 시험 점검 = G8 결과로 판정. 등급 L(시험 폴더 없는 경로) = CRUD, 권한, 대량 데이터·동시성 있음, 부하 없음
    try:
        sl = run_node('L', os.path.join(TMP, 'vm_p12_scale_compare_selftest_none_l'))
        fl = facts(sl)
        ok(fl['test.crud'][0] and fl['test.auth'][0] and fl['test.bulk'][0] and not fl['test.load'][0]
           and sl['g8']['grade'] == 'L' and 'planFor' in fl['test.bulk'][1], 'S9 등급 L 시험 점검 = g8_test.js planFor 종류(%s)' % fl['test.bulk'][1][:120])
    except Exception as e:  # noqa
        ok(False, 'S9 등급 L node 보조 코드 실행: %s' % e)
    # S10 디스크 test.json 이 있으면 그 결과가 앞섬, 사례 0건 종류는 뺌
    snap10 = {'g8': {'kinds': ['CRUD', '권한', '대량 데이터', '동시성'], 'kindCases': {'CRUD': 1, '권한': 2, '대량 데이터': 2, '동시성': 1}, 'from': 'planFor'},
              'disk': {'test': {'grade': 'L', 'kinds': ['CRUD', '권한', '대량 데이터', '동시성'], 'kindCases': {'CRUD': 1, '권한': 2, '대량 데이터': 0, '동시성': 1}, 'status': 'tested'}}}
    k10, s10 = g8_kinds(snap10)
    _, d10 = disk_compare(dict(snap10, disk={'test': dict(snap10['disk']['test'], kinds=['CRUD'])}))
    ok(k10 == ['CRUD', '권한', '동시성'] and s10.startswith('vibe/gen/test.json') and len(d10) == 1 and d10[0]['file'] == 'vibe/gen/test.json',
       'S10 디스크 test.json 우선, 사례 0건 종류 뺌, 종류 차이 대조')
    # S8 --strict 종료 코드 판정
    ok(exit_code(True, [1]) == 1 and exit_code(False, [1]) == 0 and exit_code(True, []) == 0, 'S8 --strict 일 때만 불일치로 종료 코드 1')
    fails = [n for c, n in res if not c]
    print('ALL PASS' if not fails else 'SOME FAIL %d' % len(fails))
    return 0 if not fails else 1


if __name__ == '__main__':
    try:
        if '--selftest' in sys.argv:
            sys.exit(selftest())
        sys.exit(main(strict='--strict' in sys.argv))
    except Exception as e:  # noqa
        print('오류: %s' % e)
        sys.exit(2)
