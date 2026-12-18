"""검증 항목 원장 판정 — Doc/verify/<ID>/verify_ledger.csv 의 result·evidence·tobe_ref 를 채운다.

  python tools/Harness/verify/judge.py <MENU_ID> [--no-db]

판정 원천:
  E2E     Doc/verify/<ID>/e2e_results.json (Doc/e2e/specs/_verify.spec.ts @verify 산출) — row_id 단위 반입
  META    I1 — FE 화면 소스의 t('코드', …) 전부가 사내 SCM_ADM_MSG_M 에 KO/EN/CN 으로 등록됐는지 (DB 실조회, --no-db 면 건너뜀)
  STATIC  H5·G4 — 조회조건 Form 의 라벨 문구·순서 ↔ 조회조건 기준표(search_cond.csv)
  DEFECT  결함 원장 행 — 같은 규칙의 실측 판정을 근거와 함께 이어받는다(대상 일치 행 우선). 근거 없으면 NOT_RUN 유지
미검증은 PASS 로 두지 않는다(정직 보고) — NOT_RUN / ERROR 는 '미검증' 시트로 간다.
"""
import hashlib
import argparse
import csv
import datetime
import json
import os
HERE = os.path.dirname(os.path.abspath(__file__))
import re, collections
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # 2026-11-09 T174: python -I 실행 시에도 같은 폴더 asis_variant 를 찾도록(import 보다 먼저)
from asis_variant import is_main  # 2026-11-09 T172: variant 'only' 화면(SSP 등 180) = 현행 — 판정 단일 원천

try:
    import sys; sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from vibe_ctx import project_root as _vc_root, harness_file as _vc_hfile; ROOT = _vc_root()
except Exception: ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')); _vc_hfile = lambda: os.path.join(ROOT, 'tools', 'Harness', 'harness.json')
_ROOT0 = ROOT  # 자기 시험이 ROOT 를 임시 폴더로 바꿨는지 가리는 값(_harness_path)
def _harness_path(): return _vc_hfile() if ROOT == _ROOT0 else os.path.join(ROOT, 'tools', 'Harness', 'harness.json')  # harness.json = vibe_ctx harness_file()(개선안 20261202234724_SELF)
def _harness_cfg():  # 2026-12-16 VMO 20261213154425_SELF: harness.json 경로 키 상대 값 = ROOT 기준 절대 경로(vibe_ctx abs_harness_paths)
    h = json.load(open(_harness_path(), encoding='utf-8-sig'))
    try:
        from vibe_ctx import abs_harness_paths
        return abs_harness_paths(h, ROOT)
    except ImportError:
        return h
P = lambda *a: os.path.join(ROOT, *a)
sys.path.insert(0, P('tools', 'DbConn'))
# 기대값 원천과 프로젝트 종류 단계 분기(개선안 20261205161950_SELF, 플랜 3.8.2 단계 차이 표, 3.8절 580줄 원천 없는 행 수)
#   전환(NSCM) = <ROOT>/Doc/asisfacts(종전 글자 그대로, 판정 코드 경로 변경 없음)
#   신규(greenfield, generative) = 맥락 해석기 project.expectDir(요구 원장). AS-IS 실측(단계 2), 차등 검증 행 = stageApplies 근거로 대상 아님(NA)
#   자기 시험 등이 ROOT 를 바꾸면 그 ROOT 기준 종전 경로
NEW_PROJECT_TAG = '[대상 아님 · 신규 프로젝트]'
_JCTX = {}


_JMID = ''  # 판정 대상 화면ID(main 이 채움). 전환 프로젝트 안 신규 화면 판정에 씀(개선안 20261216063143_SELF)


def _judge_ctx(mid=None):
    """판정 맥락. mid = 판정 대상 화면ID(빈 값이면 main 이 정한 _JMID). 전환 프로젝트 안 신규 화면(screens.greenfield, 요구 원장 확정 행)은
    stage_applies(…, 2, mid) 가 대상 아님이면 new True, 기대값 원천 = 요구 원장 폴더(spec_ledger_dir_of)"""
    mid = ((mid if mid is not None else _JMID) or '').strip().upper()
    key = (ROOT, mid)
    if key in _JCTX:
        return _JCTX[key]
    v = {'kind': 'conversion', 'new': False, 'expectDir': os.path.join(ROOT, 'Doc', 'asisfacts'), 'stage2': {'applies': True, 'reason': ''}}
    if ROOT == _ROOT0:
        try:
            import vibe_ctx as _VC
            lp = _VC._lite_pick()
            pj = lp['project'] or {}
            kind = pj.get('kind') or 'conversion'
            if kind in _VC.NEW_KINDS:
                try:
                    ex = _VC.resolve(cwd=ROOT)['project'].get('expectDir') or ''
                except Exception:
                    ex = ''
                v = {'kind': kind, 'new': True, 'expectDir': ex or os.path.join(ROOT, 'Doc', 'spec'), 'stage2': _VC.stage_applies({'project': pj}, 2)}
            elif mid:
                proot = lp.get('root') or ROOT
                st = _VC.stage_applies({'root': proot, 'project': pj}, 2, mid)
                if not st.get('applies', True):
                    v = {'kind': kind, 'new': True, 'screen': mid, 'expectDir': _VC.spec_ledger_dir_of(proot, pj), 'stage2': st}
        except Exception as _e:
            print(f'  [WARN] 맥락 해석기 읽기 실패, Doc/asisfacts 기준으로 진행: {type(_e).__name__} {_e}')
    _JCTX[key] = v
    return v


def XP(*a):
    """기대값 원천 경로. 전환 = Doc/asisfacts/…, 신규 = 요구 원장 투영 폴더/…(screens/<ID>/*.csv 같은 배치)"""
    return os.path.join(_judge_ctx()['expectDir'], *a)


def asis_stage_row(r):
    """AS-IS 실측(단계 2), 차등 검증 행. 차등 검증 반입(diff_ingest source ASIS_DIFF, row_id AD-), AS-IS 실구동 건수 대조(asis_live_rows '· AS-IS 실구동'), 골든 차등 실측(asis_ref 'golden ')"""
    return (r.get('source') == 'ASIS_DIFF' or (r.get('row_id') or '').startswith('AD-') or 'AS-IS 실구동' in (r.get('target') or '')
            or (r.get('asis_ref') or '').startswith('golden '))


def new_project_na(rows, stat, ctx=None):
    """신규 프로젝트면 AS-IS 실측, 차등 검증 행을 대상 아님(NA)으로. 근거 = stageApplies 단계 2 사유. 전환 프로젝트 = 0(행 그대로). 바꾼 행 수"""
    ctx = ctx or _judge_ctx()
    st = ctx.get('stage2') or {}
    if not ctx.get('new') or st.get('applies', True):
        return 0
    why = st.get('reason') or '신규 프로젝트, 플랜 3.8.2'
    n = 0
    for r in rows:
        if not asis_stage_row(r):
            continue
        r['result'] = 'NA'; r['evidence'] = f'{NEW_PROJECT_TAG} AS-IS 실측, 차등 검증 단계 대상 아님(근거 {why})'
        r['tobe_ref'] = '대상 아님(프로젝트 종류)'; r['applicable'] = 'N'; r['applicable_why'] = why
        n += 1
    if n:
        stat['NEW_PROJECT_NA'] = n
    return n


# G8 게이트(tools/Harness/generative/g8_test.js) 미검증 분류 칸(개선안 20261210002411_SELF, 2026-12-10)
#   신규(생성) 프로젝트에서 판정이 미검증(ERROR)으로 남긴 행에 applicable_why = manual(W4 수동 검수), asisNA(AS-IS 대조), engineGap(W7 검사기 실행 불가)을 적는다.
#   applicable 값은 바꾸지 않는다. applicable=N 이면 다음 판정(적용성 단계)과 CheckList(make_verify_docs.unverified_reason)가 그 행을 '적용 불가'로 빼서 미검증이 숨는다.
#   전환 프로젝트 = 적지 않음(종전 그대로). 매 판정 W4/W7 행을 다시 분류할 때 이 칸도 비우고 다시 적는다
G8_KIND_WHY = ('manual', 'asisNA', 'engineGap')


def g8_kind_tag(r, kind, ctx=None):
    """신규 프로젝트 미검증 행에 G8 분류(applicable_why)를 적음. 적었으면 True. applicable=N 행(적용성 근거)은 건드리지 않음"""
    ctx = ctx or _judge_ctx()
    if not ctx.get('new') or kind not in G8_KIND_WHY or r.get('applicable') == 'N':
        return False
    r['applicable_why'] = kind
    return True


def g8_w7_kind(checker, evidence=''):
    """W7(검사기 실행 불가) 행의 G8 분류. AS-IS 대조 검사기(align_check.py, AS-IS 원천) = asisNA, 그 밖 = engineGap"""
    s = f'{checker or ""} {evidence or ""}'
    return 'asisNA' if re.search(r'AS-?IS|align_check\.py', s, re.I) else 'engineGap'


def spec_no_source(rows, ctx=None):
    """신규 프로젝트 원천 없는 행 수(플랜 580줄, CheckList 머리 표시용). 요구 원장에서 나온 행(공통 GENERAL, CONFIRMED, DEFECT 와 대상 아님 행 제외) 중 asis_ref(원천 위치)가 빈 행. 전환 = None"""
    ctx = ctx or _judge_ctx()
    if not ctx.get('new'):
        return None
    return sum(1 for r in rows if r.get('source') not in ('GENERAL', 'CONFIRMED', 'DEFECT') and r.get('tobe_ref') != '대상 아님(프로젝트 종류)'
               and not (r.get('asis_ref') or '').strip())




def p32_result(target, evidence):
    """자동 시나리오 P32(기존 행 셀 Copy → 신규 행 붙여넣기, 후보 밖 값 행에서 복사)의 FAIL 을 옮길 결과 → (결과, 머리말) | None. T299"""
    if '후보 밖 값(비활성 등) 행에서 복사' not in (target or '') + (evidence or ''):
        return None
    m = re.search(r"원값 '([^']*)' Copy='([^']*)'", evidence or '')
    if m and m.group(1).strip() in ('/', '-', ''):
        return 'NA', "[해당없음] 복사한 원값이 빈 값 표시('" + m.group(1) + "')라 붙여넣을 값이 없음."
    return '판정필요', '[판정필요] 후보 밖 값 붙여넣기의 AS-IS 동작이 확인되지 않음. 결과를 보고 사람이 판정하는 시나리오(gen_expect P32).'


def e4_from_f1(bad, good, err_):
    """저장 성공 메시지(E4) 판정을 F1(CRUD 실저장) 행들에서 정한다 → (결과, 사유). bad·good·err_ = F1 의 FAIL·PASS·ERROR 행(없으면 None). T292"""
    if good:
        return 'PASS', (good.get('evidence') or '')[:160] + (' · (다른 저장 시나리오 FAIL 1건 이상은 F1 행에서 조치 — 성공 메시지 판정과 별개)' if bad else '')
    if bad:
        return 'ERROR', '[미검증] 저장이 성공한 실측이 없어 성공 메시지를 확인하지 못함 — 원인은 F1 행: ' + (bad.get('evidence') or '')[:120]
    if err_:
        return 'ERROR', (err_.get('evidence') or '')[:160]
    return 'ERROR', '[미검증] F1 실저장 미실행 — 판정 근거 없음(수동 검수 W5)'  # 2026-11-26 T660: 재지 못한 행 = 미검증


def _search_sps(sdir, sps):
    """T773(2026-12-01 SSP0014 V-3809bf77·V-a70af79e 허위 FAIL): 저장 전 검증 SP(SSP0014_GET_USER_ID_CHECK · Save 진입점에서만 호출)의 '^' 나누기를
    조회조건 나누기로 셌다 → AS-IS 호출 메서드가 전부 저장·삭제 버튼에서만 닿는 SP 를 뺀다. 호출 메서드나 진입점 사실이 없는 SP 는 그대로 둔다(제외 근거 없음)"""
    meth, ent = {}, {}
    for x in read_csv(os.path.join(sdir, 'endpoints.csv')):
        sp = re.sub(r'^.*\.', '', (x.get('candidate') or x.get('key') or '').strip()).upper()
        if sp and x.get('member'):
            meth.setdefault(sp, set()).add(x['member'])
    for x in read_csv(os.path.join(sdir, 'actions_entries.csv')):
        if x.get('entry_kind') != 'unreached':
            ent.setdefault(x.get('method') or '', set()).add(x.get('handler') or x.get('entry') or '')
    out = []
    for sp in sps:
        es = set().union(*[ent.get(m, {''}) for m in meth.get(sp.upper(), set())]) if meth.get(sp.upper()) else {''}
        if not all(re.search(r'(?i)^(btn)?(save|delete)', e) for e in es):
            out.append(sp)
    return out


def _g9_stem(s):
    """T381: 조건 이름 비교용 — 기호 제거·소문자 뒤 끝의 'ids'·'id'·'s' 를 뗀다(user ↔ p_user_id · fromSiteIds ↔ p_from_site)"""
    k = re.sub(r'[^a-z0-9]', '', (s or '').lower())
    for suf in ('ids', 'id', 's'):
        if len(k) > len(suf) + 2 and k.endswith(suf):
            return k[:-len(suf)]
    return k


def _k3_popup_row(x):
    """T382: 팝업 그리드 검사 행인가 — eg 팝업 행 대상 '<ID> 팝업 <이름> CELL:<칸> <검사>'·'COND:<조건>'"""
    t = x.get('target') or ''
    return bool(re.search(r'(^|\s)팝업\s', t) or re.search(r'\b(CELL|COND):', t))


def read_csv(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def e2e_fresh_rows(mid):
    """20261201163041_SELF: E2E 요약(e2e_paths.summary_path)의 이 화면 행. e2e_suite.json 에 갱신 안 됨으로 적힌 종류(e2e_suite_ingest.not_fresh, T770)의
    지난 행은 빼서 판정 근거로 쓰지 않음(그 규칙 행은 NOT_RUN 그대로 = 미측정). e2e_suite.json 이 없거나 못 읽으면 종전대로 전부"""
    import e2e_paths
    mid = mid.upper()
    rows = [x for x in read_csv(e2e_paths.summary_path(mid)) if (x.get('menu_id') or '').upper() == mid]
    try:
        with open(os.path.join(ROOT, 'Doc', 'verify', mid, 'e2e_suite.json'), encoding='utf-8') as f:
            suite = json.load(f)
    except (OSError, ValueError):
        return rows
    try:
        from e2e_suite_ingest import not_fresh
    except Exception:
        not_fresh = lambda rec: rec.get('fresh') is False
    skip = {k for k, v in suite.items() if isinstance(v, dict) and not_fresh(v)} if isinstance(suite, dict) else set()
    return [x for x in rows if (x.get('kind') or '') not in skip]


def strip_user_layers(ev):
    """앞 판의 사용자판정·사용자의견 머리말 겹을 전부 벗긴 실측 본문(R276 · 판을 반복해도 머리말 1겹).
    2026-11-27 T709: mapping_trace 가 '실측[T-…]: [사용자판정] … — 실측: …' 로 감싸 넘기는 겹까지 벗김.
    2026-11-28 VMO 20261128180645_SELF: 판마다 [:700]·[:1500] 으로 잘려 끝 구분자('— 실측: ')가 없어진 마지막 겹은
    위 정규식이 못 벗겨 2겹으로 남았음(SCP0111 T-34703d0c) → 벗긴 뒤에도 사용자판정 머리말로 시작하면 잘린 겹이라 비움"""
    b = re.sub(r'^(\[사용자(판정|의견)[^\]]*\].*?(— 실측: |\] ))+', '', ev or '', flags=re.S)  # 판정 문구에 줄바꿈이 있어도 접두를 전부 벗긴다(2026-10-27 11중 중첩 실측)
    b = re.sub(r'^((?:실측\[[A-Z]+-[0-9a-f]+\]:\s*)?\[사용자(판정|의견)[^\]]*\].*?(— 실측: |\] ))+', '', b, flags=re.S)
    b = re.sub(r'^(?:실측\[[A-Z]+-[0-9a-f]+\]:\s*)+$', '', b)
    if re.match(r'^(?:실측\[[A-Z]+-[0-9a-f]+\]:\s*)?\[사용자(판정|의견)', b):
        b = ''
    return b


def lock_rule_file_ok(l, asis_ref):
    """2026-11-28 VMO 20261128162910_SELF(R275 · T688 소비처 일치): lock_rules.csv 행을 줄 번호로 찾을 때 파일까지 맞춤.
    _trace.spec.ts:3537~3540 ASIS 행과 같은 규칙 — asis_ref '<파일>.cs:<줄>' 파일 이름과 file 칸이 둘 다 있으면 같아야 함(variant=Y 행도 그 파일 규칙이면 씀).
    asis_ref 에 파일 이름이 없으면 메뉴 기준 클래스 규칙(variant != 'Y')만. file 칸이 빈 옛 원장은 줄 번호만"""
    fm = re.search(r'([\w.]+)\.cs:\d+', asis_ref or '')
    af, lf = (fm.group(1) if fm else ''), (l.get('file') or '')
    if af and lf:
        return lf == af
    if not af:
        return l.get('variant') != 'Y'
    return True


def test_ownership(spec_paths):
    """T61(2026-11-06): 스펙 본문이 실제로 고르는 행 — {(runner, 테스트 제목): {'sources': {...}, 'rules': {...}}} + 키 '_tmpl' = 템플릿 제목 목록.
    test('제목', …) / test(`템플릿`, async …) 부터 다음 test( 전까지에서 `source === 'X'` · `rule_id === 'Y'` 비교를 모은다.
    템플릿 제목(`그리드 컬럼 프로브${…} — …`)은 첫 ${ 앞 고정부 + 마지막 } 뒤 고정부로 맞춘다(own_of)."""
    out = {'_tmpl': []}
    for sp in spec_paths:
        try:
            src = open(sp, encoding='utf-8').read()
        except OSError:
            continue
        runner = 'trace' if '_trace' in os.path.basename(sp) else 'verify'
        heads = [(m.start(), m.end(), m.group(1).replace("\\'", "'"), False) for m in re.finditer(r"\btest\('((?:[^'\\]|\\.)*)'", src)]
        heads += [(m.start(), m.end(), m.group(1), True) for m in re.finditer(r"\btest\(`(.+?)`,\s*async", src)]
        heads.sort()
        for i, (st, en, title, tmpl) in enumerate(heads):
            body = src[en: heads[i + 1][0] if i + 1 < len(heads) else len(src)]
            v = {'sources': set(re.findall(r"\bsource\s*===\s*'([A-Z_]+)'", body)),
                 'rules': set(re.findall(r"\brule_id\s*===\s*'([A-Z][A-Za-z0-9-]*)'", body)),
                 # 2026-11-10 T220: 원장 행을 target 정규식으로 고르는 테스트(저장 세부 rows0(/2회 저장 행 수/) = F7) — run_verify --only 가 규칙 행 target 과 맞춰 고른다
                 'target_res': [m.group(1) for m in re.finditer(r"(?:\brows0|\bof|\bpick\w*)\(\s*/((?:[^/\\\n]|\\.)+)/[a-z]*\s*\)", body)]
                               + [m.group(1) for m in re.finditer(r"/((?:[^/\\\n]|\\.)+)/[a-z]*\.test\(\s*[a-z]\w*\.target\s*\)", body)]}
            # 2026-11-17 SSP0020 --only A1: 'W4d 잔여 판정필요 실측' 은 byRule('RULE_SCREEN', 'A1') 보조 함수로 행을 골라(본문 비교가 rule_id === rule 변수)
            #   소유 규칙에 안 잡혔다 → A1 화면 규칙 행(V-1caff776)이 부분 재판정에서 빠져 이전 판정이 남았다. byRule('출처', '규칙') 호출도 소유로 센다
            for s_, r_ in re.findall(r"\bbyRule\(\s*'([A-Z_]+)'\s*,\s*'([A-Z][A-Za-z0-9-]*)'", body):
                v['sources'].add(s_); v['rules'].add(r_)
            if tmpl and '${' in title:
                out['_tmpl'].append((runner, title.split('${')[0], title[title.rfind('}') + 1:], v))
            else:
                out[(runner, title)] = v
    return out


# T559(2026-11-25 SCP0005 H11 1행): H11 '저장 중 로딩' 기대가 결함원장 유형(EG308)만으로 '로딩 표시' 였다. AS-IS 저장 경로에 진행 창이 있는지 원문 사실로 먼저 본다
_RX_PROGRESS = re.compile(r'ProgressForm|ShowProgress|ExecuteAsync|BeginInvoke|\bprg\w*\.Show\b', re.I)


def asis_save_progress(sdir):
    """AS-IS 저장 버튼 경로(flow.csv entry=Save* · 저장 SP 를 부르는 member 까지)의 메서드에 진행 창·비동기 호출 문장이 있는지.
    → (True|False|None, '경로', '근거') · None = 저장 경로 사실 없음(판단 안 함). 주석 문장은 actions.csv 에 없다(facts 추출이 주석 제외)"""
    flows = [x for x in read_csv(os.path.join(sdir, 'flow.csv')) if (x.get('entry_kind') or '') == 'button' and re.search(r'save', x.get('entry') or '', re.I)]
    meths, paths = set(), []
    for x in flows:
        if not re.search(r'\b(INSERT|UPDATE|DELETE|MERGE):', x.get('objects') or '') and not re.search(r'SAVE', (x.get('endpoint') or '') + ' ' + (x.get('sp_or_sql') or ''), re.I):
            continue
        steps = [s.strip() for s in (x.get('path') or '').split('>') if s.strip()]
        if x.get('member') in steps:
            steps = steps[:steps.index(x['member']) + 1]
        meths |= {(x.get('class') or '', s) for s in steps}
        paths.append(' > '.join(steps))
    if not meths:
        return None, '', ''
    hits = [f"{a.get('method')}:{a.get('line')} {a.get('target')}" for a in read_csv(os.path.join(sdir, 'actions.csv'))
            if (a.get('class') or '', a.get('method') or '') in meths and (a.get('kind') or '') != 'BRANCH' and _RX_PROGRESS.search(a.get('target') or '')]
    return bool(hits), ' · '.join(sorted(set(paths)))[:200], ' · '.join(hits[:4])


def asis_upload_per_row(sdir, root):
    """T559(2026-11-25 SCP0005 F10 1행): AS-IS 화면이 여는 엑셀 업로드 폼(actions.csv POPUP 'new ExcelUpload*')의 프레임워크 원문 OnSave_Click 에서
    행 반복(for) 안에서 저장 SP 를 부르는지(ExecuteDataSet) → '파일:for줄~호출줄' · 아니면 ''. 트랜잭션(Transaction) 문장이 파일에 있으면 '' (행 단위 확정 아님)"""
    cls = sorted({m.group(1) for a in read_csv(os.path.join(sdir, 'actions.csv')) if (a.get('kind') or '') == 'POPUP'
                  for m in [re.match(r'new\s+(?:[\w.]+\.)?(ExcelUpload\w*)\s*$', (a.get('target') or '').strip())] if m})
    for c in cls:
        p = os.path.join(root, 'GSCM', '01.Framework', 'GSCM.Windows.Forms', 'UI', f'{c}.cs')
        try:
            src = open(p, encoding='utf-8-sig', errors='ignore').read()
        except OSError:
            continue
        src_nc = re.sub(r'//[^\n]*', '', src)
        if re.search(r'Transaction', src_nc):
            continue
        m = re.search(r'\bOnSave_Click\s*\([^)]*\)\s*\{', src_nc)
        if not m:
            continue
        nxt = re.search(r'\n\s*(private|public|protected|internal)\s', src_nc[m.end():])
        body_end = m.end() + (nxt.start() if nxt else len(src_nc) - m.end())
        f = re.search(r'\bfor\s*\(', src_nc[m.end():body_end])
        if not f:
            continue
        e = re.search(r'\.ExecuteDataSet\s*\(', src_nc[m.end() + f.end():body_end])
        if not e:
            continue
        l_for = src_nc.count('\n', 0, m.end() + f.start()) + 1
        l_ex = src_nc.count('\n', 0, m.end() + f.end() + e.start()) + 1
        return f"GSCM/01.Framework/GSCM.Windows.Forms/UI/{c}.cs:{l_for}~{l_ex}"
    return ''


def own_of(own, runner, title):
    """T61: 테스트 제목 → 담당 {'sources','rules'} (없으면 {})"""
    v = own.get((runner, title))
    if v:
        return v
    for r, pre, suf, tv in own.get('_tmpl', []):
        if r == runner and title.startswith(pre) and title.endswith(suf):
            return tv
    return {}


def page_dir(mid):
    for r in read_csv(P('Doc', 'tobefacts', 'screens', '_index.csv')):
        if r['menu_id'].upper() == mid and '/components/' not in r['page_key']:
            feat, *rest = r['page_key'].split('/')
            return P('nscm-fe', 'features', feat, 'src', 'pages', *rest)
    return '' if os.path.isdir(P('nscm-fe')) else gen_page_dir(mid)


def gen_page_dir(mid):
    """개선안 20261209082421_SELF: nscm-fe 가 없는 생성 프로젝트(VIBE_PROJECT)의 화면 폴더.
    1) G7 기록 vibe/gen/build.json screens[].check.page 2) fe/src/features/*/src/pages/<이름>(이름 = <doc>/gen/<ID>/features/*/src/pages/* 첫 폴더) 3) <doc>/gen/<ID> 의 그 폴더 순서로 찾음"""
    try:
        doc = (json.load(open(P('vibe', 'project.json'), encoding='utf-8-sig')).get('paths') or {}).get('doc') or 'Doc'
    except (OSError, ValueError):
        doc = 'Doc'
    try:
        for s in json.load(open(P('vibe', 'gen', 'build.json'), encoding='utf-8-sig')).get('screens') or []:
            pg = ((s or {}).get('check') or {}).get('page') or ''
            if str(s.get('id', '')).upper() == mid and pg and os.path.isdir(P(*re.split(r'[\\/]', pg))):
                return P(*re.split(r'[\\/]', pg))
    except (OSError, ValueError, AttributeError):
        pass
    name = ''
    feat = P(doc, 'gen', mid, 'features')
    for f in (sorted(os.listdir(feat)) if os.path.isdir(feat) else []):
        pages = os.path.join(feat, f, 'src', 'pages')
        ds = sorted(d for d in os.listdir(pages) if os.path.isdir(os.path.join(pages, d))) if os.path.isdir(pages) else []
        if ds:
            name = ds[0]
            break
    fe = P('fe', 'src', 'features')
    for f in (sorted(os.listdir(fe)) if name and os.path.isdir(fe) else []):
        d = os.path.join(fe, f, 'src', 'pages', name)
        if os.path.isdir(d):
            return d
    return os.path.join(pages, name) if name else ''


def fe_sources(pdir):
    out = {}
    for dp, _, fs in os.walk(pdir):
        if 'node_modules' in dp:
            continue
        for f in fs:
            if f.endswith(('.ts', '.tsx')) and not f.endswith(('.test.ts', '.spec.ts')):
                p = os.path.join(dp, f)
                with open(p, encoding='utf-8') as h:
                    out[p] = h.read()
    return out


T_CALL = re.compile(r"""\bt\(\s*['"]([A-Za-z][A-Za-z0-9_]*)['"]\s*(?:,\s*['"]([^'"]*)['"])?""")



def lbl_consts(srcs):
    """페이지 소스의 `export const LBL = { KEY: 'LBL…' }` → {KEY: code}"""
    import re as _re
    out = {}
    for p, s in srcs.items():
        m = _re.search(r'export\s+const\s+LBL\s*=\s*\{(.*?)\}', s, _re.S)
        if m:
            for k, v in _re.findall(r"""([A-Z0-9_]+)\s*:\s*['"]([^'"]+)['"]""", m.group(1)):
                out.setdefault(k, v)
    return out


def label_codes(srcs):
    """화면 소스의 라벨/메시지 코드 전부 → {code: (loc, fallback)} — t('LBL00001','_x') 와 t(LBL.KEY,'_x')·multi(LBL.KEY,'_x',…)(2026-10-28 상수 코드 미인식 교정)"""
    import re as _re
    consts = lbl_consts(srcs); codes = {}
    rx = _re.compile(r"""\b\w+\(\s*(?:['"]([A-Za-z][A-Za-z0-9_]*)['"]|LBL\.([A-Z0-9_]+))\s*(?:,\s*['"]([^'"]*)['"])?""")
    for p, s in srcs.items():
        for i, line in enumerate(s.splitlines(), 1):
            for m in rx.finditer(line):
                code = m.group(1) or consts.get(m.group(2) or '')
                if not code or not _re.match(r'^(LBL|MSG|MNU)\d+$', code):
                    continue
                codes.setdefault(code, (os.path.relpath(p, ROOT).replace('\\', '/') + f':{i}', (m.group(3) or '')))
    return codes


MSG_CSV = None  # 20261209094609_SELF: --msg-csv <msg_master.csv 형식 경로>. 주어지면 I1, I4 를 DB 대신 이 스냅샷으로 판정(생성 프로젝트 G8 = --no-db)


def _msgcsv_rows(p):
    """msg_master.csv 형식(msg_id,lang_cd,msg_nm,msg_tp_cd,use_yn,...) 중 use_yn=Y 행 = DB 조회 조건 USE_YN = 'Y' 와 같음"""
    return [m for m in read_csv(p) if (m.get('use_yn') or '').strip().upper() == 'Y' and (m.get('msg_id') or '').strip()]


def _meta_i1_csv(codes, p):
    """meta_i1 DB 조회와 같은 규칙을 스냅샷 행으로 판정"""
    have = {}
    for m in _msgcsv_rows(p):
        have.setdefault(m['msg_id'].strip(), set()).add((m.get('lang_cd') or '').strip().upper())
    tag = f' · 스냅샷 {os.path.basename(p)} 기준'
    miss = []
    for c, (loc, fb) in sorted(codes.items()):
        lacking = [l for l in ('KO', 'EN', 'CN') if l not in have.get(c, set())]
        if lacking:
            miss.append(f"{c}({'/'.join(lacking)} 없음, fallback '{fb}', {loc})")
    return (not miss), ((f"t() 코드 {len(codes)}개 중 미등록 {len(miss)}: " + '; '.join(miss)) if miss else f't() 코드 {len(codes)}개 KO/EN/CN 전부 등록') + tag


def _meta_i4_csv(codes, p):
    """meta_i4 DB 조회(MSG_ID, MSG_TP_CD 묶음의 KO, EN TRIM 문구 MAX, 둘 다 있는 것)와 같은 규칙을 스냅샷 행으로 판정"""
    t = {}
    for m in _msgcsv_rows(p):
        lang = (m.get('lang_cd') or '').strip().upper()
        if lang not in ('KO', 'EN'):
            continue
        nm = (m.get('msg_nm') or '').strip() or None  # Oracle TRIM('') = NULL
        k = (m['msg_id'].strip(), m.get('msg_tp_cd') or '')
        d = t.setdefault(k, {})
        if nm is not None and (d.get(lang) is None or nm > d[lang]):
            d[lang] = nm
    grp = {}
    for (mid_, tp), d in t.items():
        if d.get('KO') is not None and d.get('EN') is not None:
            grp.setdefault((tp, d['KO'], d['EN']), []).append(mid_)
    twin = {i: sorted(v) for v in grp.values() if len(v) > 1 for i in v}
    tag = f' · 스냅샷 {os.path.basename(p)} 기준'
    bad, other = [], []
    for c in codes:
        if c in twin:
            ids = twin[c]
            (bad if ids[0] != c else other).append(f"{c}↔{'/'.join(x for x in ids if x != c)}")
    if bad:
        return False, f"t() 코드 {len(codes)}개 중 같은 문구의 앞선 코드가 있는데 새로 채번 {len(bad)}: {'; '.join(bad)}" + (f" · (이 화면이 앞선 코드 사용 {len(other)}: {'; '.join(other)})" if other else '') + tag
    return True, f"t() 코드 {len(codes)}개 — 같은 문구 다른 코드 중복 없음" + (f" · 이 화면이 앞선 코드를 쓰는 다른 곳 중복 {len(other)}: {'; '.join(other)}" if other else '') + tag


def meta_i1(srcs, use_db):
    """FE t() 코드 → SCM_ADM_MSG_M 언어별 등록 여부"""
    codes = label_codes(srcs)
    if not codes:
        return None, '화면 소스에 라벨/메시지 코드 호출 없음'
    if MSG_CSV:
        return _meta_i1_csv(codes, MSG_CSV)
    if not use_db:
        return None, f'DB 미조회(--no-db) — 코드 {len(codes)}개'
    from dbconn import connect  # noqa: E402
    have = {}
    with connect('tobe') as cx:
        cur = cx.cursor()
        keys = list(codes)
        for i in range(0, len(keys), 500):
            chunk = keys[i:i + 500]
            binds = ','.join(f':b{j}' for j in range(len(chunk)))
            cur.execute(f"SELECT MSG_ID, LANG_CD FROM SCM_ADM_MSG_M WHERE USE_YN = 'Y' AND MSG_ID IN ({binds})", {f'b{j}': c for j, c in enumerate(chunk)})
            for mid_, lang in cur:
                have.setdefault(mid_, set()).add((lang or '').upper())
    miss = []
    for c, (loc, fb) in sorted(codes.items()):
        lacking = [l for l in ('KO', 'EN', 'CN') if l not in have.get(c, set())]
        if lacking:
            miss.append(f"{c}({'/'.join(lacking)} 없음, fallback '{fb}', {loc})")
    return (not miss), (f"t() 코드 {len(codes)}개 중 미등록 {len(miss)}: " + '; '.join(miss)) if miss else f't() 코드 {len(codes)}개 KO/EN/CN 전부 등록'


def meta_i4(srcs, use_db):
    """I4 중복 채번(2026-10-28) — 화면 t() 코드마다 같은 유형(MSG_TP_CD)·KO·EN 문구(TRIM, 대소문자 구분)가 모두 같은 다른 MSG_ID(USE_YN=Y)가 있는가.
    단위테스트 결함 DM-96(동일 문구는 하나의 ID 만 채번·재사용). 이 화면 코드보다 앞선 ID 가 있으면 재사용 대신 새로 채번한 것 → FAIL,
    이 화면이 가장 앞선 ID 를 쓰면 다른 곳의 중복이라 PASS(근거에 함께 적음). 한계: 메뉴명(MNU)은 화면 t() 에 나오는 코드만 본다"""
    codes = sorted(label_codes(srcs))
    if not codes:
        return None, '화면 소스에 라벨/메시지 코드 호출 없음'
    if MSG_CSV:
        return _meta_i4_csv(codes, MSG_CSV)
    if not use_db:
        return None, f'DB 미조회(--no-db) — 코드 {len(codes)}개'
    from dbconn import connect  # noqa: E402
    with connect('tobe') as cx:
        cur = cx.cursor()
        cur.execute("""WITH T AS (SELECT MSG_ID, MSG_TP_CD, MAX(CASE WHEN LANG_CD = 'KO' THEN TRIM(MSG_NM) END) KO, MAX(CASE WHEN LANG_CD = 'EN' THEN TRIM(MSG_NM) END) EN
                       FROM SCM_ADM_MSG_M WHERE USE_YN = 'Y' GROUP BY MSG_ID, MSG_TP_CD)
                       SELECT MSG_ID, MSG_TP_CD, KO, EN FROM T WHERE KO IS NOT NULL AND EN IS NOT NULL""")
        grp = {}
        for mid_, tp, ko, en in cur:
            grp.setdefault((tp, ko, en), []).append(mid_)
    twin = {i: sorted(v) for v in grp.values() if len(v) > 1 for i in v}
    bad, other = [], []
    for c in codes:
        if c in twin:
            ids = twin[c]
            (bad if ids[0] != c else other).append(f"{c}↔{'/'.join(x for x in ids if x != c)}")
    if bad:
        return False, f"t() 코드 {len(codes)}개 중 같은 문구의 앞선 코드가 있는데 새로 채번 {len(bad)}: {'; '.join(bad)}" + (f" · (이 화면이 앞선 코드 사용 {len(other)}: {'; '.join(other)})" if other else '')
    return True, f"t() 코드 {len(codes)}개 — 같은 문구 다른 코드 중복 없음" + (f" · 이 화면이 앞선 코드를 쓰는 다른 곳 중복 {len(other)}: {'; '.join(other)}" if other else '')


LBL_CALL = re.compile(r"""\b\w+\(\s*(?:['"]([A-Za-z][A-Za-z0-9_]*)['"]|LBL\.([A-Z0-9_]+))\s*,\s*['"](_?[^'"]*)['"]""")  # 폴백의 '_' 는 선택(2026-10-29 SCP0100 t(LBL.AS, 'A/S'))


def form_labels(srcs):
    """Form 파일의 라벨 호출 순서 → [(code, fallback, loc)].
    인식: t('LBL00001','_Div') · t(LBL.DIVISION,'_Div.') · multi(LBL.PLANT_SITE,'_Plant Site', …) 처럼 1번째 인자가 라벨 코드(문자열 또는 LBL 상수)이고
    2번째 인자가 '_문구' 인 호출 전부(2026-10-28: 'label' 단어가 있는 줄의 t('문자열') 만 보던 탓에 SCP0096 라벨 0건 → G4/H5 전부 허위 FAIL).
    LBL.KEY 는 같은 페이지 소스의 `LBL = { KEY: 'LBL…' }` 로 코드를 푼다(없으면 KEY 그대로)."""
    consts = {}
    for p, s in srcs.items():
        m = re.search(r'export\s+const\s+LBL\s*=\s*\{(.*?)\}', s, re.S)
        if m:
            for k, v in re.findall(r"""([A-Z0-9_]+)\s*:\s*['"]([^'"]+)['"]""", m.group(1)):
                consts.setdefault(k, v)
    out = []
    for p, s in srcs.items():
        if not re.search(r'Form\.tsx$', p):
            continue
        for i, line in enumerate(s.splitlines(), 1):
            if 'LBL' not in line and 'label' not in line:
                continue
            if re.match(r'\s*(//|/?\*)', line):
                continue  # 주석(예: "호출부는 t(LBL.KEY, '_Fallback')")은 라벨이 아님(2026-10-29 SCP0100 'Fallback' 허위 라벨)
            for m in LBL_CALL.finditer(line):
                if not m.group(2) and not (m.group(3) or '').startswith('_'):
                    continue  # 문자열 코드일 때는 '_폴백' 형태만(일반 t('MSG…','문구') 오인 방지)
                code = m.group(1) or consts.get(m.group(2) or '', m.group(2) or '')
                fb = (m.group(3) or '').lstrip('_')
                if not fb or fb.lower() in ('search', 'reset', 'clear', 'input', 'ok', 'close', 'cancel', 'save'):
                    continue  # 버튼 라벨은 조회조건이 아님
                out.append((code, fb, os.path.relpath(p, ROOT).replace('\\', '/') + f':{i}'))
    if len(out) < 3:  # 라벨 문구를 constants 의 조건 정의에 두는 화면(SCP0100 GlobalPsiReport: Form 은 labelText 변수) — 폴백으로 constants 를 본다(주석 제외)
        for p, s in srcs.items():
            if not re.search(r'\.constants\.ts$', p):
                continue
            for i, line in enumerate(s.splitlines(), 1):
                if ('LBL' not in line and 'label' not in line) or re.match(r'\s*(//|/?\*)', line):
                    continue
                for m in LBL_CALL.finditer(line):
                    if not m.group(2) and not (m.group(3) or '').startswith('_'):
                        continue
                    code = m.group(1) or consts.get(m.group(2) or '', m.group(2) or '')
                    fb = (m.group(3) or '').lstrip('_')
                    if not fb or fb.lower() in ('search', 'reset', 'clear', 'input', 'ok', 'close', 'cancel', 'save', 'monthly', 'weekly', 'daily'):
                        continue
                    out.append((code, fb, os.path.relpath(p, ROOT).replace(chr(92), '/') + f':{i}'))
    return out


def norm(s):
    return re.sub(r'[\s.*_]+', '', (s or '').lower())


# 결함원장·일반화 상속 매칭에서 빼는 일반 UI 단어 — 여러 팝업·화면 클래스명에 공통으로 박혀 있어 대상 식별력이 없다(2026-10-30 T6)
GENERIC_TOKENS = {'FORM', 'POPUP', 'MODAL', 'SEARCH', 'BUTTON', 'GRID', 'SHEET', 'LIST', 'DATA', 'DIALOG', 'CLICK', 'SPREAD', 'VIEW'}


def rules_how(rid):
    return next((r.get('how', '') for r in read_csv(os.path.join(HERE, 'detect_rules.csv')) if r.get('rule_id') == rid), '')


# A6 정렬 기준 차이 = 판정필요(사용자 2026-10-30 SCP0100 조치 필요 1번: "SORT 기준 다른 부분은 오류로 하지말고 판정필요 항목으로")
#   대상: 정적 ORDER BY 키 차이(sort_check FAIL) · golden 실측 순서 차이 · E2E 행 순서 차이 · 그 상속/집계 행
#   제외(FAIL 유지): CR-075 'TO-BE PKG 에 ORDER BY 없음'(정렬 기준 자체가 없음 — 사용자 판정 2026-10-28) · 사용자판정 반입 행
#   판정필요 정리(A1 외 → NA) 앞과 최종 스윕 앞에서 두 번 부른다 — 뒤 단계(상속·집계)가 다시 FAIL 을 만들어도 조치 필요에 남지 않게
SORT_REVIEW_TAG = '[SORT 기준 차이 → 판정필요]'
FORM_REVIEW_TAG = '[Excel Form 팝업 없음 → 판정필요]'  # CR-095 팝업 없는 Excel Form = 사용자 판정(사용자 2026-11-03) — tools/E2E/lib/scenario.ts 와 같은 문구
ORDER_REVIEW_TAG = '[조회조건 배치 차이 → 판정필요]'  # SC1 — 기준표·AS-IS 배치 둘 다와 다를 때(2026-10-30 SCP0100)
ALIGN_REVIEW_TAG = '[정렬 원천 추정 → 판정필요]'  # H1 — 같은 화면 메타 시트가 없어 다른 화면 메타를 추정해 비교한 FAIL(align_check.py · 2026-11-09 사용자 지시 SSP0025 팝업 MODEL_ID·NICK_NAME 정렬 = 판정필요)


def not_target(r):
    """검사 대상 아님 행(2026-10-30): 실행되지 않는 AS-IS 메서드에서만 나온 검사(mapping_trace asis_live → 조건 JSON "dead") 또는 정적 단계가 '검사 대상 아님' 으로 둔 행.
    E2E 반입·FAIL 스윕 어느 단계도 이 행을 판정하지 않는다 — 정적 결론이 하류에 전달되지 않아 SCP0041 SCP0040 F4 가 되살아나던 결함"""
    return (r.get('evidence') or '').startswith('검사 대상 아님') or '"dead":' in (r.get('condition') or '')[:400]


def sort_review(rows, stat):
    n = 0
    for r in rows:
        ev = r.get('evidence') or ''
        if r['rule_id'] != 'A6' or r['result'] != 'FAIL' or ev.startswith('[사용자판정]') or ev.startswith(SORT_REVIEW_TAG):
            continue
        # 2026-11-17 SCP0104 AD-7c6b6b08·EG-b372f76e: 정적 판정(원문 대조 · 권장안 적용 기록)으로 정한 FAIL 은 '사람 판정' 대상으로 되돌리지 않는다 — 질의 문서에서 사용자가 바꿀 수 있다
        if ev.startswith('[정적 판정]') or (r.get('tobe_ref') or '').startswith('정적 판정'):
            continue
        if 'CR-075' in ev or 'CR-075' in (r.get('tobe_ref') or ''):
            continue
        r['result'] = '판정필요'
        r['evidence'] = (SORT_REVIEW_TAG + ' 정렬 기준이 AS-IS 와 다름 — 결함 여부는 사람이 판정(사용자 지시 2026-10-30) · ' + ev)[:1500]
        n += 1
    stat['SORT_REVIEW'] = stat.get('SORT_REVIEW', 0) + n


# 2026-11-25 T605(SCP0005 A6 T-f0f809e9 P_SCP0005_GET_COUNTRY_CITY · T-2f7778bd SCP0005_GET_DISTRIBUTION_ROUTEID · T-336fa068 SCP0005_GET_DISTRIBUTION_HISTORY_ROUTEID):
#   _trace.spec.ts 는 화면 진입·조회 경로에서 결과를 돌려주지 않는 SP(팝업·셀 이벤트 SP)의 A6 를 '판정필요 — 해당 시나리오에서 실측' 으로 남기고 판정필요 정리가 ERROR 로 바꿨다.
#   같은 SP 의 정렬은 다른 경로에서 이미 쟀다: 정적 ORDER BY 대조(sort_check.csv) · 대소문자·NULL 위치 대조(sort_ci.csv) · 같은 인자 차등 실측 순서(golden _summary.csv order).
#   결합 규칙: FAIL(정적 키 다름 · 실측 순서 DIFF) → FAIL / sort_ci NA 이고 사유가 CR-075 ③(그리드 비바인딩 룩업) → NA(룰 인용) /
#   정적 PASS 전부 + sort_ci 판정필요 없음 + 골든 순서 PASS(공통 2행 이상) 또는 골든 순서 NA 이면서 공통 2행 미만 → PASS(둘 다 인용).
#   골든 순서 NA(공통 2행 미만)는 순서를 잰 것이 아니어서 단독으로 PASS 가 되지 않는다. 재료가 모자라면 결과는 그대로 두고 찾은 재료만 근거에 붙인다(결과 '')
A6_OFFPATH_TAG = '[A6 팝업·셀 이벤트 SP 정적·골든 대조 T605]'
A6_OFFPATH_RX = re.compile(r'\(팝업·셀 이벤트 SP\)')


def a6_offpath_verdict(target, mid, sc_rows, ci_rows, gold_rows, pair_rows, cr075_ref=''):
    """A6 TRACE 행(팝업·셀 이벤트 SP) → (결과, 근거) · 결과 '' = 판정 재료 부족(근거만) · None = 재료 없음. T605"""
    tl = lambda s: (s or '').split('.')[-1].upper()  # noqa: E731
    t, mu = tl(target), str(mid).upper()
    if not t:
        return None
    names = {t}
    for y in pair_rows:   # 짝 표(sp_pair.csv): AS-IS SP ↔ TO-BE PROC
        a, b = tl(y.get('asis_sp')), tl(y.get('tobe_proc'))
        if (y.get('menu_id') or '').upper() == mu and a and b and t in (a, b):
            names |= {a, b}
    sc = [s for s in sc_rows if (s.get('menu_id') or mu).upper() == mu and (tl(s.get('sp')) in names or tl(s.get('tobe_proc')) in names)]
    names |= {tl(s.get('tobe_proc')) for s in sc if s.get('tobe_proc')} | {tl(s.get('sp')) for s in sc if s.get('sp')}
    ci = [x for x in ci_rows if tl(x.get('proc')) in names]
    gd = [g for g in gold_rows if (g.get('screen') or '').upper() == mu and (g.get('kind') or '').upper() != 'SAVE' and (tl(g.get('asis_sp')) in names or tl(g.get('tobe_proc')) in names)]
    if not (sc or ci or gd):
        return None

    def _n(v):
        try:
            return int(v)
        except (TypeError, ValueError):
            return -1
    sc_txt = [f"정렬대조 {s.get('sp', '')}↔{s.get('tobe_proc', '')} AS-IS [{s.get('asis_keys', '')}] ↔ TO-BE [{s.get('tobe_keys', '')}] {s.get('verdict', '')} {(s.get('note') or '')[:80]}(Doc/verify/{mid}/sort_check.csv)" for s in sc]
    ci_txt = [f"대소문자·NULL 위치 대조 {x.get('proc', '')} {x.get('result', '')}: {(x.get('why') or '')[:220]}(Doc/verify/{mid}/sort_ci.csv)" for x in ci]
    gd_small = [g for g in gd if (g.get('order') or 'NA') == 'NA' and 0 <= _n(g.get('common_rows')) < 2 and (g.get('verdict') or '').upper() not in ('ERR', 'SKIP', 'COLS')]
    gd_pass = [g for g in gd if g.get('order') == 'PASS' and _n(g.get('common_rows')) >= 2]
    gd_diff = [g for g in gd if g.get('order') == 'DIFF']
    gd_txt = [f"골든 차등 실측 {g.get('asis_sp', '')}↔{g.get('tobe_proc', '')} 결과 {g.get('verdict', '')} AS-IS {g.get('asis_rows', '')}행 ↔ TO-BE {g.get('tobe_rows', '')}행 · 순서 {g.get('order') or 'NA'} 공통 {g.get('common_rows', '')}행"
              + (' — 공통 2행 미만이라 순서 비교 대상 아님(순서는 정적 대조로 판정)' if g in gd_small else '') + f"(Doc/golden/{mid}/{g.get('asis_sp', '')}.order.csv)" for g in gd]
    if any(s.get('verdict') == 'FAIL' for s in sc) or gd_diff:
        return 'FAIL', ' · '.join(sc_txt + gd_txt)   # sort_ci 사유는 넣지 않는다(CR-075 ④ 문구가 sort_review 의 판정필요 전환을 막지 않게)
    ci3 = [x for x in ci if x.get('result') == 'NA' and 'CR-075 ③' in (x.get('why') or '')]
    if ci3:
        return 'NA', f"그리드에 바인딩되지 않는 룩업 SP — TO-BE 룰 CR-075 ③ 대상 아님({cr075_ref or 'tools/Harness/rules/confirmed_requirements.csv CR-075'}) · " + ' · '.join(ci_txt + sc_txt + gd_txt)
    static_ok = bool(sc) and all(s.get('verdict') == 'PASS' for s in sc) and not any(x.get('result') not in ('PASS', 'NA') for x in ci)
    if static_ok and (gd_pass or gd_small):
        return 'PASS', ' · '.join(sc_txt + ci_txt + gd_txt)
    return '', ' · '.join(sc_txt + ci_txt + gd_txt) + ' — 정적 대조 PASS 와 골든 순서(PASS 또는 공통 2행 미만 NA)가 함께 있지 않아 판정 안 함'


# ── W8-A 3-증거 FAIL 계약(2026-11-06 플랜 1-3): FAIL 은 기대값 원천(expect_src)·증거 경로(evidence_ref)·측정 전제(precond)가 전부 있을 때만 발행한다 ──
#   expect_src 순위·FAIL 허용 = tools/Harness/rules/expected_source_rank.csv · 규칙의 오라클 분류 HOLD(Doc/verify/_oracle_class.csv) = 판정필요
RX_SRC_ASIS = re.compile(r'AS-IS|\.cs:\d+|golden|차등|\bSP\b|actions\.csv|sort_rules|lock_rules|cell_rules|plan\.json|AS-IS SP')
RX_SRC_META = re.compile(r'SHEET_COLUMNS|TB_FX_|search_cond|기준표|msgmap|SCM_ADM_|PROC_M|btn_auth|메타')
RX_SRC_RULE = re.compile(r'CR-0\d\d|KEEP|DD-\d+|확정\s*규칙|확정규칙|TO-BE 룰|설계 결정|디자인 룰|공통 규칙|확정 요구|확정규칙')


def derive_expect_src(r):
    ev = r.get('evidence') or ''; t = r.get('tobe_ref') or ''; a = r.get('asis_ref') or ''
    if ev.startswith('[사용자판정]') or t.startswith('수동 사용자판정'): return 'USER_VERDICT'
    m = re.search(r'계약\((CC-\d+)\)', t) or re.search(r'계약 (CC-\d+)', ev)
    if m: return f'CONTRACT:{m.group(1)}'
    if r.get('rule_id') in ('SC1', 'SC2'): return 'META:search_cond 기준표(SCP_화면별 조회조건 정리 List 시트 · CR-071)'  # T149/T159: 화면 규칙 SC1 행의 asis_ref 기본값('규칙 정의 · 결함원장')보다 기준표가 원천
    if r.get('defect_ref'): return f"DOC:{r['defect_ref']}"
    if '결함원장' in a or 'auto_expect' in a or '_engine_gap' in a: return 'DOC:' + re.sub(r'\s+', ' ', a)[:80]  # 전용 검사·엔진 갭·자동 기대 행 = 3개 문서 결함 유형이 원천
    m = re.search(r'(CR-0\d\d|DD-\d+|KEEP\s*H\d+)', t + ' ' + a)
    if m: return f'RULE:{m.group(1)}'
    # 2026-11-07 T149(SCP0037·SCP0016 SC1): 조회조건 순서(check.js SC1·smoke 기준표 순서)의 기대 원천은 조회조건 기준표(search_cond.csv = SCP_화면별 조회조건 정리 List 시트 · CR-071)인데
    #   asis_ref 가 'COMMON:UC-06'·화면 ID 뿐이라 GENERAL → G2 게이트가 실제 순서 불일치 FAIL 을 '[증거 부족]' ERROR 로 숨겼다(사용자 문제 제기 ② '조치필요에 없는 오류를 알 수 없다')
    if r.get('rule_id') in ('SC1', 'SC2') or 'Excel 조회조건 정리' in t or re.search(r'E2E smoke cond (order|gone)', t + ' ' + (r.get('note') or '')):
        return 'META:search_cond 기준표(SCP_화면별 조회조건 정리 List 시트 · CR-071)'
    if RX_SRC_ASIS.search(a) or t.startswith('DB @diff') or t.startswith('E2E @snap'): return 'ASIS:' + re.sub(r'\s+', ' ', a)[:80]
    if RX_SRC_META.search(a): return 'META:' + re.sub(r'\s+', ' ', a)[:80]
    if RX_SRC_RULE.search(a + ' ' + (r.get('expected') or '')) or r.get('source') == 'CONFIRMED': return 'RULE:' + re.sub(r'\s+', ' ', a)[:80]
    return 'GENERAL'


def derive_evidence_ref(r, mid):
    t = r.get('tobe_ref') or ''
    if t.startswith('E2E') or t.startswith('수동 E2E'): return f"Doc/verify/{mid}/e2e_results.json#{r['row_id']}"
    if re.match(r'^(STATIC|META|SYN|DB|W1 |sort)', t): return f"Doc/verify/{mid}/verify_ledger.csv#{r['row_id']}({t[:40]})"
    if t.startswith('상속') or t.startswith('규칙 판정 상속'):
        m = re.findall(r'\[((?:V|T|EG|AD)-[0-9a-f]{8})\]', r.get('evidence') or '')
        return f"Doc/verify/{mid}/verify_ledger.csv#{','.join(m[:4])}" if m else ''
    if t.startswith('TO-BE'): return t[:120]
    # 2026-11-16 SSP0020 EG-f6eeda7b·SCP0104 V-f5a0b46a: 정적 판정(원문 대조) FAIL 은 근거가 static_verdicts.csv 한 행인데 증거 경로가 비어 '[증거 부족: 증거 경로 없음]' ERROR 로 되돌아갔다
    if t.startswith('정적 판정'): return f"Doc/verify/{mid}/static_verdicts.csv#{r['row_id']}"
    if r.get('source') == 'TRACE':  # 2026-11-07 T149: 대조표 추적 행은 증거 경로가 늘 공란이라 FAIL 이 전부 '[증거 부족: 증거 경로 없음]' ERROR 로 내려갔다
        if re.search(r'smoke|Excel 조회조건 정리', t + ' ' + (r.get('note') or '')): return f"Doc/e2e/results/{mid}/_summary.csv#{r['rule_id']}"
        return f"Doc/verify/{mid}/mapping_trace.md#{r['row_id']}"
    return ''


def evidence_gate(rows, stat, mid):
    rank = {}
    for x in read_csv(P('tools', 'Harness', 'rules', 'expected_source_rank.csv')):
        rank[(x.get('prefix') or '').strip()] = (x.get('fail_allowed') or 'N').strip().upper() == 'Y'
    oc = {x['rule_id']: (x.get('oracle_class') or 'HOLD') for x in read_csv(P('Doc', 'verify', '_oracle_class.csv'))}
    stat.setdefault('EVIDENCE_GATE', 0); stat.setdefault('HOLD_RULE', 0)
    for r in rows:
        # 2026-11-07 T149: 이전 판정이 이 게이트에서 내린 ERROR/판정필요(원판정 FAIL)면 원판정으로 되돌려 다시 심사 — 재판정(--skip-e2e·judge 단독)이 이전 강등을 그대로 물려받지 않게
        if '원판정:FAIL(G2 게이트' in (r.get('note') or '') and (r.get('evidence') or '').startswith(('[증거 부족', '[보류 규칙')) and r['result'] in ('ERROR', '판정필요'):
            r['result'] = 'FAIL'; r['evidence'] = re.sub(r'^\[(증거 부족|보류 규칙)[^\]]*\]\s*', '', r['evidence']); r['note'] = re.sub(r'\s*\|\s*원판정:FAIL\(G2 게이트[^)]*\)', '', r['note']); r['expect_src'] = ''; r['evidence_ref'] = ''
        if not r.get('expect_src') or r['expect_src'] == 'GENERAL' or (r.get('evidence') or '').startswith('[증거 부족'): r['expect_src'] = derive_expect_src(r)  # 이전 실행의 파생값은 다시 계산
        # 2026-11-17 SCP0104 T-9f1114a7 등: 대조표 행의 정적 판정은 mapping_trace 단계에서 '실측[T-…]: [정적 판정] …' 으로 들어와 기대 원천이 GENERAL 로 남았다 — 정적 판정 FAIL 의 기대 원천은 AS-IS 원문 대조
        if r['result'] == 'FAIL' and re.match(r'^(실측\[[A-Z]+-[0-9a-f]+\]:\s*)?\[정적 판정\]', r.get('evidence') or '') and (r.get('expect_src') or 'GENERAL') == 'GENERAL':
            r['expect_src'] = 'ASIS:정적 판정(원문 대조)'
            if not r.get('evidence_ref'): r['evidence_ref'] = f"Doc/verify/{mid}/static_verdicts.csv#{r['row_id']}"
        if not r.get('evidence_ref'): r['evidence_ref'] = derive_evidence_ref(r, mid)
        if r.get('_mctx') is not None and not r.get('precond'): r['precond'] = json.dumps({'mctx': r['_mctx']}, ensure_ascii=False)[:600]
        # 2026-11-08 T163(변이 시험 M5): 원장에 박힌 oracle_class 만 믿어 마스터 _oracle_class.csv 를 HOLD 로 바꿔도 FAIL 이 그대로 통과했다 → 마스터가 정본(CONFIRMED 행은 RULE 고정)
        r['oracle_class'] = 'RULE' if r.get('source') == 'CONFIRMED' else oc.get(r['rule_id'], r.get('oracle_class') or 'HOLD')
        if r['result'] != 'FAIL' or r['expect_src'] == 'USER_VERDICT' or (r.get('evidence') or '').startswith('[사용자판정]'): continue
        if re.match(r'^(\[[^\]]*\]\s*|실측\[T-[0-9a-f]+\]: )*(행 집계|진입점 집계|선행 미구현에 종속|선행 대조표 |규칙 \w+ 판정 \d+행)', r.get('evidence') or ''): continue  # 집계·상속 행은 원천 행이 게이트를 지난다(조치 필요에도 오르지 않음)
        if r.get('oracle_class') == 'HOLD':
            r['note'] = ((r.get('note') or '') + ' | 원판정:FAIL(G2 게이트 HOLD)')[:600]; r['result'] = '판정필요'
            r['evidence'] = ('[보류 규칙: Doc/verify/_oracle_class.csv 미분류 — 오라클(ASIS/RULE/RUNTIME) 지정 뒤 재판정] ' + (r.get('evidence') or ''))[:1500]; stat['HOLD_RULE'] += 1; continue
        pre = next((p for p in sorted(rank, key=len, reverse=True) if p and r['expect_src'].startswith(p)), '')
        allowed = rank.get(pre, rank.get('', False))
        ev_ok = bool(r.get('evidence_ref'))
        pc_ok = True
        if (r.get('tobe_ref') or '').startswith('E2E') and not r.get('precond'): pc_ok = False
        if r['rule_id'] in ('F1', 'F2', 'F3', 'F5', 'F6', 'F7', 'F8'):  # 저장 계열은 조회 행이 있어야 측정이 성립(2026-11-06 SCP0127 F2: 시나리오 search 0행·'저장 요청 없음' FAIL)
            # 2026-11-07 T153: 시나리오 첫 단계는 응답 전에 재어 늘 'search:0행·신규0·호출N' 로 시작(6화면 시나리오 F행 42 중 33 매칭 · 전부 뒤 단계 행>0 실측) → 옛 regex('신규0·호출' 포함)가
            #   모든 시나리오 FAIL 을 '조회 0행' 전제 미충족 ERROR 로 내렸다(SCP0127·SCP0131 F2 '저장 요청 없음' 은폐). 뒤 단계(type/insert/save…)에 행>0 이 있으면 조회 행은 있었던 것
            _ev0 = r.get('evidence') or ''
            if re.search(r'search:0행|조회 결과 0행|조회 0행', _ev0) and not re.search(r'(type|insert|save|savehas|delrow|paste|edit|끝):[1-9]\d*행', _ev0): pc_ok = False  # 시나리오 내부 조회 0행(테스트 전체 mctx 는 다른 조회로 행이 있어도)
            try:
                _m = (json.loads(r['precond']) or {}).get('mctx') or {} if r.get('precond') else {}
                if isinstance(_m, dict) and _m.get('rows') is not None and int(_m.get('rows')) <= 0: pc_ok = False
            except (ValueError, TypeError): pass
        if allowed and ev_ok and pc_ok: continue
        why = []
        if not allowed: why.append(f"기대원천 {r['expect_src'][:40]} = FAIL 불가 순위(expected_source_rank.csv)")
        if not ev_ok: why.append('증거 경로 없음')
        if not pc_ok: why.append('측정 전제 미충족(전제 기록 없음 또는 저장 계열인데 조회 행 0)')
        r['note'] = ((r.get('note') or '') + ' | 원판정:FAIL(G2 게이트)')[:600]
        r['result'] = 'ERROR' if (not ev_ok or not pc_ok) else '판정필요'
        r['evidence'] = (f"[증거 부족: {' · '.join(why)}] " + (r.get('evidence') or ''))[:1500]; stat['EVIDENCE_GATE'] += 1


def order_rule(rows, stat, mid, asis_id):
    """2026-11-07 T159: 조회조건 순서 판정(SC1 smoke · G4 정적)을 함수로 — smoke 반입 뒤에도 한 번 더 돌려 RULE_SCREEN SC1 행(화면마다 생성)이 Excel 기준으로 판정되게 한다"""
    # 조회조건 순서(SC1 E2E smoke · G4 정적) — 기준표 tobe_order 와 달라도 TO-BE 화면 순서가 AS-IS 디자이너 배치 순서와 같으면 PASS
    #   (2026-10-30 SCP0100 조치 필요 6번 '판정 오류': 기준표 번호는 화면 좌표 순서가 아니다 — 검사기 결함 T11). 기준표·AS-IS 배치 둘 다와 다를 때만 FAIL.
    #   SC1 은 smoke 어노테이션의 '화면 … / 기준 …' 원문이 있어야 판정한다 — 요약에서 잘렸으면 근거 없는 FAIL 이므로 ERROR '[근거 불충분]'(재측정)
    import asis_layout
    stat.setdefault('ORDER_LAYOUT', 0)
    order_ann = ''
    import e2e_paths  # 2026-11-06: 화면별 E2E 요약 Doc/e2e/results/<ID>/_summary.csv 우선(없으면 공용 색인) — 동시 실행 화면끼리 덮어쓰기 방지
    for x in e2e_fresh_rows(mid):  # 20261203144154_SELF: 갱신 안 된 종류의 지난 행 제외(e2e_suite.json · J2 와 같은 기준)
        if (x.get('menu_id') or '').upper() == mid and x.get('kind') == 'smoke':
            order_ann = next((s_ for s_ in (x.get('annotations') or '').split(' || ') if '(기준표 순서)(order)' in s_), '') or order_ann
    mo = re.search(r'화면 (.+?) / 기준 (.+?)\s*$', order_ann)
    for r in rows:
        ev = r.get('evidence') or ''
        if r['result'] != 'FAIL' or ev.startswith('[사용자판정]'):
            continue
        if r['rule_id'] == 'SC1' and 'smoke cond order' in ev + ' ' + (r.get('tobe_ref') or '') and 'smoke cond gone' not in ev + ' ' + (r.get('tobe_ref') or ''):
            # 2026-11-09 CR-098(사용자 지시 · SCP0084): 조회조건 순서는 판정 대상 제외 — Excel(tobe_seq)·정렬원칙(tobe_order)·AS-IS 배치 어느 것과 달라도 FAIL/판정필요 금지 → NA(실측은 참고로 보존)
            #   Excel 조회조건 정리 대조 = 사용여부(기준표 제외 조건 잔존 SC1 gone · 기준표 조건 누락 H5) + EDIT 형태까지만
            r['result'] = 'NA'; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 순서 판정 제외(CR-098)'; stat['ORDER_LAYOUT'] += 1
            r['evidence'] = ('조회조건 순서는 판정 대상 제외(CR-098 · 사용자 지시 2026-11-09 — Excel 대조는 사용여부·EDIT 형태까지만) · 참고 실측: ' + (order_ann or ev)[:600])[:1500]
            continue
        if r['rule_id'] == 'SC1' and 'smoke cond gone' in ev + ' ' + (r.get('tobe_ref') or ''):
            continue  # CR-098: 사용여부(기준표 제외 조건 잔존) FAIL — 순서 참고 문구가 같이 붙어 있어도 순서 분기로 보내지 않는다(종전엔 순서 분기가 ERROR/PASS 로 덮을 수 있었음)
        if r['rule_id'] == 'SC1' and 'smoke cond order' in ev + ' ' + (r.get('tobe_ref') or ''):
            if not mo:
                r['result'] = 'ERROR'; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 근거 불충분'
                r['evidence'] = ('[근거 불충분] E2E smoke 기준표 순서 FAIL 이나 실측 원문(화면 순서 / 기준 순서)이 요약(_summary.csv)에 없음(어노테이션 잘림) — 무엇이 다른지 확인할 수 없어 FAIL 로 쓰지 않음 · smoke 재측정 필요 · 원문: ' + (order_ann or ev)[:300])[:1500]
                stat['ORDER_LAYOUT'] += 1; continue
            scr = [t.strip() for t in mo.group(1).split('→') if t.strip()]
            c_ = asis_layout.compare(mid, scr, asis_id)
            base = f"화면 {' → '.join(scr)} / 기준표 {mo.group(2)[:300]} / AS-IS 배치 {' → '.join(c_['asis_seq'])}{(' (이름 못 맞춤: ' + ', '.join(c_['unmatched']) + ')') if c_['unmatched'] else ''}"
            # 2026-11-06 사용자 지시(SCP0016 5번): 조회조건 순서·구성의 기준 = Excel 문서(SCP_화면별 조회조건 정리 — List 시트 행 순서 = search_cond.csv tobe_seq).
            #   Excel 순서·구성과 다를 때만 오류이고, 오류로 적을 때는 Excel 의 순서·구성을 함께 적는다. AS-IS 배치는 참고로만(종전 'AS-IS 배치와 같으면 PASS' 폐지).
            _sc = [x for x in read_csv(P('tools', 'Harness', 'rules', 'search_cond.csv')) if (x.get('menu_id') or '').upper() == mid and (x.get('area') or 'MAIN').upper() == 'MAIN']
            _use = sorted([x for x in _sc if x.get('usage') == 'USE' and (x.get('tobe_seq') or x.get('tobe_order'))], key=lambda x: int(x.get('tobe_seq') or x.get('tobe_order') or 0))
            _xl = list(dict.fromkeys(x['tobe_name'] for x in _use))
            if _xl:
                _nz = lambda t: re.sub(r'[^a-z0-9가-힣]', '', str(t).lower())
                _src = sorted({f"{x.get('src_file')} {x.get('src_row')}행" for x in _use})[:1]
                _gone = sorted({f"{x.get('asis_name')}({x.get('usage')})" for x in _sc if x.get('usage') not in ('USE', '') and x.get('asis_name') not in ('', '-')})
                _scr_in = [s for s in scr if _nz(s) in {_nz(t) for t in _xl}]
                _want = [t for t in _xl if _nz(t) in {_nz(s) for s in scr}]
                xl_txt = f"Excel(List 시트 순서 · {_src[0] if _src else 'search_cond.csv'}) 순서·구성: {' → '.join(_xl)}" + (f" · 제외 {', '.join(_gone[:8])}" if _gone else '')
                if [_nz(s) for s in _scr_in] == [_nz(t) for t in _want]:
                    r['result'] = 'PASS'; r['evidence'] = (f"조회조건 순서 = Excel 순서 · 화면 {' → '.join(scr)} · {xl_txt}")[:1500]
                else:
                    r['result'] = 'FAIL'; r['evidence'] = (f"조회조건 순서가 Excel 과 다름 — 화면 {' → '.join(scr)} ↔ {xl_txt} · (참고) AS-IS 배치 {' → '.join(c_['asis_seq'])}")[:1500]
                r['tobe_ref'] = (r.get('tobe_ref') or '') + ' + Excel 조회조건 정리(List 시트)'; stat['ORDER_LAYOUT'] += 1
                continue
            if c_['ok']:
                r['result'] = 'PASS'; r['evidence'] = ('조회조건 순서 = AS-IS 화면 배치 순서(디자이너 좌표: 위→아래 줄, 줄 안 왼→오른) — 기준표 tobe_order 번호와는 다르나 그 번호는 화면 좌표 순서가 아님(2026-10-30 SCP0100 판정 오류) · ' + base)[:1500]
            elif c_['ok'] is None:
                r['result'] = 'ERROR'; r['evidence'] = (f"[근거 불충분] 기준표 순서와 다르나 AS-IS 배치 대조 불가({c_['reason']}) — FAIL 로 쓰지 않음 · " + base)[:1500]
            else:
                # 기준표·AS-IS 배치 둘 다와 다름 — TO-BE 는 화면 폭·레이아웃 규칙(#154 체크박스 입력 열 · 2줄 고정 지시)으로 줄바꿈이 달라질 수 있어 기계가 결함으로 확정할 수 없다
                #   (2026-10-30 SCP0100: 1행 동일 · 2행 이후 Search Level 콤보가 Cell Qty·A/S 앞 — 사용자 판정 '오류 아님') → FAIL 이 아니라 판정필요(사람 판정) · 세 순서를 증거로
                r['result'] = '판정필요'
                r['evidence'] = (ORDER_REVIEW_TAG + ' 조회조건 배치 순서가 기준표와도, AS-IS 화면 배치와도 다름 — 레이아웃(줄바꿈) 차이인지 순서 결함인지 사람이 판정 · ' + base)[:1500]
            r['tobe_ref'] = (r.get('tobe_ref') or '') + ' + AS-IS 디자이너 배치'; stat['ORDER_LAYOUT'] += 1
        elif r['rule_id'] == 'G4' and r['source'] == 'SEARCH' and (r.get('tobe_ref') or '').startswith('STATIC Form 라벨'):
            m4 = re.search(r'/ 화면: (.+?) \(순서 차이', ev)
            if not m4:
                continue
            # 2026-11-07 T159: 종전 'AS-IS 배치와 같으면 PASS'(10-30) 는 11-06 사용자 지시(기준 = Excel 조회조건 정리)와 충돌 — SCP0127 은 G4 가 PASS 로 덮고 SC1 행은 없어 Excel 과 다른 순서가 어디에도 안 남았다.
            #   정적 G4 순서 FAIL 은 순서 판정 단일 창구인 SC1 행(smoke 실측 · Excel 기준)으로 위임(NA · 원 판정 보존) — 같은 결함이 조건 수만큼 중복 등재되는 것도 막는다
            r['result'] = 'NA'; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 순서 판정 제외(CR-098)'; stat['ORDER_LAYOUT'] += 1
            r['evidence'] = ('조회조건 순서는 판정 대상 제외(CR-098 · 사용자 지시 2026-11-09 — Excel 대조는 사용여부·EDIT 형태까지만) · 참고 원 판정: ' + ev[:400])[:1500]
    # T159: 같은 화면에 대조표 SC1 행(TRACE)과 화면 규칙 SC1 행(RULE_SCREEN)이 둘 다 판정되면 조치 필요가 2건으로 중복 — TRACE 행이 있으면 RULE_SCREEN 행은 그 행을 가리키는 NA
    _tr = [x for x in rows if x['rule_id'] == 'SC1' and x['source'] == 'TRACE' and x['result'] not in ('NOT_RUN', '')]
    if _tr:
        for r in rows:
            if r['rule_id'] == 'SC1' and r['source'] == 'RULE_SCREEN' and r['result'] not in ('NOT_RUN', '') and not (r.get('evidence') or '').startswith('[사용자판정]'):
                r['result'] = 'NA'; r['evidence'] = (f"조회조건 순서는 대조표 SC1 행 [{_tr[0]['row_id']}] 로 판정({_tr[0]['result']}) — 중복 등재 방지 · 원 실측: " + (r.get('evidence') or '')[:600])[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 대조표 SC1 행으로 판정'


def popup_var_classes(acts, root=None, known=()):
    """actions.csv → {(메서드, 변수): 팝업 클래스}. 사실 파일의 팝업 생성 문장(`new <Class>` — 변수 이름 없음)의 원문 줄을 읽어 `<변수> = new <Class>(` 를 얻는다.
    사실 본문(raw·target·value)에 `변수 = new Class(` 가 그대로 있으면 그것도 쓴다. 같은 (메서드, 변수) 에 서로 다른 클래스면 빼낸다. T269"""
    seen = {}; cache = {}
    # 2026-11-25 T576(SCP0005 H6 V-718e1a16·V-616b4d31·V-e14533b1 · G5 V-a6bb7234): 클래스 이름에 'Pop' 이 없는 팝업(SCM0002_CitybyCountry · ExcelUploadForm2)은
    #   변수 → 클래스를 못 풀어 팝업 실측 상속(T269)이 빠졌다. known = 이 화면에서 팝업으로 실측된 클래스(원장 '… 팝업 <클래스> …' 행) — 이름 규칙에 더해 실측 사실로 인정
    known = set(known or ())
    _kn = ('|' + '|'.join(re.escape(k) for k in sorted(known))) if known else ''
    rx = re.compile(r'\b([A-Za-z_]\w*)\s*=\s*new\s+([A-Za-z_]\w*(?:Popup|PopUp|Pop)\w*' + _kn + r')\s*\(')

    def line_of(rel, n):
        if not root or not rel or not n:
            return ''
        if rel not in cache:
            cache[rel] = []
            for b in ('GSCM', 'GSCM_20260512'):
                fp = os.path.join(root, b, rel.replace(chr(92), '/'))
                if os.path.exists(fp):
                    with open(fp, encoding='utf-8', errors='replace') as f:
                        cache[rel] = f.read().split(chr(10))
                    break
        ls = cache[rel]
        return ls[n - 1].split('//')[0] if 0 < n <= len(ls) else ''
    for a in acts:
        txt = ' '.join(str(a.get(k) or '') for k in ('raw', 'target', 'value'))
        if re.search(r'\bnew\s+(?:[A-Za-z_]\w*(?:Popup|PopUp|Pop)\w*' + _kn + r')\b', txt) and not rx.search(txt):
            try:
                txt += ' ' + line_of(a.get('file') or '', int(a.get('line') or 0))
            except ValueError:
                pass
        for m in rx.finditer(txt):
            seen.setdefault((a.get('method') or '', m.group(1)), set()).add(m.group(2))
    return {k: next(iter(v)) for k, v in seen.items() if len(v) == 1}


def popup_class_of(text, var_classes, method='', known=()):
    """AS-IS 팝업 문장 → 팝업 클래스 이름('' = 못 품). `new <Class>(` 가 있으면 그것 · 없으면 `변수.멤버(` 의 변수를 같은 메서드의 var_classes 로. T269 · known = 실측된 팝업 클래스(T576)"""
    _kn = ('|' + '|'.join(re.escape(k) for k in sorted(set(known or ())))) if known else ''
    m = re.search(r'\bnew\s+([A-Za-z_]\w*(?:Popup|PopUp|Pop)\w*' + _kn + r')\s*\(', text or '')
    if m:
        return m.group(1)
    m = re.match(r'\s*(?:this\.)?([A-Za-z_]\w*)\.\w+', text or '')
    if m:
        return var_classes.get((method, m.group(1)), '')
    return ''


def _asis_toggle_prefixes(asis_id):
    """2026-11-18: AS-IS 원문에서 '...Columns[..].Visible = chkX.Checked' 바로 앞 3줄 안의 IndexOf("P_") 접두 → {접두: (chkX, '파일:행')}"""
    out = {}
    try:
        root = _harness_cfg().get('asisSrcRoot') or P('GSCM')
    except (OSError, ValueError):
        root = P('GSCM')
    for f in read_csv(XP('screens', asis_id, 'files.csv')):
        fp = os.path.join(root, f.get('file') or '')
        if not fp.endswith('.cs') or not os.path.exists(fp):
            continue
        lines = open(fp, encoding='utf-8', errors='replace').read().splitlines()
        for i, t in enumerate(lines):
            if t.strip().startswith('//'):
                continue
            m = re.search(r'\.Visible\s*=\s*(chk\w+)\.Checked', t)
            if not m:
                continue
            for k in range(max(0, i - 3), i + 1):
                if lines[k].strip().startswith('//'):
                    continue
                for px in re.findall(r'IndexOf\("([A-Z]{1,2}_)"\)', lines[k]):
                    out.setdefault(px, (m.group(1), f"{os.path.basename(fp)}:{i + 1}"))
    return out


def _asis_empty_handler(asis_id, name):
    """2026-11-18: AS-IS 화면 원문(Doc/asisfacts/screens/<ID>/files.csv · harness asisSrcRoot)에서 메서드 본문이 주석·빈 줄뿐이면 '파일:행' · 아니면 ''"""
    try:
        root = _harness_cfg().get('asisSrcRoot') or P('GSCM')
    except (OSError, ValueError):
        root = P('GSCM')
    for f in read_csv(XP('screens', asis_id, 'files.csv')):
        fp = os.path.join(root, f.get('file') or '')
        if not fp.endswith('.cs') or not os.path.exists(fp):
            continue
        txt = open(fp, encoding='utf-8', errors='replace').read()
        m = re.search(r'void\s+' + re.escape(name) + r'\s*\([^)]*\)\s*\{', txt)
        if not m:
            continue
        i, depth = m.end(), 1
        while i < len(txt) and depth:
            depth += {'{': 1, '}': -1}.get(txt[i], 0); i += 1
        body = re.sub(r'/\*[\s\S]*?\*/|//[^\r\n]*', '', txt[m.end():i - 1]).strip()
        return f"{os.path.basename(fp)}:{txt[:m.start()].count(chr(10)) + 1}" if not body else ''
    return ''


def unreachable_catch(lines, msg_line):
    """2026-12-02 T805(SSP0005 V-6b564042 MSG00050 cs:714): 메시지가 catch (FormatException …) 안에 있고 그 try 본문에 형식 변환이 없으면(메서드 호출 = 빈 값 검사뿐, 형 변환 0) 나올 수 없는 메시지.
    lines = 원문 줄, msg_line = 1부터. 반환 'try 줄~catch 줄' 또는 ''"""
    i = msg_line - 1
    c = next((k for k in range(i, max(-1, i - 8), -1) if re.search(r'\bcatch\s*\(\s*(?:System\.)?(FormatException|OverflowException|InvalidCastException)\b', lines[k])), None)
    if c is None:
        return ''
    t = next((k for k in range(c - 1, max(-1, c - 40), -1) if re.match(r'\s*try\s*\{?\s*$', lines[k].split('//')[0])), None)
    if t is None:
        return ''
    body = re.sub(r'/\*[\s\S]*?\*/', ' ', '\n'.join(l.split('//')[0] for l in lines[t + 1:c]))
    body = re.sub(r'"(?:[^"\\]|\\.)*"', '""', body)
    body = re.sub(r'\b[sS]tring\.IsNullOr(?:Empty|WhiteSpace)\s*\(', '(', body)
    if re.search(r'\b(?!if\b|while\b|else\b)[A-Za-z_]\w*\s*\(', body) or re.search(r'\(\s*(?:int|long|short|decimal|double|float|DateTime|[A-Z]\w*)\s*\)\s*[\w(]', body):
        return ''
    return f'{t + 1}~{c + 1}'


CASCADE_STOP = {'cascade', 'current', 'grid', 'combo', 'popup', 'insert', 'save', 'search', 'value', 'values', 'row', 'rows', 'list', 'tab'}


def cascade_entities(target):
    """2026-11-19 미검증 해소(SCP0028 C2 결함 유형 10행): '그리드 End Customer→Sold-to Customer cascade' · 'Sales Company/Sales Plant 콤보' ·
    'Measure(MKT_FCST·…)' 같은 다른 화면 결함 대상에서 칸 이름(영문 1~3단어)을 뽑는다. 괄호 안 값 목록·W35~W38 같은 기간 칸·일반어(CASCADE_STOP)는 뺀다"""
    t = re.sub(r'^\[[^\]]*\]\s*', '', target or '')
    t = re.sub(r'\([^)]*\)', ' ', t)
    out = []
    for ph in re.findall(r'[A-Za-z][A-Za-z_\-]*(?: [A-Za-z][A-Za-z_\-]*){0,2}', t):
        ws = [w for w in ph.split() if w.lower() not in CASCADE_STOP and not re.fullmatch(r'W\d+', w)]
        if ws and len(''.join(ws)) >= 3:
            out.append(' '.join(ws))
    return out


def keep_value_scope(target, expected, known_cols, known_conds, trips):
    """T787(2026-12-01 SCP0028 V-f3e94ee4 C2 'Cust Group-End Customer-Sales Site 관계 · Active 컬럼'): 관계 칸(다른 화면)과 '<칸> <값> 저장 후 <값> 유지' 를 함께 적은 결함 유형.
    관계 칸이 이 화면 그리드·조회조건에 하나도 없고, 값 유지 칸이 이 화면 그리드에 있으면 그 칸의 컬럼별 저장 왕복 실측(저장 → 재조회 값)으로 판정한다.
    known_cols = [(binding, 라벨)] 정규화 값 · trips = 컬럼별 저장 왕복 행. 값 유지 칸이 없거나 실측 문구가 없으면 ('', '') = 종전"""
    nz = lambda s: re.sub(r'[^a-z0-9가-힣]', '', (s or '').lower())
    m = re.search(r'([A-Za-z][A-Za-z_ ]*?)\s+([A-Za-z0-9]+) 저장 후 \2 유지', expected or '')
    if not m:
        return '', ''
    col, val = nz(m.group(1)), m.group(2)
    bind = sorted({b for b, l in known_cols if col in (b, l)})
    if len(bind) != 1:
        return '', ''
    ents = [e.strip() for e in re.split(r'[-→/,·]', re.sub(r'\([^)]*\)|관계|컬럼|콤보', ' ', re.sub(r'^\[[^\]]*\]\s*', '', target or '')))]
    ents = [e for e in ents if re.fullmatch(r'[A-Za-z][A-Za-z _]{2,30}', e) and nz(e) != col]
    known = [x for b, l in known_cols for x in (b, l) if x] + list(known_conds)
    if not ents or any(nz(e) == k or nz(e) in k or (len(k) >= 4 and k in nz(e)) for e in ents for k in known):
        return '', ''
    for j in trips:
        for seg in re.split(r' / | — ', j.get('evidence') or ''):
            t = re.match(r"([A-Z0-9_]+) r\d+ '[^']*'→'([^']*)' 재조회 '([^']*)' (OK|NG)", seg.strip())
            if t and nz(t.group(1)) == bind[0] and t.group(2).upper() == val.upper():
                res = 'PASS' if t.group(4) == 'OK' and t.group(3).upper() == val.upper() else 'FAIL'
                return res, f"관계 칸 {', '.join(ents)} 은 이 화면 그리드 {len({b for b, l in known_cols})}칸·조회조건 {len(list(known_conds))}개에 없음 · 값 유지 칸 {t.group(1)} 은 컬럼별 저장 왕복 실측 [{j.get('row_id')}] {seg.strip()[:120]}"
    return '', ''


def _asis_insert_noop(asis_id):
    """2026-11-19: AS-IS Insert 진입점(actions_entries entry~insert)의 메서드에 실행 문장이 0 이면 'Insert경로:파일:행' · 아니면 ''.
    규칙 = tools/E2E/lib/newrow.ts asisInsertNoop · facts_lockrules insert_noop 과 같음(CALL_LOCAL·RETURN·BRANCH·LOCAL 외 문장 0). 진입점이 없으면 ''(InsertButton 없음은 따로 처리)"""
    d = XP('screens', asis_id)
    ents, acts = read_csv(os.path.join(d, 'actions_entries.csv')), read_csv(os.path.join(d, 'actions.csv'))
    ms = {e.get('method') for e in ents if re.search('insert', e.get('entry') or '', re.I)}
    if not ms or not acts:
        return ''
    if any(a.get('method') in ms and a.get('kind') not in ('CALL_LOCAL', 'RETURN', 'BRANCH', 'LOCAL') for a in acts):
        return ''
    loc = next((f"{os.path.basename(a.get('file') or '')}:{a.get('line')}" for a in acts if a.get('method') in ms), '')
    if not loc:
        # 진입점 메서드 문장이 사실 파일에 하나도 없으면 재정의가 없는지(프레임워크 기본 Insert 가 동작) 빈 재정의인지 구분이 안 된다 → 원문에서 빈 본문을 확인한 경우만
        loc = next((_asis_empty_handler(asis_id, m) for m in sorted(ms) if _asis_empty_handler(asis_id, m)), '')
        if not loc:
            return ''
    return f"{','.join(sorted(ms))} 실행 문장 0{(' · ' + loc) if loc else ''}"


NEWROW_MISS_RE = re.compile(r'Insert 뒤 신규 ?행 없음|Insert 후 신규 ?행 미발견|신규행 r-1(?!\d)|Insert 후 행 증가 없음|신규 행이 생기지 않음|Insert 무동작 = AS-IS 파리티'
                            # 2026-11-20 T445(SCP0028 시나리오 V-0c97a0f1·V-93d3cad9·V-eeb010ff): 시나리오 경로 문구 'Insert 뒤 행이 늘지 않음(1940→1940)' · 단계 기록 'insert:1940행·신규0'
                            r'|Insert 뒤 행이 늘지 않음')
NEWROW_STEP_RE = re.compile(r'\binsert(?:at)?:\d+행·신규0')  # T445 시나리오 단계 기록 — 대상 이름에 신규·Insert 가 있는 행만(편집 중 Input 같은 다른 목적 시나리오 제외)


def insert_noop_na(rows, stat, asis_id):
    """2026-11-19 미검증 해소(SCP0028 D1·D4·E4·E6·H3·F1 · 신규 행 전제 행): AS-IS Insert 가 행을 만들지 않는 화면(_asis_insert_noop)에서
    TO-BE 도 Insert 뒤 신규 행이 없었다고 잰 행 = 신규 행 시나리오 자체가 AS-IS 에 없음 → NA(근거 = AS-IS 원문 실행 문장 0 + TO-BE 실측 신규 행 없음).
    TO-BE 가 신규 행을 만들었으면(증거에 위 문구 없음) 건드리지 않는다. 사용자 판정 행 제외"""
    stat.setdefault('INSERT_NOOP_NA', 0)
    ref = _asis_insert_noop(asis_id)
    if not ref:
        return
    for r in rows:
        ev = r.get('evidence') or ''
        if r['result'] not in ('ERROR', 'NOT_RUN', '판정필요', '') or ev.startswith('[사용자판정]') or not (NEWROW_MISS_RE.search(ev + ' ' + (r.get('note') or '')) or (NEWROW_STEP_RE.search(ev) and re.search(r'신규|Insert', r.get('target') or ''))):
            continue
        if re.match(r'(규칙 \w+ (판정|요소|대상)|직접 실측 없음)', ev):
            continue  # 집계 행(하위 행 인용) = 하위 행 판정을 따라감
        if r['rule_id'] == 'D1' and r.get('source') == 'COLUMN' and r.get('condition') not in ('신규행', '') and '[잠금 해석 실패]' not in (r.get('note') or ''):
            continue  # 기존 행 잠금 행은 대상 아님
        r['result'] = 'NA'
        r['evidence'] = (f"[AS-IS 신규 행 없음] AS-IS {ref}, Insert 가 행을 만들지 않음 · TO-BE 도 Insert 뒤 신규 행 없음(같은 동작) → 신규 행 전제 시나리오 대상 없음 · 실측: " + ev)[:1500]
        r['note'] = re.sub(r'\s*\[잠금 해석 실패\][^|]*', '', r.get('note') or '').strip()
        r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · AS-IS Insert 무동작'
        stat['INSERT_NOOP_NA'] += 1


def f4_calllog(mid, ev):
    """2026-11-20 T405(SSP0014 T-247065c7 F4 USER_CHECK): _trace W5 는 화면 진입·조회 중 호출만 보고, 저장 전 검사·팝업 조회처럼 다른 시나리오에서만 부르는 SP 를
    '해당 시나리오에서 판정' 판정필요로 남겼다. 같은 CheckList 실행의 다른 E2E 테스트가 남긴 호출 기록(Doc/verify/<ID>/calls/*.json · 실행 시작 run_mode.json at 이후 파일)에서
    증거 앞머리의 배선(메뉴/시트/버튼)을 찾는다. 찾으면 (결과, 근거) · 없으면 None. 저장 버튼(SAVE 계열)은 기록 대상이 아니라(픽스처가 제외) 찾지 않는다"""
    import glob as _g
    wired = set(re.findall(r'\b([A-Z]{3}\d{4})/([A-Za-z0-9_]+)/([A-Za-z0-9_]+)\b', (ev or '').split(' — ')[0]))
    wired = {w for w in wired if not re.search(r'SAVE|INS|UPD|DEL', w[2], re.I)}
    if not wired:
        return None
    vd = os.path.join(ROOT, 'Doc', 'verify', mid)
    try:
        t0 = datetime.datetime.strptime(json.load(open(os.path.join(vd, 'run_mode.json'), encoding='utf-8'))['at'], '%Y-%m-%d %H:%M:%S').timestamp()
    except Exception:
        return None  # 실행 시작 시각을 모르면 지난 실행 기록과 섞일 수 있어 쓰지 않는다
    try:   # 2026-12-02 E2E 시험 재사용(e2e_reuse.py): 이번 실행이 재사용한 시험의 포착은 기준 실행 E2E 시작 뒤 것
        ru = json.load(open(os.path.join(vd, 'e2e_reuse.json'), encoding='utf-8'))
        if ru.get('base_start') and datetime.datetime.strptime(ru['at'], '%Y-%m-%d %H:%M:%S').timestamp() >= t0:
            t0 = min(t0, datetime.datetime.strptime(ru['base_start'], '%Y-%m-%d %H:%M:%S').timestamp())
    except (OSError, ValueError, KeyError, TypeError):
        pass
    hits = []
    for f in sorted(_g.glob(os.path.join(vd, 'calls', '*.json'))):
        if os.path.getmtime(f) < t0:
            continue
        try:
            recs = json.load(open(f, encoding='utf-8'))
        except Exception:
            continue
        for c in recs if isinstance(recs, list) else []:
            if isinstance(c, dict) and (str(c.get('menu') or '').upper(), str(c.get('sheet') or ''), str(c.get('btn') or '')) in wired:
                hits.append((int(c.get('status') or 0), os.path.basename(f), c.get('test') or ''))
    if not hits:
        return None
    bad = [h for h in hits if h[0] >= 400 or h[0] == 0]
    files = sorted({h[1] for h in hits})
    return ('FAIL' if bad else 'PASS', f"다른 시나리오 호출 기록 {len(hits)}건(HTTP {', '.join(sorted({str(h[0]) for h in hits}))}) · 기록 {len(files)}개: {', '.join(files)[:300]}")


def _dd_token_hit(tok, target, condition, expected):
    """설계 결정 target_tokens 1개가 판정 행에 걸리는지(2026-11-27 VMO 20261127011427_SELF).
    종전 = 대상+조건[:600]+기대[:200] 부분 일치 → 조건 칸 'FARPOINT.WIN.SPREAD.MODEL.' 의 MODEL, 'EDITBUTTON' 의 EDIT 등에 걸려 무관 행까지 NA.
    ① 대상 칸 = 부분 일치(btnCutOff ↔ Cutoff) ② 화면 라벨 토큰(^[A-Z][a-z]) = 기대 칸 단어 경계만, 조건 칸 안 봄
    ③ 식별자 토큰 = 조건·기대 칸 단어 경계 ④ 한글 문구 토큰 = 조건·기대 칸 부분 일치."""
    t = (tok or '').strip().upper()
    if not t:
        return False
    if t in (target or '').upper():
        return True
    cond = (condition or '')[:600].upper(); exp = (expected or '')[:200].upper()
    if any(ord(c) > 127 for c in t):
        return t in cond or t in exp
    bound = re.compile(r'(?<![A-Z0-9_])' + re.escape(t) + r'(?![A-Z0-9_])')
    if re.match(r'^[A-Z][a-z]', tok.strip()):
        return bool(bound.search(exp))
    return bool(bound.search(cond) or bound.search(exp))


def selftest():
    """순수 판정 함수 9개 고정 표본(개선안 20261212024730_SELF). DB 접속, 파일 쓰기, ROOT 변경 없음. ctx 를 넘겨 맥락 해석기를 읽지 않음"""
    res = []

    def ck(name, got, exp):
        ok = got == exp
        res.append(ok)
        print(f"{'PASS' if ok else 'FAIL'} {name} = {got!r}" + ('' if ok else f' (기대 {exp!r})'))

    for r, exp in (({'source': 'ASIS_DIFF'}, True), ({'row_id': 'AD-1'}, True), ({'target': 'X · AS-IS 실구동'}, True),
                   ({'asis_ref': 'golden a'}, True), ({'source': 'E2E'}, False)):
        ck(f'asis_stage_row({r})', asis_stage_row(r), exp)
    ck("g8_w7_kind('align_check.py')", g8_w7_kind('align_check.py'), 'asisNA')
    ck("g8_w7_kind('x.py','AS-IS 원천')", g8_w7_kind('x.py', 'AS-IS 원천'), 'asisNA')
    ck("g8_w7_kind('eg_auth.py','')", g8_w7_kind('eg_auth.py', ''), 'engineGap')
    tgt = '후보 밖 값(비활성 등) 행에서 복사'
    ck("p32_result('a','b')", p32_result('a', 'b'), None)
    ck("p32_result(후보 밖, 원값 '/')[0]", p32_result(tgt, "원값 '/' Copy='x'")[0], 'NA')
    ck("p32_result(후보 밖, 원값 'A')[0]", p32_result(tgt, "원값 'A' Copy='A'")[0], '판정필요')
    ck('e4_from_f1(None,good,None)[0]', e4_from_f1(None, {'evidence': 'ok'}, None)[0], 'PASS')
    r = e4_from_f1({'evidence': 'e'}, None, None)
    ck('e4_from_f1(bad,None,None) ERROR [미검증]', (r[0], '[미검증]' in r[1]), ('ERROR', True))
    r = e4_from_f1(None, None, None)
    ck('e4_from_f1(None,None,None) ERROR F1 실저장 미실행', (r[0], 'F1 실저장 미실행' in r[1]), ('ERROR', True))
    for s, exp in (('fromSiteIds', 'fromsite'), ('user', 'user'), ('p_user_id', 'puser')):
        ck(f'_g9_stem({s!r})', _g9_stem(s), exp)
    ck('_k3_popup_row(팝업 CELL)', _k3_popup_row({'target': 'SCP0001 팝업 X CELL:A'}), True)
    ck('_k3_popup_row(조회)', _k3_popup_row({'target': '조회'}), False)
    rows, stat = [{'source': 'ASIS_DIFF'}, {'source': 'E2E'}], {}
    n = new_project_na(rows, stat, ctx={'new': True, 'stage2': {'applies': False, 'reason': 'r'}})
    ck('new_project_na(신규) 바꾼 행, 첫 행, stat', (n, rows[0].get('result'), rows[1].get('result'), stat.get('NEW_PROJECT_NA')), (1, 'NA', None, 1))
    ck('new_project_na(전환)', new_project_na([{'source': 'ASIS_DIFF'}], {}, ctx={'new': False}), 0)
    # 전환 프로젝트 안 신규 화면(개선안 20261216063143_SELF). 맥락 해석기 _lite_pick 을 잠시 바꾸고 되돌림, 파일 쓰기 없음
    try:
        import vibe_ctx as _VC
        _orig, _saved = _VC._lite_pick, dict(_JCTX)
        _VC._lite_pick = lambda *a, **k: {'root': os.path.join(ROOT, '__no_such_dir__'), 'source': 'selftest',
                                          'project': {'kind': 'conversion', 'screens': {'greenfield': ['NEW001']}}}
        try:
            _JCTX.clear()
            c1, c2 = _judge_ctx('new001'), _judge_ctx('SCP0001')
            nr = [{'source': 'ASIS_DIFF'}, {'row_id': 'AD-1'}, {'source': 'E2E'}]
            ck('전환 안 신규 화면 NEW001 new, 기대값 원천 spec, 바꾼 행', (c1['new'], os.path.basename(c1['expectDir']), new_project_na(nr, {}, ctx=c1)), (True, 'spec', 2))
            ck('전환 안 기존 화면 SCP0001 new, 바꾼 행', (c2['new'], new_project_na([{'source': 'ASIS_DIFF'}], {}, ctx=c2)), (False, 0))
        finally:
            _VC._lite_pick = _orig
            _JCTX.clear(); _JCTX.update(_saved)
    except ImportError as _e:
        ck('vibe_ctx 읽기', str(_e), '')
    ck("g8_kind_tag({},'manual',신규)", g8_kind_tag({}, 'manual', ctx={'new': True}), True)
    ck("g8_kind_tag(applicable N,'manual',신규)", g8_kind_tag({'applicable': 'N'}, 'manual', ctx={'new': True}), False)
    ck("g8_kind_tag({},'manual',전환)", g8_kind_tag({}, 'manual', ctx={'new': False}), False)
    srows = [{'source': 'SEARCH', 'asis_ref': ''}, {'source': 'GENERAL'}, {'source': 'SEARCH', 'asis_ref': 'x'}]
    ck('spec_no_source(전환)', spec_no_source(srows, ctx={'new': False}), None)
    ck('spec_no_source(신규)', spec_no_source(srows, ctx={'new': True}), 1)
    print(f"{'ALL PASS' if all(res) else 'SOME FAIL'} {sum(res)}/{len(res)}")
    return 0 if all(res) else 1


def main():
    if '--selftest' in sys.argv:
        return selftest()
    ap = argparse.ArgumentParser()
    ap.add_argument('menu_id')
    ap.add_argument('--no-db', action='store_true')
    ap.add_argument('--msg-csv', default='', help='msg_master.csv 형식 스냅샷. 주어지면 I1, I4 를 DB 대신 이 파일로 판정(20261209094609_SELF)')
    a = ap.parse_args()
    global MSG_CSV
    if a.msg_csv:
        if not os.path.isfile(a.msg_csv):
            print(f'[ERROR] --msg-csv 파일 없음: {a.msg_csv}')
            return 2
        MSG_CSV = os.path.abspath(a.msg_csv)
    mid = a.menu_id.upper()
    global _JMID
    _JMID = mid  # 개선안 20261216063143_SELF: XP, new_project_na 가 화면 단위 신규 여부로 판정
    asis_id = next((m['asis_id'].upper() for m in read_csv(P('tools', 'Harness', 'rules', 'map_screen.csv')) if m.get('tobe_id', '').upper() == mid), mid)
    led_p = P('Doc', 'verify', mid, 'verify_ledger.csv')
    rows = read_csv(led_p)
    if not rows:
        print(f'[ERROR] 원장 없음: {led_p} — ledger.py 먼저')
        return 2
    for r in rows:  # W8-A 열(ledger.py COLS 2026-11-06) — 옛 원장(19열)도 같은 키 집합으로 쓴다(fieldnames=rows[0].keys())
        for k in ('oracle_class', 'expect_src', 'evidence_ref', 'precond', 'applicable', 'applicable_why'): r.setdefault(k, '')
    by_id = {r['row_id']: r for r in rows}
    stat = {'E2E': 0, 'META': 0, 'STATIC': 0, 'DEFECT': 0}

    # 사용자판정(CheckList 반입) 행 되돌리기(2026-10-30 SCP0100 — 검사기 결함 T12 회귀 오라클 무력화):
    #   이전 실행의 사용자판정 결과(tobe_ref '수동 사용자판정(CheckList)')로 시작하면 E2E 반입·판정 단계가 그 행을 건너뛰어 검사기 자신의 판정이 다시 계산되지 않고,
    #   아래 사용자판정 반입이 그 PASS 를 '원판정' 으로 적어 regress.py 가 같은 허위 FAIL 재발을 보지 못했다(SCP0100 note '원판정:PASS' 누적).
    #   → 매 실행 검사기 상태(최근 원판정 · 실측 증거)로 되돌려 판정하고, 사용자판정은 CheckList 에서 다시 반입한다(사용자 판정 결과는 그대로 남는다)
    stat.setdefault('USER_RESET', 0)
    for r in rows:
        if (r.get('tobe_ref') or '') == '수동 사용자판정(CheckList)':
            origs = re.findall(r'원판정:(\w+)', r.get('note') or '')
            r['result'] = origs[-1] if origs else 'NOT_RUN'
            r['evidence'] = re.sub(r'^(\[사용자(판정|의견)[^\]]*\].*?— 실측: )+', '', r.get('evidence') or '', flags=re.S)
            r['tobe_ref'] = ''
            r['note'] = re.sub(r'\s*\|\s*(사용자판정|사용자의견|원판정):[^|]*', '', r.get('note') or '')
            stat['USER_RESET'] += 1
    # 2026-11-19 AI 판정 검토(llm_review.py) 반영 행 되돌리기 — 위 사용자판정과 같은 이유: 지난 실행의 AI 검토 결과로 시작하면 검사기 판정이 다시 계산되지 않는다.
    #   반영 직전 기계 판정은 Doc/verify/<ID>/llm_review_base.json 에 있다(아래 'AI 판정 검토 반입'이 기록). 되돌린 뒤 이번 실행의 기계 판정이 검토 때와 같으면 다시 반영한다
    stat.setdefault('AI_RESET', 0)
    try:
        _ai_base = json.load(open(P('Doc', 'verify', mid, 'llm_review_base.json'), encoding='utf-8'))
    except (OSError, ValueError):
        _ai_base = {}
    for r in rows:
        if (r.get('tobe_ref') or '') == 'AI 검토(근거 확인)':
            b_ = _ai_base.get(r['row_id'])
            if b_:
                r.update({k: v for k, v in b_.items() if k in r})
            else:
                origs = re.findall(r'원판정:([\w가-힣]+)', r.get('note') or '')
                r['result'] = origs[-1] if origs else 'NOT_RUN'; r['evidence'] = re.sub(r'^\[AI 검토\].*?원 판정\([^)]*\): ', '', r.get('evidence') or '', flags=re.S); r['tobe_ref'] = ''
            r['note'] = re.sub(r'\s*\|\s*원판정:[^|]*\(AI 검토\)', '', r.get('note') or '')
            stat['AI_RESET'] += 1
    # 2026-11-20 AI 권장안 적용 행 되돌리기(decide_apply.py · tobe_ref 'AI 권장안'): 위와 같은 이유. 매 실행 기계 판정으로 되돌리고 권장안은 미검증 분류 뒤 decide_apply 가 다시 적용한다
    try:
        import decide_apply as _da
        try:
            _rec_base = json.load(open(P('Doc', 'verify', mid, 'ai_recommend_base.json'), encoding='utf-8'))
        except (OSError, ValueError):
            _rec_base = {}
        stat['REC_RESET'] = _da.reset_rows(rows, _rec_base)
    except ImportError:
        pass

    # E2E 반입
    e2e_ids = set()  # 이번 실행에 E2E 결과가 들어온 행 — 뒤 단계(상속·스윕)가 덮지 않는다(2026-10-26)
    _l1_mis = []  # 2026-11-25 T578: L1 응답시간 문장이 붙었으나 기대가 응답시간이 아닌 결함·확정 행
    e2e_p = P('Doc', 'verify', mid, 'e2e_results.json')
    if os.path.exists(e2e_p):
        import datetime  # noqa: E402
        at = datetime.datetime.fromtimestamp(os.path.getmtime(e2e_p)).strftime('%m-%d %H:%M')  # 어느 실행 결과인지(--skip-e2e 재판정 시 이전 실행값임을 드러냄)
        with open(e2e_p, encoding='utf-8') as f:
            for e in json.load(f):
                r = by_id.get(e['row_id'])
                if r and '스냅샷' in (r.get('target') or '') and not str(e.get('tobe_ref') or '').startswith('E2E @snap'):
                    stat.setdefault('SNAP_GUARD', 0); stat['SNAP_GUARD'] += 1
                    continue  # 2026-11-07 T142: 스냅샷 행은 _snap.spec(@snap) 결과만 반입 — @trace A5/H4 묶음 put 이 덮어 골든 없는 행이 PASS 되던 결함(스펙 put 가드와 이중)
                if r and (r.get('tobe_ref') or '').startswith('수동') and not (str(e.get('evidence') or '').startswith('[재실측') and e.get('result') in ('PASS', 'FAIL')):
                    continue  # 사람·전용 프로브로 확정한 판정이 우선(자동 재실행이 덮어쓰지 않음 — 2026-10-24) · 단 '[재실측' 표식의 확정 결과(검사기 결함 교정 후 재측정)는 실측 전 판정을 대체(2026-10-28 H2 Set_ValidTextColor)
                if r and r.get('result') == 'PASS' and (r.get('tobe_ref') or '').startswith('STATIC mapping_trace') and '이 행을 재현하는 실측 검사가 아직 없음' in str(e.get('evidence') or ''):
                    stat.setdefault('NOTIMPL_STATIC_KEEP', 0); stat['NOTIMPL_STATIC_KEEP'] += 1
                    continue  # 2026-11-17(SCP0104 UC-02): 대조표 단계가 코드 실재로 PASS 를 낸 X-NOTIMPL 행 — W9 '재현 검사 없음' 기본 FAIL 로 덮지 않음
                if r and r.get('result') == 'NA' and (r.get('evidence') or '').startswith('기준표 제외'):
                    continue  # 조회조건 기준표가 제외한 AS-IS 조건(TO-BE 룰 CR-071) — 엔진의 '칸 없음' FAIL 로 덮지 않는다
                if r and not_target(r) and not str(e.get('evidence') or '').startswith('[재실측'):
                    continue  # 2026-10-30: 실행되지 않는 AS-IS 코드(dead)·검사 대상 아님 행 — 이전 실행의 E2E 결과로 덮지 않는다(SCP0041 SCP0040 F4)
                if r:
                    # 2026-10-29(재발 방지 ①): 측정 시점 조건 해시가 현재 원장 조건과 다르면 낡은 판정 — 반입하지 않고 재측정 필요(ERROR)로. 배선 해석·대조표 갱신 뒤 옛 FAIL 이 조치 필요에 남던 구조적 원인
                    cur_h = hashlib.sha1(str(r.get('condition') or '').encode('utf-8')).hexdigest()[:8]
                    if e.get('cond') and e.get('cond') != cur_h and e.get('result') in ('PASS', 'FAIL', 'NA'):
                        r['result'] = 'ERROR'; r['evidence'] = (f"[재측정 필요] 검사 조건이 바뀐 뒤 아직 재실행되지 않음(측정 시점 조건 {e.get('cond')} ≠ 현재 {cur_h}) — 이전 판정 {e['result']} 보류: " + str(e.get('evidence') or '')[:400])[:1500]
                        r['tobe_ref'] = f"{e.get('tobe_ref', 'E2E')} @{at} (조건 변경)"; stat.setdefault('E2E_STALE', 0); stat['E2E_STALE'] += 1; e2e_ids.add(r['row_id']); continue
                    # 2026-11-25 T578(SCP0005 L1 V-dac80ff3 DM-206 '조회조건 타이핑 시 그리드 재렌더/깜박임 0'): _trace.spec.ts:2333 이 규칙 L1 의 DEFECT·CONFIRMED 행 전부에
                    #   '조회(Division ALL) 응답 Nms' 한 문장을 붙여, 기대가 응답시간이 아닌 행(깜박임)이 조회 63초로 FAIL 이 됐다(같은 규칙 ID 증거 복사 · T11·T32 계열).
                    #   기대·대상에 응답시간 낱말이 없으면 반입하지 않고, 아래에서 같은 검사의 실측 행을 찾아 잇거나 자기 사유의 ERROR 로 둔다
                    if r.get('rule_id') == 'L1' and r.get('source') in ('DEFECT', 'CONFIRMED', 'GENERAL') and re.match(r'^조회\(Division ALL\) 응답 \d+ms', str(e.get('evidence') or '')) \
                            and not re.search(r'응답|시간|지연|속도|성능|초\s*이내|\d\s*ms|timeout', f"{r.get('target', '')} {r.get('expected', '')}", re.I):
                        _l1_mis.append((r, str(e.get('evidence') or ''), f"{e.get('tobe_ref', 'E2E')} @{at}")); continue
                    r['result'], r['evidence'], r['tobe_ref'] = e['result'], e['evidence'], f"{e.get('tobe_ref', 'E2E')} @{at}"
                    stat['E2E'] += 1; e2e_ids.add(r['row_id'])
                    if isinstance(e.get('mctx'), dict): r['_mctx'] = e['mctx']
                    # W8-A 3-증거 기록(플랜 1-3): 스펙·반입기가 준 기대원천·증거 경로 우선, 전제 = 측정 맥락(mctx)+조건 해시+측정 시각(+스펙 precond) · 이전 실행 값은 비운다(재판정마다 다시 파생)
                    r['expect_src'] = ''; r['evidence_ref'] = ''
                    if e.get('expect_src'): r['expect_src'] = str(e['expect_src'])[:200]
                    if e.get('evidence_ref'): r['evidence_ref'] = str(e['evidence_ref'])[:300]
                    _pc = {'mctx': e.get('mctx'), 'cond': e.get('cond'), 'at': at}
                    if isinstance(e.get('precond'), dict): _pc.update(e['precond'])
                    r['precond'] = json.dumps(_pc, ensure_ascii=False)[:600]

    # 2026-11-25 T578: 응답시간 문장을 받지 않은 L1 결함·확정 행 — 기대 문장의 검사 주제가 같은 실측 행(결함·확정·일반화 원장 아님 · 이번 E2E 반입)을 잇는다. 없으면 ERROR(자기 사유)
    _SUBJ = [('조회조건 입력 중 그리드 재렌더·깜박임', r'(입력|타이핑|typing).{0,12}(재렌더|깜박|깜빡|re-?render|flicker)|(재렌더|깜박|깜빡|flicker).{0,24}(입력|타이핑|typing)')]
    for r, _ev0, _ref0 in _l1_mis:
        _txt = f"{r.get('target', '')} {r.get('condition', '')} {r.get('expected', '')}"
        _sub = next(((n_, rx_) for n_, rx_ in _SUBJ if re.search(rx_, _txt, re.I)), None)
        _src = [j for j in rows if _sub and j is not r and j.get('source') not in ('DEFECT', 'CONFIRMED', 'GENERAL', 'TRACE') and j['row_id'] in e2e_ids
                and j.get('result') in ('PASS', 'FAIL') and re.search(_sub[1], f"{j.get('target', '')} {j.get('expected', '')}", re.I)]
        if _src:
            j = sorted(_src, key=lambda x: 0 if x['result'] == 'FAIL' else 1)[0]
            r['result'] = j['result']
            r['evidence'] = (f"[같은 검사 실측] 기대 '{(r.get('expected') or '')[:60]}' = '{_sub[0]}' 검사 — [{j['row_id']}] {j['target'][:60]}: {j['result']} — {(j.get('evidence') or '')[:300]}"
                             f" · L1 조회 응답시간 문장('{_ev0[:50]}')은 이 행 검사가 아니라 반입 안 함(T578)")[:1500]
            r['tobe_ref'] = f"상속(같은 검사 실측 {j['row_id']})"
        else:
            r['result'] = 'ERROR'
            r['evidence'] = (f"[미검증] 기대 '{(r.get('expected') or '')[:80]}' 는 응답시간 검사가 아님 — 이 행 검사{(' (' + _sub[0] + ')') if _sub else ''}를 실행한 결과 없음 · "
                             f"_trace.spec L1 묶음이 붙인 조회 응답시간 문장('{_ev0[:60]}')은 반입 안 함(T578)")[:1500]
            r['tobe_ref'] = _ref0 + ' (대상 불일치)'
        stat.setdefault('L1_SUBJECT', 0); stat['L1_SUBJECT'] += 1; e2e_ids.add(r['row_id'])

    # ── P1 측정 전제 게이트(2026-11-06 근본 보완 — 사용자: '오류 아닌데 오류로 판정'): FAIL 은 측정이 성공했을 때만 쓴다.
    #   E2E 결과 행의 측정 맥락(mctx: 그 테스트의 call-proc 수·조회 최대 행·필수 자동 채움 수)과 증거 문구를 함께 보고,
    #   (1) 조회가 한 번도 행을 받지 못한 상태(rows<=0)에서 '없음·0개·못 찾음·읽지 못함' 류 증거로 적힌 FAIL, (2) 그리드 컬럼 검사(COLUMN)인데 서버 호출이 0건인 FAIL
    #   은 화면 결함이 아니라 측정 실패 → ERROR '[측정 전제 미충족]'. 사용자 판정 행·재실측 행은 건드리지 않는다. 개별 검사기가 빠뜨린 ERROR 처리의 공통 백스톱.
    stat.setdefault('PRECOND_ERROR', 0)
    RX_NOMEAS = re.compile(r'후보 0|후보를 읽지|읽지 못|못 찾|찾지 못|판정 가능한 [^·]{0,20}없음|편집 가능 셀 없음|옵션 없음|없음\(표시 자체|헤더 1행|병합 0개|대상 없음|0개\)|\b0건 \(|측정 경로')
    for r in rows:
        mc = r.get('_mctx')
        if not mc or r['result'] != 'FAIL' or r['row_id'] not in e2e_ids: continue
        ev = r.get('evidence') or ''
        if ev.startswith('[사용자판정]') or ev.startswith('[재실측') or (r.get('tobe_ref') or '').startswith('수동'): continue
        rows_n = int(mc.get('rows') if mc.get('rows') is not None else -1); calls_n = int(mc.get('calls') or 0)
        why = ''
        if rows_n <= 0 and RX_NOMEAS.search(ev): why = f'조회 응답 행 {rows_n if rows_n >= 0 else "없음"}·호출 {calls_n}건 상태에서 대상 없음 류 증거'
        elif r['source'] == 'COLUMN' and calls_n == 0: why = '그리드 컬럼 검사인데 서버 호출 0건(조회 전)'
        if not why: continue
        r['note'] = ((r.get('note') or '') + f" | 원판정:FAIL(P1 게이트)")[:600]
        r['result'] = 'ERROR'; r['evidence'] = (f"[측정 전제 미충족] {why} — 측정 실패로 분류(P1 게이트) · 원 실측: {ev[:600]}")[:1500]
        stat['PRECOND_ERROR'] += 1

    # T559(2026-11-25 SCP0005 H11 1행): 저장 중 로딩 0회 FAIL 은 AS-IS 저장 경로에 진행 창이 있을 때만 차이다.
    #   AS-IS 저장 경로(flow.csv)의 메서드에 ProgressForm·ShowProgress·ExecuteAsync 문장이 0건이면 AS-IS 도 저장 중 진행 표시가 없다 → PASS(AS-IS 와 같음).
    #   경로 사실이 없거나(None) 진행 문장이 1건이라도 있으면 종전 판정 유지
    stat.setdefault('H11_ASIS_NOPROG', 0)
    try:
        _sp = None
        for r in rows:
            if r['rule_id'] != 'H11' or r['source'] != 'RULE_SCREEN' or r['result'] != 'FAIL' or r['row_id'] not in e2e_ids or not re.search(r'저장 중 로딩$', r.get('target') or ''):
                continue
            ev = r.get('evidence') or ''
            if not re.search(r'저장 요청 [\d.]+초 지연 동안 로딩 표시 0회', ev):
                continue
            if _sp is None:
                _sp = asis_save_progress(XP('screens', asis_id))
            if _sp[0] is not False:
                continue
            r['result'] = 'PASS'
            r['evidence'] = (f"AS-IS 저장 경로({_sp[1]}) 진행 창·비동기 진행 문장 0건(Doc/asisfacts/screens/{asis_id}/actions.csv · flow.csv) — TO-BE 저장 중 로딩 0회 = AS-IS 와 같음 · 실측: {ev[:600]}")[:1500]
            r['expect_src'] = f'ASIS:flow.csv 저장 경로 {_sp[1]}'[:200] if 'expect_src' in r else r.get('expect_src', '')
            stat['H11_ASIS_NOPROG'] += 1
    except Exception as _e:
        print(f'[judge] H11 AS-IS 저장 진행 창 판별 실패: {_e}')

    # ── P3 시험 검사 게이트(2026-11-06 근본 보완): 새로 만든·오늘 허위 FAIL 을 낸 검사(tools/Harness/rules/check_maturity.csv status=trial)는
    #   사용자가 서로 다른 화면 2개 이상에서 FAIL 을 확인하기 전까지 FAIL 을 '판정필요' 로만 낸다(FAIL 승격 게이트). confirmed 로 바꾸면 종전대로.
    #   사용자 직접 판정(_user_verdicts_direct.csv)은 뒤 단계에서 이 결과를 덮으므로 사용자가 FAIL 로 확정한 행은 FAIL 로 남는다.
    stat.setdefault('TRIAL', 0)
    _cm = [x for x in read_csv(P('tools', 'Harness', 'rules', 'check_maturity.csv')) if (x.get('status') or '').strip().lower() == 'trial']
    def _cm_hit(r):
        for x in _cm:
            if r['rule_id'] not in [t.strip() for t in (x.get('rule_ids') or '').split(';') if t.strip()]: continue
            sf = [t.strip() for t in (x.get('source_filter') or 'ALL').split('|')]
            if 'ALL' not in sf and r['source'] not in sf: continue
            try:
                if x.get('target_re') and not re.search(x['target_re'], r.get('target') or ''): continue
                if x.get('evidence_re') and not re.search(x['evidence_re'], r.get('evidence') or ''): continue
            except re.error:
                continue
            return x
        return None
    for r in rows:
        if r['result'] != 'FAIL' or r['row_id'] not in e2e_ids: continue
        ev = r.get('evidence') or ''
        if ev.startswith('[사용자판정]') or ev.startswith('[재실측') or (r.get('tobe_ref') or '').startswith('수동'): continue
        x = _cm_hit(r)
        if not x: continue
        r['note'] = ((r.get('note') or '') + f" | 원판정:FAIL(시험 검사 {x['check_id']})")[:600]
        r['result'] = '판정필요'
        r['evidence'] = (f"[시험 검사 {x['check_id']} — FAIL 승격 전(화면 2개 이상 사용자 확인 뒤 check_maturity.csv status=confirmed)] {x.get('note') or ''} · 실측: {ev[:700]}")[:1500]
        stat['TRIAL'] += 1

    # ── P5 유사 사용자 판정(2026-11-06 근본 보완): 다른 화면에서 사용자가 '오류 아님(PASS/NA/판정필요)' 으로 판정한 행과 같은 규칙·같은 대상(화면 ID 뗀 이름) 또는
    #   같은 증거 핵심을 가진 이 화면 FAIL 에 표식을 붙인다 — 조치 목록에 '전 화면 제외 여부 결정 요청' 으로 보이게(오늘 CN·필터 유지처럼 수동으로 찾던 일을 자동화).
    stat.setdefault('SIMILAR_VERDICT', 0)
    try:
        _nz = lambda t: re.sub(r'[^a-z0-9가-힣]', '', str(t or '').lower())
        _tcore = lambda t: _nz(re.sub(r'^[A-Z]{2,3}\d{4}(_\d+)?\s*', '', str(t or '')))
        _ecore = lambda e: _nz(re.sub(r'^(\[[^\]]*\]\s*)+', '', re.sub(r'^\[사용자판정\].*?— 실측: ', '', str(e or ''), flags=re.S))[:60])
        _uv = [d for d in read_csv(P('Doc', 'verify', '_user_verdicts_direct.csv')) if (d.get('menu_id') or '').upper() != mid and (d.get('verdict') or '').strip().upper() in ('PASS', 'NA', 'SKIP', '판정필요')]
        _led_cache = {}
        _pat = {}
        for d in _uv:
            om = (d.get('menu_id') or '').upper()
            if om not in _led_cache:
                lp2 = P('Doc', 'verify', om, 'verify_ledger.csv'); _led_cache[om] = {x['row_id']: x for x in read_csv(lp2)} if os.path.exists(lp2) else {}
            x = _led_cache[om].get((d.get('row_id') or '').strip())
            if not x: continue
            tag = f"{om} {d.get('row_id')} {d.get('verdict')}({(d.get('opinion') or '')[:50]})"
            _pat.setdefault((x['rule_id'], 't', _tcore(x.get('target'))), tag)
            ec = _ecore(x.get('evidence'))
            if len(ec) >= 20: _pat.setdefault((x['rule_id'], 'e', ec), tag)
        if _pat:
            _mine = {(d.get('row_id') or '').strip() for d in read_csv(P('Doc', 'verify', '_user_verdicts_direct.csv')) if (d.get('menu_id') or '').upper() == mid}
            for r in rows:
                if r['result'] not in ('FAIL', '판정필요') or r['row_id'] in _mine or (r.get('evidence') or '').startswith('[사용자판정]'): continue  # 시험 검사로 판정필요가 된 행도 대상
                tag = _pat.get((r['rule_id'], 't', _tcore(r.get('target')))) or _pat.get((r['rule_id'], 'e', _ecore(r.get('evidence'))))
                if not tag: continue
                r['note'] = ((r.get('note') or '') + f" | 유사 사용자 판정: {tag}")[:600]; stat['SIMILAR_VERDICT'] += 1
    except Exception as _ex:
        print(f'[WARN] 유사 사용자 판정 대조 실패: {_ex}')

    # ── 검증엔진 미기동(2026-10-29): Playwright 테스트가 측정 전에 죽으면(로그인 401 — BE 커넥션 풀 고갈 · 테스트 타임아웃 · 픽스처 오류) 그 테스트가 맡은 행은 결과를 받지 못해
    #   NOT_RUN 으로 남고 뒤 단계에서 NA('검사기 있음 — 실행 필요')로 가라앉는다. 이는 화면 판정이 아니라 도구 실패 → ERROR '[검증엔진 미기동]' + 테스트명·오류 머리(미검증 시트).
    #   실측: 21:18 5화면 동시 CheckList 중 SCP0020·SCP0096·SCP0111 의 @trace 1개씩이 21:23~25 로그인 실패(풀 고갈 60초 대기 → 401 -9998) → C1·C4·G6 행이 조용히 NA.
    stat.setdefault('ENGINE_FAIL_ERROR', 0)
    # 2026-12-02 T815(SSP0005 V-f140bab1): 앞 실행의 시험 실패로 미검증이 된 행은 그 시험이 나중에 통과했으면 미실행으로 되돌려 아래 단계(스모크 요약 등)가 다시 판정한다
    stat.setdefault('ENGINE_FAIL_CLEARED', 0)
    _tt = {}
    try:
        with open(P('Doc', 'verify', mid, '_test_timing.jsonl'), encoding='utf-8', errors='replace') as f:
            for ln_ in f:
                try:
                    x_ = json.loads(ln_)
                except ValueError:
                    continue
                if x_.get('title'): _tt[x_['title']] = x_.get('status')   # 마지막 실행 상태
    except OSError:
        pass
    _e2e_ids0 = set()
    try:
        with open(P('Doc', 'verify', mid, 'e2e_results.json'), encoding='utf-8') as f:
            _e2e_ids0 = {e.get('row_id') for e in json.load(f)}
    except (OSError, ValueError):
        pass
    for r in rows:
        m_ = re.match(r"\[검증엔진 미기동\] 검증엔진 테스트 '(.+?)' 이 측정 전에 실패", r.get('evidence') or '')
        if m_ and r['result'] == 'ERROR' and r['row_id'] not in _e2e_ids0 and _tt.get(m_.group(1)) == 'passed':
            r['result'] = 'NOT_RUN'; r['evidence'] = ''; r['tobe_ref'] = ''; stat['ENGINE_FAIL_CLEARED'] += 1
    failed_tests = []
    pw_p = P('Doc', 'verify', mid, 'e2e', 'results.json')
    if os.path.exists(pw_p) and os.path.exists(e2e_p) and os.path.getmtime(pw_p) >= os.path.getmtime(e2e_p) - 3600:
        try:
            import datetime as _dt
            at_pw = _dt.datetime.fromtimestamp(os.path.getmtime(pw_p)).strftime('%m-%d %H:%M')
            with open(pw_p, encoding='utf-8') as f:
                pw = json.load(f)

            def _walk(s, file_):
                file_ = s.get('file') or file_
                for sp in s.get('specs', []):
                    for t in sp.get('tests', []):
                        rs = t.get('results') or []
                        if rs and all(x.get('status') in ('failed', 'timedOut', 'interrupted') for x in rs):
                            err = ((rs[-1].get('error') or {}).get('message') or rs[-1].get('status') or '')
                            failed_tests.append({'title': sp.get('title') or '', 'file': file_ or '', 'at': at_pw, 'err': re.sub(r'\x1b\[[0-9;]*m|\s+', ' ', err).strip()[:160]})
                for c in s.get('suites', []):
                    _walk(c, file_)
            for s in pw.get('suites', []):
                _walk(s, '')
        except Exception as ex:
            print(f'[WARN] Playwright 결과(results.json) 읽기 실패 — 검증엔진 미기동 귀속 생략: {ex}')
    # 2026-12-02 T815(SSP0005 H7 V-f140bab1): 이 결과 파일 뒤에 같은 시험이 다시 돌아 통과했으면(_test_timing.jsonl, 행 단위 재측정) 앞 실행의 실패를 쓰지 않는다
    tt_p = P('Doc', 'verify', mid, '_test_timing.jsonl')
    if failed_tests and os.path.exists(tt_p):
        try:
            import datetime as _dt2
            _since = _dt2.datetime.utcfromtimestamp(os.path.getmtime(pw_p)).strftime('%Y-%m-%dT%H:%M:%S')
            _last = {}
            with open(tt_p, encoding='utf-8', errors='replace') as f:
                for ln_ in f:
                    try:
                        x_ = json.loads(ln_)
                    except ValueError:
                        continue
                    if (x_.get('at') or '') > _since and x_.get('title'):
                        _last[(os.path.basename(x_.get('file') or ''), x_['title'])] = x_.get('status')
            failed_tests = [t for t in failed_tests if _last.get((os.path.basename(t['file']), t['title'])) != 'passed']
        except Exception as ex:
            print(f'[WARN] _test_timing.jsonl 읽기 실패 — 앞 실행의 실패 기록 사용: {ex}')
    # ── 검증엔진 무판정(2026-10-30 SCP0111: 25 테스트 전부 passed 인데 C4·F1·G3·K4 판정 0 — Playwright 통과 ≠ 판정 생성): passed 테스트가 맡은 규칙에
    #   e2e 결과가 하나도 없고 원장에 그 규칙의 미실행 행이 있으면 '프로브가 대상을 찾지 못함' = 검사기 결함 → ERROR(미검증 시트 · W4/W5). NA 로 가라앉히지 않는다(T13)
    stat.setdefault('ENGINE_NOJUDGE', 0)
    # 2026-11-06 T61(SCP0127·SCP0131): 테스트 제목의 규칙 코드만으로 담당 행을 정하면 RULE_SCREEN 전용 테스트('실적 구간 색(H2)' — 대상 문서 행이 없으면 즉시 return·passed)가
    #   COLUMN H2 행 15·13개를 '무판정' ERROR 로 가져갔다. 실제 담당 = 그리드 컬럼 프로브(제목에 H2 없음 · 그 테스트는 실패). 스펙 본문의 pick 필터가 고르는
    #   source·rule_id 로 담당을 정한다: 본문에 source 비교가 있으면 그 source 행만 · 실패 귀속은 제목 규칙 ∪ 본문 rule_id 비교.
    own = test_ownership([P('Doc', 'e2e', 'specs', '_verify.spec.ts'), P('Doc', 'e2e', 'specs', '_trace.spec.ts')])
    passed_tests = []
    if os.path.exists(pw_p) and os.path.exists(e2e_p) and os.path.getmtime(pw_p) >= os.path.getmtime(e2e_p) - 3600:
        try:
            with open(pw_p, encoding='utf-8') as f:
                pw2 = json.load(f)

            def _walk2(s, file_):
                file_ = s.get('file') or file_
                for sp in s.get('specs', []):
                    for t in sp.get('tests', []):
                        rs = t.get('results') or []
                        if rs and rs[-1].get('status') == 'passed':
                            passed_tests.append({'title': sp.get('title') or '', 'file': file_ or ''})
                for c in s.get('suites', []):
                    _walk2(c, file_)
            for s in pw2.get('suites', []):
                _walk2(s, '')
        except Exception:
            pass
    if passed_tests and os.path.exists(e2e_p):
        with open(e2e_p, encoding='utf-8') as f:
            e2e_rules = {by_id[e['row_id']]['rule_id'] for e in json.load(f) if e.get('row_id') in by_id}
        for pt in passed_tests:
            rules = set(re.findall(r'(?<![A-Za-z0-9])([A-Z]\d{1,2}|X-[A-Z]+)(?![A-Za-z0-9])', pt['title']))
            runner = 'trace' if '_trace' in pt['file'] else 'verify'
            srcs = own_of(own, runner, pt['title']).get('sources') or set()  # T61: 비어 있으면 종전대로(제목 규칙만)
            # T556(2026-11-25 SCP0005 A4 1행): '재조회 하위 시트 초기화(A4)' 는 target / 재조회 하위 시트 초기화$/ 행만 고르는데(_verify.spec.ts:3080),
            #   제목 규칙 A4 로 담당을 정해 다른 테스트(_trace W4d)가 맡는 'SCP0005 화면' A4 행을 무판정 ERROR 로 가져갔다.
            #   본문 rule_id 비교에 없는(제목에서만 온) 규칙은 본문 target 정규식에 맞는 행만 담당으로 본다
            _o = own_of(own, runner, pt['title']); _tres = []
            for _rx in _o.get('target_res') or []:
                try:
                    _tres.append(re.compile(_rx))
                except re.error:
                    pass
            for rid in rules - e2e_rules:
                for r in rows:
                    if r['row_id'] in e2e_ids or r['rule_id'] != rid or r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL') or r['result'] not in ('NOT_RUN', '') or not_target(r):
                        continue
                    if srcs and r['source'] not in srcs:
                        continue  # T61: 이 테스트가 고르지 않는 출처의 행
                    if _tres and rid not in (_o.get('rules') or set()) and not any(_t.search(r.get('target') or '') for _t in _tres):
                        continue  # T556: 이 테스트가 target 으로 고르지 않는 행
                    if r.get('applicable') == 'N':
                        continue  # 2026-11-25 T531(SCP0028 V-b685dddf K2): 적용성 N(원문 근거 applicable_why)은 아래 적용성 단계가 NA 로 둔다 — 여기서 ERROR 로 바꾸면 그 단계(NOT_RUN 만 처리)가 건너뛰어 '무판정' 으로 남았다
                    if (r['source'] == 'TRACE') != (runner == 'trace'):
                        continue
                    r['result'] = 'ERROR'
                    r['evidence'] = (f"[검증엔진 무판정] 검증엔진 테스트 '{pt['title']}' 은 passed 인데 규칙 {rid} 판정이 0건 — 프로브가 이 대상을 찾지 못하거나 측정 경로 없이 끝남(검사기 결함: 대상 탐색·경로 확인)")[:1500]
                    r['tobe_ref'] = f"검증엔진(@{runner}) 무판정 @{at_pw if 'at_pw' in dir() else ''}"; stat['ENGINE_NOJUDGE'] += 1
    for ft in failed_tests:
        rules = set(re.findall(r'(?<![A-Za-z0-9])([A-Z]\d{1,2}|X-[A-Z]+)(?![A-Za-z0-9])', ft['title']))
        runner = 'trace' if '_trace' in ft['file'] else 'verify'
        o = own_of(own, runner, ft['title']); srcs = o.get('sources') or set()
        rules |= o.get('rules') or set()  # T61: 제목에 없는 담당 규칙(그리드 컬럼 프로브의 H2·H5·D5…)
        if not rules:
            continue
        for r in rows:
            if r['row_id'] in e2e_ids or r['rule_id'] not in rules or r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL') or r['result'] not in ('NOT_RUN', ''):
                continue
            if srcs and r['source'] not in srcs:
                continue
            if (r['source'] == 'TRACE') != (runner == 'trace'):
                continue  # TRACE 행 = @trace 엔진, 원장 행 = @verify 엔진이 측정한다
            r['result'] = 'ERROR'
            r['evidence'] = (f"[검증엔진 미기동] 검증엔진 테스트 '{ft['title']}' 이 측정 전에 실패해 이 행은 실행되지 않음 — {ft['err']} → 서버 상태(BE 커넥션 풀·CPU·동시 실행 수) 확인 후 재실행")[:1500]
            r['tobe_ref'] = f"검증엔진(@{runner}) 미기동 @{ft['at']}"
            stat['ENGINE_FAIL_ERROR'] += 1
    if failed_tests:
        print(f"[INFO] 측정 전 실패한 검증엔진 테스트 {len(failed_tests)}개 → 담당 미실행 행 {stat['ENGINE_FAIL_ERROR']}건 ERROR(검증엔진 미기동): " + ' | '.join(f"{t['title'][:50]}: {t['err'][:60]}" for t in failed_tests[:4]))

    # ── 차단(BLOCKER, 2026-10-29): 앱 계정(SCMP_APP) 시노님·권한 누락 → 화면 조회·콤보 ORA-00942 → 검증엔진 테스트 중단(SCP0020 17/22 · SCP0111 18/22)
    #   원인 1건은 RULE_SCREEN DB-SYN FAIL(조치 필요 1번) · 그 때문에 못 돈 행은 FAIL/NA 가 아니라 ERROR(차단 미실행) · 오류 증거(ORA-00942·HTTP 500·후보 없음)로 난 FAIL 은 ERROR(차단 영향)
    stat.setdefault('BLOCKER', 0)
    syn_rows = [x for x in read_csv(P('Doc', 'verify', mid, 'syn_check.csv')) if x.get('kind') != 'NOTE']
    syn_bad = [x for x in syn_rows if (x.get('verdict') or 'OK') != 'OK']
    pw_fail = []
    try:
        def _walk(s):
            for sp in s.get('specs', []):
                for t in sp.get('tests', []):
                    for rr in t.get('results', []):
                        if rr.get('status') not in ('passed', 'skipped'):
                            pw_fail.append((sp.get('title', ''), ((rr.get('error') or {}).get('message') or '')))
            for c in s.get('suites', []):
                _walk(c)
        pj = P('Doc', 'verify', mid, 'e2e', 'results.json')
        if os.path.exists(pj):
            for s in json.load(open(pj, encoding='utf-8')).get('suites', []):
                _walk(s)
    except Exception:
        pw_fail = []
    db_aborts = [(t, m) for t, m in pw_fail if 'BE DB 오류' in m]
    # 부분 차단(2026-10-29): 콤보·룩업 API 오류는 fixture 가 중단하지 않고 e2e/dberr_partial.json 에 기록 — 콤보 의존 검사만 차단 영향
    soft_hits = []
    try:
        pp = P('Doc', 'verify', mid, 'e2e', 'dberr_partial.json')
        if os.path.exists(pp) and os.path.getmtime(pp) >= os.path.getmtime(e2e_p) - 3 * 3600 if os.path.exists(e2e_p) else os.path.exists(pp):
            soft_hits = json.load(open(pp, encoding='utf-8'))
    except Exception:
        soft_hits = []
    syn_hard = [x for x in syn_bad if x.get('kind') in ('PROC', 'META')]
    syn_soft = [x for x in syn_bad if x.get('kind') not in ('PROC', 'META')]
    soft_objs = sorted({o for h in soft_hits for o in (h.get('objects') or [])} | {x['name'] for x in syn_soft})
    objs = sorted({x.get('name', '') for x in syn_bad if x.get('name')} | {o for _, m in db_aborts for o in re.findall(r'"SCMP_APP"\."([A-Z0-9_$#]+)"', m)} | set(soft_objs))
    blocked = bool(syn_hard) or bool(db_aborts)          # 전면 차단 — 미실행 행 = ERROR
    partial = (bool(syn_soft) or bool(soft_hits)) and not blocked  # 부분 차단 — DB-SYN 행 FAIL(조치 필요 1번) · 오류 증거 행만 ERROR
    blk_id = ''
    # 시노님 자동 보완 이력(2026-10-29 사용자 지시) — 이 화면에 대해 오늘 보완한 객체는 '누락 → 자동 추가' 로 DB-SYN 행에 남긴다(오류가 났던 사실과 조치가 CheckList 에 보이게)
    syn_hist = [h for h in read_csv(P('Doc', 'verify', '_synonym_history.csv')) if h.get('menu_id') == mid]
    syn_fixed = [h for h in syn_hist if h.get('action') == 'APPLY' and '적용' in (h.get('result') or '')]
    syn_pending = [h for h in syn_hist if 'PRIV_MISSING' in (h.get('verdict_after') or '') or 'DBA 실행 필요' in (h.get('result') or '')]
    hist_note = ''
    if syn_fixed:
        hist_note = ' · 시노님 자동 보완 ' + ', '.join(f"{h['object']}→{h['target']}({h['ts'][5:16]} · {h['error_evidence'][:60]})" for h in syn_fixed[-4:]) + ' — 이력 Doc/verify/_synonym_history.csv'
    for r in rows:
        if r['source'] == 'RULE_SCREEN' and r['rule_id'] == 'DB-SYN':
            blk_id = r['row_id']
            if partial:
                KINDLBL = {'SYN_MISSING': '시노님 없음', 'PRIV_MISSING': '권한 없음', 'TARGET_MISSING': 'DB 객체 없음', 'INVALID': 'DB 객체 컴파일 오류', 'META_MISSING': '메타 없음'}
                src_ = ' · '.join(f"{x['name']}({KINDLBL.get(x['verdict'], x['verdict'])}: {(x.get('path') or '')[:80]})" for x in syn_soft[:6])
                hit_ = ' · '.join(f"{h.get('test', '')[:24]}: {', '.join(h.get('urls') or [])[:60]} {', '.join(h.get('codes') or [])}" for h in soft_hits[:4])
                r['result'] = 'FAIL'
                r['evidence'] = (f"[부분 차단] 콤보 SQL 객체 {len(soft_objs)}건(시노님·권한 오류 — 메인 조회는 DEFINER 패키지로 정상): {', '.join(soft_objs)} — 정적 검사 {len(syn_soft)}건 {src_}"
                                 + (f" · 실행 중 콤보/룩업 API 오류 {len(soft_hits)}회({hit_})" if soft_hits else '')
                                 + " → 이 콤보에 의존하는 조회조건·셀 콤보 검사(B1~B4·G1·G2·C1·C4·D5)는 '차단 영향' 으로 미검증, 나머지 검사는 정상 판정 · 조치: 시노님은 syn_fix 자동 추가(이력 Doc/verify/_synonym_history.csv) · 권한/객체는 등록·GRANT 뒤 **CheckList 재작성 요청**")[:1500]
                r['tobe_ref'] = 'STATIC syn_check.py + E2E fixture dberr-soft'; r['fix_layer'] = 'DB_OBJECT'; r['fix_class'] = 'SYNONYM'
                stat['BLOCKER'] += 1
                continue
            if blocked:
                KINDLBL = {'SYN_MISSING': '시노님 없음', 'PRIV_MISSING': '권한 없음', 'TARGET_MISSING': 'DB 객체 없음', 'INVALID': 'DB 객체 컴파일 오류', 'META_MISSING': '메타 없음'}
                fix = ' · '.join(f"{x['name']}({KINDLBL.get(x['verdict'], x['verdict'])}: {(x.get('path') or '')[:90]})" for x in syn_bad[:6])
                kinds_ = __import__('collections').Counter(KINDLBL.get(x['verdict'], x['verdict']) for x in syn_bad)
                for _, m_ in db_aborts:
                    for k_, lbl_ in (('시노님·권한 누락', '시노님·권한 없음(실행 중 ORA)'), ('DB 객체 오류', 'DB 객체 오류(실행 중)'), ('메타(PROC_M/API_M) 오류', '메타 오류(실행 중)')):
                        if k_ in m_: kinds_[lbl_] += 1
                kind_txt = ' · '.join(f"{k} {v}" for k, v in kinds_.items()) or 'ORA 오류'
                r['result'] = 'FAIL'
                r['evidence'] = (f"[차단] DB 객체·메타·시노님 오류 {max(len(objs), len(syn_bad))}건({kind_txt}): {', '.join(objs) or ', '.join(x['name'] for x in syn_bad[:6])} — 정적 검사 {len(syn_bad)}건 {fix}"
                                 + (f" · 검증엔진 테스트 {len(db_aborts)}개가 ORA-00942 로 중단({', '.join(t[:18] for t, _ in db_aborts[:4])}…)" if db_aborts else '')
                                 + f" → 조치(DB/메타): 시노님은 syn_fix 자동 추가(이력 Doc/verify/_synonym_history.csv) · 권한/객체/메타는 적힌 대상을 등록·컴파일·GRANT 한 뒤 **CheckList 재작성 요청**(이 CheckList 의 미검증 항목은 재실행해야 판정됨)")[:1500]
                r['tobe_ref'] = 'STATIC syn_check.py + E2E fixture dberr'; r['fix_layer'] = 'DB_OBJECT'; r['fix_class'] = 'SYNONYM'
            else:
                r['result'] = 'PASS'; r['evidence'] = (f"시노님검사 {len(syn_rows)}건 전부 OK · 검증엔진 테스트의 DB 오류 중단 0" + hist_note)[:1500]; r['tobe_ref'] = 'STATIC syn_check.py + E2E fixture dberr'
            if blocked and syn_pending:
                r['evidence'] = (r['evidence'] + ' · 남은 조치(DBA): ' + ' / '.join(sorted({re.sub(r'.*DBA 실행 필요: ', '', h.get('result') or '')[:120] for h in syn_pending})) + hist_note)[:1500]
            stat['BLOCKER'] += 1
    if blocked or partial:
        try:  # 제안 SQL(미적용 — 정합검증 단계는 보완 금지(2026-10-28 지시) · 보완실행 단계에서 검토 후 적용)
            pd = P('Doc', 'verify', mid, 'repair_proposals'); os.makedirs(pd, exist_ok=True)
            lines = [f"-- {mid} 앱 계정(SCMP_APP) 시노님 미적용 제안 — 정합검증(CheckList)이 발견한 차단 원인. 적용은 보완실행 단계에서(검토 후).",
                     f"-- 생성 {__import__('datetime').datetime.now():%Y-%m-%d %H:%M} · 근거 Doc/verify/{mid}/syn_check.csv", '']
            for x in syn_bad:
                m_ = re.search(r'→\s*([A-Z0-9_$#]+)\.([A-Z0-9_$#]+)', x.get('path') or '')
                if x.get('verdict') == 'SYN_MISSING' and m_:
                    lines += [f"-- {x['name']} ({x['source']}): {x['path']}", f"CREATE OR REPLACE SYNONYM SCMP_APP.{x['name']} FOR {m_.group(1)}.{m_.group(2)};",
                              f"-- SELECT 권한이 없으면: GRANT SELECT ON {m_.group(1)}.{m_.group(2)} TO SCMP_APP;  (DBA_TAB_PRIVS 확인 후)", '']
                else:
                    lines += [f"-- {x['name']} ({x['source']}): {x['verdict']} — {x.get('path') or ''}  ※ 대상 객체를 확인해 수동 작성", '']
            open(os.path.join(pd, f'{mid}_SYNONYM_미적용제안.sql'), 'w', encoding='utf-8').write('\n'.join(lines))
        except Exception:
            pass
        RX_BLK = re.compile(r'ORA-00942|ORA-00904|ORA-01031|ORA-04043|ORA-04063|ORA-04068|ORA-06508|PLS-00201|PLS-00306|PLS-00302|BE DB 오류|HTTP 500|5xx [1-9]|호출 오류|서버 오류|Sql Error|후보 없음|후보 (0|1)\)|선택할 옵션 없음|조회 결과 0행|기본\(ALL\) 조회 0행|그리드 컬럼 0|titleset')
        why_ = f"DB 객체 접근 오류(ORA-00942 {', '.join(objs[:3])})" + (f"로 검증엔진 테스트 {len(db_aborts)}개 중단" if db_aborts else ' — 정적 시노님검사에서 발견돼 E2E 생략')
        for r in rows:
            if r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL') or (r['source'] == 'RULE_SCREEN' and r['rule_id'] == 'DB-SYN'):
                continue
            ev = r.get('evidence') or ''
            stale_e2e = (r.get('tobe_ref') or '').startswith('E2E') and r['row_id'] not in e2e_ids  # 이전 실행(차단된 실행)의 E2E 결과가 원장 prev-merge 로 남은 행
            if blocked and (r['result'] == 'NOT_RUN' or stale_e2e) and 'E2E' in (r.get('method') or ''):
                r['result'] = 'ERROR'; r['evidence'] = f"[차단 미실행] {why_} — 이 항목 미실행 · [{blk_id}] 해소 후 재실행"; r['tobe_ref'] = '차단(DB-SYN)'
            elif r['result'] == 'FAIL' and RX_BLK.search(ev) and not ev.startswith('[사용자판정]') and (blocked or r['rule_id'] in ('B1', 'B2', 'B3', 'B4', 'B6', 'B7', 'G1', 'G2', 'C1', 'C4', 'D5', 'A2', 'E5', 'G6', 'G5', 'M4')):
                r['result'] = 'ERROR'; r['evidence'] = ('[차단 영향] ' + ev + f" → DB 객체 접근 오류의 결과일 수 있어 화면 결함으로 판정하지 않음 · [{blk_id}] 해소 후 재실행")[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 차단(DB-SYN)'

    # 2026-10-29(재발 방지 ①-b): F4 '배선 없음' 판정인데 현재 조건의 callProc 이 채워져 있으면(배선 해석 갱신) 그 판정은 낡은 것 — 재측정 필요
    stat.setdefault('F4_STALE', 0)
    for r in rows:
        if r['source'] == 'TRACE' and r['rule_id'] == 'F4' and r['result'] in ('FAIL', '판정필요') and not not_target(r) and 'PROC_M 배선 없음' in (r.get('evidence') or '') and re.search(r'"callProc": \[\{', r.get('condition') or ''):
            cps = re.findall(r'"sheet": "([^"]*)", "btn": "([^"]*)"', r.get('condition') or '')
            r['result'] = 'ERROR'; r['evidence'] = (f"[재측정 필요] 배선 해석이 갱신돼 지금은 {', '.join(s + '/' + b for s, b in cps[:3])} 로 배선 확인됨 — 이전 '배선 없음' 판정은 낡은 것(다음 E2E 실행에서 호출 여부 실측) · 이전: " + (r.get('evidence') or '')[:200])[:1500]
            r['tobe_ref'] = (r.get('tobe_ref') or '') + ' (배선 해석 변경)'; stat['F4_STALE'] += 1

    pdir = page_dir(mid)
    srcs = fe_sources(pdir) if pdir and os.path.isdir(pdir) else {}

    # META I1
    try:
        ok, ev = meta_i1(srcs, not a.no_db)
    except Exception as ex:  # 접속 실패 = ERROR (PASS 금지)
        ok, ev = None, f'DB 조회 실패: {ex}'
    for r in rows:
        # 2026-11-05 META 판정은 화면 단위 META 행에만 — 시나리오·권한 시험(E2E) 행의 실측을 덮어쓰지 않는다
        #   (SCP0111 [자동] CN 건수 E2E FAIL 이 'KO/EN/CN 전부 등록' META PASS 로 덮여 CheckList v23 에 PASS — 놓친 결함 · EG-c892f15f 도 같은 덮어쓰기)
        if r['source'] == 'RULE_SCREEN' and r['rule_id'] == 'I1' and (r.get('method') or 'META').upper().startswith('META'):
            r['result'] = 'ERROR' if ok is None else ('PASS' if ok else 'FAIL')
            r['evidence'], r['tobe_ref'] = ev[:1500], f'META SCM_ADM_MSG_M · {os.path.relpath(pdir, ROOT) if pdir else "-"}'
            stat['META'] += 1
    # META I4 중복 채번(2026-10-28)
    try:
        ok4, ev4 = meta_i4(srcs, not a.no_db)
    except Exception as ex:
        ok4, ev4 = None, f'DB 조회 실패: {ex}'
    for r in rows:
        # 2026-11-05 META 판정은 화면 단위 META 행에만 — 시나리오·권한 시험(E2E) 행의 실측을 덮어쓰지 않는다
        #   (SCP0111 [자동] CN 건수 E2E FAIL 이 'KO/EN/CN 전부 등록' META PASS 로 덮여 CheckList v23 에 PASS — 놓친 결함 · EG-c892f15f 도 같은 덮어쓰기)
        if r['source'] == 'RULE_SCREEN' and r['rule_id'] == 'I4' and (r.get('method') or 'META').upper().startswith('META'):
            r['result'] = 'ERROR' if ok4 is None else ('PASS' if ok4 else 'FAIL')
            r['evidence'], r['tobe_ref'] = ev4[:1500], f'META SCM_ADM_MSG_M 중복 문구 · {os.path.relpath(pdir, ROOT) if pdir else "-"}'
            stat['META'] += 1

    # STATIC H5·G4 (조회조건 라벨·순서)
    labels = form_labels(srcs)
    msg_en = {}
    for m in read_csv(P('Doc', 'tobefacts', 'db', 'msg_master.csv')):
        if (m.get('lang_cd') or '').upper() == 'EN':
            msg_en[m['msg_id']] = m['msg_nm']
    shown = [(code, msg_en.get(code) or fb, loc) for code, fb, loc in labels]
    sc = sorted([r for r in read_csv(P('tools', 'Harness', 'rules', 'search_cond.csv')) if r['menu_id'].upper() == mid and r['usage'] == 'USE'],
                key=lambda r: float(r.get('tobe_order') or 0))
    names = [norm(s[1]) for s in shown]
    alias = {'div': 'division', 'division': 'div'}
    scopes_ = {(c.get('scope') or '').strip() for c in sc}
    common_scope = max(scopes_, key=lambda x: (x.count(',') + 1, len(x))) if scopes_ else ''  # 탭이 둘 이상이면 콤마로 묶인 scope 가 공통(전 탭) 조건
    g4_first = None  # 순서 차이는 화면당 1건으로 집계(2026-10-29 SCP0041 G4 7행 = 같은 순서 차이 1건)
    for idx, c in enumerate(sc):
        want = c.get('tobe_name') or c.get('asis_name')
        hit = next((i for i, n in enumerate(names) if n == norm(want) or n == alias.get(norm(want))), None)
        tab_only = len(scopes_) > 1 and (c.get('scope') or '').strip() != common_scope
        for r in rows:
            if r['source'] != 'SEARCH' or r['target'] != f'조회조건 {want}' or r['rule_id'] not in ('H5', 'G4'):
                continue
            asis_nm = c.get('asis_name') or ''
            tag = f" · AS-IS '{asis_nm}' → 기준표 명칭(TO-BE 룰 CR-071: 기준표 라벨이 정답, AS-IS 와 달라도 PASS)" if asis_nm and norm(asis_nm) != norm(want) else ' · 기준표 라벨(CR-071)'
            if hit is None and tab_only:
                r['result'] = 'ERROR'; r['evidence'] = f"[미검증] 기준표 조건 '{want}' 은 탭 '{c.get('scope')}' 전용 — 기본 탭 Form 라벨({', '.join(s[1] for s in shown)})에 없는 것은 정상 · 탭 전환 검사는 미구현(수동 검수 W7)"
                r['tobe_ref'] = 'STATIC Form 라벨 ↔ search_cond.csv(scope)'; stat['STATIC'] += 1; continue
            if r['rule_id'] == 'H5':
                r['result'] = 'PASS' if hit is not None else 'FAIL'
                r['evidence'] = f"기준 명칭 '{want}' — 화면 라벨 {'일치 ' + shown[hit][2] if hit is not None else '없음 (화면 라벨: ' + ', '.join(s[1] for s in shown) + ') — 기준표 조건 누락 또는 라벨이 기준표와 다름'}{tag}"
            else:
                r['result'] = 'PASS' if hit == idx else 'FAIL'
                r['evidence'] = f"기준 순서 {idx + 1}번째 '{want}' — 화면 {('없음' if hit is None else str(hit + 1) + '번째')} (화면 순서: {' → '.join(s[1] for s in shown)}) · 기준표 순서(CR-071)"
                if r['result'] == 'FAIL' and hit is not None:
                    if g4_first is None:
                        g4_first = r['row_id']
                        r['evidence'] = f"조회조건 순서가 기준표(CR-071)와 다름 — 기준: {' → '.join((x.get('tobe_name') or x.get('asis_name')) for x in sc if not (len(scopes_) > 1 and (x.get('scope') or '').strip() != common_scope))} / 화면: {' → '.join(s[1] for s in shown)} (순서 차이는 이 1행으로 집계)"
                    else:
                        r['result'] = 'NA'; r['evidence'] = f"기준 순서 {idx + 1}번째 '{want}' — 화면 {hit + 1}번째 · 순서 차이는 [{g4_first}] 1건으로 집계(같은 원인)"
            r['tobe_ref'] = 'STATIC Form 라벨 ↔ search_cond.csv'
            stat['STATIC'] += 1

    # 정적 라벨 추출이 불완전한 화면(Form 이 labelText 변수를 받아 constants 폴백을 쓴 경우 — SCP0100): H5 '라벨 없음' 은 E2E 가 그 조건 칸을 찾았으면 PASS, G4 순서는 정적으로 판정 불가 → NA(순서는 SC1 E2E smoke 기준표 순서로) (2026-10-29)
    stat.setdefault('H5_E2E_DEFER', 0)
    found = {}
    for x in rows:
        if x['source'] == 'SEARCH' and x['rule_id'] in ('G1', 'G2', 'G6') and x['result'] in ('PASS', 'FAIL', 'ERROR', 'NA') and (x.get('tobe_ref') or '').startswith('E2E') and not re.search(r'칸 없음|라벨 없음|라벨 미식별', x.get('evidence') or ''):
            found[x['target']] = x
    deferred = 0
    for r in rows:
        if r['source'] == 'SEARCH' and r['rule_id'] == 'H5' and r['result'] == 'FAIL' and (r.get('tobe_ref') or '').startswith('STATIC Form 라벨') and r['target'] in found:
            r['result'] = 'PASS'; r['evidence'] = f"기준 명칭 '{r['target'][5:].strip()}' — E2E 가 이 라벨의 조건 칸을 찾음([{found[r['target']]['row_id']}] {found[r['target']]['evidence'][:80]}) · 정적 Form 라벨 추출이 이 조건을 놓침(labelText 변수·문자열 조합) → 실측 우선"; stat['H5_E2E_DEFER'] += 1; deferred += 1
    if deferred:  # 정적 라벨 목록이 불완전한 화면 — 소스 순서로 낸 G4 는 믿을 수 없다 → NA(순서는 SC1 E2E smoke 기준표 순서 행이 판정)
        for r in rows:
            if r['source'] == 'SEARCH' and r['rule_id'] == 'G4' and r['result'] == 'FAIL' and (r.get('tobe_ref') or '').startswith('STATIC Form 라벨'):
                r['result'] = 'NA'; r['evidence'] = (f"정적 순서 판정 불가 — Form 라벨 추출이 조건 {deferred}개를 놓쳐(labelText 변수) 소스 순서가 화면 순서를 대표하지 않음 · 순서는 SC1(E2E smoke 기준표 순서) 행으로 판정 · 원 판정: " + (r.get('evidence') or '')[:200])[:1500]; stat['H5_E2E_DEFER'] += 1

    order_rule(rows, stat, mid, asis_id)

    # 2026-11-19 미검증 해소(SCP0028 H5 조회조건 7행 · SC1 1행): 조회조건 기준표(search_cond.csv ← 'SCP_DM_화면별 조회조건 정리' List 시트)에 이 화면 행이 0 이면
    #   위 STATIC 판정이 행을 건드리지 않아 미검증으로 남았다. 기준표가 없으면 기준 = AS-IS 라벨(원장 asis_ref 'LayoutControlItem.Text'), TO-BE 화면 라벨
    #   (정적 Form 라벨 + E2E 조회조건 덤프 combo_runtime.json search.label)과 비교한다. 같은 이름 규칙 = 위 STATIC 과 같은 div↔division · 명칭 변경 룰(label_alias.csv)
    #   SC1(기준표 대조) 은 대조할 기준표 행이 없으므로 NA(근거 = 기준표 행 0 · 메타 근거)
    stat.setdefault('H5_NO_STD', 0)
    if not sc:
        try:
            _rt = (json.load(open(P('Doc', 'verify', mid, 'combo_runtime.json'), encoding='utf-8')) or {}).get('search') or {}
        except (OSError, ValueError):
            _rt = {}
        _al = {}
        for _a in read_csv(P('tools', 'Harness', 'rules', 'label_alias.csv')):
            _ss = [s.strip().upper() for s in (_a.get('scope') or 'ALL').split(';') if s.strip()]
            if 'ALL' in _ss or mid in _ss or any(len(s) == 3 and mid.startswith(s) for s in _ss):
                _al[norm(_a.get('asis_label'))] = _a
        _std_all = read_csv(P('tools', 'Harness', 'rules', 'search_cond.csv'))  # T434 다른 화면 표준 명칭
        _seen = [(s[1], f'정적 Form 라벨 {s[2]}') for s in shown] + [((v or {}).get('label') or '', f"E2E 조회조건 덤프 combo_runtime.json '{k}'") for k, v in _rt.items()]
        for r in rows:
            if r['rule_id'] == 'SC1' and r['source'] == 'RULE_SCREEN' and r['result'] in ('ERROR', 'NOT_RUN', '') and not (r.get('evidence') or '').startswith('[사용자판정]'):
                r['result'] = 'NA'; r['evidence'] = f"조회조건 기준표(tools/Harness/rules/search_cond.csv ← SCP_DM_화면별 조회조건 정리 List 시트)에 {mid} 행 0, 대조할 기준표 없음 · 조회조건 명칭은 H5(AS-IS 라벨 대조) 행에서 판정"
                r['tobe_ref'] = 'STATIC search_cond.csv 행 0'; stat['H5_NO_STD'] += 1; continue
            if r['source'] != 'SEARCH' or r['rule_id'] != 'H5' or r['result'] not in ('ERROR', 'NOT_RUN', '') or (r.get('evidence') or '').startswith('[사용자판정]'):
                continue
            want = re.sub(r'^조회조건\s+', '', r['target'] or '').strip(); w = norm(want); a_ = _al.get(w)
            hit = next(((t, src) for t, src in _seen if t and (norm(t) == w or norm(t) == alias.get(w) or alias.get(norm(t)) == w)), None)
            if a_ and not hit:
                hit = next(((t, src) for t, src in _seen if t and norm(t) == norm(a_['tobe_label'])), None)
                if hit:
                    r['result'] = 'PASS'; r['evidence'] = f"AS-IS 라벨 '{want}' → TO-BE '{hit[0]}'({hit[1]}), TO-BE 룰 {a_['req_id']}: '{a_['asis_label']}' 는 '{a_['tobe_label']}' 로 변경(AS-IS 와 달라도 PASS) · 기준표 행 0 → AS-IS 라벨 대조"
                    r['tobe_ref'] = 'STATIC Form 라벨·E2E 덤프 ↔ AS-IS 라벨(기준표 없음)'; stat['H5_NO_STD'] += 1; continue
            # 2026-11-20 T434(SCP0028 V-9058bd2c H5 'Model' 못 찾음): 이 화면 기준표 행은 0 이지만 기준표(CR-065 · 모든 화면 조회조건 명칭 = 표준표)가 다른 화면에서
            #   같은 AS-IS 이름을 바꾼 TO-BE 이름 중 이 화면 라벨과 같은 이름이 USE 행 10건 이상·90% 이상이면 그 이름을 표준 명칭으로 본다.
            #   예: AS-IS 'Model' → 'Model/Nickname' 75행(SCP 31 · SSP 44) · 'Material' 3행(SCP0104~0106) = 96%. 비율이 낮으면(화면마다 다른 이름) 종전대로 미검증
            if not hit:
                _sr = [x for x in _std_all if norm(x.get('asis_name') or '') == w and (x.get('usage') or '') == 'USE' and (x.get('tobe_name') or '').strip() not in ('', '-')]
                for t_, src_ in _seen:
                    _same = [x for x in _sr if t_ and norm(x['tobe_name']) == norm(t_)]
                    if norm(t_) != w and len(_same) >= 10 and len(_same) * 10 >= len(_sr) * 9:
                        _ms = sorted({(x.get('menu_id') or '').upper() for x in _same})
                        _oth = sorted({x['tobe_name'] for x in _sr if x not in _same})
                        r['result'] = 'PASS'; r['evidence'] = f"AS-IS 라벨 '{want}' → TO-BE '{t_}'({src_}) · 조회조건 기준표(search_cond.csv) USE {len(_sr)}행 중 {len(_same)}행(화면 {len(_ms)}개 {', '.join(_ms[:5])} 등)이 '{want}' 를 '{_same[0]['tobe_name']}' 로 변경(CR-065 표준 명칭){' · 다른 이름 ' + ', '.join(_oth[:3]) + ' ' + str(len(_sr) - len(_same)) + '행' if _oth else ''} · 이 화면 기준표 행 0 → AS-IS 라벨 대조"
                        r['tobe_ref'] = 'STATIC Form 라벨·E2E 덤프 ↔ 기준표 표준 명칭(기준표 행 0 화면)'; stat['H5_NO_STD'] += 1; hit = (t_, src_); break
                if hit:
                    continue
            if hit:
                r['result'] = 'PASS'; r['evidence'] = f"AS-IS 라벨 '{want}' = TO-BE '{hit[0]}'({hit[1]}){' · div↔division 같은 이름(위 STATIC 규칙)' if norm(hit[0]) != w else ''} · 기준표 행 0 → AS-IS 라벨 대조"
                r['tobe_ref'] = 'STATIC Form 라벨·E2E 덤프 ↔ AS-IS 라벨(기준표 없음)'; stat['H5_NO_STD'] += 1
            elif _seen and _rt:
                r['evidence'] = (f"[측정 경로 없음] AS-IS 라벨 '{want}' 을 TO-BE 라벨 목록에서 못 찾음, 정적 Form 라벨 {len(shown)}개({', '.join(s[1] for s in shown)[:160]}) · E2E 덤프 {len(_rt)}개({', '.join(((v or {}).get('label') or k) for k, v in _rt.items())[:160]}) · 텍스트·팝업 칸은 E2E 덤프 대상 아님 · 기준표 행 0 · " + re.sub(r"\[측정 경로 없음\] AS-IS 라벨 '[^']*' 을 TO-BE 라벨 목록에서 못 찾음, .*?기준표 행 0 · ", '', r.get('evidence') or ''))[:1500]

    # 2026-11-20 T489(SCP0028 V-5d06fca9 B6 'Valid 사양 기준 없음 — 화면 다중=false · ALL=true'): 기준표 행 0 화면은 E2E 가 AS-IS 컨트롤 형식을 'UsrCombo'·'UsrCheckedList'
    #   두 이름으로만 읽어 UsrComboBox 등은 기대가 비었다. 기준표가 없으면 기대 = AS-IS 사실: 다중 = controls.csv 형식(UsrCheckedList 계열 다중 · UsrCombo 계열 단일),
    #   ALL = actions.csv '<컨트롤>.DataBind(Data.Type.X, <bool>)' 둘째 인자(UsrComboBox.DataBind → Data.Common(type, isAddALL) · 생략 = false).
    #   형식·ALL 인자 중 하나라도 못 구하면(여러 바인딩 값이 다름 포함) 종전대로 미검증. 실측은 E2E 증거의 '화면 다중=· ALL=' 값
    if not sc:
        _sd = XP('screens', asis_id)
        _ctype = {c['name']: c['type'].split('.')[-1] for c in read_csv(os.path.join(_sd, 'controls.csv')) if is_main(c, _sd)}
        _acts = read_csv(os.path.join(_sd, 'actions.csv'))
        for r in rows:
            if r['source'] != 'SEARCH' or r['rule_id'] != 'B6' or r['result'] not in ('판정필요', 'ERROR') or (r.get('evidence') or '').startswith('[사용자판정]'):
                continue
            mm_ = re.search(r'사양 기준 없음 — 화면 다중=(true|false) · ALL=(true|false)', r.get('evidence') or '')
            mc_ = re.search(r'조회조건 패널 (\w+) \((Usr\w+)\)', r.get('asis_ref') or '')
            if not mm_ or not mc_:
                continue
            ctl_ = mc_.group(1); typ_ = _ctype.get(ctl_) or mc_.group(2)
            want_multi = True if re.match(r'UsrCheckedList', typ_) else False if re.match(r'UsrCombo', typ_) else None
            binds = [a for a in _acts if a.get('kind') == 'LIST_REBIND' and (a.get('target') or '') == f'{ctl_}.DataBind']
            alls = set()
            for a in binds:
                args_ = [x.strip() for x in re.sub(r'^\(|\)$', '', (a.get('value') or '').strip()).split(',')]
                alls.add(args_[1].lower() == 'true' if len(args_) > 1 and args_[1].lower() in ('true', 'false') else (False if len(args_) == 1 else None))
            if want_multi is None or len(alls) != 1 or None in alls:
                continue
            want_all = alls.pop(); got_multi = mm_.group(1) == 'true'; got_all = mm_.group(2) == 'true'
            ok_ = got_multi == want_multi and got_all == want_all
            src_ = ' ; '.join(f"{os.path.basename(a.get('file') or '')}:{a.get('line')} {a.get('target')}{a.get('value')}" for a in binds[:2])
            r['result'] = 'PASS' if ok_ else 'FAIL'
            r['evidence'] = (f"조회조건 {ctl_}: 다중선택 기대 {str(want_multi).lower()}(AS-IS {typ_})/화면 {mm_.group(1)} · ALL 기대 {str(want_all).lower()}({src_})/화면 {mm_.group(2)} · 기준표 행 0 → AS-IS 사실 대조 · 원 실측: " + (r.get('evidence') or ''))[:1500]
            r['tobe_ref'] = 'E2E 실측 ↔ AS-IS controls·actions(기준표 없음)'; stat['B6_NO_STD'] = stat.get('B6_NO_STD', 0) + 1

    # G9 콤마 다중값 — 기준표 유형2 가 '단일' 인 텍스트 조건은 검사 대상 아님(2026-10-30 SCP0100 Cell Group: AS-IS 도 콤마 다중 미지원 · 사용자 판정 오류)
    #   ledger.py 가 새 원장에서는 만들지 않지만, 이전 원장 행이 남아 있으면 FAIL 이 다시 오르므로 여기서도 NA(원 실측은 증거에 보존)
    for r in rows:
        if r['source'] == 'SEARCH' and r['rule_id'] == 'G9' and r['result'] in ('FAIL', 'ERROR', '판정필요') and not (r.get('evidence') or '').startswith('[사용자판정]') \
                and re.search(r'·\s*텍스트/단일\s*·', r.get('expected') or ''):
            r['result'] = 'NA'; r['tobe_ref'] = 'STATIC 기준표 유형2(단일)'
            r['evidence'] = ('기준표 유형 텍스트/단일 — 콤마 다중값 입력은 이 조건의 요건이 아님(CR-040 은 유형2 다중인 Key-in 조건) · 원 실측: ' + (r.get('evidence') or '')[:300])[:1500]
            stat['G9_SINGLE_NA'] = stat.get('G9_SINGLE_NA', 0) + 1

    # F10 저장 트랜잭션 원자성 — f10_check.csv(저장 PROC+1단계 하위 호출 본문의 COMMIT/TRUNCATE/DDL/DBMS_STATS/자율 트랜잭션, 2026-10-30 WP9). 원장 SP F10 행에 연결
    f10_p = P('Doc', 'verify', mid, 'f10_check.csv')
    if os.path.exists(f10_p):
        stat.setdefault('F10', 0)
        f10 = {(x.get('proc') or '').upper(): x for x in read_csv(f10_p)}
        for r in rows:
            if r['rule_id'] != 'F10' or r['source'] != 'SP':
                continue
            x = f10.get((r.get('target') or '').upper())
            if not x:
                continue
            r['result'] = {'PASS': 'PASS', 'FAIL': 'FAIL', 'REVIEW': 'ERROR'}.get(x['verdict'], 'ERROR')
            r['evidence'] = (f"{x['note']}" + (f" — {x['hits']}" if x.get('hits') else '') + (f" · 하위 호출 {x['callee']}" if x.get('callee') else ''))[:1500]
            r['tobe_ref'] = 'STATIC f10_check (ZIOUI1 ALL_SOURCE 저장 PROC 본문)'; stat['F10'] += 1
            # T559(2026-11-25 SCP0005 F10 1행): 엑셀 업로드 저장(PROC_M btn UPLOAD*)은 AS-IS 업로드 폼이 행마다 저장 SP 를 불러 행 단위로 확정한다
            #   (ExcelUploadForm2.cs OnSave_Click 행 반복 안 ExecuteDataSet) → '전체 1 거래' 기대가 AS-IS 에 없다. 원문 근거가 확인될 때만 NA
            if r['result'] == 'FAIL' and re.search(r'/\s*UPLOAD', r.get('condition') or '', re.I):
                _up = asis_upload_per_row(XP('screens', asis_id), ROOT)
                if _up:
                    r['result'] = 'NA'
                    r['evidence'] = (f"AS-IS 엑셀 업로드 저장은 행마다 저장 SP 호출({_up}) = 행 단위 확정 — 전체 1 거래 기대 대상 아님 · f10 실측: " + r['evidence'])[:1500]
                    r['expect_src'] = f'ASIS:{_up}'
                    stat['F10_UPLOAD_ROW_NA'] = stat.get('F10_UPLOAD_ROW_NA', 0) + 1

    # A6 결과 정렬 — sort_check.csv(AS-IS SP ORDER BY ↔ TO-BE PKG ORDER BY 정적 대조, 2026-10-26). 원장 SP 행(source=SP, target=SP 이름, condition=가드)에 연결
    sc_p = P('Doc', 'verify', mid, 'sort_check.csv')
    if os.path.exists(sc_p):
        stat.setdefault('SORT', 0)
        scs = read_csv(sc_p)
        for r in rows:
            if r['rule_id'] != 'A6' or r['source'] != 'SP' or (r.get('tobe_ref') or '').startswith('수동'):
                continue
            x = next((s for s in scs if s['sp'] == r['target'] and (s.get('guard') or '') == (r.get('condition') or '')), None) or next((s for s in scs if s['sp'] == r['target']), None)
            if not x:
                continue
            # 2026-11-18 SCP0111 V-d2a751ac(DM0003_GET_BUCKET_TYPE_CODE): 짝 표가 'TO-BE 대응 없음'(manual · tobe_proc 빈 값)으로 정한 AS-IS SP 는 정렬 비교 대상 TO-BE 가 없다(A7 과 같은 처리)
            none_ = [y for y in read_csv(P('tools', 'Harness', 'rules', 'sp_pair.csv')) if (y.get('menu_id') or '').upper() == str(mid).upper() and (y.get('asis_sp') or '').upper() == r['target'].split('.')[-1].upper() and y.get('source') in ('manual', 'unused') and not y.get('tobe_proc') and 'TO-BE 대응 없음' in (y.get('note') or '')]
            if none_ and not x.get('tobe_proc'):
                r['result'] = 'NA'; r['evidence'] = f"정렬 비교 대상 아님 — AS-IS ORDER BY [{x['asis_keys']}] · 짝 표: {none_[0]['note'][:200]}"; r['tobe_ref'] = 'STATIC sp_pair.csv(manual · TO-BE 대응 없음)'; stat['SORT'] += 1
                continue
            r['result'] = {'PASS': 'PASS', 'FAIL': 'FAIL', 'NA': 'NA', 'REVIEW': '판정필요'}.get(x['verdict'], '판정필요')
            r['evidence'] = (f"AS-IS ORDER BY [{x['asis_keys']}]{(' 가드 ' + x['guard'][:80]) if x.get('guard') else ''} ↔ TO-BE {x['tobe_proc']} [{x['tobe_keys']}] — {x['note']}")[:1500]
            r['tobe_ref'] = f"STATIC sort_check (ZIOUI1 ALL_SOURCE LAST_DDL {x.get('tobe_last_ddl', '')})"
            stat['SORT'] += 1

    # A6 실측 순서 — golden.py(2026-10-28) 가 같은 인자의 AS-IS·TO-BE 결과에서 공통·유일 행의 상대 순서를 대조(Doc/golden/<ID>/<sp>.order.csv · _summary.csv order)
    #   사용자 2026-10-28: "AS-IS 와 TO-BE 의 데이터가 조회되는 기준이 달라서 비교가 불가 — 정합검증에 추가" → 정적 ORDER BY 가 같아도 실제 순서가 다르면 FAIL, 데이터 기준(공통/전용)을 증거에 명시
    import e2e_paths
    gs_p = e2e_paths.golden_path(mid)  # 2026-11-06 화면 폴더 골든 요약 우선 · 없으면 공용 색인
    if os.path.exists(gs_p):
        stat.setdefault('SORT_ACTUAL', 0)
        tl = lambda s: (s or '').split('.')[-1].upper()
        gsum = [g for g in read_csv(gs_p) if (g.get('screen') or '').upper() == str(mid).upper()]
        for r in rows:
            if r['rule_id'] != 'A6' or r['source'] != 'SP' or (r.get('tobe_ref') or '').startswith('수동'):
                continue
            g = next((g for g in gsum if tl(g.get('asis_sp')) == tl(r['target']) or tl(g.get('tobe_proc')) == tl(r['target'])), None)
            if not g or (g.get('order') or '') not in ('PASS', 'DIFF'):
                continue
            # 분기(가드)가 여럿인 SP — 골든 인자와 같은 분기 1행에만 실측 순서를 붙인다(2026-10-28 사용자: "같은 오류는 1건만")
            gl = re.search(r"=\s*'([^']*)'", r.get('condition') or '')
            if gl:
                try:
                    import json as _json
                    gc = next((c for c in read_csv(P('Doc', 'golden', 'golden_cases.csv')) if c.get('case_id') == g.get('case_id')), {})
                    pv = {k.lower(): str(v) for k, v in _json.loads(gc.get('params') or '{}').items()}
                    pn = re.search(r'@(p_\w+)', r.get('condition') or '')
                    val = pv.get((pn.group(1) if pn else '').lower())
                    if val is not None and val != gl.group(1):
                        r['evidence'] = ((r.get('evidence') or '') + f" · 실측 순서대조는 골든 인자({pn.group(1) if pn else ''}='{val}') 분기 행에 기재 — 이 분기('{gl.group(1)}')는 실측 인자 없음(정적 대조만)")[:1500]
                        continue
                except Exception:
                    pass
            if 'ORDER BY 없음' in (r.get('evidence') or '') or (r.get('condition') or '') == 'ORDER BY 없음':
                r['evidence'] = ((r.get('evidence') or '') + f" · 실측 순서대조 생략(AS-IS ORDER BY 없음 → 순서 미정 — golden 공통 {g.get('common_rows', '')}행의 순서 차이는 결함 아님)")[:1500]
                continue
            op = P('Doc', 'golden', mid, f"{g['asis_sp']}.order.csv")
            o = (read_csv(op) or [{}])[0] if os.path.exists(op) else {}
            txt = (f" · 실측 순서대조(같은 인자 · 공통 {g.get('common_rows', '')}행 중 유일 {o.get('uniq_rows', '')}행의 상대 순서 · AS-IS 전용 {g.get('asis_only', '')}/TO-BE 전용 {g.get('tobe_only', '')}행은 환경 데이터 차이로 제외): "
                   + ('일치' if g['order'] == 'PASS' else '불일치 — 첫 차이 ' + (o.get('first_mismatch') or ''))
                   + (f" · 센티널 차이 컬럼 {o['sentinel_cols']} — 빈 값 표기(''↔'-'/'/')가 달라 정렬 위치 변동(TO-BE 센티널 정책 2026-10-15 — 순서 차이를 허용할지 결정 필요)" if o.get('sentinel_cols') else '')
                   + (f" · 원인: NULL 정렬 위치 {o['null_order_cols']} — MSSQL 은 빈 값을 맨 앞, Oracle 은 NULL 을 맨 뒤(NULLS LAST)에 둠 → TO-BE PKG ORDER BY 해당 컬럼에 NULLS FIRST(DB 객체 보완)" if o.get('null_order_cols') else ''))
            if g['order'] == 'DIFF':
                r['result'] = 'FAIL'
            r['evidence'] = ((r.get('evidence') or '') + txt)[:1500]
            r['tobe_ref'] = (r.get('tobe_ref') or '') + ' + golden 실측 순서'
            stat['SORT_ACTUAL'] += 1

    # CR-075: sort_check FAIL(그리드 조회 SP ORDER BY 없음) 을 같은 PKG 의 TRACE A6 요소 행에도 반영 — E2E 는 'ORDER BY 없음 → NA' 로 적기 때문
    if os.path.exists(sc_p):
        tl2 = lambda s_: (s_ or '').split('.')[-1].upper()
        for x in read_csv(sc_p):
            if x.get('verdict') != 'FAIL' or 'CR-075' not in (x.get('note') or ''): continue
            for r in rows:
                if r['rule_id'] == 'A6' and r['source'] == 'TRACE' and tl2(r['target']) == tl2(x.get('tobe_proc')) and r['result'] in ('NA', 'NOT_RUN', '판정필요', ''):
                    r['result'] = 'FAIL'; r['evidence'] = (f"[CR-075] {x['note']} — E2E: " + (r.get('evidence') or ''))[:1500]; r['tobe_ref'] = 'STATIC sort_check CR-075'

    # 2026-11-25 T605: 팝업·셀 이벤트 SP 의 A6 TRACE 판정필요 = 이미 있는 정적 정렬 대조(sort_check·sort_ci)와 골든 순서 실측을 붙여 판정(a6_offpath_verdict). 재료 없으면 그대로(아래 정리에서 ERROR)
    stat.setdefault('A6_OFFPATH', 0)
    _a6o = [r for r in rows if r['rule_id'] == 'A6' and r['source'] == 'TRACE' and r['result'] in ('판정필요', 'ERROR') and A6_OFFPATH_RX.search(r.get('evidence') or '')
            and not (r.get('evidence') or '').startswith(('[사용자판정]', '[정적 판정]', A6_OFFPATH_TAG))]
    if _a6o:
        _ci_p = P('Doc', 'verify', mid, 'sort_ci.csv'); _cr_p = P('tools', 'Harness', 'rules', 'confirmed_requirements.csv')
        _cr_ln = next((i for i, ln_ in enumerate(open(_cr_p, encoding='utf-8-sig'), 1) if ln_.startswith('CR-075,')), 0) if os.path.exists(_cr_p) else 0
        _o_args = (read_csv(sc_p) if os.path.exists(sc_p) else [], read_csv(_ci_p) if os.path.exists(_ci_p) else [], read_csv(gs_p) if os.path.exists(gs_p) else [],
                   read_csv(P('tools', 'Harness', 'rules', 'sp_pair.csv')), f'tools/Harness/rules/confirmed_requirements.csv:{_cr_ln}' if _cr_ln else '')
        for r in _a6o:
            v_ = a6_offpath_verdict(r['target'], mid, *_o_args)
            if not v_:
                continue
            res_o, why_o = v_
            r['evidence'] = (f"{A6_OFFPATH_TAG} {why_o} · 원 실측({r['result']}): " + (r.get('evidence') or ''))[:1500]
            if res_o:
                r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}")[:600]
                r['result'] = res_o; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' + STATIC sort_check·sort_ci·golden 순서(T605)'; stat['A6_OFFPATH'] += 1
                if res_o == 'NA' and 'applicable' in r:
                    r['applicable'] = 'N'; r['applicable_why'] = 'TO-BE 룰 CR-075 ③ 그리드 비바인딩 룩업 SP'

    # A7 컬럼별 결과 값 — Doc/golden/<ID>/<sp>.cols.csv(golden.py: AS-IS SP ↔ TO-BE PROC 같은 인자 · 공란 컬럼·같은 키 불일치, 2026-10-27). 원장 SP A7 행(target = AS-IS SP)
    stat.setdefault('A7', 0)
    for r in rows:
        if r['rule_id'] != 'A7' or r['source'] != 'SP' or (r.get('tobe_ref') or '').startswith('수동'):
            continue
        cp = P('Doc', 'golden', mid, f"{r['target']}.cols.csv")
        if not os.path.exists(cp):
            # 2026-11-17 사용자(SCP0111 미검증 → 0): 짝 표가 'TO-BE 대응 없음'(manual · tobe_proc 빈 값)으로 정한 AS-IS SP 는 비교 대상 TO-BE 가 없다 — 근거(원문 위치)와 함께 대상 아님
            none_ = [x for x in read_csv(P('tools', 'Harness', 'rules', 'sp_pair.csv')) if (x.get('menu_id') or '').upper() == mid.upper() and (x.get('asis_sp') or '').upper() == r['target'].split('.')[-1].upper() and x.get('source') in ('manual', 'unused') and not x.get('tobe_proc') and 'TO-BE 대응 없음' in (x.get('note') or '')]
            if none_:
                r['result'] = 'NA'; r['evidence'] = f"비교 대상 아님 — 짝 표: {none_[0]['note'][:200]}"; r['tobe_ref'] = 'STATIC sp_pair.csv(manual · TO-BE 대응 없음)'; stat['A7'] += 1
                continue
            # 2026-11-20 T489(SCP0028 V-8da88867): golden.py 가 인자 원천·실행 기록 0 을 사유로 남겼으면(md '- 입력 인자 원천 없음:' / '- 입력 인자 미정:') 미검증 사유로 그대로 적는다(판정은 ERROR 유지)
            try:
                _gm = open(P('Doc', 'golden', mid, f"{r['target']}.md"), encoding='utf-8').read()
            except OSError:
                _gm = ''
            _gl = re.search(r'(?m)^- (입력 인자 (?:원천 없음|미정): .+)$', _gm)
            if _gl:
                r['result'] = 'ERROR'; r['evidence'] = f"[측정 경로 없음] golden 실행 불가 — {_gl.group(1)}"[:1500]; r['tobe_ref'] = f"golden SKIP (Doc/golden/{mid}/{r['target']}.md)"; stat['A7'] += 1
            continue
        prof = read_csv(cp)
        fails = [x for x in prof if x['verdict'] == 'FAIL']
        rev = [x for x in prof if x['verdict'] == 'REVIEW']
        r['result'] = 'FAIL' if fails else ('판정필요' if rev else 'PASS')
        pick = fails or rev
        r['evidence'] = (f"공통 컬럼 {len(prof)} 중 공란 컬럼 {len(fails)} · 확인 필요 {len(rev)}"
                         + (' — ' + ' | '.join(f"{x['column']}: {x['note']}" for x in pick[:6]) if pick else ' — 전 컬럼 채움 이상 없음'))[:1500]
        r['tobe_ref'] = f"STATIC golden 컬럼 프로파일 ({os.path.basename(cp)})"
        stat['A7'] += 1

    # F8 감사 필드 · F7 저장 연계 — save_audit.json(실제 저장 정리 백업 ↔ AS-IS 저장 SP DML 대상, 2026-10-27). 원장 RULE_SCREEN F8/F7 행
    sa_p = P('Doc', 'verify', mid, 'save_audit.json')
    if os.path.exists(sa_p):
        with open(sa_p, encoding='utf-8') as f:
            sa = json.load(f)
        stat.setdefault('SAVE_AUDIT', 0)
        run_ = sa.get('run') or {}
        for r in rows:
            if r['rule_id'] not in ('F7', 'F8') or r['source'] != 'RULE_SCREEN' or (r.get('tobe_ref') or '').startswith('수동'):
                continue
            # 2026-11-25 T641(SCP0005 EG 저장 감사 칸 6행): 검사기 단계(eg_ingest) 행은 자기 측정(키별 감사 칸 save_trace · SP 쓰기 대조)이 있다.
            #   화면 1행 판정(save_audit)으로 덮으면 PASS 였던 행이 다른 저장 기록의 FAIL 문장을 받고 전제 미충족 ERROR 로 내려간다
            if (r.get('row_id') or '').startswith('EG-'):
                continue
            x = sa.get(r['rule_id']) or {}
            if not x or x.get('verdict') == 'NOT_RUN':
                continue
            r['result'] = x['verdict']
            r['evidence'] = (f"{x['note']} · 저장 {run_.get('saved_at', '')} 계정 {run_.get('account', '')} · 기록 테이블 {run_.get('tables', {})} · {run_.get('cleanup_sql', '')}")[:1500]
            r['tobe_ref'] = 'STATIC save_audit (CRUD 실제 저장 정리 백업)'
            stat['SAVE_AUDIT'] += 1

    # H1 가로 정렬 — align_check.csv(AS-IS 정렬 ↔ TO-BE 메타 HORIZONTAL_ALIGN_CODE·화면 FE 지정, 2026-10-27). 원장 COLUMN H1 행(target = '시트.컬럼 (라벨)')
    al_p = P('Doc', 'verify', mid, 'align_check.csv')
    if os.path.exists(al_p):
        stat.setdefault('ALIGN', 0)
        als = {(a['sheet'], a['column']): a for a in read_csv(al_p)}
        for r in rows:
            if r['rule_id'] != 'H1' or r['source'] != 'COLUMN' or (r.get('tobe_ref') or '').startswith('수동'):
                continue
            sh, _, rest = r['target'].partition('.')
            x = als.get((sh, rest.split(' (')[0]))
            if not x:
                continue
            r['result'] = x['verdict']
            r['evidence'] = f"{x['note']} · AS-IS {x['asis_ref']} · TO-BE {x['tobe_source']}"[:1500]
            r['tobe_ref'] = 'STATIC align_check (ZIOUI1 SHEET_COLUMNS)'
            stat['ALIGN'] += 1

    # G5 팝업 조건 연동 — popup_args.csv(AS-IS 팝업 인자 ↔ TO-BE 모달 전달값 · 화면 조회조건 연동, 2026-10-29 SCP0020 Operation Group 고정값 누락).
    #   G5 는 E2E(@verify) 전용이라 못 돈 행이 전부 NA(W7)로 지나갔다 → 정적 판정을 원장 G5 행에 싣는다.
    #   ASIS 축 = 인자 있는 호출 행(file:line) · TOBE 축 = 팝업을 여는 조회조건 SEARCH 행(라벨 일치) — 못 찾으면 짝지은 AS-IS 호출 행.
    #   행 판정 = FAIL 1건이라도 FAIL · 아니면 ERROR · 아니면 PASS(NA 항목은 증거에만) · 전부 NA 면 NA. E2E FAIL·사용자판정은 덮지 않는다.
    pa_p = P('Doc', 'verify', mid, 'popup_args.csv')
    if os.path.exists(pa_p):
        stat.setdefault('POPUP_ARGS', 0)
        pa = read_csv(pa_p)

        def _agg(items):
            vs = [x['verdict'] for x in items]
            res = 'FAIL' if 'FAIL' in vs else 'ERROR' if 'ERROR' in vs else '판정필요' if '판정필요' in vs else 'PASS' if 'PASS' in vs else 'NA'  # 판정필요 = T577 대체 호출 행에서만 생김
            order = {'FAIL': 0, 'ERROR': 1, '판정필요': 2, 'NA': 3, 'PASS': 4}
            ev = ' | '.join(f"[{x['verdict']}] {x['tobe_key'] or x['asis_param']}: {x['note']}" for x in sorted(items, key=lambda x: order.get(x['verdict'], 9)))
            return res, ev

        _g5_acc = {}  # 2026-11-25 T639: 한 원장 행에 여러 호출 묶음이 실리면(같은 메서드 cs:376 인자 #1·#2 · cs:377 SaveExceptError) 뒤 묶음이 앞 판정을 덮지 않게 항목을 합쳐 판정

        def _put(r, items, head):
            if not items or (r.get('tobe_ref') or '').startswith('수동') or (r.get('evidence') or '').startswith('[사용자판정]'):
                return
            if r['row_id'] in _g5_acc:
                items = _g5_acc[r['row_id']][0] + items; head = _g5_acc[r['row_id']][1]
            _g5_acc[r['row_id']] = (items, head)
            res, ev = _agg(items)
            if r['row_id'] in e2e_ids and r['result'] == 'FAIL' and res != 'FAIL':
                r['evidence'] = (r['evidence'] + f" · 정적 팝업 인자 대조 {res}: {ev}")[:1500]; return
            r['result'] = res
            r['evidence'] = f"{head} — {ev}"[:1500]
            r['tobe_ref'] = 'STATIC popup_args_check (AS-IS 팝업 인자 ↔ TO-BE 모달 전달값)'
            stat['POPUP_ARGS'] += 1

        by_pair = {}
        for x in pa:
            by_pair.setdefault(x['pair'], []).append(x)
        asis_g5 = [r for r in rows if r['rule_id'] == 'G5' and r['source'] == 'ASIS']
        search_g5 = [r for r in rows if r['rule_id'] == 'G5' and r['source'] == 'SEARCH']
        for pid, items in by_pair.items():
            a_items = [x for x in items if x['side'] == 'ASIS']
            t_items = [x for x in items if x['side'] == 'TOBE']
            aref = next((x['asis_ref'] for x in a_items if x['asis_ref']), '')
            loc = aref.split(' ')[0] if aref else ''
            meth = aref.split(' ', 1)[1] if ' ' in aref else ''
            hl = next((x['host_label'] for x in items if x['host_label']), '')
            tref = next((x['tobe_ref'] for x in items if x['tobe_ref']), '')
            modal = next((x['tobe_modal'] for x in items if x['tobe_modal']), '')
            call_row = next((r for r in asis_g5 if loc and (r.get('asis_ref') or '').split(' ')[0] == loc), None)
            # 2026-11-25 T577(SCP0005 G5 V-a6bb7234 frm.ShowDialog() cs:379): 인자 있는 생성 문장(`ExcelUploadForm2 frm = new ExcelUploadForm2("SCP0005", SheetName)` cs:376)이
            #   지역 변수 선언(LOCAL)이라 원장 G5 행이 없으면 호출 행을 못 찾아 인자 대조가 어느 행에도 실리지 않았다(그 메서드의 팝업 문장 행은 W7 미검증으로 남음).
            #   같은 파일·같은 클릭 처리 메서드의 G5 팝업 문장 행 중 생성 줄 이후 첫 행을 호출 행으로 쓴다. 사람 확인(W7) 표시 NA 항목은 판정필요로 올린다(근거 없는 NA 금지)
            _fb = False
            if not call_row and loc and meth and ':' in loc and modal:  # TO-BE 대응 모달이 정해진 호출만(대응 미확정 = 사람 확인 W7 은 그대로)
                _lf, _ll = loc.rsplit(':', 1)
                _cand = [r for r in asis_g5 if (r.get('asis_ref') or '').endswith(meth) and (r.get('asis_ref') or '').split(' ')[0].rsplit(':', 1)[0] == _lf
                         and (r.get('asis_ref') or '').split(' ')[0].rsplit(':', 1)[-1].isdigit() and _ll.isdigit() and int((r.get('asis_ref') or '').split(' ')[0].rsplit(':', 1)[-1]) >= int(_ll)
                         and (r['result'] == 'NOT_RUN' or (r['result'] == 'ERROR' and '실행하지 못함' in (r.get('evidence') or ''))
                              or (r.get('tobe_ref') or '').startswith('STATIC popup_args_check'))]  # 다른 근거로 정한 NA(룰·사용자 결정)는 덮지 않음 · 2026-11-25 T639(SCP0005 V-a6bb7234): 이 경로가 지난번 판정한 행은 지금 popup_args.csv 로 다시 판정(종전 증거가 남던 결함)
                if _cand:
                    call_row = min(_cand, key=lambda r: int((r.get('asis_ref') or '').split(' ')[0].rsplit(':', 1)[-1])); _fb = True
                    a_items = [dict(x, verdict='판정필요') if x.get('verdict') == 'NA' and '사람 확인' in (x.get('note') or '') else x for x in a_items]
            host_row = None
            if hl:
                nh = norm(hl)
                # 2026-11-18 SCP0111: 라벨에 '/' 가 든 조건('Model/Nickname')은 나눈 조각만 비교하면 전체 라벨과 맞지 않았다 — 전체 라벨도 비교
                host_row = next((r for r in search_g5 if any(nh and (nh == norm(p) or nh in norm(p)) for p in [re.sub(r'^조회조건\s*', '', r['target'])] + re.split(r'[/,]', re.sub(r'^조회조건\s*', '', r['target'])))), None)
            if call_row:
                _put(call_row, a_items + ([] if host_row else t_items), f"AS-IS {a_items[0]['asis_popup']} 호출 인자 ↔ TO-BE {modal} ({tref})" + (f" · 인자 있는 생성 문장 {aref.split(' ')[0]} 에 원장 행 없음 → 같은 메서드 팝업 문장 행에 실음(T577)" if _fb else ''))
                # 같은 진입점의 인자 없는 팝업 문장(new X() · ShowDialog()) — 인자 판정은 호출 행에서(중복 FAIL 방지)
                for r in asis_g5:
                    if r is not call_row and meth and (r.get('asis_ref') or '').endswith(meth) and r['result'] in ('NOT_RUN', 'NA') and not (r.get('tobe_ref') or '').startswith('수동') and r['row_id'] not in e2e_ids:
                        r['result'] = 'NA'; r['evidence'] = f"인자 없는 팝업 문장 — 팝업 인자 판정은 [{call_row['row_id']}] {call_row['target'][:60]} 에서"; r['tobe_ref'] = 'STATIC popup_args_check (인자 판정 행 참조)'
            if host_row:
                _put(host_row, t_items, f"조회조건 {hl} 팝업 {modal} ({tref}) 전달값 ↔ 화면 조회조건")
            elif not call_row and any(x['verdict'] == 'FAIL' for x in t_items):
                # 짝 AS-IS 호출도 여는 조회조건도 못 찾은 TO-BE FAIL — 버리지 않고 같은 규칙의 첫 SEARCH/ASIS 행에 싣는다(누락 0)
                tgt = next((r for r in search_g5 + asis_g5 if r['result'] in ('NOT_RUN', 'NA') and not (r.get('tobe_ref') or '').startswith('수동')), None)
                if tgt:
                    _put(tgt, t_items, f"TO-BE {modal} ({tref}) 전달값 ↔ 화면 조회조건 (여는 위치 미확정)")

        # 2026-11-18 SCP0111 Cell Model G5 미검증: TO-BE 조회조건이 팝업 없는 입력칸이고 AS-IS 실행 팝업 호출(popup_args AS-IS 축 · 죽은 메서드 제외) 인자 출처에 그 컨트롤이 없으면 팝업 연동 대상 아님
        try:
            _pl = json.load(open(P('Doc', 'e2e', 'specs', f'{mid}.plan.json'), encoding='utf-8-sig'))
        except (OSError, ValueError):
            _pl = {}
        _asis_src = ' '.join(x.get('asis_source', '') + ' ' + x.get('asis_arg', '') for x in pa if x['side'] == 'ASIS')
        for r in search_g5:
            if r['result'] != 'NOT_RUN' or (r.get('tobe_ref') or '').startswith('수동'):
                continue
            lab = norm(re.sub(r'^조회조건\s*', '', r['target']))
            fld = next((f for f in (_pl.get('fields') or []) if any(norm(l) == lab for l in [f.get('label', '')] + (f.get('labels') or []))), None)
            if not fld or fld.get('popup') or str(fld.get('kind')) == 'popup' or not fld.get('asis'):
                continue
            if re.search(r'\b' + re.escape(fld['asis']) + r'\b', _asis_src):
                continue
            r['result'] = 'NA'
            r['evidence'] = (f"TO-BE 조회조건 {fld.get('label', '').strip()} = 팝업 없는 입력칸({fld.get('component', '')}) · AS-IS {fld['asis']} 를 인자로 쓰는 실행 팝업 호출 없음"
                             f"(popup_args AS-IS 호출 {len({x['pair'] for x in pa if x['side'] == 'ASIS'})}건 인자 출처 대조 · 이벤트 미등록 메서드 제외) — 팝업 조건 연동 대상 아님")
            r['tobe_ref'] = 'STATIC popup_args_check (팝업 없음 확인)'; r['precond'] = json.dumps({'popup_args': f'Doc/verify/{mid}/popup_args.csv'}, ensure_ascii=False)
            stat['POPUP_ARGS'] += 1

    # 2026-11-18 SCP0111 V-6b31428f I3('명칭 데이터가 사용자 언어로 표시') '[측정 코드 없음] 언어 전환 비교 미구현': E2E 언어 전환 덤프(lang_texts.json)를
    #   i18n_lang_check 가 언어별 '<언어> 데이터' 행(그 언어로 조회한 그리드 칸 한글 수)으로 이미 판정한다 → 그 측정을 싣는다(KO 외 언어 전부 PASS = PASS · 하나라도 FAIL = FAIL · 그 밖 = ERROR 유지)
    il_p = P('Doc', 'verify', mid, 'i18n_lang.csv')
    if os.path.exists(il_p):
        _il = [x for x in read_csv(il_p) if (x.get('lang') or '').endswith(' 데이터')]
        for r in rows:
            if r['rule_id'] != 'I3' or r['source'] != 'RULE_SCREEN' or (r.get('tobe_ref') or '').startswith('수동') or (r.get('evidence') or '').startswith('[사용자판정]'):
                continue
            if r['result'] not in ('ERROR', 'NOT_RUN') or not _il:
                continue
            # 2026-11-25 T585(SCP0005 V-5a7b8946): _trace I3 가 언어별 명칭 값을 직접 비교하다 실패(같은 행 키 0건)했거나 기대값을 못 정한 ERROR 는 i18n 데이터 PASS 로 올리지 않음(덤프 없음·종전 미구현 문장만 상속)
            if re.search(r'\[측정 실패\]|\[측정 경로 없음\] 기대값 미정', r.get('evidence') or ''):
                continue
            vs = [x['result'] for x in _il]
            res = 'FAIL' if 'FAIL' in vs else 'PASS' if all(v == 'PASS' for v in vs) else ''
            if not res:
                continue
            r['result'] = res
            r['evidence'] = ('언어 전환 조회 측정(i18n_lang.csv · E2E lang_texts.json): ' + ' · '.join(f"{x['lang']} {x['result']} {x['why'][:120]}" for x in _il))[:1500]
            r['tobe_ref'] = 'STATIC i18n_lang_check (E2E 언어 전환 조회 덤프)'; r['precond'] = json.dumps({'i18n_lang': f'Doc/verify/{mid}/i18n_lang.csv'}, ensure_ascii=False)
            stat.setdefault('I3_LANG', 0); stat['I3_LANG'] += 1

    # 2026-11-18 SCP0111 J4 결함원장 행(DEFECT·CONFIRMED) '[측정 코드 없음] 메뉴 노출·라우트 실측 미구현'(_trace.spec 고정 문구) 두 갈래:
    #  (1) 대상이 그룹별 메뉴·버튼 권한 동기화(대상 문구에 그룹 + 메뉴/버튼 + 권한) → menu_auth_sync.json 실측(AS-IS TB_FX_GroupMenuAuth ↔ TO-BE 그룹×메뉴·버튼)을 싣는다.
    #      PASS·FAIL 만 판정으로 옮기고 PARTIAL·ERROR 는 증거만 바꾼다(미검증 유지)
    #  (2) 같은 결함 번호(defect_ref)를 근거로 든 같은 규칙 EG 행(DM-247 ↔ EG380 무권한 첫 화면)이 있으면 그 측정을 따른다. EG 가 미검증이면 그 사유를 옮겨 적는다(미검증 유지)
    _mas_p = P('Doc', 'verify', mid, 'menu_auth_sync.json'); _mas = None
    if os.path.exists(_mas_p):
        try:
            with open(_mas_p, encoding='utf-8') as f:
                _mas = json.load(f)
        except ValueError:
            _mas = None
    for r in rows:
        if r['rule_id'] != 'J4' or r['source'] not in ('DEFECT', 'CONFIRMED') or r['result'] not in ('ERROR', 'NOT_RUN') or (r.get('tobe_ref') or '').startswith('수동') or (r.get('evidence') or '').startswith('[사용자판정]'):
            continue
        tg = r.get('target') or ''
        if _mas and re.search(r'그룹|GROUP', tg, re.I) and re.search(r'메뉴|MENU|버튼|BTN', tg, re.I) and re.search(r'권한|AUTH', tg, re.I):
            if _mas.get('result') in ('PASS', 'FAIL'):
                r['result'] = _mas['result']
            # 2026-11-20 T436 · CR-116(사용자의견 SCP0104 V-24ff60ab 'TO-BE 의 설정된 권한과 일치하면 오류 아님'): 이 대조의 FAIL 은 모두 AS-IS 운영 권한 ↔ TO-BE 권한 설정 차이
            #   (menu_auth_sync.py fails = 그룹 집합 차이 · 버튼 허용 차이)다. 판정 기준은 TO-BE 권한 설정이므로 오류에서 제외하고 차이는 근거에 남긴다.
            #   TO-BE 화면 동작 ↔ TO-BE 권한 설정 대조는 J2·K4·authcrud 행이 따로 판정한다
            _cr116 = _mas.get('result') == 'FAIL'
            if _cr116:
                r['result'] = 'PASS'
            r['evidence'] = (('[TO-BE 룰 CR-116] 판정 기준 = TO-BE 권한 설정 · AS-IS 운영 권한과의 차이는 오류 제외(차이 내용 아래) · ' if _cr116 else '')
                             + f"그룹별 메뉴·버튼 권한 대조 {_mas.get('at', '')}: {_mas.get('result')} — {_mas.get('why', '')}"
                             + (f" · AS-IS 그룹 {_mas.get('asis_groups')} · TO-BE 버튼 {_mas.get('tobe_buttons')}" if _mas.get('asis_groups') else '')
                             + (' · ' + ' · '.join(_mas.get('notes') or []) if _mas.get('notes') else '')
                             + ' · 원천 AS-IS dbo.TB_FX_GroupMenuAuth(.env.asis DB) ↔ TO-BE SCM_ADM_USER_GR_MNU_MPG_M·SCM_ADM_USER_GR_MNU_BTN_MPG_M · 버튼 짝 BaseForm.cs OnClick*Button')[:1500]
            r['tobe_ref'] = 'STATIC menu_auth_sync (그룹×메뉴·버튼 권한)'; r['precond'] = json.dumps({'menu_auth_sync': f'Doc/verify/{mid}/menu_auth_sync.json'}, ensure_ascii=False)
            stat.setdefault('J4_MENU_AUTH', 0); stat['J4_MENU_AUTH'] += 1
            continue
        ref = (r.get('defect_ref') or '').strip()
        if not ref:
            continue
        eg = next((j for j in rows if j is not r and j['source'] == 'RULE_SCREEN' and j['rule_id'] == r['rule_id'] and re.search(r'(?<![\w-])' + re.escape(ref) + r'(?![\w-])', (j.get('evidence') or '') + ' ' + (j.get('expected') or '') + ' ' + (j.get('asis_ref') or ''))), None)
        if not eg:
            continue
        if eg['result'] in ('PASS', 'FAIL', 'NA', '판정필요'):
            r['result'] = eg['result']
        r['evidence'] = (f"같은 결함 {ref} 측정 행 {eg['row_id']} 따름({eg['result']}): " + (eg.get('evidence') or '')[:1200])[:1500]
        r['tobe_ref'] = f"STATIC {eg['row_id']} 결과 연결(결함 {ref})"
        stat.setdefault('J4_DEFECT_LINK', 0); stat['J4_DEFECT_LINK'] += 1

    # 2026-11-18 SCP0111 T-7e4b2b41 K4 '[확인 대상] AS-IS 목록에 없는 기능 버튼 노출 X'(누락 없음 · 전부 노출): TO-BE 룰 CR-070 —
    #   공통 버튼은 화면에 그 기능(버튼 핸들러)이 있고 사용자에게 버튼 코드 권한이 있을 때 노출한다(AS-IS 버튼 목록이 기준이 아님).
    #   화면 소스에 그 버튼 핸들러(예 'delete: … handleDelete')가 있고 시험 계정 그룹에 그 버튼 코드 권한(USE_YN='Y')이 있으면 노출 조건 충족 → PASS(근거 병기).
    #   하나라도 확인 못 하면 미검증 그대로(--no-db 면 DB 확인 못 함 → 그대로)
    _k4 = [r for r in rows if r['rule_id'] == 'K4' and r['result'] == 'ERROR' and (r.get('evidence') or '').startswith('[확인 대상] AS-IS 목록에 없는 기능 버튼 노출 ') and '전부 노출' in (r.get('evidence') or '') and not (r.get('tobe_ref') or '').startswith('수동')]
    if _k4 and not a.no_db:
        _pd = page_dir(mid); _src = fe_sources(_pd) if _pd and os.path.isdir(_pd) else {}
        try:
            _acc = json.load(open(P('tools', 'E2E', 'e2e.config.json'), encoding='utf-8-sig')).get('defaultAccount', '')
        except (OSError, ValueError):
            _acc = ''
        for r in _k4:
            ex = re.match(r'\[확인 대상\] AS-IS 목록에 없는 기능 버튼 노출 ([A-Za-z·]+)', r['evidence'])
            btns = [b for b in (ex.group(1).split('·') if ex else []) if b]
            if not btns or not _src or not _acc:
                continue
            why = []
            for b in btns:
                hit = next(((fn, ln) for fn, txt in _src.items() for ln, line in enumerate(str(txt).splitlines(), 1) if re.search(r'\b' + b.lower() + r'\s*:\s*(?!false\b)[^,\n]*\bhandle\w+', line)), None)
                if not hit:
                    why = []; break
                try:
                    from dbconn import connect  # noqa: E402
                    with connect('tobe') as cx:
                        cur = cx.cursor()
                        cur.execute("""SELECT LISTAGG(DISTINCT B.USER_GR_ID, ',') WITHIN GROUP (ORDER BY B.USER_GR_ID) FROM SCM_MGR.SCM_ADM_USER_GR_MNU_BTN_MPG_M B
                                       JOIN SCM_MGR.SCM_ADM_USER_GR_MPG_M G ON G.USER_GR_ID = B.USER_GR_ID AND G.USE_YN = 'Y'
                                       WHERE G.USER_ID = :u AND B.MNU_ID = :m AND B.MNU_BTN_CD = :b AND B.USE_YN = 'Y'""", u=_acc, m=mid, b=b.upper())
                        grs = (cur.fetchone() or [None])[0]
                except Exception:
                    grs = None
                if not grs:
                    why = []; break
                why.append(f"{b}: 화면 기능 {os.path.relpath(hit[0], ROOT).replace(os.sep, '/') if os.path.isabs(hit[0]) else hit[0]}:{hit[1]} · 시험 계정 그룹 {grs} 에 {b.upper()} 권한")
            if not why:
                continue
            r['result'] = 'PASS'
            r['evidence'] = (f"TO-BE 룰 CR-070(공통 버튼 = 화면 기능 + 버튼 코드 권한일 때 노출) 충족 — " + ' · '.join(why) + ' · 원 실측: ' + r['evidence'])[:1500]
            r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · CR-070'
            stat.setdefault('K4_CR070', 0); stat['K4_CR070'] += 1

    # 2026-11-18 SCP0111 T-ead3b7e3 X-ROW OnShown: AS-IS 진입점 본문이 base 호출 + 기간 칸(From/To Month·Date)에 초기값 다시 대입뿐이면
    #   '조회조건 저장값(Condition)으로 기간을 복원하지 않음' 동작이다 = TO-BE 룰 CR-029(Condition 저장·복원에 기간 제외) → smoke 'Condition(F6) Period 비저장' 실측을 싣는다
    import e2e_paths
    try:
        _acts = read_csv(XP('screens', mid, 'actions.csv'))
        _sp = e2e_paths.summary_path(mid)
    except (OSError, ValueError):
        _acts, _sp = [], ''
    _smk = open(_sp, encoding='utf-8-sig').read() if _sp and os.path.exists(_sp) else ''
    _pm = re.search(r'common: \[(\w+)\] Condition\(F6\) Period 비저장[^|]*', _smk)
    for r in rows:
        if r['rule_id'] != 'X-ROW' or r['source'] != 'TRACE' or r['result'] not in ('ERROR', 'NOT_RUN', '판정필요') or (r.get('tobe_ref') or '').startswith('수동'):
            continue
        cls_m = (r.get('target') or '').rsplit('.', 1)
        if len(cls_m) != 2:
            continue
        st = [a for a in _acts if a.get('class') == cls_m[0] and a.get('method') == cls_m[1]]
        sets = [a for a in st if a.get('kind') == 'VALUE_SET']
        if not st or not sets or any(a.get('kind') not in ('VALUE_SET', 'CALL_LOCAL') for a in st) or any(a.get('kind') == 'CALL_LOCAL' and not (a.get('target') or '').startswith('base.') for a in st):
            continue
        if not all(re.search(r'(From|To)(Month|Date|Week|Ymd)|period', a.get('target', '') + ' ' + a.get('value', ''), re.I) for a in sets) or not _pm:
            continue
        # smoke 항목은 복원 동작을 재지 않고 '기간은 복원 비교 제외' 로 닫는다(사용자 판정 2026-11-09 SCP0131) → 같은 기준으로 비교 대상 제외(NA) · PASS 로 올리지 않는다
        r['result'] = 'NA'
        r['evidence'] = (f"AS-IS {r['target']} = 기간 칸 초기값 다시 대입만({'; '.join(a['target'] + ' = ' + a['value'][:40] + ' cs:' + a['line'] for a in sets)}) — 조회조건 저장값으로 기간을 복원하지 않는 동작 · TO-BE 룰 CR-029 + 사용자 판정(2026-11-09 SCP0131): 기간 조건은 Condition 저장·복원 비교 대상 제외 · smoke: {_pm.group(0)[:200]}")[:1500]
        r['tobe_ref'] = 'STATIC actions.csv + TO-BE 룰 CR-029(기간 복원 비교 제외)'; r['precond'] = json.dumps({'smoke': os.path.relpath(_sp, ROOT).replace('\\', '/')}, ensure_ascii=False)
        stat.setdefault('XROW_PERIOD', 0); stat['XROW_PERIOD'] += 1

    # 2026-11-18 SCP0111 T-0968cf2b(A6 P_SCP0111_GET): API 등록 별칭(callProcVia 'API_ID X → PKG.Y')으로 만든 TRACE 행이 판정되지 않으면
    #   같은 규칙의 실제 프로시저 TRACE 행(target = PKG.Y) 판정을 물려받는다(같은 호출·같은 결과)
    for r in rows:
        if r['source'] != 'TRACE' or r['result'] not in ('ERROR', 'NOT_RUN') or (r.get('tobe_ref') or '').startswith('수동'):
            continue
        mv = re.search(r'"callProcVia":\s*"API_ID\s+(\S+)\s*→\s*([A-Za-z0-9_.]+)"', r.get('condition') or '')
        if not mv:
            continue
        real = next((j for j in rows if j is not r and j['source'] == 'TRACE' and j['rule_id'] == r['rule_id'] and (j.get('target') or '').upper() == mv.group(2).upper() and j['result'] in ('PASS', 'FAIL', 'NA', '판정필요')), None)
        if not real:
            continue
        r['result'] = real['result']
        r['evidence'] = f"상속(API 별칭 {mv.group(1)} = {mv.group(2)}) [{real['row_id']}]: {real['evidence'][:600]}"
        r['tobe_ref'] = '상속(API 별칭 → 실제 프로시저 행)'
        stat.setdefault('API_ALIAS', 0); stat['API_ALIAS'] += 1

    # 2026-11-18 SCP0111 V-48843285·V-9cbd9cd8: COLUMN D1 행이 다른 화면 분기(To Site PLANT/SALES)의 '[전제 미충족 T300]' 으로 남았는데
    #   같은 컬럼 TRACE D1 행(W5 · AS-IS 편집 기대 RULES 계산)이 신규행·기존행을 실측했으면 그 판정을 물려받는다(신규행/기존행 조건에 맞는 쪽 근거 인용)
    for r in rows:
        if r['source'] != 'COLUMN' or r['rule_id'] != 'D1' or r['result'] != 'ERROR' or '[전제 미충족 T300]' not in (r.get('evidence') or ''):
            continue
        colnm = ((re.match(r'^[^.]*\.([A-Za-z0-9_]+)', r.get('target') or '') or [None, ''])[1]).upper()   # 2026-11-26 소문자 섞인 컬럼(One_SEGMENT_COST)이 'O' 로 잘리던 것
        tr_ = next((j for j in rows if j['source'] == 'TRACE' and j['rule_id'] == 'D1' and (j.get('target') or '').split(' ')[0].upper() == colnm and j['result'] in ('PASS', 'FAIL')), None)
        if not colnm or not tr_:
            continue
        part = [s for s in (tr_.get('evidence') or '').split(' | ') if ('신규행' in s) == ('신규행' in (r.get('condition') or '') or '신규행' in (r.get('expected') or ''))]
        r['result'] = 'FAIL' if part and any('불일치' in s for s in part) else tr_['result']
        r['evidence'] = f"상속(같은 컬럼 D1 실측) [{tr_['row_id']}]: {(' | '.join(part) or tr_['evidence'])[:600]}"
        r['tobe_ref'] = '상속(TRACE D1 실측)'
        stat.setdefault('D1_COL_INHERIT', 0); stat['D1_COL_INHERIT'] += 1

    # 2026-11-18 SCP0111 V-d41dc82f·V-688b8f9d: TO-BE 저장 대상에 이력 표가 없다고 실측된 F7/F8 '이력' 행 — AS-IS 저장 SP 원문(SCM_ADM_DB_SCRIPT_BACKUP)이 쓰는 표도
    #   이력 표(…_H · …_HIST · …_HISTORY · …_LOG 아닌 실테이블 추가분)가 없으면 양쪽 모두 이력 없음 = 대상 아님(NA). 임시 표(#·@)·실행 로그(scm_sys_log*) 제외
    try:
        _sv = [x['asis_sp'] for x in read_csv(P('tools', 'Harness', 'rules', 'sp_pair.csv')) if (x.get('menu_id') or '').upper() == str(mid).upper() and x.get('kind') == 'SAVE']
        _bk = XP('screens', mid, 'dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv')
        csv.field_size_limit(10 ** 9)
        _txt = {}
        if _sv and os.path.exists(_bk):
            for x in csv.DictReader(open(_bk, encoding='utf-8-sig')):
                if x.get('script_nm') in _sv:
                    _txt.setdefault(x['script_nm'], []).append((int(x.get('colid') or 0), x.get('text') or ''))
        _tg = {sp: sorted({m.group(1).upper() for m in re.finditer(r'(?i)\b(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM|MERGE\s+INTO|MERGE)\s+\[?(?:dbo\]?\.\[?)?([A-Za-z]\w+)', ''.join(t for _, t in sorted(v)))} - {'X', 'A', 'B', 'T', 'S'}) for sp, v in _txt.items()}
    except (OSError, ValueError):
        _tg = {}
    if _tg and len(_tg) == len(_sv):
        _hist = sorted({t for v in _tg.values() for t in v if re.search(r'(_H|_HIST|_HISTORY|_HIS)$', t)})
        _real = sorted({t for v in _tg.values() for t in v if not re.match(r'(?i)scm_sys_log', t)})
        for r in rows:
            if r['rule_id'] not in ('F7', 'F8') or r['result'] != 'ERROR' or not re.search(r'이력 표 없음|이력 행 표 0개', r.get('evidence') or ''):
                continue
            if _hist:
                continue
            r['result'] = 'NA'
            r['evidence'] = (f"AS-IS 저장 SP {', '.join(_sv)} 가 쓰는 표 {', '.join(_real)}(임시 표·실행 로그 제외) — 이력 표 없음 · TO-BE 실측도 이력 표 없음({(r.get('evidence') or '')[:200]}) — 이력 검사 대상 아님")[:1500]
            r['tobe_ref'] = 'STATIC AS-IS 저장 SP 원문(SCM_ADM_DB_SCRIPT_BACKUP) + E2E 저장 실측'; r['precond'] = json.dumps({'asis_save_targets': _real}, ensure_ascii=False)
            stat.setdefault('NO_HIST', 0); stat['NO_HIST'] += 1

    # 2026-11-18 SCP0111 V-7c5a2756 J2: authcrud 허용 계정 '마커 행 CRUD 왕복 불가' 는 정리 정의가 수정 전용(editonly)이라 신규 행 경로를 못 쓴 것 —
    #   ① 권한 없는 계정 실측(Save·Insert·Delete 비노출 · 편집기 안 열림) ② 버튼 권한 기대 불일치 없음 ③ 허용 경로 저장 = 같은 화면 @verify 실저장 F2 PASS(수정 저장 성공) 가 모두 있으면 판정
    try:
        _cs_mode = (json.load(open(P('tools', 'Harness', 'verify', 'cleanup_spec.json'), encoding='utf-8')).get(str(mid).upper()) or {}).get('mode')
    except (OSError, ValueError):
        _cs_mode = None
    _summ_txt = ''
    try:
        import e2e_paths as _ep
        _summ_txt = open(_ep.summary_path(mid), encoding='utf-8-sig').read()
    except (OSError, ImportError):
        pass
    for r in rows:
        if r['rule_id'] != 'J2' or r['source'] != 'RULE_SCREEN' or r['result'] != 'ERROR' or '마커 행 CRUD 왕복 불가' not in (r.get('evidence') or '') or '버튼 권한 기대 불일치 없음' not in (r.get('evidence') or ''):
            continue
        if _cs_mode != 'editonly':
            continue
        deny = re.findall(r'authcrud: (\S+) div=\S+ mode=no-save save=false insert=false delete=false editable=false', _summ_txt)
        f2 = [j for j in rows if j['source'] == 'RULE_SCREEN' and j['rule_id'] == 'F2' and j['result'] == 'PASS' and '수정 저장 성공' in (j.get('evidence') or '')]
        if not deny or not f2:
            continue
        r['result'] = 'PASS'
        r['evidence'] = (f"권한 없는 계정 {', '.join(sorted(set(deny)))}: Save·Insert·Delete 비노출 · 편집기 안 열림(authcrud 실측) · 허용 계정 버튼 노출 기대 일치(authcrud) · "
                         f"허용 경로 저장 = [{f2[0]['row_id']}] {f2[0]['evidence'][:160]} — 정리 정의 mode=editonly 라 authcrud 신규 행 왕복 대신 수정 저장 실측 사용 · 원 문구: {(r.get('evidence') or '')[:300]}")[:1500]
        r['tobe_ref'] = 'E2E authcrud + @verify 실저장(F2)'; r['precond'] = json.dumps({'authcrud_deny': sorted(set(deny)), 'save_row': f2[0]['row_id']}, ensure_ascii=False)
        stat.setdefault('J2_COMBINE', 0); stat['J2_COMBINE'] += 1

    # 2026-11-18 SCP0111 사용자 판정(V-e9c8ca19·V-00c2fd58 '오류 아님 - AS-IS 도 멀티선택 안됨'): G9 콤마 다중값 FAIL 이라도 AS-IS 조회 SP 가 그 조건 파라미터를
    #   콤마로 나누지 않으면(String_Split·split 함수·CHARINDEX(',') 없음 — 단일 LIKE/= 비교) AS-IS 와 같은 동작 = 오류 아님(PASS · AS-IS 동일). 조건 ↔ 파라미터 = plan.json 칸 key ↔ @p_<이름>(기호 제거 비교)
    try:
        _plg = json.load(open(P('Doc', 'e2e', 'specs', f'{mid}.plan.json'), encoding='utf-8-sig'))
    except (OSError, ValueError):
        _plg = {}
    _gsp = [x['asis_sp'] for x in read_csv(P('tools', 'Harness', 'rules', 'sp_pair.csv')) if (x.get('menu_id') or '').upper() == str(mid).upper() and x.get('kind') == 'GET' and (x.get('tobe_proc') or x.get('source') == 'none')]  # T535: TO-BE 짝이 빠져도(source=none · 11-25 SSP0014 PKG 명세 주석 소실) AS-IS 화면 조회 SP 원문은 근거로 쓴다(unused·sp_replaced 제외)
    _gsp = _search_sps(XP('screens', mid), _gsp)  # T773
    _gtxt = {}
    _bk2 = XP('screens', mid, 'dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv')
    if _gsp and os.path.exists(_bk2):
        csv.field_size_limit(10 ** 9)
        for x in csv.DictReader(open(_bk2, encoding='utf-8-sig')):
            if x.get('script_nm') in _gsp:
                _gtxt.setdefault(x['script_nm'], []).append((int(x.get('colid') or 0), x.get('text') or ''))
        _gtxt = {k: ''.join(t for _, t in sorted(v)) for k, v in _gtxt.items()}
    _nk = lambda s_: re.sub(r'[^a-z0-9]', '', (s_ or '').lower())
    for r in rows:
        # T535(2026-11-25 SSP0014 V-a70af79e): E2E 가 텍스트 칸 G2 에 G9 와 같은 콤마 다중 입력 실측을 적은 행('[텍스트 칸 콤마 다중 입력 · T497]')도 같은 근거로 판정
        _g2c = r['rule_id'] == 'G2' and '콤마 다중 입력 · T497' in (r.get('evidence') or '')
        if r['source'] != 'SEARCH' or (r['rule_id'] != 'G9' and not _g2c) or r['result'] != 'FAIL' or not _gtxt:
            continue
        lab = re.sub(r'^조회조건\s*', '', r['target'])
        fld = next((f for f in (_plg.get('fields') or []) if any(_nk(l) == _nk(lab) for l in [f.get('label', '')] + (f.get('labels') or []))), None)
        if not fld or not fld.get('key'):
            continue
        hits = []
        for sp, tx in _gtxt.items():
            for pm in sorted(set(re.findall(r'@(p_\w+)', tx, re.I))):
                # 2026-11-20 T381(SSP0014 V-3809bf77 G9 허위 FAIL): plan 칸 key 'user' ↔ AS-IS @p_user_id 처럼 끝의 id·ids 유무만 다른 이름을 못 맞춰
                #   AS-IS 단일 LIKE 비교(분리 없음) 근거를 못 읽었다 → 끝 'id'·'ids'·'s' 를 뗀 이름도 같은 칸으로 본다
                if _nk(pm[2:]) != _nk(fld['key']) and _g9_stem(pm[2:]) != _g9_stem(fld['key']):
                    continue
                split = re.search(r'(?i)(string_split|split\w*)\s*\(\s*@' + re.escape(pm) + r'\b|charindex\s*\(\s*\'[,;]\'\s*,\s*@' + re.escape(pm) + r'\b|@' + re.escape(pm) + r'\b[^\n]{0,40}\bIN\s*\(\s*SELECT', tx)
                uses = [m_.group(0).strip()[:90] for m_ in re.finditer(r'[^\n]{0,60}@' + re.escape(pm) + r'\b[^\n]{0,40}', tx)][:2]
                hits.append((sp, pm, bool(split), uses))
        if hits and not any(h[2] for h in hits):
            r['result'] = 'PASS'
            r['evidence'] = (f"AS-IS 조회 SP 도 '{lab}' 조건을 콤마로 나누지 않음(" + ' · '.join(f"{h[0]} @{h[1]}: {h[3][0] if h[3] else ''}" for h in hits)[:400]
                             + f") — 콤마 다중 입력 미지원은 AS-IS 와 같은 동작(사용자 판정 2026-11-18 SCP0111 '오류 아님 - AS-IS 도 멀티선택 안됨') · 실측: {(r.get('evidence') or '')[:300]}")[:1500]
            r['tobe_ref'] = 'STATIC AS-IS 조회 SP 원문(조건 파라미터 분리 여부) + E2E G9 실측'; r['precond'] = json.dumps({'asis_param': [h[1] for h in hits]}, ensure_ascii=False)
            stat.setdefault('G9_ASIS_SINGLE', 0); stat['G9_ASIS_SINGLE'] += 1

    # M3 팝업 데이터 조회 — popup_data.csv(AS-IS 개인화 팝업 ↔ TO-BE 메타 조회를 Division 값별 DB 실행, 2026-10-30 SCP0100 Measure 팝업 0건 미검출).
    #   원장 ASIS M3 행(팝업 생성 문장 file:line) 에 싣는다. 같은 문장의 항목(시트별) = FAIL 1건이라도 FAIL · 아니면 ERROR · 아니면 PASS · 전부 NA 면 NA.
    #   E2E FAIL·수동·사용자판정은 덮지 않는다.
    pd_p = P('Doc', 'verify', mid, 'popup_data.csv')
    if os.path.exists(pd_p):
        stat.setdefault('POPUP_DATA', 0)
        by_loc = {}
        for x in read_csv(pd_p):
            if x.get('asis_ref'):
                by_loc.setdefault(x['asis_ref'].split(' ')[0], []).append(x)
        order = {'FAIL': 0, 'ERROR': 1, 'PASS': 2, 'NA': 3}
        for r in rows:
            if r['rule_id'] != 'M3' or r['source'] != 'ASIS' or (r.get('tobe_ref') or '').startswith('수동') or (r.get('evidence') or '').startswith('[사용자판정]'):
                continue
            items = by_loc.get((r.get('asis_ref') or '').split(' ')[0])
            if not items:
                continue
            vs = [x['verdict'] for x in items]
            res = 'FAIL' if 'FAIL' in vs else 'ERROR' if 'ERROR' in vs else 'PASS' if 'PASS' in vs else 'NA'
            ev = ' | '.join(f"[{x['verdict']}] {x['kind']} 시트 '{x['sheet']}' ({x['tobe_ref']}): {x['note']}" for x in sorted(items, key=lambda x: order.get(x['verdict'], 9)))
            if r['row_id'] in e2e_ids and r['result'] == 'FAIL' and res != 'FAIL':
                r['evidence'] = (r['evidence'] + f" · 정적+DB 팝업 목록 {res}: {ev}")[:1500]; continue
            r['result'] = res
            r['evidence'] = f"팝업 목록 조회(TO-BE 메타 PROC 를 Division 값별 실행) — {ev}"[:1500]
            r['tobe_ref'] = 'STATIC+DB popup_data_check (AS-IS 개인화 팝업 ↔ TO-BE 메타 조회 Division 별 행수)'
            stat['POPUP_DATA'] += 1

    # W1 콤보 AS-IS 원천 비교(B4 집합·B3 순서·G7 표시 형식 10-28) — combo_oracle.json(2026-10-24). 조회조건 = 라벨, 그리드 = 바인딩으로 원장 행에 연결
    co_p = P('Doc', 'verify', mid, 'combo_oracle.json')
    if os.path.exists(co_p):
        with open(co_p, encoding='utf-8') as f:
            co = json.load(f)
        by_s = {norm(x['target']): x for x in co.get('results', []) if x['kind'] == 'SEARCH'}
        by_g = {norm(x['target']): x for x in co.get('results', []) if x['kind'] == 'GRID'}
        # 기존행 판정(EG059) — 신규행이 통과해도 기존행 후보가 틀리면 그 결과를 쓴다
        for x in co.get('results', []):
            if x['kind'] == 'GRID_EX' and x.get('b4') == 'FAIL' and (by_g.get(norm(x['target'])) or {}).get('b4') != 'FAIL':
                by_g[norm(x['target'])] = x
        stat.setdefault('W1', 0)
        for r in rows:
            if r['rule_id'] not in ('B4', 'B3', 'G7') or r['source'] not in ('SEARCH', 'COLUMN') or (r.get('tobe_ref') or '').startswith('수동'):
                continue
            if r['rule_id'] == 'G7' and r['source'] != 'SEARCH':
                continue
            if r['source'] == 'SEARCH':
                x = by_s.get(norm(r['target'].replace('조회조건', '', 1)))
            else:
                x = by_g.get(norm((re.search(r'\.([A-Za-z0-9_]+)', r['target']) or [None, ''])[1]))
            if not x:
                continue
            res, why = {'B4': (x.get('b4'), x.get('why', '')), 'B3': (x.get('b3'), x.get('b3_why', '')), 'G7': (x.get('g7'), x.get('g7_why', ''))}[r['rule_id']]
            if not res:
                continue
            extra = '' if r['rule_id'] in ('B3', 'G7') else (f" · AS-IS만 {x.get('asis_only_n', 0)} {x.get('asis_only', [])[:8]} · TO-BE만 {x.get('tobe_only_n', 0)} {x.get('tobe_only', [])[:8]}" if x.get('asis_only_n') or x.get('tobe_only_n') else '')
            r['result'] = res
            r['evidence'] = (f"[{x.get('scenario', '')}] {why}{extra} · 원천 {x.get('asis_src', '-')} · 표현 {x.get('rep', '-')}")[:1500]
            r['tobe_ref'] = f"W1 combo_oracle (AS-IS {co.get('asis_id')} DB 동시 실행 · 계정 {co.get('account')}/{co.get('group')})"
            stat['W1'] += 1
        # 2026-11-18 미검증 해소(SCP0096 cboDayWeek·cboInputValue B3/B4 '실행 경로 없음'): TO-BE 가 조회조건을 버튼 모달로 옮긴 경우 원장에 조회조건 행이 없다 →
        #   대조표 추적 행(TRACE · et COND)의 라벨 목록으로 콤보 검사 결과(조회조건 라벨 · modal 기록 포함)를 연결한다
        by_lab = {}
        for x in co.get('results', []):
            if x['kind'] == 'SEARCH':
                for k in (x.get('target'), x.get('label')):
                    if k: by_lab.setdefault(norm(k), x)
        for r in rows:
            if r['source'] != 'TRACE' or r['rule_id'] not in ('B3', 'B4') or '"et": "COND"' not in (r.get('condition') or '') or (r.get('tobe_ref') or '').startswith('수동'):
                continue
            try:
                labs = json.loads(r['condition']).get('labels') or []
            except ValueError:
                labs = []
            x = next((by_lab[norm(lb)] for lb in labs if lb and lb != '-' and norm(lb) in by_lab), None)
            if not x:
                continue
            res, why = (x.get('b4'), x.get('why', '')) if r['rule_id'] == 'B4' else (x.get('b3'), x.get('b3_why', ''))
            if not res:
                continue
            r['result'] = res; r['evidence'] = (f"[{x.get('scenario', '')}] {why} · 원천 {x.get('asis_src', '-')} · 라벨 {x.get('label', '')}")[:1500]
            r['tobe_ref'] = f"W1 combo_oracle (대조표 조건 라벨 연결 · 계정 {co.get('account')}/{co.get('group')})"
            stat['W1'] += 1
        # 2026-11-18 미검증 해소(SCP0096 B8 2행): '[측정 코드 없음] Team/Sales Site 계열 조건 X 존재' — Team(SSPM DEPT_ID 원천 규칙)이 없고 나머지 조건은
        #   '후보 = AS-IS 원천' 기대라 콤보 검사(B4) 결과로 판정한다. Team 이 있거나 B4 결과가 없는 조건이 하나라도 있으면 그대로 둔다
        for r in rows:
            mm = re.search(r'\[측정 코드 없음\] Team/Sales Site 계열 조건 ([^—]+?) 존재', r.get('evidence') or '')
            if r['rule_id'] != 'B8' or not mm:
                continue
            labs = [x.strip() for x in mm.group(1).split(',') if x.strip()]
            if not labs or any(l.lower() == 'team' for l in labs):
                continue
            got = [(l, by_lab.get(norm(l))) for l in labs]
            if any(not x or x.get('b4') not in ('PASS', 'FAIL') for _, x in got):
                continue
            bad = [l for l, x in got if x.get('b4') == 'FAIL']
            r['result'] = 'FAIL' if bad else 'PASS'
            r['evidence'] = ('Team 조건 없음 · ' + ' · '.join(f"{l} 후보 = AS-IS 원천 {x.get('b4')}({(x.get('why') or '')[:80]})" for l, x in got))[:1500]
            r['tobe_ref'] = 'W1 combo_oracle (B8 = 조건 후보 AS-IS 원천)'
            stat['W1'] += 1

    # A5(표시 여부) FAIL 중 그 컬럼이 확정 규칙·결함 원장에 언급되면 AS-IS 와 달라도 확정 요구일 수 있다 → 판정필요
    #   (2026-10-23 DMF0082: MEASURE·VERSION 표시 = DM-47 확정 요구 'Measure 컬럼 항상 표시'와 겹침)
    o2_text = ' '.join(x.get('requirement', '') + ' ' + x.get('target', '') for x in read_csv(P('tools', 'Harness', 'rules', 'confirmed_requirements.csv')))
    o2_text += ' ' + ' '.join(x.get('expected', '') + ' ' + x.get('target', '') for x in read_csv(P('Doc', 'verify', 'defects_classified.csv')) if x.get('menu_id') in (mid, 'COMMON'))
    o2_up = o2_text.upper()
    for r in rows:
        if r['rule_id'] == 'A5' and r['result'] == 'FAIL':
            col = (re.search(r'\.([A-Za-z0-9_]+)', r['target']) or [None, ''])[1]   # 2026-11-26 소문자 섞인 컬럼 이름 전체
            label = (re.search(r'\(([^)]*)\)', r['target']) or [None, ''])[1].replace('*', '').strip()
            if col == 'CHK':   # 2026-11-16 CR-104: 행 선택용 CHK 컬럼은 _trace.spec 이 행 머리 선택기 유무로 판정을 끝낸다(선택기 없음 = FAIL 유지). 룰 문구에 CHK 가 있다고 판정필요로 낮추지 않는다
                continue
            if col and (col in o2_up or (label and label.upper() in o2_up)):
                r['result'] = '판정필요'
                r['evidence'] += f" — 이 컬럼({col}/{label})이 확정 규칙·결함 원장에 언급됨: AS-IS 와 다른 확정 요구인지 확인"

    # 화면 단위 규칙(RULE_SCREEN)·조회조건(SEARCH) ← E2E smoke/auth 요약(Doc/e2e/results/_summary.csv) 반입 (2026-10-26: 원장 화면 규칙 12행이 smoke 를 돌려도 NOT_RUN 으로 남던 구멍)
    stat.setdefault('SMOKE', 0)
    import e2e_paths  # 2026-11-06: 화면별 요약(Doc/e2e/results/<ID>/_summary.csv) 우선 · 없으면 공용 색인
    summ = e2e_fresh_rows(mid)  # 20261201163041_SELF: 갱신 안 된 종류(auth 실행 실패 등)의 지난 행은 J2·J1·C1 근거에서 뺌
    ev_screen = {}  # rule → (result, evidence)
    ev_cond = {}    # (rule, norm(label)) → (result, evidence)
    V = {'OK': 'PASS', 'FAIL': 'FAIL', 'WARN': '판정필요', 'NA': 'NA', 'ERROR': 'ERROR'}
    for x in summ:
        kind, st = x.get('kind', ''), x.get('status', '')
        for part in (x.get('annotations') or '').split(' || '):
            t, _, desc = part.partition(': '); t = t.strip()
            m = re.match(r'\[(\w+)\]\s*(.+?)\((\w+)\)\s*—\s*(.*)', desc) if t in ('cond', 'common') else None
            if t == 'common' and m:
                v, name, _k2, note = m.groups()
                rule = 'K1' if re.search(r'sort|filter', name, re.I) else 'K2' if re.search(r'column|measure', name, re.I) else 'H7' if re.search(r'excel', name, re.I) else 'G3' if re.search(r'condition|reset', name, re.I) else 'K3' if re.search(r'manual', name, re.I) else ''
                if rule:
                    prev = ev_screen.get(rule)
                    # 2026-11-07 T150(SCP0084 H7): '조회된 데이터가 없습니다' 알림으로 끝난 공통 기능(Excel 다운로드 등)은 기능 결함이 아니라 측정 전제(조회 행) 미충족 → ERROR 로 반입
                    if v == 'FAIL' and re.search(r'조회된 데이터가 없|데이터가 없습니다|No data', note or ''): v = 'ERROR'; note = '[측정 전제 미충족: 조회 0행 알림] ' + (note or '')
                    res = V.get(v, '판정필요'); worse = prev and ({'FAIL': 0, 'ERROR': 1, '판정필요': 2, 'PASS': 3, 'NA': 4}.get(prev[0], 2) < {'FAIL': 0, 'ERROR': 1, '판정필요': 2, 'PASS': 3, 'NA': 4}.get(res, 2))
                    _new = f"E2E smoke 공통 '{name}' [{v}] {note[:100]}"  # 2026-11-26 T667: 같은 요약 줄이 2번 들어오면(재실행·프로젝트 2개) 같은 문구를 다시 붙이지 않음
                    ev_screen[rule] = prev if worse else (res, _new + (f" | {prev[1][:80]}" if prev and not prev[1].startswith(_new) else ''))
            elif t == 'cond' and m:
                v, name, k2, note = m.groups()
                if k2 in ('combo', 'checkbox', 'radio', 'text', 'period', 'search'): ev_cond[('G1', norm(name))] = (V.get(v, '판정필요'), f"E2E smoke 조회조건 '{name}' [{v}] {note[:100]}")
                # 2026-11-07 T159: 기준표 순서(order)·제외 조건 잔존(gone) → 화면 규칙 SC1(RULE_SCREEN · 모든 화면) — 대조표에 SC1 이 걸리는 행이 없는 화면(SCP0127)도 원장에 들어오게. 판정은 order_rule(Excel 기준)
                elif k2 == 'order':
                    # 2026-11-09 CR-098(사용자 지시 · SCP0084 조치 필요 1건 '오류 아님'): Excel 조회조건 정리 대조는 사용여부·EDIT 형태까지만 — 순서는 판정 대상 제외.
                    #   순서 실측은 참고로만 남기고(NA), 같은 SC1 행의 사용여부(gone) FAIL 은 덮지 않는다(gone 이 뒤에 와도 NA 를 덮어쓴다)
                    ev_screen.setdefault('SC1', ('NA', f"E2E smoke cond order [{v}] — 조회조건 순서는 판정 대상 제외(CR-098 · 사용자 지시 2026-11-09) · 참고 실측: {note[:300]}"))
                elif k2 == 'gone':
                    prev = ev_screen.get('SC1'); res = V.get(v, '판정필요')
                    if not prev or res == 'FAIL' or prev[0] not in ('FAIL',): ev_screen['SC1'] = (res, f"E2E smoke cond {k2} [{v}] {note[:300]}" + (f" | {prev[1][:120]}" if prev else ''))
            elif t == 'columns': ev_screen.setdefault('A5', ('PASS' if re.search(r'누락 0', desc) else 'FAIL', f'E2E smoke columns {desc[:120]}'))
            elif t in ('access', 'buttons', 'authcrud') and kind.startswith('auth'):
                # 메뉴 접근 권한이 없는 그룹(menuAccess=N)의 기대값 없는 기록은 이 화면의 J2 판정 근거가 아니다(DM Admin 은 SCP 화면 접근 대상 아님) — 2026-10-27 v57 허위 FAIL
                if re.search(r'menuAccess=N', desc) and re.search(r'expected=(\s|$)', desc):
                    ev_screen.setdefault('J2', ('NA', f'E2E {kind} {desc[:100]} — 메뉴 접근 권한이 없는 그룹(menuAccess=N)의 기록은 이 화면 J2 판정 근거가 아님(접근 대상 아님 · 버튼 권한 실측은 J1/authcrud 다른 기록)')); continue
                if re.search(r'예외: ?(TimeoutError|Error)|Timeout \d+ms exceeded', desc):  # E2E 실행 예외(클릭 타임아웃 등)는 판정이 아니라 측정 실패 — FAIL 근거로 쓰지 않음(2026-10-28 jaeuk.shin authcrud)
                    ev_screen.setdefault('J2', ('ERROR', f'[측정 실패] E2E {kind} 측정 실패(실행 예외) — {desc[:120]}')); continue  # 2026-11-26 T660
                prev = ev_screen.get('J2'); res = 'PASS' if st == 'PASS' else 'FAIL' if st == 'FAIL' else '판정필요'
                # 2026-11-07 T155(SCP0122 J2): FAIL 근거(errors 열 '[계정] 재조회 후 신규 행 존재' 등)가 evidence 에 없어 왜 FAIL 인지 알 수 없었다 → errors 를 붙인다.
                #   오류가 전부 마커 행 CRUD 왕복(저장·재조회·정리)뿐이고 버튼 권한 기대(btn_auth SAVE/INSERT/DELETE/EDIT) 불일치가 없으면 권한 판정이 아니라 측정 전제(마커 저장 불가) → ERROR
                errs = (x.get('errors') or '').strip()
                if res == 'FAIL' and errs:
                    parts = [p.strip() for p in re.split(r'<br>|\n', errs) if p.strip()]
                    marker_only = all(re.search(r'마커 행 저장|재조회 후 신규 행 존재|SAVE call-proc 없음|마커 행 정리|restored|cleaned', p) for p in parts)
                    if marker_only: res = 'ERROR'; desc = f'[측정 전제 미충족: 마커 행 CRUD 왕복 불가(저장 요청 없음·화면 검증) — 버튼 권한 기대 불일치 없음] {desc}'
                    desc = f'{desc[:100]} · 오류: {"; ".join(parts)[:300]}'
                # 2026-11-08 T164: 종전엔 FAIL 만 고정이라 T155 가 만든 ERROR(허용 계정 마커 저장 불가)가 뒤 기록의 PASS(비허용 계정 no-save)에 덮여 J2 PASS 로 둔갑(SCP0122 16:5x 실측) → 나쁜 쪽 우선(FAIL > ERROR > 판정필요 > PASS > NA)
                _rk = {'FAIL': 0, 'ERROR': 1, '판정필요': 2, 'PASS': 3, 'NA': 4}
                if prev and _rk.get(prev[0], 2) <= _rk.get(res, 2):
                    ev_screen['J2'] = (prev[0], (prev[1] + f' | E2E {kind} {desc[:160]}')[:1500])
                else:
                    ev_screen['J2'] = (res, f'E2E {kind} {desc[:420]}' + (f' | {prev[1][:200]}' if prev else ''))
            elif t == 'cascade' and kind.startswith('auth'):
                # 2026-10-27: 권한·Division CASCADE(authcrud) — J1 = Division 후보 ⊆ 계정 권한·대표 Division 포함 / C1 = Division 연동 조회조건 후보 1건 이상
                leak = (re.search(r'권한밖=(\S+)', desc) or [None, '?'])[1]; listed = (re.search(r'대표포함=(\w+)', desc) or [None, 'null'])[1]
                j1 = ('판정필요' if '후보=[]' in desc else 'PASS' if leak == '0' and listed in ('true', 'null') else
                      'FAIL' if leak not in ('0', '?') or listed == 'false' else '판정필요')   # 후보를 못 읽음 = 미확인(PASS 아님)
                dep_txt = (re.search(r'연동=(.*?)(?: 비고=|$)', desc) or [None, ''])[1]
                deps = [tuple(x.rsplit(':', 1)) for x in dep_txt.split(',') if re.search(r':\d+$', x)]
                c1 = ('PASS' if all(int(n) > 0 for _, n in deps) else 'FAIL') if deps else None
                for rule, res in (('J1', j1), ('C1', c1)):
                    if res is None: continue
                    prev = ev_screen.get(rule)
                    if prev and prev[0] == 'FAIL': continue
                    ev_screen[rule] = (res, f'E2E {kind} cascade {desc[:140]}' + (f' | {prev[1][:80]}' if prev else ''))
            elif t == 'i18n': ev_screen.setdefault('I2', ('PASS' if desc.startswith("'_' 노출 0") else 'FAIL', f'E2E smoke i18n {desc[:100]}'))
    for r in rows:
        if r['result'] != 'NOT_RUN' or (r.get('tobe_ref') or '').startswith('수동'):
            continue
        if r['source'] == 'RULE_SCREEN' and r['rule_id'] in ev_screen and '스냅샷' not in (r.get('target') or ''):  # 스냅샷 행(W8-C)은 _snap.spec 결과만(2026-11-06 smoke A5 가 헤더 스냅샷 행에 붙던 결함)
            r['result'], r['evidence'], r['tobe_ref'] = ev_screen[r['rule_id']][0], ev_screen[r['rule_id']][1][:1500], 'E2E smoke/auth 요약'; stat['SMOKE'] += 1
            # 2026-11-07 T150: smoke/auth 요약 행은 전제(precond) 가 늘 공란이라 G2 게이트가 FAIL 을 전부 '[증거 부족: 전제 기록 없음]' ERROR 로 내렸다(SCP0122 J2·SCP0131 G3 실제 FAIL 은폐) → 요약 파일·상태·시각을 전제로 기록
            try:
                _sp = e2e_paths.summary_path(mid); _st = next((x.get('status') for x in summ if x.get('kind') == 'smoke'), '')
                r['precond'] = json.dumps({'smoke': os.path.relpath(_sp, ROOT).replace('\\', '/'), 'status': _st, 'at': datetime.datetime.fromtimestamp(os.path.getmtime(_sp)).strftime('%m-%d %H:%M')}, ensure_ascii=False)[:600]
            except (OSError, StopIteration, ValueError): r['precond'] = json.dumps({'smoke': 'E2E smoke/auth 요약'}, ensure_ascii=False)
        elif r['source'] == 'SEARCH' and r['rule_id'] in ('G1', 'G2'):
            k = ('G1', norm(r['target'].replace('조회조건', '', 1)))
            # 2026-11-18 SCP0111 Model/Nickname G2 미검증: 텍스트 다중 칸의 G2('다중 선택/콤마 다중 입력 결과 반영')는 같은 칸 G9(콤마 다중값 입력 조회) 실측과 같은 내용 → G9 실측이 있으면 그것을 쓴다(smoke 동작 대체보다 앞)
            g9 = [j for j in rows if r['rule_id'] == 'G2' and j['source'] == 'SEARCH' and j['rule_id'] == 'G9' and j['target'] == r['target'] and j['result'] in ('PASS', 'FAIL')] if '텍스트/' in (r.get('expected') or '') else []
            if g9:
                r['result'], r['evidence'], r['tobe_ref'] = g9[0]['result'], f"상속(G9 콤마 다중 입력 실측) [{g9[0]['row_id']}]: {g9[0]['evidence'][:400]}", '상속(검증엔진 @verify G9)'
                r['precond'] = json.dumps({'inherit': g9[0]['row_id']}, ensure_ascii=False); stat['SMOKE'] += 1
            elif k in ev_cond:
                res, ev = ev_cond[k]
                if r['rule_id'] == 'G2': res = 'PASS' if res == 'PASS' else '판정필요'; ev = ev + ' — ALL/다중 사양은 @verify G2 미실행(6개 초과 조건) · smoke 동작 결과로 대체'
                r['result'], r['evidence'], r['tobe_ref'] = res, ev[:1500], 'E2E smoke 조회조건 동작'; stat['SMOKE'] += 1
        elif r['source'] == 'SEARCH' and r['rule_id'] == 'C1':
            t = [j for j in rows if j['source'] == 'TRACE' and j['rule_id'] == 'C1' and j['result'] not in ('NOT_RUN', '') and norm(r['target'].replace('조회조건', '', 1)) in norm(j['target'])]
            if t: r['result'], r['evidence'], r['tobe_ref'] = t[0]['result'], f"상속(TRACE {t[0]['row_id']}): {t[0]['evidence'][:300]}", '상속(검증엔진 @trace)'; stat['SMOKE'] += 1
    # 사용자판정·사용자의견 반입(2026-10-26 · 10-27 확장) — 정합검증서 xlsx 의 '사용자판정'(이전 라운드) 과 '사용자의견'(최신 라운드) 열.
    #   같은 행에 둘 다 있으면 판정 문구가 되는 '사용자의견' 이 이기고, 의견이 메모형(상세 설명/이해 불가/중복) 이면 '사용자판정' 의 판정을 유지한 채 메모만 붙인다.
    #   집계·상속(SCREEN_AGG·DEFECT/CONFIRMED) 보다 앞에 두어 사용자가 바로잡은 요소 판정이 상위 집계에도 반영되게 한다(10-27: B2 요소 PASS 인데 결함원장 B2 가 FAIL 로 남던 문제).
    MAP = [(r'^pass', 'PASS'), (r'^fail', 'FAIL'), (r'to-?be\s*기준\s*준수', 'PASS'), (r'^구현\s*필요', 'FAIL'), (r'^(na|해당\s*없음)(\s*—|$)', 'NA'),  # 2026-11-06: 직접 판정 'NA — 의견' 도 NA(종전 '$' 만이라 미반영) · '구현대상인데 미구현이면 fail' 은 조건부 지시 — W9 실측이 판정하므로 메모로만(2026-10-27)
           (r'판정\s*오류|판단\s*오류|오류\s*아님|이상\s*없음|^정상|정상\s*확인|오류\s*재현\s*안\s*됨', 'PASS'), (r'대상\s*아님|대상이\s*아니', 'NA'),
           # 2026-11-19 T345(SCP0111 v64 사용자의견 'TO-BE RULE 로 오류에서 제외' 2행 · '중복 제거' 2행): 종전엔 판정 문구로 못 읽어 메모로만 남고 FAIL 유지
           (r'to-?\s*be\s*rule(?!\s*(위반|미준수|어긋|불일치))|오류에서\s*제외', 'PASS'), (r'중복\s*제거', 'NA')]
    RX_NOTE = re.compile(r'상세\s*설명|이해\s*불가|중복|정확하게|정확한|어디서')
    EXPLAIN = {('H2', 'SetFGColor'): "AS-IS Set_ValidTextColor: Route Valid='N' 인 행은 Trans Mode~Distribution Total 셀 글자색을 '유효하지 않음' 색으로, Route Check 가 'Y' 가 아닌 행은 Route Id 글자색을 표시색으로 바꿔 보여준다 — TO-BE 그리드는 이 글자색 구분이 없음"}
    uv, un = {}, {}
    uv_src = {}
    try:
        import glob, openpyxl
        # 2026-10-28: 정합검증서 → CheckList. 사용자 의견은 CheckList 폴더, 옛 폴더, old, 이전 위치(Doc/화면분석서)의 전 버전에서 누적
        # 개선안 20261124012047_SELF_3(R83): 폴더 = harness.json paths.checklistDir + legacyChecklistDirs(make_verify_docs 와 같은 값)
        # 개선안 20261205194530_SELF: 신규 프로젝트는 루트에 tools/Docs 가 없음 → 저장소(이 파일 기준) tools/Docs 도 찾음. 프로젝트 쪽이 있으면 먼저
        for _dd in (os.path.normpath(os.path.join(HERE, '..', '..', 'Docs')), P('tools', 'Docs')):
            if os.path.isdir(_dd) and _dd not in sys.path:
                sys.path.insert(0, _dd)
        import doc_archive
        try:
            _hp = _harness_cfg().get('paths') or {}
        except (OSError, ValueError):
            _hp = {}
        _hp = _hp if isinstance(_hp, dict) else {}
        _cl_dirs = [os.path.normpath(d if os.path.isabs(d) else P(d)) for d in [_hp.get('checklistDir') or 'Doc/UI_CHECKLIST'] + list(_hp.get('legacyChecklistDirs') or []) if d]
        _cl_dirs.append(P('Doc', '화면분석서'))
        files = [f for f in doc_archive.all_versions(_cl_dirs, f'{mid}_*_CheckList_v*.xlsx')
                 + doc_archive.all_versions(_cl_dirs, f'{mid}_*_정합검증서_v*.xlsx')
                 if not re.match(rf'^{re.escape(mid)}_\d+_', os.path.basename(f)) and not os.path.basename(f).startswith('~$')]
        files = sorted(set(files), key=os.path.getmtime)
        for f in files:  # 오래된 → 최신 순으로 덮어써 최신 기입이 남는다
            try: wb = openpyxl.load_workbook(f, read_only=True, data_only=True)
            except Exception: continue
            for ws in wb.worksheets:
                rws = list(ws.iter_rows(values_only=True))
                hi = next((i for i, rr in enumerate(rws[:5]) if any(c and ('사용자판정' in str(c) or '사용자의견' in str(c)) for c in rr)), None)
                if hi is None: continue
                c_j = [k for k, c in enumerate(rws[hi]) if c and '사용자판정' in str(c)]
                c_o = [k for k, c in enumerate(rws[hi]) if c and '사용자의견' in str(c)]
                for rr in rws[hi + 1:]:
                    rid = str(rr[1]) if len(rr) > 1 and rr[1] else ''
                    if not rid: continue
                    for ci in c_j:
                        if ci < len(rr) and rr[ci] and str(rr[ci]).strip(): uv[rid] = str(rr[ci]).strip(); uv_src[rid] = 'J'
                    for ci in c_o:
                        if ci < len(rr) and rr[ci] and str(rr[ci]).strip():
                            o = str(rr[ci]).strip()
                            if any(re.search(rx, o, re.I) for rx, _ in MAP): uv[rid] = o; uv_src[rid] = 'O'
                            else: un[rid] = o
    except Exception as ex:
        print(f'[WARN] 사용자판정 반입 실패: {ex}')
    # 2026-11-04 대화로 받은 사용자 판정(CheckList 엑셀 밖) — Doc/verify/_user_verdicts_direct.csv(menu_id,row_id,verdict,opinion,decided_by,decided_at)
    #   verdict = PASS | FAIL | NA | SKIP(= 측정 제외 · NA 로 기록하고 상태(개발필요 등)는 그대로) · 엑셀 판정보다 나중(최신)으로 덮는다
    try:
        for d in read_csv(P('Doc', 'verify', '_user_verdicts_direct.csv')):
            if (d.get('menu_id') or '').upper() != mid or not (d.get('row_id') or '').strip(): continue
            vv = (d.get('verdict') or '').strip().upper()
            if vv not in ('PASS', 'FAIL', 'NA', 'SKIP', '판정필요'): continue  # 판정필요 = 사용자가 '판정 필요로 이관' 지시(2026-11-06 SCP0016 2번)
            uv[d['row_id'].strip()] = f"{vv} — {(d.get('opinion') or '').strip()} ({d.get('decided_by') or ''} {d.get('decided_at') or ''})"; uv_src[d['row_id'].strip()] = 'D'
    except Exception as ex:
        print(f'[WARN] 직접 사용자판정 반입 실패: {ex}')
    MAP = [(r'^skip', 'NA'), (r'^판정필요', '판정필요')] + MAP
    stat.setdefault('USER', 0)
    # 2026-11-08 T165: 사용자 판정의 row_id 가 이번 원장에 없으면(생성 경로 변경 — SCP0084 SC1 TRACE T-cd8baac8 → RULE_SCREEN SC1) 판정이 증발하고 regress 도 못 본다
    #   → 검사기 기준선(_checker_golden/<ID>.csv)에서 그 행의 (rule_id, target) 을 찾아 같은 (rule_id, target) 의 현재 행으로 재매핑(1행일 때만 · 추정 금지) · note 에 원 행 ID
    try:
        _now_ids = {r['row_id'] for r in rows}
        _lost = [k for k in list(uv) + list(un) if k not in _now_ids]
        if _lost:
            _gold = {g['row_id']: g for g in read_csv(P('Doc', 'verify', '_checker_golden', f'{mid}.csv'))}
            stat.setdefault('USER_REMAP', 0)
            for k in dict.fromkeys(_lost):
                g = _gold.get(k)
                if not g: continue
                cand = [r for r in rows if r['rule_id'] == g.get('rule_id') and r['target'] == g.get('target')]
                if len(cand) != 1: continue
                tgt = cand[0]['row_id']
                if k in uv and tgt not in uv: uv[tgt] = uv[k]; uv_src[tgt] = uv_src.get(k, '')
                if k in un and tgt not in un: un[tgt] = un[k]
                cand[0]['note'] = ((cand[0].get('note') or '') + f' | 사용자 판정 재매핑: 원 행 {k} 소멸 → 이 행(T165)')[:600]; stat['USER_REMAP'] += 1
    except Exception as _ex:
        print(f'[WARN] 사용자 판정 재매핑 실패(무시): {_ex}')
    for r in rows:
        u = uv.get(r['row_id']); n = un.get(r['row_id'])
        if not u and not n: continue
        r['note'] = re.sub(r'\s*\|\s*(사용자판정|사용자의견|원판정):[^|]*', '', r.get('note') or '')[:200] + (f' | 사용자판정: {u[:160]}' if u else '') + (f' | 사용자의견: {n[:160]}' if n else '')  # 이전 실행분 제거 후 1회만(누적 금지 · 2026-10-30)
        # 2026-11-27 T709(SCP0104 T-25489c40 K2) · 2026-11-28 VMO 20261128180645_SELF(잘린 마지막 겹): strip_user_layers 참고
        base_ev = strip_user_layers(r.get('evidence') or '')
        for (rid_, tg), txt in EXPLAIN.items():
            if r['source'] == 'ASIS' and r['rule_id'] == rid_ and tg in (r.get('target') or ''): base_ev = txt + ' · 실측: ' + base_ev[:300]
        res = next((val for rx, val in MAP if re.search(rx, u or '', re.I)), None) if u else None
        if res and (r.get('evidence') or '').startswith('[재실측') and r['result'] in ('PASS', 'FAIL'):  # 재실측이 확정이면 열 종류와 무관하게 옛 판정은 덮지 않음(재실측 NA 면 판정 유지)
            # 옛 '사용자판정' 열(실측 전·검사기 결함 시점의 판정)은 재실측 결과를 덮지 않는다(2026-10-28 H2 Set_ValidTextColor) — 재판정은 '사용자의견' 열로
            u0 = re.sub(r'\s+', ' ', u)[:40]
            r['note'] = (r.get('note') or '') + ' | 이전 사용자판정 ' + repr(u0) + ' 은 재실측으로 대체'
            r['evidence'] = ((r.get('evidence') or '') + ' (이전 사용자 판정 ' + repr(u0) + ' 은 검사기 결함 시점의 판정 — 재실측으로 대체)')[:1500]
            continue
        if res:
            u1 = re.sub(r'\s+', ' ', u).strip()
            r['note'] = (r.get('note') or '') + f" | 원판정:{r['result']}"  # 회귀 오라클(regress.py)이 검사기 자체의 판정을 보게 — 사용자판정으로 덮기 전 값(2026-10-29)
            r['result'] = res; r['evidence'] = (f"[사용자판정] {u1} — 실측: {base_ev[:700]}")[:1500]; r['tobe_ref'] = '수동 사용자판정(CheckList)'; stat['USER'] += 1
            r['expect_src'] = 'USER_VERDICT'; r['evidence_ref'] = {'J': 'CheckList 사용자판정 열', 'O': 'CheckList 사용자의견 열', 'D': 'Doc/verify/_user_verdicts_direct.csv'}.get(uv_src.get(r['row_id'], ''), 'CheckList')  # W8-A 3-증거
            e2e_ids.add(r['row_id'])  # 사용자 판정 행은 뒤 단계(상속·스윕)가 덮지 않는다
        elif n:
            r['evidence'] = base_ev[:1500]  # 메모형 의견(상세 설명·이해 불가·중복 등)은 note 와 정합검증서 '사용자의견' 열에만 — 증거 문장을 오염시키지 않는다(2026-10-27)
    # 그리드 컬럼 헤더 라벨 = 조회조건 기준표 라벨(CR-071 확장, 2026-10-27 사용자: SSP Incoterms 는 조회조건 라벨을 그리드에도 같이 쓰는 것이 TO-BE 룰)
    sc_names = {norm(x.get('tobe_name') or '') for x in read_csv(P('tools', 'Harness', 'rules', 'search_cond.csv')) if x['menu_id'].upper() == mid and (x.get('tobe_name') or '').strip()}
    stat.setdefault('H5_CR071', 0)
    for r in rows:
        if r['source'] != 'TRACE' or r['rule_id'] != 'H5' or r['result'] != 'FAIL' or r['row_id'] in e2e_ids and r.get('tobe_ref') == '수동 사용자판정(CheckList)': continue
        m = re.search(r"TO-BE 헤더 '([^']+)'", r.get('evidence') or '')
        if m and norm(m.group(1)) in sc_names:
            r['result'] = 'PASS'; r['evidence'] = (f"{r['evidence'].split(' — ')[0]} = 조회조건 기준표 라벨 '{m.group(1)}' — TO-BE 룰(CR-071 확장: 조회조건으로 쓰는 컬럼은 그리드 헤더도 기준표 라벨) → AS-IS 명칭과 달라도 PASS")[:1500]; r['tobe_ref'] = 'TO-BE 룰 CR-071(그리드 헤더 = 기준표 라벨)'; stat['H5_CR071'] += 1
    # ── TO-BE 룰 CR-092(사용자 지시 2026-10-30): SCP·SSP 컬럼·조회조건 라벨 'Valid' → 'Active' — 정본 tools/Harness/rules/label_alias.csv(scope·asis_label·tobe_label) ──
    #   ① H5 FAIL 중 AS-IS 'Valid' ↔ TO-BE 'Active' = PASS(명칭 변경이 룰이라 AS-IS 와 달라도 오류 아님)
    #   ② TO-BE 에 변경 전 라벨이 남아 있으면(메타 SHEET_COLUMNS.COLUMN_LABEL_NAME · 조회조건 실측 라벨 · 기준표 tobe_name · 그리드 헤더 실측) CR-092 확정규칙 행 = FAIL(실제 개발·보완 시 Active 로 변경 대상)
    stat.setdefault('H5_CR092', 0); stat.setdefault('CR092_LEFT', 0)
    def _alias_scope_ok(sc):
        ss = [x.strip().upper() for x in (sc or 'ALL').split(';') if x.strip()]
        return 'ALL' in ss or mid in ss or any(len(x) == 3 and mid.startswith(x) for x in ss)
    aliases = [x for x in read_csv(P('tools', 'Harness', 'rules', 'label_alias.csv')) if (x.get('asis_label') or '').strip() and _alias_scope_ok(x.get('scope'))]
    if aliases:
        _ss = lambda v: re.sub(r'\*', '', v or '').strip()
        amap = {norm(x['asis_label']): x for x in aliases}
        left = []
        for r in rows:
            ev = r.get('evidence') or ''
            if ev.startswith('[사용자판정]') or (r.get('tobe_ref') or '').startswith('수동') or r['rule_id'] != 'H5': continue
            m = re.search(r"AS-IS '([^']+)'\s*(?:↔|→|=)\s*TO-BE 헤더 '([^']+)'", ev)
            if not m: continue
            a_, t_ = _ss(m.group(1)), _ss(m.group(2))
            al = amap.get(norm(a_))
            if al and r['result'] == 'FAIL' and norm(t_) == norm(al['tobe_label']):
                r['result'] = 'PASS'
                r['evidence'] = (f"{ev.split(' — ')[0]} — TO-BE 룰 {al['req_id']}: SCP·SSP 라벨 '{al['asis_label']}' 은 '{al['tobe_label']}' 로 변경(AS-IS 와 달라도 PASS)")[:1500]
                r['tobe_ref'] = f"TO-BE 룰 {al['req_id']}(라벨 {al['asis_label']}→{al['tobe_label']})"; stat['H5_CR092'] += 1
            if norm(t_) in amap and r['result'] in ('PASS', 'FAIL', '판정필요'):
                left.append(('그리드 헤더(실측)', (r.get('target') or '')[:60], t_))
        meta_n = 0
        for x in read_csv(P('Doc', 'tobefacts', 'db', 'sheet_columns.csv')):
            if (x.get('program_id') or '').upper() != mid or (x.get('valid_yn') or 'Y') != 'Y': continue
            meta_n += 1; lb = _ss(x.get('column_label_name'))
            if norm(lb) in amap: left.append(('메타 SHEET_COLUMNS', f"{x.get('sheet_name')}.{x.get('column_name')}", lb))
        rt_search = {}
        try:
            with open(P('Doc', 'verify', mid, 'combo_runtime.json'), encoding='utf-8') as f: rt_search = (json.load(f).get('search') or {})
        except Exception: pass
        for k, v in rt_search.items():
            lb = _ss((v or {}).get('label') or k)
            if norm(lb) in amap: left.append(('조회조건(실측)', k, lb))
        for x in read_csv(P('tools', 'Harness', 'rules', 'search_cond.csv')):
            if x['menu_id'].upper() == mid and x.get('usage') == 'USE' and norm(_ss(x.get('tobe_name'))) in amap: left.append(('조회조건 기준표 tobe_name', x.get('asis_name') or '', x.get('tobe_name')))
        _seen = set(); left = [l for l in left if not (l in _seen or _seen.add(l))]
        hdr_n = sum(1 for r2 in rows if r2['rule_id'] == 'H5' and 'TO-BE 헤더' in (r2.get('evidence') or ''))
        for r in rows:
            if r['source'] != 'CONFIRMED': continue
            req = next((a['req_id'] for a in aliases if f"확정규칙 {a['req_id']} " in (r.get('asis_ref') or '')), None)
            if not req or (r.get('evidence') or '').startswith('[사용자판정]') or (r.get('tobe_ref') or '').startswith('수동'): continue
            pairs = ' · '.join(f"{a['asis_label']}→{a['tobe_label']}" for a in aliases if a['req_id'] == req)
            if left:
                r['result'] = 'FAIL'; stat['CR092_LEFT'] += len(left)
                r['evidence'] = (f"TO-BE 에 변경 전 라벨 잔존 {len(left)}건 — " + ' | '.join(f"{k} {w} '{l}'" for k, w, l in left[:12]) + (f" … 외 {len(left) - 12}건" if len(left) > 12 else '')
                                 + f" — TO-BE 룰 {req}({pairs}): 실제 개발·보완 시 변경 대상 — 그리드 = SHEET_COLUMNS.COLUMN_LABEL_NAME 메타 UPDATE(사내 적용 절차) · 조회조건 = 기준표 tobe_name·Form 라벨")[:1500]
                r['tobe_ref'] = f'META+E2E {req} 라벨 잔존'
            else:
                r['result'] = 'PASS'
                r['evidence'] = f"변경 전 라벨 잔존 0 — 메타 컬럼 {meta_n} · 조회조건 실측 {len(rt_search)} · 그리드 헤더 실측 {hdr_n} 검사 — TO-BE 룰 {req}({pairs})"
                r['tobe_ref'] = f'META+E2E {req}'
            e2e_ids.add(r['row_id'])  # 직접 판정 — 뒤 규칙 상속이 덮지 않게
    # J2 — 이전 실행이 남긴 'E2E smoke/auth 요약' 중 메뉴 접근 권한 없는 그룹 기록(menuAccess=N · expected 없음)은 판정 근거가 아님 → NA (2026-10-28, v57~v60 허위 FAIL)
    stat.setdefault('J2_NOACCESS', 0)
    try: summ_rows_cache = e2e_fresh_rows(mid)  # 2026-11-06 화면별 요약 우선 · 20261203144154_SELF: 갱신 안 된 종류(auth 등)의 지난 행은 J2 근거에서 뺌
    except Exception: summ_rows_cache = []
    for r in rows:
        ev0 = r.get('evidence') or ''
        if r['rule_id'] == 'J2' and r['result'] == 'FAIL' and (r.get('tobe_ref') or '').startswith('E2E smoke/auth'):
            key0 = re.sub(r'^E2E authcrud\s*', '', ev0)[:40]
            full = next(((x.get('annotations') or '') + ' ' + (x.get('errors') or '') for x in summ_rows_cache if (x.get('menu_id') or '').upper() == mid and (x.get('kind') or '') == 'authcrud' and key0 and re.sub(r'^authcrud:\s*', '', x.get('annotations') or '').startswith(key0)), ev0)
            if re.search(r'menuAccess=N', ev0) and re.search(r'expected=(\s|$)', ev0):
                r['result'] = 'NA'; r['evidence'] = (ev0 + ' — 메뉴 접근 권한이 없는 그룹(menuAccess=N)의 기록은 이 화면 J2 판정 근거가 아님(접근 대상 아님)')[:1500]; r['tobe_ref'] = 'E2E smoke/auth 요약(접근 대상 아님 · NA)'; stat['J2_NOACCESS'] += 1
            elif re.search(r'예외: ?(TimeoutError|Error)|Timeout \d+ms exceeded|허용 계정 마커 행 저장', full + ' ' + ev0):
                r['result'] = 'ERROR'; r['evidence'] = (f'[측정 실패] E2E authcrud 측정 실패(실행 예외 — 클릭 타임아웃·마커 행 저장 실패, saveCalls=0) — 권한별 CRUD 는 재실행으로 판정: {full[:300]}')[:1500]; r['tobe_ref'] = 'E2E smoke/auth 요약(측정 실패 · 재실행)'; stat['J2_NOACCESS'] += 1
    # MASTER 화면 = 권한별 CRUD(J2) 수행 안 함 — ADMIN 기준 CRUD(F1·F2·F5~F8)만 판정(2026-10-28 사용자 지시). MASTER = 메뉴 상위 계층에 '*_Master'(Supply/Demand/Shipping_Master)
    menu = {m['mnu_id']: m.get('uppr_mnu_id') or '' for m in read_csv(P('Doc', 'tobefacts', 'db', 'menu.csv'))}
    chain, m_ = [], menu.get(mid, '')
    while m_ and m_ not in chain:
        chain.append(m_); m_ = menu.get(m_, '')
    master = next((c for c in chain if c.endswith('_Master')), '')
    stat.setdefault('J2_MASTER', 0)
    if master:
        for r in rows:
            if r['rule_id'] == 'J2' and r['row_id'] not in e2e_ids:
                r['result'] = 'NA'
                r['evidence'] = f"MASTER 화면(상위 메뉴 {master}) — 권한별 CRUD 검증 대상 아님(사용자 지시 2026-10-28) · CRUD 는 ADMIN 계정 기준 F1·F2·F5~F8 행에서 판정"
                r['tobe_ref'] = 'TO-BE 룰(MASTER 화면 = ADMIN CRUD 만)'; stat['J2_MASTER'] += 1
    # Insert 위치 TO-BE 룰 CR-074(2026-10-27 사용자 판정 "정상"): 목록 그리드의 Insert 는 맨 위 — AS-IS 활성 행 위치와 달라도 PASS
    stat.setdefault('D6_CR074', 0)
    for r in rows:
        # 2026-11-09 T173(SSP0025 3번 허위 FAIL): 자동 시나리오 P05(_verify.spec.ts insertat)는 같은 현상을 '선택 행 N 위가 아니라 0 위치에 신규 행 생김' 으로 쓴다 — 문구 하나에만 걸면 CR-074 가 비껴간다.
        #   신규 행이 0(맨 위) 한 곳에만 생긴 경우만 인정(0 과 다른 위치·여러 위치는 그대로 FAIL)
        _ev = r.get('evidence') or ''
        if r['rule_id'] == 'D6' and r['result'] == 'FAIL' and ('신규행 맨 위' in _ev or re.search(r'선택 행 \d+ 위가 아니라 0 위치에 신규 행 생김', _ev)):
            r['result'] = 'PASS'; r['evidence'] = ((r.get('evidence') or '').split(' — AS-IS')[0] + ' — TO-BE 룰 CR-074(사용자 판정 2026-10-27): 세트(그룹) 구조 없는 목록 그리드의 Insert 는 맨 위(공용 DataGrid 기본) → AS-IS 활성 행 위치와 달라도 PASS')[:1500]; r['tobe_ref'] = 'TO-BE 룰 CR-074(Insert 맨 위)'; stat['D6_CR074'] += 1
    # 셀 병합 TO-BE 룰 CR-073(2026-10-27 사용자 판정 "셀병합 적용되어 있음 — 오류 아님"): 화면이 병합 대상에서 뺀 컬럼 · 왼쪽 비병합 컬럼 때문에 병합되지 않는 컬럼 = PASS
    stat.setdefault('H3_CR073', 0)
    for r in rows:
        if r['source'] != 'TRACE' or r['rule_id'] != 'H3' or r['result'] != 'FAIL': continue
        ev = r.get('evidence') or ''
        if 'TO-BE 가 이 컬럼을 병합 대상에서 뺌' in ev or 'column.allowMerging=false' in ev:
            r['result'] = 'PASS'; r['evidence'] = (ev.split(' ↔ ')[0] + ' ↔ TO-BE 는 이 컬럼을 병합 대상에서 제외(BodGrid MERGE_COLUMNS) — TO-BE 룰 CR-073: 셀 병합은 키(그룹) 컬럼만, 값 컬럼은 병합하지 않음 → AS-IS 와 달라도 PASS')[:1500]; r['tobe_ref'] = 'TO-BE 룰 CR-073(키 컬럼만 병합)'; stat['H3_CR073'] += 1
        elif '병합 대상인데 안 됨' in ev:
            r['result'] = 'PASS'; r['evidence'] = (ev.split(' — 병합 대상인데')[0] + ' — 병합 대상 컬럼이지만 왼쪽에 비병합 컬럼(SSP Incoterms·Priority·Route Count 등)이 있어 공용 CustomMergeManager 의 계층 병합 구조상 병합되지 않음 — TO-BE 룰 CR-073: 오류 아님(MERGE_COLUMNS 위치 설계 확인 권고)')[:1500]; r['tobe_ref'] = 'TO-BE 룰 CR-073(키 컬럼만 병합)'; stat['H3_CR073'] += 1
    # E4 저장 성공 메시지(MSG00004 등) — _trace 가 F1(CRUD 실저장) 결과를 원장에서 읽지만 _verify 가 뒤에 돌아 NOT_RUN 이던 결함(2026-10-28) → F1 최종 결과로 재판정
    stat.setdefault('E4_F1LINK', 0)
    f1 = [x for x in rows if x['rule_id'] == 'F1' and x['result'] in ('PASS', 'FAIL', 'ERROR') and not (x.get('tobe_ref') or '').startswith('규칙 판정 상속') and x['source'] not in ('GENERAL', 'DEFECT', 'CONFIRMED')]
    for r in rows:
        if r['rule_id'] != 'E4' or 'CRUD 실저장(@verify F1' not in (r.get('evidence') or ''):
            continue
        bad = next((x for x in f1 if x['result'] == 'FAIL'), None); good = next((x for x in f1 if x['result'] == 'PASS'), None)
        err_ = next((x for x in f1 if x['result'] == 'ERROR'), None)
        res, why = e4_from_f1(bad, good, err_)   # 2026-11-13 T292: F1 실패 1건을 성공 메시지 행마다 FAIL 로 승계하지 않는다
        head = r['evidence'].split(' — CRUD 실저장(')[0]
        r['result'] = res; r['evidence'] = f"{head} — CRUD 실저장 F1 최종 {res}: {why}"[:1500]; stat['E4_F1LINK'] += 1
    # 2026-11-13 T299: P32(후보 밖 값 행에서 복사)는 결과를 드러내 사람이 판정하는 시나리오. FAIL 로 세지 않는다
    stat.setdefault('P32_REVIEW', 0)
    for r in rows:
        if r.get('rule_id') != 'F3' or r.get('source') != 'RULE_SCREEN' or r.get('result') != 'FAIL': continue
        nr_ = p32_result(r.get('target') or '', r.get('evidence') or '')
        if nr_:
            r['result'] = nr_[0]; r['evidence'] = (nr_[1] + ' ' + (r.get('evidence') or ''))[:1500]; stat['P32_REVIEW'] += 1
    # MS1 메시지 의미 대조(2026-10-28 사용자): AS-IS MSG_ID 와 같은 뜻(문구)의 TO-BE MSG_ID 를 쓰는지 — ID 동일 여부가 아니라 의미. TO-BE 코드는 FE 페이지 폴더(주석 제외) + PKG 본문(sort_check tobe_pkg_msgs.csv)
    stat.setdefault('MS1', 0)
    ms1_rows = [r for r in rows if r['rule_id'] == 'MS1' and r['source'] == 'MSG' and not (r.get('tobe_ref') or '').startswith('수동')]
    if ms1_rows:
        try:
            sys.path.insert(0, HERE); from impl_engine import msg_mapper as _mm_; mm_ = _mm_()
        except Exception:
            mm_ = lambda x: ('', '')
        nmz = lambda t: re.sub(r"""[\s.,!?。！？:;'"`·~\-_()\[\]]""", '', re.sub(r'\{\s*\d+\s*\}', '{n}', str(t or '')).lower())
        tobe_txt = {}
        for x in read_csv(P('Doc', 'tobefacts', 'db', 'msg_master.csv')):
            if x.get('msg_id', '').startswith('MSG') and x.get('lang_cd', '').upper() == 'KO': tobe_txt[x['msg_id']] = x.get('msg_nm', '')
        used = {}
        try:
            plan = json.load(open(P('Doc', 'e2e', 'specs', f'{mid}.plan.json'), encoding='utf-8'))
            # 대조표 경로가 비면 dirname 이 nscm-fe 가 되어 node_modules 까지 훑다 멈췄다(2026-10-31 DMF0005 judge 2시간 정지) → routePath(feature/page)로 페이지 폴더를 찾는다
            if plan.get('asisMapping'):
                fe_dir = os.path.dirname(P('nscm-fe', *re.split(r'[\\/]', plan['asisMapping'])))
            else:
                rp_ = [x for x in re.split(r'[\\/]', plan.get('routePath') or '') if x]
                fe_dir = P('nscm-fe', 'features', rp_[0], 'src', 'pages', rp_[-1]) if len(rp_) >= 2 else ''
        except Exception:
            fe_dir = ''
        if fe_dir and os.path.isdir(fe_dir):
            for root_, dirs_, files in os.walk(fe_dir):
                dirs_[:] = [d_ for d_ in dirs_ if d_ != 'node_modules']
                for fn_ in files:
                    if not re.search(r'\.(tsx?|js)$', fn_): continue
                    src_ = open(os.path.join(root_, fn_), encoding='utf-8', errors='ignore').read()
                    src_ = re.sub(r'/\*.*?\*/', '', src_, flags=re.S); src_ = re.sub(r'(^|[^:])//[^\n]*', r'\1', src_)  # 주석 제외(AS-IS ID 를 주석에 적어 둔 것은 사용이 아님)
                    for mid_ in re.findall(r'MSG\d{5}', src_): used.setdefault(mid_, set()).add('FE ' + fn_)
            # 2026-11-06 사용자(SCP0037 9번 MSG00006 오류 아님): 상수 파일(*.constants.ts)에 `KEY: 'MSGnnnnn'` 로 정의만 되고 폴더 안 어디서도 KEY 를 쓰지 않으면
            #   그 ID 는 '사용' 이 아니다(실제 처리는 공용 useProcMutation 기본 — 서버 메시지 → 없으면 MSG00003 · 성공 MSG00002). 정의만 있는 ID 는 used 에서 뺀다.
            try:
                _srcs = {}
                for root_, dirs_, files in os.walk(fe_dir):
                    dirs_[:] = [d_ for d_ in dirs_ if d_ != 'node_modules']
                    for fn_ in files:
                        if re.search(r'\.(tsx?|js)$', fn_):
                            t_ = open(os.path.join(root_, fn_), encoding='utf-8', errors='ignore').read()
                            _srcs[fn_] = re.sub(r'(^|[^:])//[^\n]*', r'\1', re.sub(r'/\*.*?\*/', '', t_, flags=re.S))
                _unused_const = {}
                for fn_, t_ in _srcs.items():
                    if not fn_.endswith('.constants.ts'): continue
                    others = '\n'.join(v for k, v in _srcs.items() if k != fn_)
                    for key_, mid_ in re.findall(r"\b([A-Z][A-Z0-9_]+)\s*:\s*'(MSG\d{5})'", t_):
                        if not re.search(r'\b' + re.escape(key_) + r'\b', others) and not re.search("'" + mid_ + "'", others):
                            _unused_const.setdefault(mid_, []).append(f'{key_}@{fn_}')
                for mid_, keys_ in _unused_const.items():
                    if mid_ in used and all(u.startswith('FE ') and u.endswith('.constants.ts') for u in used[mid_]):
                        used.pop(mid_, None); stat.setdefault('MS1_CONST_UNUSED', 0); stat['MS1_CONST_UNUSED'] += 1
                        print(f"[MS1] {mid_}: 상수 정의만 있고 미사용({', '.join(keys_)}) — 사용으로 치지 않음(실제 처리 = 공용 useProcMutation 기본 MSG00003/MSG00002)")
            except Exception as _ex:
                print(f'[WARN] MS1 상수 사용 분석 실패: {_ex}')
        for x in read_csv(P('Doc', 'verify', mid, 'tobe_pkg_msgs.csv')):
            for mid_ in (x.get('msg_ids') or '').split(','):
                if mid_: used.setdefault(mid_, set()).add(f"PKG {x.get('pkg')}.{x.get('proc')}")
        fe_default = {}  # T112(2026-11-06): FE 가 t('MSGnnnnn', '_기본 문구') · { msgId: MSG.KEY, message: '_문구' } 로 둔 기본 문구 — TO-BE 미등록 ID 의 실제 화면 문구
        try:
            if fe_dir and os.path.isdir(fe_dir):
                cmap_ = {}; srcs_ = []
                for root_, dirs_, files in os.walk(fe_dir):
                    dirs_[:] = [d_ for d_ in dirs_ if d_ != 'node_modules']
                    for fn_ in files:
                        if re.search(r'\.(tsx?|js)$', fn_): srcs_.append(open(os.path.join(root_, fn_), encoding='utf-8', errors='ignore').read())
                for t_ in srcs_:
                    for k_, m_ in re.findall(r"\b([A-Z][A-Z0-9_]+)\s*:\s*'(MSG\d{5})'", t_): cmap_[k_] = m_
                    for m_, txt_ in re.findall(r"'(MSG\d{5})'\s*,\s*'_?([^']{2,160})'", t_): fe_default.setdefault(m_, txt_)
                for t_ in srcs_:
                    for k_, txt_ in re.findall(r"MSG\.([A-Z][A-Z0-9_]+)\s*,\s*message:\s*'_?([^']{2,160})'", t_):
                        if k_ in cmap_: fe_default.setdefault(cmap_[k_], txt_)
        except Exception as _ex:
            print(f'[WARN] FE 기본 문구 수집 실패: {_ex}')
        _CATS = [('저장 성공', r'저장.*(되었습니다|완료|성공)|성공적으로 저장'), ('저장 실패', r'저장.*실패'), ('중복', r'중복'), ('필수 입력', r'필수|입력하(세요|십시오)'), ('확인 질문', r'하시겠습니까'), ('삭제', r'삭제')]
        def _cat(txt):
            for nm_, rx_ in _CATS:
                if re.search(rx_, str(txt or '')): return nm_
            return ''
        e4_by_msg = {}
        for x in rows:
            if x['rule_id'] == 'E4' and x['source'] == 'ASIS' and x['result'] in ('PASS', 'FAIL'): e4_by_msg.setdefault(x['target'], []).append(x)
        # T788(2026-12-01 SCP0028 V-1a428856 MSG00284 'E4 실측 없음'): 팝업 버튼 결과 분기 메시지는 ASIS E4 행이 아니라 대조표 E4 행(대상 = 메시지 ID)과 ASIS G1 행이 잰다 → ASIS E4 실측이 없는 메시지만 그 행을 실측으로 본다
        _e4_asis = set(e4_by_msg)
        for x in rows:
            if x['target'] not in _e4_asis and re.fullmatch(r'MSG\d+', x['target'] or '') and x['result'] in ('PASS', 'FAIL') and ((x['rule_id'] == 'E4' and x['source'] == 'TRACE') or (x['rule_id'] == 'G1' and x['source'] == 'ASIS'))                     and (x.get('tobe_ref') or '').startswith('E2E'): e4_by_msg.setdefault(x['target'], []).append(x)
        # 2026-11-06(SCP0084 12번 MSG00003 사용자 판정 '오류에서 제외'): 같은 메시지 ID 의 한 행에 사용자 판정이 있으면 그 메시지는 판정 완료 —
        #   종전엔 사용자 판정 행을 빼고 남은 사용 위치 행(V-65679e0b)이 새 대표가 되어 같은 FAIL 이 다시 올라왔다
        ms1_done = {r['target']: r['row_id'] for r in rows if r['rule_id'] == 'MS1' and r['source'] == 'MSG' and (r.get('tobe_ref') or '').startswith('수동')}
        def _ms1_unreach(r_):
            m0 = re.match(r'(\w+\.cs):(\d+)', r_.get('asis_ref') or '')
            if not m0:
                return ''
            try:
                _rt = _harness_cfg().get('asisSrcRoot') or P('GSCM')
            except (OSError, ValueError):
                _rt = P('GSCM')
            for f_ in read_csv(XP('screens', asis_id, 'files.csv')):
                if os.path.basename((f_.get('file') or '').replace(chr(92), '/')) == m0.group(1):
                    fp_ = os.path.join(_rt, (f_.get('file') or '').replace(chr(92), os.sep))
                    if os.path.exists(fp_):
                        u_ = unreachable_catch(open(fp_, encoding='utf-8-sig', errors='replace').read().splitlines(), int(m0.group(2)))
                        return f'{m0.group(1)}:{u_}' if u_ else ''
            return ''
        for r in ms1_rows:
            m_ = r['target']; mapped, atext = mm_(m_); mt = tobe_txt.get(mapped, ''); same_txt = tobe_txt.get(m_, '')
            if m_ in ms1_done:  # 같은 메시지 ID 는 사용 위치마다 행이 있어도 판정은 1건(2026-10-29 SCP0020 MSG00109 ×7 허위 FAIL 집계)
                r['result'] = 'NA'; r['evidence'] = f"같은 메시지 {m_} — [{ms1_done[m_]}] 에서 판정(이 행은 사용 위치 {(r.get('condition') or '')[:60]})"; r['tobe_ref'] = 'MS1 집계(메시지 ID 1건)'; stat['MS1'] += 1
                continue
            ms1_done[m_] = r['row_id']
            _tobe_use_txt = same_txt[:60] if same_txt else ('미등록(SCM_ADM_MSG_M 행 없음) → 화면엔 FE 기본 문구 ' + repr((fe_default.get(m_) or '?')[:40]))
            where_map = sorted(used.get(mapped, [])) if mapped else []; where_same = sorted(used.get(m_, []))
            head = f"AS-IS {m_} '{(atext or '')[:40]}' → 같은 문구의 TO-BE ID {mapped or '없음'}{(' ' + repr(mt[:40])) if mt else ''}"
            if mapped and where_map:
                res, why = 'PASS', f"TO-BE 가 {mapped} 사용({', '.join(where_map[:3])}) — 의미 일치" + (f" · AS-IS ID {m_} 는 TO-BE 에서 '{same_txt[:30]}'(다른 뜻)이라 쓰지 않음(정상)" if same_txt and nmz(same_txt) != nmz(atext) else '')
            elif where_same and same_txt and nmz(same_txt) == nmz(atext):
                res, why = 'PASS', f"TO-BE 가 같은 ID {m_} 사용({', '.join(where_same[:3])}) — TO-BE 문구도 같음"
            elif _cat(atext) and any(_cat(tobe_txt.get(u, '')) == _cat(atext) for u in used if u != m_):
                u2 = next(u for u in used if u != m_ and _cat(tobe_txt.get(u, '')) == _cat(atext))
                res, why = 'PASS', f"TO-BE 가 같은 유형({_cat(atext)})의 ID {u2} '{tobe_txt.get(u2, '')[:30]}' 사용({', '.join(sorted(used[u2])[:2])}) — 문구는 다르나 의미 같음(AS-IS 건수 자리표시자 생략 등)"
            elif where_same and not same_txt and fe_default.get(m_) and nmz(fe_default[m_]) == nmz(atext):
                res, why = 'PASS', f"TO-BE 가 같은 ID {m_} 사용({', '.join(where_same[:2])}) — SCM_ADM_MSG_M 미등록이지만 FE 기본 문구 '{fe_default[m_][:40]}' = AS-IS 문구(같은 문구 사용 · 등록만 권장 · T112)"
            elif where_same and same_txt and _cat(atext) and _cat(same_txt) == _cat(atext):
                res, why = 'PASS', f"TO-BE 가 같은 ID {m_} 를 같은 유형({_cat(atext)})의 문구 '{same_txt[:40]}' 로 사용({', '.join(where_same[:2])}) — AS-IS '{(atext or '')[:40]}' 와 뜻 같음(문구 차이는 오류 아님 · T112)"
            elif where_same:
                # 2026-11-06 사용자 지시(SCP0084 12번·SCP0037 9번): AS-IS 코드·문구 / TO-BE 가 쓰는 코드·문구(위치) / 같은 문구의 TO-BE 코드(처리 방법)를 나란히 적어 사람이 바로 대조하게
                #   T105: TO-BE 가 같은 ID 를 TO-BE 뜻(예 MSG00004='수정한 내용이 없습니다')으로 쓰는 것 자체는 결함이 아니다 — AS-IS 상황(저장 성공/실패)은 공용 useProcMutation 기본 처리가 맡으면 PASS, 그 외는 사람 판정
                _tobe_cat = _cat(same_txt) if same_txt else ''
                if _cat(atext) in ('저장 성공', '저장 실패') and _tobe_cat != _cat(atext):
                    res, why = 'PASS', f"AS-IS {m_} '{(atext or '')[:40]}'(저장 결과) ↔ TO-BE 는 같은 ID {m_} 를 '{same_txt[:40]}' 뜻으로 씀({', '.join(where_same[:2])}) — AS-IS 상황은 공용 useProcMutation 기본 처리(성공 MSG00002 토스트 · 실패 서버 메시지→MSG00003 Alert)가 담당 · 같은 문구 TO-BE 코드 {mapped or '없음'}"
                else:
                    res, why = '판정필요', (f"[AS-IS] {m_} '{(atext or '')[:60]}' ({(r.get('asis_ref') or '')[:60]}) | [TO-BE 사용] {m_} "
                                        f"'{_tobe_use_txt}' ({', '.join(where_same[:3])}) | "
                                        f"[같은 문구 TO-BE 코드] {mapped + ' ' + repr(mt[:60]) if mapped else '없음'} → {('TO-BE 는 ' + mapped + ' 로 처리') if mapped else '신규 등록(MSG01001+) 후 처리'}")
            else:
                e4s = e4_by_msg.get(m_, [])
                if any(x['result'] == 'PASS' for x in e4s): res, why = 'PASS', f"TO-BE 코드에 {m_}/{mapped or '-'} 직접 참조 없음(공통 처리) — E4 실측 알림 문구 일치: {next(x for x in e4s if x['result'] == 'PASS')['evidence'][:120]}"
                elif e4s: res, why = 'NA', f"TO-BE 코드에 {m_}/{mapped or '-'} 참조 없음 — 이 상황의 메시지 유무·문구는 E4 행에서 판정(E4 실측 {e4s[0]['result']}: {e4s[0]['evidence'][:100]}) · MS1 은 'ID 를 다른 뜻으로 쓰는지' 만 본다"
                elif mapped and _cat(atext) in ('저장 성공', '저장 실패'): res, why = 'PASS', f"TO-BE 화면 코드에 {m_}/{mapped} 참조 없음 — 저장 결과 메시지는 공용 useProcMutation 기본 처리(성공 MSG00002 토스트 · 실패 서버 메시지→없으면 MSG00003 Alert, useCustomQueryClient.ts:203-211)가 담당 · 같은 뜻(AS-IS '{(atext or '')[:30]}')"
                elif not mapped: res, why = 'NA', f"TO-BE 메시지 사전에 같은 문구 없고 TO-BE 코드에 {m_} 참조도 없음 — TO-BE 가 이 메시지를 쓰지 않음(해당 상황의 처리 여부는 E4·D1 등 동작 행에서 판정 · 필요하면 MSG01001+ 신규 등록)"
                elif _ms1_unreach(r): res, why = 'NA', f"TO-BE 코드에 {m_}/{mapped} 참조 없음 — AS-IS {_ms1_unreach(r)} 의 try 본문에 형식 변환이 없어 나올 수 없는 메시지(T805)"
                # 2026-11-26 T667(checker_defect_scan K3): TO-BE 에 같은 문구 ID 가 있는데 코드 참조도 E4 실측도 없음 = 재지 못함 → 미검증(11-11 결정 · 해당없음 아님)
                else: res, why = 'ERROR', f"[미검증] TO-BE 코드(FE {os.path.basename(fe_dir) or '-'} 폴더 · PKG)에 {m_}/{mapped} 참조 없음 · E4 실측 없음 — 공통 컴포넌트 메시지이거나 미구현(E4 행에서 판정) — 수동 검수"
            r['result'] = res; r['evidence'] = f"{head} — {why}"[:1500]; r['tobe_ref'] = 'STATIC msgmap(문구 일치) + 코드 사용 ID'; stat['MS1'] += 1

    # T8 측정 경로 편중(2026-10-29 SCP0096 Working Time Default 0~7·정수 미검출): 검사기가 'Insert 없음/신규행 없음' 을 이유로 못 돈 행은
    #   신규행 전용(D4 · 조건 '신규행')만 대상 없음이다. 입력 검증(E1·E2·E5·E6)·색(H2)·연쇄(C2·C3·C6)·표시(D5·A2·I2)는 편집 가능한 기존행으로 측정해야 하므로
    #   아래 판정필요→NA 정리로 묻지 않고 ERROR '[측정 경로 누락]'(미검증)으로 드러낸다 — 검사기가 다시 신규행만 전제하면 CheckList 에 보인다
    stat.setdefault('PATH_GAP_ERROR', 0)
    for r in rows:
        ev = r.get('evidence') or ''
        if r['result'] not in ('판정필요', 'NA') or ev.startswith('[사용자판정]') or '(권한)' in ev:
            continue
        if r['rule_id'] in ('E1', 'E2', 'E5', 'E6', 'H2', 'C2', 'C3', 'C6', 'D5', 'A2', 'I2') and (r.get('condition') or '') != '신규행' \
                and re.search(r'Insert 버튼 (비노출|없음)', ev) and not re.search(r'신규행 조건 행|D4\)', ev):
            r['result'] = 'ERROR'; r['evidence'] = ('[측정 경로 누락] Insert 가 없다는 이유로 검사하지 않음 — 이 규칙은 기존행으로 측정해야 함(검사기 결함 T8) — ' + ev)[:1500]
            r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 측정 경로 누락'; stat['PATH_GAP_ERROR'] += 1

    # 판정필요 정리(2026-10-28 사용자: 판정필요는 A1 건수 차이 외 남기지 않음)
    #  · K3 그리드 조작: 실측한 하위 항목은 PASS 이고 '미포함' 항목(팝업 그리드·Sort/Filter 동적 컬럼)이 남은 행 → NA 수동 검수(W7), 실측 결과는 증거에 유지
    #  · C3/C6 '원천 … 신규행 편집 불가'·'연쇄 원천 해석 불가': 검사기가 원천 셀을 열 수 없어 측정 못 함(검사기 한계) → NA 수동 검수(W7)
    stat.setdefault('REVIEW_SWEEP', 0)
    # 2026-11-18 K3 '미포함' 항목 보완 재료 — eg 팝업 그리드 실측(popup_results.json) · 같은 원장의 K1(정렬·필터)·동적 칸 정렬·붙여넣기 행
    _pop = []
    _pp = P('Doc', 'verify', mid, 'eg', 'popup', 'popup_results.json')
    if os.path.exists(_pp):
        try:
            _d = json.load(open(_pp, encoding='utf-8')); _pop = _d if isinstance(_d, list) else (_d.get('results') or [])
        except (OSError, ValueError):
            _pop = []

    # 2026-11-18 SSP0020 K3 4행 허위 FAIL: 연결 대상(eg 팝업 COUNT·EG-5f17da99)은 아래 정적 판정 단계에서 NA(양쪽 건수 표시 없음)로 바뀌는데
    #   이 연결은 그보다 앞에서 원 판정 FAIL 을 읽었다 → 연결 대상의 판정은 정적 판정을 반영한 값으로 읽는다
    try:
        _k3sv = {x['row_id']: x for x in read_csv(P('Doc', 'verify', mid, 'static_verdicts.csv')) if (x.get('row_id') or '').strip()}
    except Exception:
        _k3sv = {}
    _k3svre = [(re.compile(k[3:]), v) for k, v in _k3sv.items() if k.startswith('re:')]

    def _k3_eff(x):
        res = x.get('result') or ''
        if (x.get('evidence') or '').startswith(('[사용자판정]', '[정적 판정]')):
            return res
        v_ = _k3sv.get(x.get('row_id', ''))
        if not v_ and _k3svre:
            _key = f"{x.get('source', '')}|{x.get('rule_id', '')}|{x.get('target', '')}"
            v_ = next((v for rx_, v in _k3svre if rx_.search(_key)), None)
        if not v_ or v_.get('result') not in ('PASS', 'FAIL', 'NA') or not (v_.get('basis') or '').strip() or res in ('PASS', 'NA'):
            return res
        if res == 'FAIL' and (v_.get('fail_override') or '').upper() != 'Y':
            return res
        return v_['result']

    def _k3_pop_fail(x):
        """eg 팝업 결과 FAIL 이 원장 EG 행(대상 '<화면> 팝업 <cls> <trig> <check>')에서 정적 판정으로 FAIL 이 아니게 됐으면 False"""
        tg = f"{x.get('screen', mid)} 팝업 {x.get('cls', '')} {x.get('trig', '')} {x.get('check', '')}"
        rs_ = [y for y in rows if (y.get('target') or '') == tg]
        return not rs_ or any(_k3_eff(y) == 'FAIL' for y in rs_)

    def _k3_scope_na(r):
        """2026-11-18 결함 유형 행의 대상이 이 화면에 없으면 근거 문자열 · 아니면 ''.
        ① 대상이 신규행·Insert 인데 이 화면에 Insert 가 없다(원장 화면 실측·AS-IS 행 근거)
        ② 대상 컬럼 이름(영문 'X·Y 컬럼')이 이 화면 그리드 컬럼(원장 COLUMN 행 binding·라벨)에 하나도 없다"""
        t = re.sub(r'^\[[^\]]*\]\s*', '', r.get('target') or '') + ' ' + (r.get('condition') or '')
        ni = [j for j in rows if j.get('source') in ('RULE_SCREEN', 'ASIS') and re.search(r'Insert (버튼 )?없음|Insert 없음\(수정 저장형\)|Insert 버튼 비노출', j.get('evidence') or '')]
        if ni and re.search(r'신규|Insert|INSERT|행 추가', t):
            return f"이 화면 Insert(신규행) 없음 — 신규행 결함 유형 대상 아님 · 근거 [{ni[0]['row_id']}] {(ni[0].get('evidence') or '')[:80]}"
        nn = lambda s: re.sub(r'[^a-z0-9가-힣]', '', (s or '').lower())
        cols = []
        for c in rows:
            if c.get('source') == 'COLUMN':
                mm = re.match(r'^[^.]*\.([A-Za-z0-9_<>:]+)\s*(?:\(([^)]*)\))?', c.get('target') or '')
                if mm: cols.append((nn(mm.group(1)), nn(mm.group(2) or '')))
        head = re.split(r'컬럼|셀', re.sub(r'\([^)]*\)', '', re.sub(r'^\[[^\]]*\]\s*', '', r.get('target') or '')))[0]
        names = [m.group(0).strip() for part in re.split(r'[·/,]', head) for m in [re.search(r'[A-Za-z][A-Za-z .]{1,30}$', part.strip())] if m]
        names = [x for x in names if len(nn(x)) >= 3 and len(x.split()) <= 3]
        if not cols or not names or not re.search(r'컬럼|셀', r.get('target') or ''):
            return ''
        hit = [x for x in names if any(nn(x) == lb or (lb and nn(x) in lb) or nn(x) in bd.replace('_', '') for bd, lb in cols)]
        return '' if hit else f"대상 컬럼 {', '.join(names)} 이 이 화면 그리드 컬럼 {len(cols)}개에 없음 — 결함 유형 대상 아님"

    def _meta_req_none():
        """2026-11-19 미검증 해소(SCP0096 V-24927c17 E3 확정 요건 '그리드 필수 컬럼 Setting(Div 별 META)'): TO-BE 메타(Doc/tobefacts/db/sheet_columns.csv)의
        이 화면 칸 중 USER_SELECTABLE_FLAG='N'(필수) 칸이 사업부 전부에서 0개면 근거 문자열 · 메타 행이 없거나 필수 칸이 있으면 ''"""
        meta = [x for x in read_csv(P('Doc', 'tobefacts', 'db', 'sheet_columns.csv')) if (x.get('program_id') or '').upper() == mid]
        if not meta:
            return ''
        if any((x.get('user_selectable_flag') or '').strip().upper() == 'N' for x in meta):
            return ''
        divs = sorted({(x.get('division_id') or '').strip() or '공통' for x in meta})
        nofp = [j for j in rows if j.get('rule_id') == 'E3' and j.get('result') == 'PASS' and re.search(r'필수 칸 오탐 없음|필수 오탐', j.get('evidence') or '')]
        return (f"이 화면 TO-BE 메타(sheet_columns.csv) {len(meta)}칸 · 사업부 {', '.join(divs)} 중 USER_SELECTABLE_FLAG='N'(필수) 0칸, 필수 컬럼 정의 없음, 컬럼셋팅 필수 표시·저장 필수 검증 대상 칸 없음"
                + (f" · 저장 필수 오탐 없음 실측 [{nofp[0]['row_id']}]" if nofp else ''))

    def _no_text_cond():
        """2026-11-18: 원장 조회조건(SEARCH) 항목이 하나 이상이고 모두 텍스트 입력칸이 아니면 근거 문자열 · 아니면 ''.
        텍스트 아님 = 그 조건에 콤보 후보 행(B4)이 있거나 G8 행이 '텍스트 입력칸이 아님' 해당없음"""
        conds = {}
        for j in rows:
            if j.get('source') == 'SEARCH' and (j.get('target') or '').startswith('조회조건 '):
                conds.setdefault(j['target'][5:].strip(), []).append(j)
        if not conds:
            return ''
        why = []
        for nm, js in conds.items():
            if any(j['rule_id'] == 'B4' for j in js):
                why.append(f"{nm}=콤보"); continue
            g8 = [j for j in js if j['rule_id'] == 'G8' and j.get('result') == 'NA' and '텍스트 입력칸이 아님' in (j.get('evidence') or '')]
            if g8:
                why.append(f"{nm}=텍스트 아님"); continue
            return ''
        return f"조회조건 {len(conds)}개({', '.join(why)})"

    def _k3_cover(ev):
        """미포함 항목을 다른 실측으로 채울 수 있으면 (PASS|FAIL, 근거) · 하나라도 실측이 없으면 None(미검증 유지)"""
        items = []
        for m in re.finditer(r'미포함: ([^→|]*)', ev):
            items += [x.strip() for x in re.split(r',\s*', m.group(1)) if x.strip()]
        m2 = re.search(r'—\s*([^()]*?)\s*등 별도 확인', ev)
        if m2:
            items += [x.strip() for x in m2.group(1).split('·') if x.strip()]
        if not items:
            return None
        ok, bad = [], []
        for it in dict.fromkeys(items):
            if '팝업' in it and not _pop and any((x.get('target') or '').startswith('MODAL:(none)') for x in rows):
                # 2026-11-18 미검증 해소(SCP0096 K3 5행): 대조표가 '팝업/모달 없음'(MODAL:(none))이고 eg 팝업 검사가 0건인 화면 = 팝업 그리드 항목은 대상 없음
                ok.append(f"{it} = 이 화면 팝업 없음(대조표 MODAL:(none) · eg 팝업 검사 0건)")
                continue
            if '팝업' in it:
                cs = [x for x in _pop if x.get('check') in ('NO_COL', 'COUNT', 'SELECT_MODE', 'GRID_SORT', 'GRID_FILTER', 'GRID_KEYS')]
                if not cs or any(x.get('result') not in ('PASS', 'NA', 'FAIL') for x in cs):
                    return None
                fs = [x for x in cs if x.get('result') == 'FAIL' and _k3_pop_fail(x)]
                (bad if fs else ok).append(f"{it} = eg 팝업 그리드 {len(cs)}검사({', '.join(sorted({x['check'] for x in cs}))}) {'FAIL ' + fs[0]['check'] if fs else 'PASS'}")
                continue
            if '동적' in it:
                rs = [x for x in rows if x['source'] == 'RULE_SCREEN' and '동적 칸 정렬' in (x.get('target') or '')]
            elif re.search(r'Sort|Filter|정렬', it):
                # 2026-11-20 T382(SSP0014 V-f10c20d5 K3 허위 FAIL): 메인 그리드 정렬·필터 항목에 팝업 그리드 검사 행(eg 팝업 'SSP0014 팝업 … CELL:USER_ID GRID_FILTER_COUNT')까지 넣어
                #   팝업 건수 FAIL 이 메인 그리드 근거가 됐다 → 팝업 그리드 행(대상 '팝업 '·'CELL:'·'COND:')은 뺀다(팝업 항목은 위 '팝업' 분기가 따로 본다)
                rs = [x for x in rows if x['rule_id'] == 'K1' and x['source'] in ('RULE_SCREEN', 'SEARCH') and not _k3_popup_row(x)]
            elif '붙여넣기' in it:
                rs = [x for x in rows if x['rule_id'] != 'K3' and x['source'] in ('RULE_SCREEN', 'TRACE') and '붙여넣기' in (x.get('target') or '')]
            else:
                return None
            ms = [x for x in rs if _k3_eff(x) in ('PASS', 'FAIL')]
            # 2026-11-20 T383(SSP0014 V-22a8c711 K3 ERROR): 미포함 항목 'Sort/Filter 동적 컬럼' 의 연결 행이 해당없음 1건뿐(V-b9170dce '동적 기간 칸 없음')이면
            #   실측 없음으로 보아 행 전체를 미검증으로 남겼다 → 연결 행이 전부 해당없음(원장 근거 있음)이면 그 항목은 대상 없음으로 채운다
            if not ms and rs and all(_k3_eff(x) == 'NA' for x in rs):
                ok.append(f"{it} = 대상 없음 " + ', '.join(f"[{x['row_id']}] NA({(x.get('evidence') or '')[:50]})" for x in rs[:2]))
                continue
            if not ms or any(_k3_eff(x) in ('ERROR', '판정필요', 'NOT_RUN') for x in rs):
                return None
            fs = [x for x in ms if _k3_eff(x) == 'FAIL']
            (bad if fs else ok).append(f"{it} = " + ', '.join(f"[{x['row_id']}] {_k3_eff(x)}" for x in (fs or ms)[:3]))
        return ('FAIL' if bad else 'PASS', ' · '.join(bad + ok))
    # 2026-11-18 미검증 해소(SCP0096 V-66111d89): 신규행 조건 컬럼 행인데 TO-BE Insert 비노출이고 AS-IS 도 Insert 없음(수정 저장형 · 원장 ASIS 행 근거) = 대상 없음
    _asis_noins = [j for j in rows if j.get('source') == 'ASIS' and 'Insert 없음(수정 저장형)' in (j.get('evidence') or '')]
    # T777(2026-12-01 SSP0014 신규행 조건 12행): 근거를 실측 증거 문구에서만 찾아, 검사기 문구가 바뀌면 근거가 사라졌다 → AS-IS Insert 본문이 빈 원문 사실(actions_entries·actions)을 먼저 쓴다
    _noop0 = _asis_insert_noop(asis_id)
    if _noop0:
        _asis_noins = [{'row_id': 'AS-IS 원문', 'evidence': f'Insert {_noop0}'}]
    if _asis_noins:
        for r in rows:
            if r.get('source') in ('COLUMN', 'RULE_SCREEN') and re.search(r'신규 ?행', (r.get('condition') or '') + ' ' + (r.get('target') or '')) and re.search(r'Insert 버튼 (비노출|없음)', r.get('evidence') or '') and r['result'] in ('판정필요', 'ERROR', 'NOT_RUN', ''):
                r['result'] = 'NA'; r['evidence'] = (f"AS-IS·TO-BE 모두 Insert 없음(AS-IS 근거 [{_asis_noins[0]['row_id']}] {_asis_noins[0]['evidence'][:80]}) — 신규행 조건 대상 없음 · " + (r.get('evidence') or ''))[:1500]
                r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 신규행 없음(양쪽)'
    # 2026-11-18 미검증 해소(SCP0096 T-46eaf186): 연쇄(C1) 행의 AS-IS 핸들러 본문이 비어 있으면(주석·빈 줄뿐) 하위 연쇄가 없다 — 원문 위치 근거로 대상 없음
    for r in rows:
        if r['rule_id'] != 'C1' or r['result'] not in ('판정필요', 'ERROR', 'NOT_RUN', '') or not re.search(r'AS-IS 핸들러 (\w+)', r.get('evidence') or ''):
            continue
        hn = re.search(r'AS-IS 핸들러 (\w+)', r['evidence']).group(1)
        loc = _asis_empty_handler(asis_id, hn)
        if loc:
            r['result'] = 'NA'; r['evidence'] = (f"AS-IS 핸들러 {hn} 본문 비어 있음({loc}) — 하위 CASCADE 없음 · " + r['evidence'])[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · AS-IS 빈 핸들러'
    # 2026-11-18 미검증 해소(SCP0096 H2·D3·D2 W_/M_ 칸): AS-IS 에서 체크박스(chkX.Checked)가 보이게 하는 동적 칸 접두(W_·M_)를 재는 행인데 그 체크박스 기능이 이미 FAIL 이면
    #   화면 보완 전에는 잴 수 없다 — 미검증은 유지하고 '[선행 결함 <행>]' 근거를 붙여 검사기 공백과 구분한다(분류 '선행결함' · 담당 보완)
    _tog = _asis_toggle_prefixes(asis_id)
    if _tog:
        for r in rows:
            if r['result'] != 'ERROR' and r['result'] not in ('판정필요', 'NOT_RUN', ''):
                continue
            txt = (r.get('evidence') or '') + ' ' + (r.get('condition') or '')
            hit = [px for px in _tog if re.search(r'(?<![A-Za-z])' + re.escape(px) + r'(?:\s*동적 칸 없음|"\)|\b)', txt) or ('^' + px) in txt]
            if not hit or (r.get('evidence') or '').startswith('[선행 결함'):
                continue
            chk, loc = _tog[hit[0]]
            lab = re.sub(r'^chk', '', chk)
            dep = next((j for j in rows if j['result'] == 'FAIL' and re.search(r'(체크박스|Check ?box|chk)\s*' + re.escape(lab) + r'\b', j.get('target') or '', re.I)), None)
            if dep:
                # 2026-11-19 사용자('사람 확인으로 넘길 항목은 권장안으로 처리 · 미검증으로 남으면 안 됨'): 체크박스 기능이 없어 AS-IS 동작(그 칸 표시·잠금·구분선)이 TO-BE 에 없는 것은
                #   측정된 사실(칸 없음 + 체크박스 FAIL) → 같은 원인 종속 FAIL 로 추출(조치 = 선행 결함 보완 · ActionItem 에서 같은 원인 묶음). 종전 = 미검증(ERROR)
                r['result'] = 'FAIL'
                r['evidence'] = (f"[선행 결함 종속 {dep['row_id']}] AS-IS {', '.join(hit)} 칸은 {chk}.Checked 일 때 표시({loc}) · TO-BE '{dep['target'][:40]}' FAIL 로 이 칸이 화면에 없어 AS-IS 동작 없음 · 조치 = {dep['row_id']} 보완(같은 원인) · " + (r.get('evidence') or ''))[:1500]
    sort_review(rows, stat)  # A6 정렬 기준 차이 = 판정필요(사용자 2026-10-30) — 아래 정리에서 NA 로 묻히지 않게 먼저 표식
    insert_noop_na(rows, stat, asis_id)  # 2026-11-19 AS-IS Insert 무동작 화면의 신규 행 전제 행 = NA(아래 D1 잠금 해석 실패 ERROR 전환보다 먼저)
    # D1 잠금 해석 실패(facts_lockrules 가 AS-IS 잠금 문장을 해석하지 못함) = 검사기 한계 → NA(수동 검수)가 아니라 ERROR(미검증 · W4 검사기 과제)(2026-10-30 T11)
    stat.setdefault('LOCK_PARSE_ERROR', 0)
    for r in rows:
        if r['rule_id'] == 'D1' and '[잠금 해석 실패]' in (r.get('note') or '') and r['result'] in ('판정필요', 'NA', 'NOT_RUN', '') and not (r.get('evidence') or '').startswith('[사용자판정]'):
            r['result'] = 'ERROR'; r['evidence'] = ('[잠금 해석 실패] ' + (r.get('note') or '').split('[잠금 해석 실패]')[-1].strip()[:300] + ' — AS-IS 잠금 문장을 해석하지 못해 기대값 없음(검사기 facts_lockrules 보강 대상) · 실측: ' + (r.get('evidence') or '')[:300])[:1500]
            r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 잠금 해석 실패'; stat['LOCK_PARSE_ERROR'] += 1
    for r in rows:
        if r['result'] not in ('판정필요', 'FAIL') or r['rule_id'] == 'A1' or (r.get('evidence') or '').startswith(('[사용자판정]', SORT_REVIEW_TAG, ORDER_REVIEW_TAG, FORM_REVIEW_TAG, ALIGN_REVIEW_TAG, '[시험 검사', '[AS-IS 에만 있는 후보', '[필수 조건 자동 채움', '[날짜 편집기 재확인 필요]')):  # P3·P7 표식 행은 사람 판정으로 남긴다(2026-11-06)
            continue
        if r['result'] == '판정필요' and r['rule_id'] == 'H4' and '칸 폭(COLUMN_WIDTH) 확인 대상' in (r.get('evidence') or ''):
            # 2026-11-19 T342(SCP0111 V-171648d3 · 사용자 승인 11-19 '사람 확인 일반 항목 = 권장안 · 필요할 때만 판정필요'): 헤더 글자 잘림은
            #   사용자 판정 선례(T102 · SCP0016 V-34521981 '오류 아님 · 판정 필요로 이관')가 있는 유형 — 판정필요로 둔다(미검증 ERROR 로 바꾸지 않음)
            if '[T102 칸 폭 사람 판정]' not in r['evidence']:
                r['evidence'] = ('[T102 칸 폭 사람 판정] ' + r['evidence'] + ' · 근거 = 사용자 판정 선례 SCP0016 V-34521981(헤더 글자 잘림 오류 아님 · 판정 필요로 이관)')[:1500]
            continue
        if r['result'] == '판정필요' and r['rule_id'] == 'G4' and 'COND_LIST' in (r.get('target') or '') and '누락 [' in (r.get('evidence') or ''):
            # 2026-11-19 T342(SCP0111 EG-8451fc67·EG-caf2c4d2): AS-IS 팝업 조회조건 구성 ↔ TO-BE 모달 조회조건 구성 차이는 측정이 끝난 사실이다(양쪽 라벨 실측).
            #   TO-BE 룰 CR-096 은 호출 인자만 정함 → 구성 차이를 룰로 볼지는 사용자 결정 사항 = 판정필요(미검증 ERROR 아님 · 11-19 승인 '필요할 때만 판정필요')
            if '[팝업 조회조건 구성 판정]' not in r['evidence']:
                r['evidence'] = ('[팝업 조회조건 구성 판정] ' + r['evidence'] + ' · CR-096 은 호출 인자만 TO-BE 룰 · 조회조건 구성 차이를 룰로 볼지 사용자 결정')[:1500]
            continue
        ev = r.get('evidence') or ''
        if r['result'] == 'FAIL' and not (r['rule_id'] in ('C3', 'M4') and r['source'] == 'TRACE' and '2초 뒤 신규행' in ev):
            continue  # FAIL 은 popMap 교정 건만 손댄다
        _sna = _k3_scope_na(r) if (r['rule_id'] == 'K3' and r['source'] in ('GENERAL', 'DEFECT', 'CONFIRMED') and 'FAIL:' not in ev) else ''
        if _sna:
            # 2026-11-18 미검증 해소(SCP0096 V-ceeeff0a·V-6586c3ea): 다른 화면 결함 유형(Team 컬럼 붙여넣기 · 신규 입력 그리드)의 대상이 이 화면에 없다 — 근거와 함께 대상 아님
            r['result'] = 'NA'; r['evidence'] = (_sna + ' · 이 화면 K3 실측: ' + ev)[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 결함 유형 대상 없음'; stat['REVIEW_SWEEP'] += 1
        elif r['rule_id'] in ('K3', 'E6') and 'PASS:' in ev and ('미포함' in ev or '별도 확인' in ev) and 'FAIL:' not in ev and _k3_cover(ev):  # E6: IME 항목 NA = CDP 모사 한계(사용자 2026-10-28) · 나머지 미포함은 붙여넣기 실측 연결
            # 2026-11-18 SCP0111 K3 7행: '미포함' 항목(팝업 그리드·Sort/Filter·동적 칸·붙여넣기)을 다른 실측(eg 팝업 · K1 · 동적 칸 정렬 · 붙여넣기 행)으로 채웠다
            res_k, why_k = _k3_cover(ev)
            r['result'] = res_k; r['evidence'] = (ev + ' → 미포함 항목 실측 보완: ' + why_k)[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 미포함 항목 다른 실측 연결'
            r['precond'] = json.dumps({'k3_cover': why_k[:300]}, ensure_ascii=False); stat['REVIEW_SWEEP'] += 1
        elif r['rule_id'] == 'K3' and 'PASS:' in ev and ('미포함' in ev or '별도 확인' in ev) and 'FAIL:' not in ev:
            r['result'] = 'ERROR'; r['evidence'] = (ev + ' → 실측 범위 PASS · 미포함 항목은 수동 검수 대상(작업 원장 W7)')[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 부분 실측'; stat['REVIEW_SWEEP'] += 1  # 2026-11-11 T248: 재지 못한 것 = 미검증(사용자 결정) — 종전 NA
        elif r['rule_id'] in ('C3', 'M4') and r['source'] == 'TRACE' and '2초 뒤 신규행' in ev and '"popMap"' not in (r.get('condition') or ''):
            # 팝업 반영 대상이 아닌 컬럼(다른 메서드의 고정값 대입 — TO_YYYYMMDD '2099-12-27' 은 InsertButton 기본값, D4 에서 판정)을 W9 가 재실측한 결과 — 대조표 popMap 교정 뒤 조건에서 빠짐 → NA
            r['result'] = 'NA'; r['evidence'] = (ev + ' — 이 컬럼은 팝업(SetRoute) 반영 대상이 아님(다른 메서드의 대입) → 기본값은 D4 에서 판정 · 팝업 검사 대상 아님')[:1500]; r['tobe_ref'] = 'popMap 교정(검사 대상 아님)'; stat['REVIEW_SWEEP'] += 1
        elif r['rule_id'] in ('C3', 'C6', 'C2') and ('신규행 편집 불가' in ev or '원천 해석 불가' in ev or '연쇄 프로브 불가' in ev or 'CASCADE 프로브 불가' in ev):
            r['result'] = 'ERROR'; r['evidence'] = (ev + ' — 검사기가 원천 셀을 열 수 없어 측정하지 못함(검사기 한계 · 화면 오류 아님) → 수동 검수 대상(작업 원장 W7)')[:1500]; r['tobe_ref'] = 'W7 시나리오'; stat['REVIEW_SWEEP'] += 1  # 2026-11-11 T248: 재지 못한 것 = 미검증(사용자 결정) — 종전 NA
        elif r['rule_id'] == 'F4' and r['result'] == '판정필요' and '셀 이벤트·팝업 조회 경로' in ev and f4_calllog(mid, ev):
            # 2026-11-20 T405(SSP0014 T-247065c7): 진입·조회 경로 밖 SP(저장 전 사용자 검사·팝업 조회)는 같은 실행의 다른 시나리오 호출 기록으로 판정(HTTP 400 이상 = FAIL)
            res_f4, why_f4 = f4_calllog(mid, ev)
            r['result'] = res_f4; r['evidence'] = (ev + ' → ' + why_f4)[:1500]; r['tobe_ref'] = 'E2E 호출 기록(calls/*.json)'; stat['REVIEW_SWEEP'] += 1
        elif (r['source'] not in ('DEFECT', 'CONFIRMED', 'GENERAL') or (r.get('tobe_ref') or '').startswith('E2E')) and r['result'] == '판정필요' and not re.match(r'^(\[[^\]]*\]\s*|실측\[T-[0-9a-f]+\]: )*(행 집계|진입점 집계|선행 미구현에 종속|선행 대조표 )', ev):
            # 사용자 지시(2026-10-27/28): 판정필요는 A1 건수 차이 외 남기지 않음 — 기계가 결론 못 낸 요소는 NA(수동 검수 W7), 사유는 증거에 보존
            r['result'] = 'ERROR'; r['evidence'] = (ev + ' → 기계 판정 불가 — 수동 검수 대상(작업 원장 W7)')[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · W7'; stat['REVIEW_SWEEP'] += 1  # 2026-11-11 T248: 재지 못한 것 = 미검증(사용자 결정) — 종전 NA

    # 2026-11-20 T449(SCP0028 T-c770299c F4 PR_GET_MNU_BTN_AUTH 'PROC_M 배선 없음 → 호출 없음'): TO-BE 공용 버튼 권한 조회 SP 는 화면 PROC_M 서버 호출이 아니라
    #   공용 권한 경로(FE useTabBtnPermissions.ts GET /admin/menu/{menuId}/auth → BE retrieveMenuBtnAuth → PKG_NSCM_UI_COM_AUTH.PR_GET_MNU_BTN_AUTH)로 불린다.
    #   그 SP 가 동작하는지는 같은 실행의 버튼 권한 실측(EG374·EG411 조회 전 버튼 = 계정 그룹 버튼 권한 합집합)으로 본다: 실측 PASS 가 있고 FAIL 이 없으면 PASS, FAIL 이 있으면 FAIL, 실측 없으면 그대로
    _auth_eg = [j for j in rows if j.get('source') == 'RULE_SCREEN' and re.search(r'\bEG(374|411)\b', j.get('target') or '') and j['result'] in ('PASS', 'FAIL') and not (j.get('evidence') or '').startswith('[AI 검토]')]
    for r in rows:
        if r['source'] != 'TRACE' or r['rule_id'] != 'F4' or not re.search(r'(^|\.)PR_GET_MNU_BTN_AUTH$', (r.get('target') or '').strip(), re.I) \
                or r['result'] not in ('FAIL', '판정필요', 'ERROR') or (r.get('evidence') or '').startswith('[사용자판정]') or not _auth_eg:
            continue
        _f = [j for j in _auth_eg if j['result'] == 'FAIL']; _p = [j for j in _auth_eg if j['result'] == 'PASS']
        r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}")[:600]
        r['result'] = 'FAIL' if _f else 'PASS'
        r['evidence'] = (f"공용 버튼 권한 조회(PKG_NSCM_UI_COM_AUTH.PR_GET_MNU_BTN_AUTH)는 화면 PROC_M 서버 호출이 아니라 공용 권한 경로(useTabBtnPermissions.ts GET /admin/menu/{{menuId}}/auth)로 불림 · "
                         f"같은 실행 버튼 권한 실측 EG374·EG411 PASS {len(_p)}행 · FAIL {len(_f)}행" + (f"({', '.join(j['row_id'] for j in _f[:4])})" if _f else '') + f" · 원 판정: {(r.get('evidence') or '')[:400]}")[:1500]
        r['tobe_ref'] = 'E2E 버튼 권한 실측(EG374·EG411)'
        stat['REVIEW_SWEEP'] = stat.get('REVIEW_SWEEP', 0) + 1
    # E6 한글 IME — CDP 입력 모사는 OS IME 와 다르다(검사기 자체가 '동일하지 않음' 명시) → 기계 FAIL 금지, NA 수동 확인(사용자 2026-10-28 "동일하게 동작함 확인" · 판정오류)
    for r in rows:
        if r['rule_id'] == 'E6' and r['result'] == 'FAIL' and 'CDP IME 모사' in (r.get('evidence') or '') and not (r.get('evidence') or '').startswith('[사용자판정]'):
            r['result'] = 'NA'; r['evidence'] = ((r.get('evidence') or '') + ' → CDP IME 모사 한계 — 기계 판정 불가(수동 확인 · 사용자 2026-10-28 동일 동작 확인)')[:1500]; r['tobe_ref'] = 'E6 IME 모사 한계(수동 확인)'
    # 2026-11-16 정적 판정(사용자 지시 '정적으로 가능한 부분은 정적으로 해결'): Doc/verify/<ID>/static_verdicts.csv — 실행으로 재지 못한 행을 AS-IS·TO-BE 원문 대조로 한 행씩 판정한 기록.
    #   열: row_id, result(PASS|FAIL|NA), basis(원문 파일:행과 대조 내용), fail_override(Y 면 FAIL 행도 바꾼다 — 검사기 허위 FAIL 을 원문으로 확인한 경우만), by, at
    #   사용자 판정(_user_verdicts)과 다른 것이다 — 표시는 '[정적 판정]', 완료 후 사용자 일괄 확인 대상(Doc/verify/_TWO_SCREENS_DECISIONS.md). 원 판정 문구는 뒤에 남긴다
    stat.setdefault('STATIC_VERDICT', 0)
    try:
        _sv = {x['row_id']: x for x in read_csv(P('Doc', 'verify', mid, 'static_verdicts.csv')) if (x.get('row_id') or '').strip()}
        # row_id 가 're:' 로 시작하면 '출처|규칙|대상' 문자열에 대는 정규식이다 — 실행마다 식별자가 바뀌는 행(차등 검증 호출 번호가 든 AD- 행)용
        _svre = [(re.compile(k[3:]), v) for k, v in _sv.items() if k.startswith('re:')]
        for r in rows:
            v_ = _sv.get(r['row_id'])
            if not v_ and _svre:
                _key = f"{r.get('source', '')}|{r.get('rule_id', '')}|{r.get('target', '')}"
                v_ = next((v for rx_, v in _svre if rx_.search(_key)), None)
            if not v_ or v_.get('result') not in ('PASS', 'FAIL', 'NA') or not (v_.get('basis') or '').strip(): continue
            if r['result'] in ('PASS', 'NA') or (r.get('evidence') or '').startswith(('[사용자판정]', '[정적 판정]')): continue
            if r['result'] == 'FAIL' and (v_.get('fail_override') or '').upper() != 'Y': continue
            r['evidence'] = (f"[정적 판정] {v_['basis']} · 판정 {v_.get('by', '')} {v_.get('at', '')} · 원 판정({r['result']}): " + (r.get('evidence') or '')[:300])[:1500]
            r['result'] = v_['result']; r['tobe_ref'] = '정적 판정(원문 대조)'; stat['STATIC_VERDICT'] += 1
            # 2026-11-17 SCP0111: 이번 실행의 측정 전제(mctx · 저장 미실행 rows -1)가 남아 증거 관문이 정적 판정 FAIL 을 '측정 전제 미충족' ERROR 로 되돌렸다 —
            #   정적 판정의 전제는 그 판정 행(근거 실측·원문)이다
            if 'precond' in r: r['precond'] = json.dumps({'static_verdict': f"Doc/verify/{mid}/static_verdicts.csv#{r['row_id']}", 'by': v_.get('by', ''), 'at': v_.get('at', '')}, ensure_ascii=False)[:600]
            if 'expect_src' in r and not r.get('expect_src'): r['expect_src'] = 'ASIS:정적 판정(원문 대조)'
            # 2026-11-17 SCP0104 T-9f1114a7 등: 대조표 행은 기대 원천이 GENERAL(FAIL 불가 순위)이라 정적 판정 FAIL 이 증거 관문에서 판정필요로 되돌아갔다 — 정적 판정의 기대 원천은 AS-IS 원문 대조다
            if v_['result'] == 'FAIL' and (r.get('expect_src') or '') in ('', 'GENERAL'): r['expect_src'] = 'ASIS:정적 판정(원문 대조)'
            if v_['result'] == 'NA' and 'applicable' in r: r['applicable'] = 'N'; r['applicable_why'] = v_['basis'][:200]
    except Exception as _e:
        print(f'[judge] 정적 판정 반영 실패: {_e}')
    # 2026-11-19 AI 판정 검토 반입(사용자 지시 '검사엔진 판단에 클로드코드 활용' · 결정 '근거 확인되면 반영'): Doc/verify/<ID>/llm_review.csv — llm_review.py 가 FAIL·판정필요 행을
    #   Claude 로 검토하고 인용(경로:줄 + 원문)을 기계 확인한 결과. apply=Y 행만, 이번 실행의 기계 판정이 검토 때와 같을 때(증거 해시 일치)만 반영한다.
    #   반영하지 않는 행: 사용자판정·정적 판정 행 · 이미 PASS/NA · 재실측 확정 · 미검증(ERROR — 재지 못한 행을 PASS/NA 로 바꾸지 않음).
    #   표시 '[AI 검토]' · tobe_ref 'AI 검토(근거 확인)' · 근거 등급 'AI 작성·인용 확인' · 반영 직전 기계 판정은 llm_review_base.json(다음 실행 되돌리기용)
    stat.setdefault('AI_REVIEW', 0); stat.setdefault('AI_REVIEW_STALE', 0)
    try:
        import llm_review as _lr
        _ai_on = _lr.llm_call.enabled('judge')   # 꺼져 있으면(harness.json llmReview·llmReviewKinds) 지난 검토 결과도 반입하지 않는다 — 기계 판정만
        # 2026-11-25 사용자 지시 '판단은 검사엔진을 통해서 직접, 조치나 판단 보조는 LLM': AI 판정 검토 결과로 원장 판정을 바꾸지 않는다(기본 끔).
        #   AI 검토는 검사기 결함 후보(unverified_resolve ai_review_rows → 🧪 보완)로만 쓰이고, 고친 검사기가 그 행을 다시 재야 판정이 바뀐다.
        #   되돌리기 = harness.json llmJudgeApply true 또는 환경변수 LLM_JUDGE_APPLY=1
        try:
            _ja = _harness_cfg().get('llmJudgeApply', False)
        except (OSError, ValueError):
            _ja = False
        _ja = {'1': True, '0': False}.get(os.environ.get('LLM_JUDGE_APPLY', ''), bool(_ja))
        if _ai_on and not _ja:
            print('[judge] AI 판정 검토 반입 끔(llmJudgeApply false) — 판정 = 검사엔진 측정만, AI 검토는 보완 후보로만 씀', flush=True)
        _ai_on = _ai_on and _ja
        _aiv = {x['row_id']: x for x in (read_csv(P('Doc', 'verify', mid, 'llm_review.csv')) if _ai_on else []) if (x.get('row_id') or '').strip() and x.get('apply') == 'Y' and x.get('verified') == 'Y'}
        _base_out = {}
        for r in rows:
            v_ = _aiv.get(r['row_id'])
            if not v_ or v_.get('verdict') not in ('PASS', 'FAIL', 'NA', '판정필요'): continue
            ev0 = r.get('evidence') or ''
            _swept = r['result'] == 'ERROR' and '기계 판정 불가 — 수동 검수 대상' in ev0 and v_.get('cur_result') in ('FAIL', '판정필요')   # 바로 위 판정필요 정리가 ERROR 로 바꾼 행(검토 때는 판정필요)
            # 2026-11-20 A2(사용자 승인 결정 1): 판정 대기 미검증(분류표 담당 '판단' — 검토 때 판정필요로 봄)과, 대상 없음 근거(AS-IS 원문·등록 룰)가 확인된 NA 는 미검증 행에도 반입
            _swept = _swept or (r['result'] == 'ERROR' and (v_.get('cur_result') == '판정필요' or (v_.get('cur_result') == 'ERROR' and v_.get('verdict') == 'NA')))
            if (r['result'] not in ('FAIL', '판정필요') and not _swept) or r['result'] == v_['verdict'] or ev0.startswith(('[사용자판정]', '[정적 판정]', '[재실측')) or (r.get('tobe_ref') or '').startswith('수동 '): continue
            if _lr.ev_hash(ev0) != (v_.get('ev_hash') or ''):
                stat['AI_REVIEW_STALE'] += 1; continue   # 기계 판정이 검토 때와 달라짐 — 다음 llm_review 가 다시 검토
            _base_out[r['row_id']] = {k: r.get(k, '') for k in ('result', 'evidence', 'tobe_ref', 'expect_src', 'evidence_ref', 'precond', 'applicable', 'applicable_why')}
            r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}(AI 검토)")[:600]
            r['evidence'] = (f"[AI 검토] {v_.get('class', '')}: {v_.get('reason', '')} · AS-IS 원문·룰 근거 {v_.get('evidence_ref', '')}" + (f" · 룰 {v_['rule_ref']}" if (v_.get('rule_ref') or '').strip() else '') + f" · 검토 {v_.get('at', '')} · 원 판정({r['result']}): " + ev0[:400])[:1500]
            r['result'] = v_['verdict']; r['tobe_ref'] = 'AI 검토(근거 확인)'; stat['AI_REVIEW'] += 1
            if 'precond' in r: r['precond'] = json.dumps({'ai_review': f"Doc/verify/{mid}/llm_review.csv#{r['row_id']}", 'at': v_.get('at', '')}, ensure_ascii=False)[:600]
            if 'evidence_ref' in r: r['evidence_ref'] = f"Doc/verify/{mid}/llm_review.csv#{r['row_id']}"
            if 'expect_src' in r and (v_['verdict'] == 'FAIL' or not r.get('expect_src') or r.get('expect_src') == 'GENERAL'):
                r['expect_src'] = ('RULE:' + v_['rule_ref'].strip()) if (v_.get('rule_ok') == 'Y' and v_['verdict'] != 'FAIL') else 'ASIS:AI 검토(원문 대조)'
            if v_['verdict'] == 'NA' and 'applicable' in r: r['applicable'] = 'N'; r['applicable_why'] = (v_.get('reason') or '')[:200]
        if os.path.exists(P('Doc', 'verify', mid, 'llm_review.csv')) or _base_out:
            json.dump(_base_out, open(P('Doc', 'verify', mid, 'llm_review_base.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    except Exception as _e:
        print(f'[judge] AI 판정 검토 반영 실패: {_e}')
    # 2026-11-19 AS-IS 사실 추출 검토(llm_facts.py) 후보 표식: 원문 인용이 확인된 후보의 컬럼·컨트롤 이름이 대상에 든 FAIL·판정필요 행의 note 에 '사실 검토 후보' 를 남긴다.
    #   판정은 바꾸지 않는다(기대값이 틀렸을 가능성 표시 — 판정 검토·검증 보완 단계가 본다). 증거 문구는 건드리지 않는다(AI 판정 검토의 증거 해시 유지)
    stat.setdefault('FACT_HINT', 0)
    try:
        _fx = [x for x in read_csv(P('Doc', 'verify', mid, 'llm_facts.csv')) if x.get('verified') == 'Y' and len((x.get('key') or '').strip()) >= 4]
        for r in rows:
            r['note'] = re.sub(r'\s*\|\s*사실 검토 후보:[^|]*', '', r.get('note') or '')
            if not _fx or r['result'] not in ('FAIL', '판정필요'): continue
            _tg = (r.get('target') or '') + ' ' + (r.get('expected') or '')
            hit = [x for x in _fx if re.search(r'(?<![A-Za-z0-9_])' + re.escape(x['key'].strip()) + r'(?![A-Za-z0-9_])', _tg)]
            if hit:
                r['note'] = (r['note'] + ' | 사실 검토 후보: ' + ', '.join(sorted({f"{x.get('fact_id')}({x.get('fact_file')} {x.get('kind')})" for x in hit})[:4]))[:600]; stat['FACT_HINT'] += 1
    except Exception as _e:
        print(f'[judge] 사실 검토 후보 표식 실패: {_e}')
    # 2026-11-16(SSP0020 편집·저장 계열 미검증 약 30행 · I1 허위 FAIL): 그리드가 읽기 전용인 화면 — AS-IS 가 조회된 모든 컬럼을 잠그고 신규행도 없다.
    #   판별(정적): edit_expect.csv 의 모든 컬럼(행 선택용 CHK 제외)이 existing_row = N 이고 new_row = NONE.
    #   → 검사기가 '편집 가능한 칸이 없다'·'Insert 버튼이 없다' 로 재지 못한 행은 화면 오류도 미검증도 아니라 대상 없음이다(근거 = edit_expect 의 잠금 원문 행).
    #     저장 기능 자체는 폼 저장형 시나리오(form_scenarios.json covers)가 잰 행만 PASS/FAIL 을 갖는다 — 여기서는 그 결과(@form)를 건드리지 않는다
    stat.setdefault('READONLY_GRID_NA', 0)
    try:
        _ee_dir = XP('screens', asis_id if 'asis_id' in dir() else mid)
        # 2026-11-26 VMO 개선안 20261126142231_SELF(R238): 메인 시트 기대만 보면 다른 시트(edit_expect_sheets.csv · T658)에 편집 칸이 있어도 화면 전체를 읽기 전용으로 봤다 — 시트별 기대까지 모두 N·NONE 일 때만
        _ee = [x for f_ in ('edit_expect.csv', 'edit_expect_sheets.csv') for x in read_csv(os.path.join(_ee_dir, f_)) if (x.get('column') or '').upper() != 'CHK']
        if _ee and all((x.get('existing_row') or '') == 'N' and (x.get('new_row') or '') == 'NONE' for x in _ee):
            _ref = next((x.get('existing_cond') or '' for x in _ee if x.get('existing_cond')), '')[:160]
            _why_ro = f"AS-IS 그리드 읽기 전용 — 전 컬럼 기존행 잠금({_ref}) · 신규행 없음(AS-IS InsertButton 동작 없음) → 그리드 셀 편집·신규행을 전제로 한 검사 대상 없음"
            _RX_RO = re.compile(r'편집 가능한? ?(컬럼|셀|콤보 칸|숫자 칸)[^|]{0,12}없음|편집 가능 콤보 칸 없음|Insert 버튼 (없음|비노출)|신규 행 대조군을 만들지 못함|날짜 입력 검증 측정 불가|셀 키 입력 측정 불가|변경 없이 저장')
            for r in rows:
                if r['result'] not in ('FAIL', 'ERROR', '판정필요', 'NOT_RUN') or (r.get('tobe_ref') or '') == 'E2E @form': continue
                if _RX_RO.search(r.get('evidence') or ''):
                    r['result'] = 'NA'; r['evidence'] = (_why_ro + ' · 원 판정: ' + (r.get('evidence') or '')[:400])[:1500]; r['tobe_ref'] = '읽기 전용 그리드(정적)'; stat['READONLY_GRID_NA'] += 1
                    if 'applicable' in r: r['applicable'] = 'N'; r['applicable_why'] = '그리드 읽기 전용(edit_expect 전 컬럼 N · 신규행 NONE)'
    except Exception as _e:
        print(f'[judge] 읽기 전용 그리드 판별 실패: {_e}')
    # 2026-11-26 T666: 연쇄(C2·C3·C6) 행이 '원천 칸 편집 불가'로 미측정인데 AS-IS 도 그 칸을 모든 시트에서 잠근다(edit_expect·edit_expect_sheets 전 행 기존행 N · 신규행 N/NONE)
    #   = 사용자가 원천 칸을 바꿀 수 없어 연쇄 시나리오 자체가 없다 → 해당없음(근거 = 잠금 원문 줄). AS-IS 가 편집 가능·조건부(Y·COND)인 칸은 측정 경로 문제라 미검증 그대로(SCP0037 39행 · 2026-11-26 원장 실측)
    stat.setdefault('SRC_LOCKED_NA', 0)
    try:
        _ee_src = {}
        for f_ in ('edit_expect.csv', 'edit_expect_sheets.csv'):
            for x in read_csv(os.path.join(_ee_dir, f_)):
                if not (x.get('control') or ''):
                    _ee_src.setdefault((x.get('column') or '').upper(), []).append(x)
        _RX_SRC = re.compile(r'원천 ([A-Z][A-Z0-9_]+) [^|]{0,40}?편집 불가')
        for r in rows:
            if r['rule_id'] not in ('C2', 'C3', 'C6') or r['result'] not in ('ERROR', '판정필요') or (r.get('evidence') or '').startswith('[사용자판정]'):
                continue
            ms_ = _RX_SRC.search(r.get('evidence') or '')
            L_ = _ee_src.get(ms_.group(1)) if ms_ else None
            if not L_ or not all((x.get('existing_row') or '') == 'N' and (x.get('new_row') or '') in ('N', 'NONE') for x in L_):
                continue
            ref_ = ' · '.join(sorted({(x.get('sheet') or '-') + ': ' + ((x.get('existing_cond') or x.get('ref') or '')[:80]) for x in L_}))[:300]
            r['result'] = 'NA'
            r['evidence'] = (f"AS-IS 도 원천 칸 {ms_.group(1)} 을 모든 시트에서 잠금(기존행 N · 신규행 N/없음 · {ref_}) — 사용자가 원천 칸을 바꿀 수 없어 연쇄 시나리오 없음(T666) · 원 판정: " + (r.get('evidence') or '')[:400])[:1500]
            r['tobe_ref'] = '원천 칸 AS-IS 잠금(정적)'; stat['SRC_LOCKED_NA'] += 1
    except Exception as _e:
        print(f'[judge] 원천 칸 잠금 판별 실패: {_e}')
    # 2026-11-16(SSP0020 A4·G1 허위 FAIL · G2·G8 미검증): 조회 프로시저에 사용자 입력 인자가 하나도 없는 화면 — 조회영역 칸은 조회 인자가 아니라 입력 영역이다.
    #   판별(정적 · 양쪽 다 충족): TO-BE 메인 SEARCH 프로시저(proc_meta btn=SEARCH)의 IN 인자와 그 AS-IS 짝 SP(sp_pair)의 입력 인자가 전부 세션·언어·디버그류다.
    #   → '조건을 바꾸면 결과가 바뀐다'를 재는 검사(G1·G2·G8 · A4 의 Division 단일 재조회)는 대상이 아니다(해당없음 · 근거 = 양쪽 인자 목록)
    stat.setdefault('NO_SEARCH_ARG_NA', 0)
    try:
        _nz = lambda s: re.sub(r'[^a-z0-9]', '', re.sub(r'^(ses(?=[A-Z])|p_|@p_|@)', '', str(s or '')).lower())
        _SES = {'userid', 'language', 'langcd', 'lang', 'debugmode', 'programid', 'sheetname', 'mnuid', 'menuid'}
        _sprocs = [x['proc'] for x in read_csv(P('Doc', 'tobefacts', 'db', 'proc_meta.csv')) if (x.get('menu_id') or '').upper() == mid and (x.get('btn') or '').upper() == 'SEARCH' and (x.get('use_yn') or 'Y') == 'Y']
        _tp = [(x['proc'], x['col_nm']) for x in read_csv(P('Doc', 'tobefacts', 'db', 'proc_params.csv')) if x['proc'] in _sprocs and (x.get('col_tp_cd') or '').upper() == 'IN']
        _pairs = {x['tobe_proc'].upper(): x['asis_sp'] for x in read_csv(P('tools', 'Harness', 'rules', 'sp_pair.csv')) if (x.get('menu_id') or '').upper() == mid and x.get('tobe_proc')}
        _asps = [_pairs.get(p.upper()) for p in _sprocs]
        _ap = [(x['object_name'], x['param_name']) for x in read_csv(XP('db', 'db_params.csv')) if x['object_name'] in [a for a in _asps if a] and x['type'].strip() == 'P' and x['is_output'] == '0']
        _user_t = [c for _, c in _tp if _nz(c) not in _SES]; _user_a = [c for _, c in _ap if _nz(c) not in _SES]
        if _sprocs and all(_asps) and _tp and _ap and not _user_t and not _user_a:
            _why = (f"조회 프로시저에 사용자 입력 인자 없음 — TO-BE {', '.join(_sprocs)}({', '.join(c for _, c in _tp)}) · AS-IS {', '.join(a for a in _asps)}({', '.join(c for _, c in _ap)}) · 조회영역 칸은 입력 영역이라 검사 대상 아님")
            for r in rows:
                if r['result'] not in ('FAIL', 'ERROR', '판정필요', 'NOT_RUN'): continue
                if (r['rule_id'] in ('G1', 'G2', 'G8') and r['source'] in ('SEARCH', 'RULE_SCREEN')) or (r['rule_id'] == 'A4' and '단일 재조회' in (r.get('evidence') or '')) or (r['source'] == 'RULE_SCREEN' and re.search(r'EG\d+ (Div 선택|CR-070 공통버튼 Div)|Division 컬럼 \S+/', r.get('target') or '')):   # Div 를 하나씩 골라 조회 결과·Measure 후보를 보는 검사(EG022·EG271)도 같은 이유로 대상 아님
                    r['result'] = 'NA'; r['evidence'] = (_why + ' · 원 판정: ' + (r.get('evidence') or '')[:400])[:1500]; r['tobe_ref'] = '조회 인자 없음(정적)'; stat['NO_SEARCH_ARG_NA'] += 1
                    if 'applicable' in r: r['applicable'] = 'N'; r['applicable_why'] = '조회 프로시저 사용자 입력 인자 0(양쪽) — 조회조건 결과 반영 검사 대상 아님'
    except Exception as _e:
        print(f'[judge] 조회 인자 없음 판별 실패: {_e}')
    # T558(2026-11-25 SCP0005 J1 1행): _trace W4b J1 은 Division 조회조건 칸을 못 찾아도 'Division 후보 0건' FAIL 을 쓴다(_trace.spec.ts:1305~1306).
    #   AS-IS 화면 컨트롤에 Division 이 하나도 없고(controls.csv 이름 · e2e_suite_ingest T455 와 같은 기준) TO-BE 조회조건(plan.json fields)에도 Division 이 없으면
    #   계정별 Division 후보를 볼 대상이 없다 → NA(근거 = 양쪽 컨트롤 목록). 어느 한쪽에 Division 이 있으면 종전 판정 유지
    stat.setdefault('J1_NO_DIV_NA', 0)
    try:
        _ctl = [x.get('name') or '' for x in read_csv(XP('screens', asis_id or mid, 'controls.csv'))]
        _pf = []
        try:
            with open(P('Doc', 'e2e', 'specs', f'{mid}.plan.json'), encoding='utf-8') as _f:
                _pf = [str(x.get('label') or '') for x in (json.load(_f) or {}).get('fields') or []]
        except (OSError, ValueError):
            _pf = []
        _rx_div = re.compile(r'(?i)div(?!ider)')
        if _ctl and _pf and not any(_rx_div.search(n) for n in _ctl) and not any(_rx_div.search(n) for n in _pf):
            for r in rows:
                if r['rule_id'] == 'J1' and r['source'] in ('RULE_SCREEN', 'ASIS', 'TRACE') and r['result'] in ('FAIL', 'ERROR', '판정필요') and (r.get('evidence') or '').startswith('Division 후보 0건'):
                    r['result'] = 'NA'
                    r['evidence'] = (f"AS-IS 화면 컨트롤 {len(_ctl)}개 중 Division 0건(Doc/asisfacts/screens/{asis_id or mid}/controls.csv) · TO-BE 조회조건 {len(_pf)}개 [{', '.join(_pf[:8])}] 중 Division 0건(plan.json fields) — 계정별 Division 후보 대상 없음 · 원 실측: " + (r.get('evidence') or '')[:400])[:1500]
                    r['tobe_ref'] = 'STATIC Division 컨트롤 없음(T558)'; stat['J1_NO_DIV_NA'] += 1
    except Exception as _e:
        print(f'[judge] J1 Division 없음 판별 실패: {_e}')
    # CR-071 조회조건 기준표 — 기준표(USE)에 없는 AS-IS 조회조건(버튼 영역 이동·제외)은 TO-BE 조회조건 대상이 아니다 → 그 조건의 TRACE 요소 검사(G4·G1·C4·C1·G6·H5·C6)는 NA (2026-10-28 SCP0096 chkSum·usrButton1 허위 FAIL)
    stat.setdefault('CR071_COND_NA', 0)
    sc_all = [x for x in read_csv(P('tools', 'Harness', 'rules', 'search_cond.csv')) if x['menu_id'].upper() == mid]
    if sc_all:
        use_names = {norm(x.get(k) or '') for x in sc_all if x.get('usage') == 'USE' for k in ('asis_name', 'tobe_name') if (x.get(k) or '').strip()}
        use_names |= {alias[n] for n in list(use_names) if n in alias}
        sc_scopes = {(x.get('scope') or '').strip() for x in sc_all if x.get('usage') == 'USE'}
        sc_common = max(sc_scopes, key=lambda x: (x.count(',') + 1, len(x))) if sc_scopes else ''
        tab_names = {norm(x.get(k) or '') for x in sc_all if x.get('usage') == 'USE' and len(sc_scopes) > 1 and (x.get('scope') or '').strip() != sc_common for k in ('asis_name', 'tobe_name') if (x.get(k) or '').strip()}
        off_names = {norm(x.get(k) or ''): (x.get('usage') or '') + ((' · ' + x.get('usage_reason')) if x.get('usage_reason') else '') for x in sc_all if x.get('usage') != 'USE' for k in ('asis_name', 'tobe_name') if (x.get(k) or '').strip()}
        # SEARCH 행(target '조회조건 X')도 같은 기준 — W4c G1/G2·STATIC G4/H5 가 기준표 조건 이름으로 만든 행(2026-10-29 SCP0041 Cutoff Date·관리번호·Status '칸 없음')
        for r in rows:
            if r['source'] == 'SEARCH' and r['rule_id'] in ('G1', 'G2', 'G4', 'H5', 'C1', 'C4') and r['result'] in ('FAIL', 'ERROR') and re.search(r'칸 없음|라벨 없음|화면 없음', r.get('evidence') or ''):
                nm_ = norm(re.sub(r'^조회조건\s*', '', r['target']))
                if nm_ in tab_names:
                    r['result'] = 'ERROR'; r['evidence'] = (f"[미검증] 조회조건 '{r['target'][5:].strip()}' 은 다른 탭(scope) 전용 — 기본 탭에 칸이 없는 것은 정상 · 탭 전환 검사 미구현(수동 검수 W7) · 원 실측: " + (r.get('evidence') or '')[:200])[:1500]
                    r['tobe_ref'] = 'STATIC CR-071 기준표(scope)'; stat['CR071_COND_NA'] += 1
        for r in rows:
            if r['source'] != 'TRACE' or r['rule_id'] not in ('G4', 'G1', 'C4', 'C1', 'G6', 'H5', 'C6', 'G2') or r['result'] in ('NA', 'PASS'):
                continue
            cond = r.get('condition') or ''
            if '"et": "COND"' not in cond[:60] or '"popup": true' in cond[:200]:
                continue
            m = re.search(r'"labels": \[(.*?)\]', cond); labels = [norm(x) for x in re.findall(r'"([^"]*)"', m.group(1) if m else '')]
            nm = re.search(r'"name": "([^"]*)"', cond); labels.append(norm(nm.group(1) if nm else ''))
            labels = [x for x in labels if x and not re.match(r'^(cbo|clb|txt|chk|usr|btn|rd|rgrp)', x)]
            if labels and any(x in tab_names for x in labels) and re.search(r'칸 없음|라벨 없음', r.get('evidence') or ''):  # (TRACE 행)
                r['result'] = 'ERROR'; r['evidence'] = (f"[미검증] 조회조건 '{labels[0]}' 은 다른 탭(scope) 전용 — 기본 탭에 칸이 없는 것은 정상 · 탭 전환 검사 미구현(수동 검수 W7) · 원 실측: " + (r.get('evidence') or '')[:200])[:1500]
                r['tobe_ref'] = 'STATIC CR-071 기준표(scope)'; stat['CR071_COND_NA'] += 1; continue
            if not labels or any(x in use_names for x in labels):
                continue
            why = next((off_names[x] for x in labels if x in off_names), '기준표에 없는 AS-IS 조건')
            r['result'] = 'NA'; r['evidence'] = (f"조회조건 '{', '.join(labels[:2])}' 은 TO-BE 조회조건 기준표(search_cond.csv) 대상이 아님({why}) — TO-BE 룰 CR-071(기준표 정의 조건만) → 검사 대상 아님 · 원 실측: " + (r.get('evidence') or '')[:300])[:1500]
            r['tobe_ref'] = 'STATIC CR-071 기준표 제외'; stat['CR071_COND_NA'] += 1

    # ── 설계 결정(2026-10-30 · GAP 분석 종합 처리 상태 '제외' 등): TO-BE 가 의도적으로 AS-IS 와 다르게 확정한 동작은 결함이 아니다(검사기 결함 유형 T7 '설계 결정과 결함 혼동').
    #   tools/Harness/rules/design_decisions.csv(DD-nnn · defects_sources_merge.py 가 분류 status=DESIGN 에서 생성) 중 human_check 가 '확인…' 인 행만 적용:
    #   같은 화면(또는 scope ALL/접두) · rule_id 일치 · target_tokens(영문 토큰 ; 또는 '*'=화면 전체) 가 판정 행 target/condition 에 있으면 FAIL/판정필요/ERROR → NA '설계 결정(GAP F-xx)'.
    #   보류(human_check≠확인) 행은 덮지 않고 note 에 '설계 결정 후보(미확인)' 만 남긴다 — 사람이 확인하기 전엔 숨기지 않는다. 적용 내역은 Doc/verify/<ID>/design_decisions_applied.csv.
    stat.setdefault('DESIGN_NA', 0); stat.setdefault('DESIGN_CAND', 0)
    dd_rows = read_csv(P('tools', 'Harness', 'rules', 'design_decisions.csv'))
    def _dd_scope_ok(d):
        sc = [s.strip().upper() for s in (d.get('scope') or d.get('menu_id') or '').split(';') if s.strip()]
        return (d.get('menu_id') or '').upper() == mid or 'ALL' in sc or mid in sc or any(len(s) == 3 and mid.startswith(s) for s in sc)
    dd_rows = [d for d in dd_rows if _dd_scope_ok(d) and (d.get('rule_ids') or '').strip()]
    dd_applied = []
    # 2026-11-06(사용자 지시 SCP0122): '검사 대상 제외' 결정(tobe 가 '검사 대상 제외' 로 시작 · DD-215/216 CN 언어 검사)은 대상 자체가 아니므로
    #   미실행(NOT_RUN) 행도 NA 로 둔다 — 대상 밖 항목이 '미검증' 으로 남지 않게. 그 밖의 설계 결정은 종전대로 FAIL·판정필요·ERROR 만.
    _excl_only = lambda d: (d.get('tobe') or '').startswith('검사 대상 제외')
    if dd_rows:
        stat.setdefault('DESIGN_UV', 0)
        for r in rows:
            if r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL'):
                continue
            ev0 = r.get('evidence') or ''
            # 2026-11-07 T137(SCP0037 regress 판정오류 10·11번): 사용자판정(PASS)으로 덮인 행이라도 note 의 원판정이 FAIL 이고 설계 결정이 맞으면
            #   원판정을 NA(설계 결정)로 적어 regress 오라클이 '검사기 원판정 FAIL 유지' 로 보지 않게 한다 — 결과·증거(사용자판정)는 그대로
            uv = ev0.startswith('[사용자판정]') or (r.get('tobe_ref') or '').startswith('수동')
            uv_fail = uv and (re.findall(r'원판정:(\w+)', r.get('note') or '') or [''])[-1] == 'FAIL'
            if r['result'] not in ('FAIL', '판정필요', 'ERROR') and not (r['result'] == 'NOT_RUN' and any(_excl_only(d) for d in dd_rows)) and not uv_fail:
                continue
            if uv and not uv_fail:
                continue
            for d in dd_rows:
                if r['rule_id'] not in [x.strip() for x in d['rule_ids'].split(';')]:
                    continue
                if r['result'] == 'NOT_RUN' and not _excl_only(d):
                    continue
                toks = [t.strip() for t in (d.get('target_tokens') or '').split(';') if t.strip()]
                if toks == ['*']:
                    if r['source'] != 'RULE_SCREEN' and r.get('area') not in ('화면', '조회조건'):
                        continue
                elif not toks or not any(_dd_token_hit(t, r['target'], r.get('condition'), r.get('expected')) for t in toks):
                    continue
                tag = f"GAP {d.get('gap_item') or d.get('src') + '-' + d.get('no')} · {d['dd_id']}"
                if not (d.get('human_check') or '').startswith('확인'):
                    r['note'] = ((r.get('note') or '') + f" | 설계 결정 후보 {tag}(미확인 — 사람 확인 후 NA)")[:600]; stat['DESIGN_CAND'] += 1
                    continue
                if uv_fail:  # T137: 사용자판정 행 — 결과·증거는 두고 원판정만 NA(설계 결정)로
                    r['note'] = ((r.get('note') or '') + f" | 원판정:NA(설계 결정 {tag} · 사용자판정 유지)")[:600]; stat['DESIGN_UV'] += 1
                    dd_applied.append({'dd_id': d['dd_id'], 'gap_item': d.get('gap_item') or '', 'row_id': r['row_id'], 'rule_id': r['rule_id'], 'target': r['target'][:120], 'human_check': d.get('human_check') or ''})
                    break
                r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}")[:600]
                r['result'] = 'NA'
                r['evidence'] = (f"설계 결정({tag} · {d.get('human_check')} · {d.get('decided_by')}): AS-IS '{(d.get('asis') or '')[:120]}' → TO-BE '{(d.get('tobe') or '')[:120]}' — {(d.get('reason') or '')[:160]} · 원 실측: {ev0[:400]}")[:1500]
                r['tobe_ref'] = f"TO-BE 설계 결정({tag})"
                stat['DESIGN_NA'] += 1; dd_applied.append({'dd_id': d['dd_id'], 'gap_item': d.get('gap_item') or '', 'row_id': r['row_id'], 'rule_id': r['rule_id'], 'target': r['target'][:120], 'human_check': d.get('human_check') or ''})
                break
        try:
            _pd = P('Doc', 'verify', mid); os.makedirs(_pd, exist_ok=True)
            with open(os.path.join(_pd, 'design_decisions_applied.csv'), 'w', encoding='utf-8-sig', newline='') as f:
                w = csv.DictWriter(f, fieldnames=['dd_id', 'gap_item', 'row_id', 'rule_id', 'target', 'human_check']); w.writeheader(); [w.writerow(x) for x in dd_applied]
        except Exception as _ex:
            print(f'[WARN] design_decisions_applied.csv 기록 실패: {_ex}')

    # ── P2 공용 컴포넌트 계약(2026-11-06 근본 보완): tools/Harness/rules/common_contract.csv — 공용 컴포넌트·foundation 의 확정 동작(최소 폭 1460 가로 스크롤 ·
    #   popupSearchField 40px 칸 · CustomDropdown SELECT ALL · MeasureSelectModal 목록 · axios 500 처리 …)을 기대 원천으로 둔다. 기대 원천 우선순위 =
    #   TO-BE 확정 결정(CR/DD) > TO-BE 메타 > 공용 컴포넌트 계약 > AS-IS 원문. 계약에 걸리는 FAIL 은 계약 verdict(판정필요/PASS/NA)로 바꾸고 근거(basis)를 적는다.
    #   공용 컴포넌트를 고칠 때 이 표도 같이 고친다(설계 결정 DD 와 같은 방식 · 사용자 판정 행은 건드리지 않음).
    stat.setdefault('CONTRACT', 0)
    _cc = [x for x in read_csv(P('tools', 'Harness', 'rules', 'common_contract.csv')) if (x.get('verdict') or '').strip() in ('PASS', 'NA', '판정필요')]
    for r in rows:
        if r['result'] not in ('FAIL', '판정필요', 'ERROR') or r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL'): continue
        ev0 = r.get('evidence') or ''
        if ev0.startswith('[사용자판정]') or ev0.startswith('[재실측') or (r.get('tobe_ref') or '').startswith('수동') or '공용 컴포넌트 계약 CC-' in ev0: continue
        for x in _cc:
            if r['rule_id'] not in [t.strip() for t in (x.get('rule_ids') or '').split(';') if t.strip()]: continue
            sc = [t.strip().upper() for t in (x.get('scope') or 'ALL').split(';')]
            if 'ALL' not in sc and mid not in sc and not any(len(t) == 3 and mid.startswith(t) for t in sc): continue
            sf = [t.strip() for t in (x.get('source_filter') or 'ALL').split('|')]
            if 'ALL' not in sf and r['source'] not in sf: continue
            fld = (x.get('field') or 'evidence').strip()
            hay = (r.get('target') or '') if fld == 'target' else ev0 if fld == 'evidence' else (r.get('target') or '') + '\n' + ev0
            try:
                if not re.search(x.get('trigger_re') or '$^', hay): continue
            except re.error:
                continue
            v = x['verdict'].strip()
            if r['result'] == v: break
            r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}")[:600]
            r['result'] = v
            r['evidence'] = (f"공용 컴포넌트 계약 {x['contract_id']}({(x.get('basis') or '')[:140]}): {(x.get('reason') or '')[:220]} · 원 실측: {ev0[:500]}")[:1500]
            r['tobe_ref'] = f"TO-BE 공용 컴포넌트 계약({x['contract_id']})"; stat['CONTRACT'] += 1
            r['expect_src'] = f"CONTRACT:{x['contract_id']}"; r['evidence_ref'] = (x.get('basis') or '')[:300]  # W8-A 3-증거
            break

    # C4/C1 — Division(상위) 변경 뒤 그리드가 비는 것은 TO-BE 룰(10_RULES_KEEP E2: Division 변경 시 하위 reset + Grid 비움, 재조회는 Search) → AS-IS 가 유지하더라도 PASS. 자동 재조회가 있었으면 그건 룰 위반이라 FAIL 사유를 룰로 적는다
    stat.setdefault('C4_DIV_CLEAR', 0)
    for r in rows:
        if r['source'] != 'TRACE' or r['rule_id'] not in ('C4', 'C1') or r['result'] != 'FAIL':
            continue
        ev = r.get('evidence') or ''
        m = re.search(r"'(Div\.?|Division)' 변경\('[^']*'\) 후 (\d+)행(?:\([^)]*\))? · 자동 재조회 (\d+)건", ev)  # 2026-11-06(SCP0016 17·20번): '(그리드별 0)' 꼬리로 정규식 불일치 → KEEP E2 PASS 미적용
        if not m or int(m.group(2)) != 0:
            continue
        if int(m.group(3)) == 0:
            r['result'] = 'PASS'; r['evidence'] = (ev + ' → TO-BE 룰(KEEP E2): Division 변경 시 그리드를 비운다 — AS-IS 가 유지하더라도 TO-BE 룰로 PASS')[:1500]; r['tobe_ref'] = 'TO-BE 룰 KEEP E2(Division 변경 시 그리드 비움)'
        else:
            r['evidence'] = (ev + ' → TO-BE 룰(KEEP E2): Division 변경 시 그리드는 비우되 재조회는 Search 버튼으로 — 자동 재조회가 있어 룰과 다름')[:1500]
        stat['C4_DIV_CLEAR'] += 1

    # B2 표시명 중복(2026-10-29): 같은 대상의 B4(AS-IS 원천 집합 일치)가 PASS 면 중복은 원천 데이터 특성(AS-IS 도 같음) → PASS
    stat.setdefault('B2_B4', 0)
    for r in rows:
        if r['rule_id'] != 'B2' or r['result'] != 'FAIL' or '중복' not in (r.get('evidence') or ''):
            continue
        b4 = [x for x in rows if x['rule_id'] == 'B4' and x['source'] == r['source'] and x['target'] == r['target'] and x['result'] == 'PASS']
        if b4:
            r['result'] = 'PASS'; r['evidence'] = ((r.get('evidence') or '') + f" → AS-IS 원천과 후보 집합 일치(B4 [{b4[0]['row_id']}] PASS) — 표시명 중복은 원천 데이터 특성(AS-IS 도 같음)")[:1500]; stat['B2_B4'] += 1

    # 2026-11-17 사용자의견(SCP0104 v27 조치 5번 'TO-BE 도 확인 창 동작 - 오류아님'): 대조표 상태 '미구현'(COMMON:UC-02)은
    #   대조표 작성 시점 기록이다. 공용 조회 경로(SearchArea 조회 버튼 · SubTitle F5)가 편집 중 조회 확인창(confirmIfDirtyKey 'search')을
    #   띄우면 구현된 것으로 본다 → 현재 FE 원문에서 실재를 확인해 PASS(근거 파일:라인). 원문에 없으면 판정 그대로.
    stat.setdefault('UC02_CODE_PASS', 0)
    _uc02_hits = []
    for _rel in ('packages/shared/src/components/organisms/search-area/SearchArea.tsx', 'packages/shared/src/components/organisms/sub-title/SubTitle.tsx'):
        _p = os.path.join(ROOT, 'nscm-fe', *_rel.split('/'))
        try:
            for _i, _ln in enumerate(open(_p, encoding='utf-8'), 1):
                if re.search(r"confirmIfDirtyKey\([^)]*'search'\)", _ln):
                    _uc02_hits.append(_rel.split('/')[-1] + ':' + str(_i)); break
        except OSError:
            pass
    for r in rows:
        if r['result'] != 'FAIL' or r['rule_id'] != 'X-NOTIMPL' or 'UC-02' not in (r.get('target') or '') or (r.get('evidence') or '').startswith('[사용자판정]'):
            continue
        if len(_uc02_hits) == 2:
            r['result'] = 'PASS'; r['tobe_ref'] = '공용 ' + ', '.join(_uc02_hits)
            r['evidence'] = ('공용 조회 경로가 편집 중 조회 확인창(MSG00704)을 띄움: ' + ', '.join(_uc02_hits) + " confirmIfDirtyKey(dirtyKey, 'search'). 대조표 상태 '미구현'은 작성 시점 기록 · 원 판정: " + (r.get('evidence') or ''))[:1500]
            stat['UC02_CODE_PASS'] += 1

    # 2026-10-29 사용자(SCP0020 v5 의견): 오류가 아닌 것을 오류로 — AS-IS 를 끝까지 확인하지 못한 판정은 FAIL 로 적지 않는다
    stat.setdefault('R37_NA', 0)
    RX_GUARD = re.compile(r'(ActiveSheetIndex[^)▸]*|fps\.Name[^)▸]*)')
    for r in rows:
        if r['result'] != 'FAIL' or (r.get('evidence') or '').startswith('[사용자판정]') or r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL'):
            continue
        ev = r.get('evidence') or ''; cond = r.get('condition') or ''; asis = r.get('asis_ref') or ''
        # (a) 문서 보강용 행(대조표 기록·구현 위치) — 화면 오류 아님 → 조치 필요 금지
        if r['rule_id'] in ('X-LOC', 'X-NOTIMPL') and re.search(r'화면 오류 아님|대조표 기록 보강|구현 위치 실존 안 함', ev):
            r['result'] = 'NA'; r['evidence'] = (ev + ' → 대조표 문서 보강 항목(화면 결함 아님) — 조치 필요에 올리지 않음(2026-10-29)')[:1500]; stat['R37_NA'] += 1; continue
        # (b) Insert 기본값(D4/C3)의 AS-IS 문장이 시트·화면 상태 가드(ActiveSheetIndex·fps.Name) 안에 있으면 TO-BE 어느 시트와 대응하는지 기계가 모른다 → NA
        if r['rule_id'] in ('D4', 'C3') and re.search(r'ActiveSheetIndex|fps\.Name|SelectedIndex\b', cond + ' ' + asis) and '기본값' in ev:
            gm_ = RX_GUARD.search(cond + ' ' + asis); gtxt_ = (gm_.group(1) if gm_ else '')[:80]
            r['result'] = 'NA'; r['evidence'] = (ev + ' → AS-IS 문장이 시트 상태 가드(' + gtxt_ + ') 안에 있어 TO-BE 시트와의 대응을 기계가 확정할 수 없음 — 사람 확인(W7)')[:1500]; r['tobe_ref'] = 'W7 시나리오'; stat['R37_NA'] += 1; continue
        # (c) A5 메타 표시 여부: AS-IS 메타 VISIBLE Y ↔ TO-BE 메타 VISIBLE N 은 TO-BE 설계로 숨긴 것 — 설계 확정 여부는 사람 판단(FAIL 아님)
        if r['rule_id'] == 'A5' and r['source'] == 'COLUMN' and re.search(r"AS-IS VISIBLE_FLAG 'Y' \(TO-BE 'N'\)", ev + ' ' + (r.get('expected') or '')):
            r['result'] = 'NA'; r['evidence'] = (ev + ' → TO-BE 메타(SHEET_COLUMNS VISIBLE=N)가 의도적으로 숨긴 컬럼 — AS-IS 메타와 다르지만 설계 결정 여부는 사람 확인(W7) · 렌더링 불일치(메타 Y 인데 미표시)만 FAIL')[:1500]; r['tobe_ref'] = 'W7 시나리오'; stat['R37_NA'] += 1; continue
        # (d) D1 잠금 가드가 화면 상태(Division 선택값·활성 시트)에 걸린 조건부 — 그 행 값으로 계산할 수 없는 조건이면 NA
        if r['rule_id'] == 'D1' and re.search(r'잠금 when .*(division|strDIVISION_ID|ActiveSheetIndex|ControlValues|SelectedValue)', (r.get('expected') or '')) and '(AS-IS 잠금)' in ev:
            g_ = re.search(r'잠금 when ([^|]*)', r.get('expected') or ''); gt_ = (g_.group(1) if g_ else '')[:90]; r['result'] = 'NA'
            r['evidence'] = (ev + ' → AS-IS 잠금은 화면 상태 조건(' + gt_ + ')에 걸려 있어 이 실행의 상태로는 기계 판정 불가 — 사람 확인(W7)')[:1500]; r['tobe_ref'] = 'W7 시나리오'; stat['R37_NA'] += 1; continue

    # FAIL 발행 계약(2026-10-29 재발 방지 ③): 직접 실측 FAIL 은 (a) AS-IS 근거가 있어야 하고 (b) 대상 시트와 AS-IS 근거 시트가 같아야 한다 — 어느 하나라도 없으면 결함이 아니라 '근거 불충분'(ERROR, 미검증 시트)
    stat.setdefault('CONTRACT_ERROR', 0)
    RX_ASIS = re.compile(r'결함원장|AS-IS|\.cs:\d+|SHEET_COLUMNS|TB_FX_|sort_rules|lock_rules|cell_rules|edit_expect|기준표|search_cond|CR-0\d\d|KEEP|대조표|골든|golden|msgmap|TB_FX_MessageInfo|ORDER BY|VISIBLE_FLAG|확정 규칙|TO-BE 룰|O3|무결성|서버 오류|HTTP|ORA-|SQL 오류|허위 성공|무반응|pageerror|콘솔')
    for r in rows:
        if r['result'] != 'FAIL' or r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL') or (r.get('evidence') or '').startswith('[사용자판정]'):
            continue
        ev = r.get('evidence') or ''
        if re.match(r'^(\[[^\]]*\]\s*|실측\[T-[0-9a-f]+\]: )*(행 집계|진입점 집계|선행 미구현에 종속|선행 대조표 |규칙 \w+ )', ev):
            continue
        # (c) 실측 내용 없는 FAIL(2026-10-30 SCP0100 SC1: 증거 = 'E2E smoke cond order' 출처 이름뿐 · 근거 등급 '출처 미기록' 인데 조치 필요에 오름)
        #     — 무엇이 기대와 달랐는지가 증거에 없으면 사람이 확인할 수 없는 FAIL 이다 → ERROR(미검증)
        # 2026-11-10 T199(SSP0060 36번 G4 모순): 앞 판정이 '[근거 불충분]' 으로 ERROR 로 내렸는데 대조표 집계(mapping_trace)가 FAIL 로 되돌리며 문구만 이어 붙였다 —
        #   두 번째 판정은 문구의 '없음' 때문에 아래 정규식에 안 걸려 'FAIL 로 쓰지 않음' 문구 + FAIL 결과가 함께 남았다. 표식이 있으면 항상 ERROR(멱등)
        if '[근거 불충분]' in ev:
            r['result'] = 'ERROR'; stat['CONTRACT_ERROR'] += 1; continue
        if re.fullmatch(r'(E2E|STATIC|META|원장|golden)[\w\s@.:-]{0,40}', ev.strip()) and not re.search(r'\d+\s*(행|건|px)|→|≠|↔|없음|다름|실패|오류', ev):
            r['result'] = 'ERROR'; r['evidence'] = ('[근거 불충분] FAIL 이나 증거에 실측 내용이 없음(출처 이름만: ' + ev.strip()[:60] + ') — 무엇이 기대와 달랐는지 확인할 수 없어 FAIL 로 쓰지 않음 · 재측정 필요')[:1500]
            r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 근거 불충분'; stat['CONTRACT_ERROR'] += 1; continue
        basis = (r.get('asis_ref') or '') + ' ' + (r.get('expected') or '') + ' ' + ev + ' ' + (r.get('oracle') or '')
        if not RX_ASIS.search(basis):
            r['result'] = 'ERROR'; r['evidence'] = ('[근거 불충분] FAIL 로 적을 AS-IS/확정 규칙 근거가 판정에 없음(검사기가 기대값 출처를 제시하지 못함) — ' + ev)[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 근거 불충분'; stat['CONTRACT_ERROR'] += 1; continue
        # 시트 축 불일치: 대상 'Sheet.COL' 의 Sheet 와 asis_ref 의 'SHEET_COLUMNS Sheet.COL' 시트가 다르면 다른 시트의 규칙을 빌린 판정(2026-10-29 H8 YIELD 사례)
        mt = re.match(r'^([^.()]+)\.([A-Za-z0-9_]+)', r.get('target') or ''); ma = re.search(r'SHEET_COLUMNS ([^.]+)\.([A-Za-z0-9_]+)', r.get('asis_ref') or '')   # 2026-11-26 소문자 섞인 컬럼 이름 전체
        nz_ = lambda x: re.sub(r'[^a-z0-9]', '', (x or '').lower())  # 'bod' ↔ 'BOD' 같은 대소문자·구분자 차이는 같은 시트(2026-10-29 SCP0007 E2 허위 '축 불일치')
        if mt and ma and r['source'] == 'COLUMN' and mt.group(2) == ma.group(2) and nz_(mt.group(1)) != nz_(ma.group(1)) and 'TO-BE SHEET_COLUMNS' not in (r.get('asis_ref') or '').split('SHEET_COLUMNS')[0]:
            r['result'] = 'ERROR'; r['evidence'] = (f"[근거 축 불일치] 대상 시트 '{mt.group(1).strip()}' 의 판정에 다른 시트 '{ma.group(1).strip()}' 의 AS-IS 규칙을 썼음 — " + ev)[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 근거 축 불일치'; stat['CONTRACT_ERROR'] += 1

    # 측정 실패 ≠ FAIL(2026-10-28 사용자): 검사기가 추출·측정을 못 한 흔적이 증거에 있으면 FAIL 이 아니라 ERROR(미검증 시트)로 — 화면 결함과 도구 실패를 섞지 않는다
    stat.setdefault('TOOLFAIL_ERROR', 0)
    RX_TOOLFAIL = re.compile(r'트리거 그리드 0행|조건 계산 불가|실행 결과 없음|열림 감지 실패|입력 실패\(|위치 확인 불가|읽지 못함|프로브 불가|자동 생성 불가|전제 부족|측정 실패|Timeout \d+ms|타입 미확인|화면 순서: \)|화면 라벨: \)|검사기 미검증|golden SKIP|조회 결과 0행|후보가 1개 이하|기본\(ALL\) 조회 0행|식 해석 불가')
    for r in rows:
        if r['result'] != 'FAIL' or (r.get('evidence') or '').startswith('[사용자판정]') or r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL'):
            continue
        ev = r.get('evidence') or ''
        if re.match(r'^(\[[^\]]*\]\s*|실측\[T-[0-9a-f]+\]: )*(행 집계|진입점 집계|선행 미구현에 종속|선행 대조표 )', ev):
            continue  # 집계는 요소 결과를 다시 모으면 따라온다
        if RX_TOOLFAIL.search(ev):
            r['result'] = 'ERROR'; r['evidence'] = ('[검사기 미검증] ' + ev)[:1500]; r['tobe_ref'] = (r.get('tobe_ref') or '') + ' · 측정 실패'; stat['TOOLFAIL_ERROR'] += 1

    # F4 결과 미사용 SP(2026-10-28 사용자 세션 분석 C): AS-IS 가 `dtX = GetY();` 로 받기만 하고 dtX 를 어디서도 쓰지 않으면 실제 실행 동작이 없다 → TO-BE 배선 없음은 결함 아님(NA)
    # F4 공통 룩업·코드 SP(2026-10-29): AS-IS 가 SCM0001_GET_LOOKUP_VALUES·UP_FX_*·DM0003_* 같은 공통 SP 로 받던 코드/후보는 TO-BE 에서 콤보 메타(SCM_ADM_CMBO_SQL_M)·공통 PKG 로 대체된다 → '화면 PROC_M 배선 없음' 은 결함이 아니다
    stat.setdefault('F4_COMMON_NA', 0)
    for r in rows:
        if r['source'] == 'TRACE' and r['rule_id'] == 'F4' and r['result'] in ('FAIL', '판정필요') and not not_target(r) and 'PROC_M 배선 없음' in (r.get('evidence') or '') and re.match(r'^(SCM0001_|UP_FX_|DM0003_|SYS\d{4}_GET_|COM\d{4}_)', (r.get('target') or '').split('.')[-1].upper()):
            r['result'] = 'NA'; r['evidence'] = (f"{r['target']}: AS-IS 공통 룩업/코드 SP — TO-BE 는 콤보 메타(SCM_ADM_CMBO_SQL_M)·공통 PKG 로 대체해 화면 PROC_M 배선이 없는 것이 정상 · 후보 값은 B1~B4·D5 행에서 판정 · 원 판정: " + (r.get('evidence') or '')[:200])[:1500]
            r['tobe_ref'] = 'STATIC 공통 SP 대체'; stat['F4_COMMON_NA'] += 1

    # F4 콤보 API 배선(2026-11-06 SCP0084 조치 필요 13번 허위 FAIL): AS-IS 화면 SP 를 TO-BE 가 PROC_M(call-proc) 이 아니라 콤보 메타
    #   (SCM_ADM_CMBO_SQL_M SQL_ID = SP 이름 · /admin/combo comboId) 로 옮겨 부르는 경우가 있다(SCP0084_GET_MONTH_RANGE → Month 범위·기본값).
    #   이번 E2E 가 그 comboId 로 실제 호출해 HTTP 2xx 를 받았으면(Doc/verify/<ID>/combo_runtime.json) 배선·호출 오류 없음 = PASS(측정 근거).
    #   호출 기록이 없으면 판정을 바꾸지 않는다(콤보 메타 등록만으로 PASS 하지 않음).
    stat.setdefault('F4_COMBO_WIRED', 0)
    try:
        _cr = json.load(open(P('Doc', 'verify', mid, 'combo_runtime.json'), encoding='utf-8'))
        _calls = [c for v in (_cr.values() if isinstance(_cr, dict) else [_cr]) if isinstance(v, list) for c in v if isinstance(c, dict)]
    except Exception:
        _calls = []
    _combo_ok = {}
    for c in _calls:
        try:
            cid = (json.loads(c.get('body') or '{}').get('comboId') or '').upper()
        except Exception:
            cid = ''
        if cid and 200 <= int(c.get('status') or 0) < 300:
            _combo_ok.setdefault(cid, c)
    for r in rows:
        if r['source'] != 'TRACE' or r['rule_id'] != 'F4' or r['result'] not in ('FAIL', '판정필요') or not_target(r) or 'PROC_M 배선 없음' not in (r.get('evidence') or ''):
            continue
        sp = (r.get('target') or '').split('.')[-1].upper()
        c = _combo_ok.get(sp)
        if not c:
            continue
        r['result'] = 'PASS'
        r['evidence'] = (f"{r['target']}: TO-BE 는 콤보 메타(SCM_ADM_CMBO_SQL_M SQL_ID={sp})로 대체해 /admin/combo 로 호출 — 이번 E2E 실측 HTTP {c.get('status')} · {c.get('n')}행 · 열 {','.join(c.get('keys') or [])} (combo_runtime.json) → 배선·호출 오류 없음 · 원 판정: " + (r.get('evidence') or '')[:200])[:1500]
        r['tobe_ref'] = 'E2E 콤보 API 실호출'; stat['F4_COMBO_WIRED'] += 1

    # F4 SP 통합·대체(2026-11-06 SCP0016 19번): AS-IS SP 를 TO-BE 가 다른 시트/버튼 호출로 통합한 경우 — tools/Harness/rules/sp_replaced.csv(menu_id,asis_sp,tobe_calls 'sheet/BTN;…')
    #   이번 실행 원장(TRACE F4)에 대체 호출 전부가 HTTP 2xx 로 실측돼 있으면 PASS(대체 배선). 실측이 없으면 바꾸지 않는다
    stat.setdefault('F4_REPLACED', 0)
    _rep = [x for x in read_csv(P('tools', 'Harness', 'rules', 'sp_replaced.csv')) if (x.get('menu_id') or '').upper() in (mid, 'ALL')]
    if _rep:
        _ev_all = ' || '.join((x.get('evidence') or '') for x in rows if x['source'] == 'TRACE' and x['rule_id'] == 'F4')
        for r in rows:
            if r['source'] != 'TRACE' or r['rule_id'] != 'F4' or r['result'] not in ('FAIL', '판정필요') or not_target(r) or 'PROC_M 배선 없음' not in (r.get('evidence') or ''):
                continue
            sp = (r.get('target') or '').split('.')[-1].upper()
            d = next((x for x in _rep if (x.get('asis_sp') or '').upper() == sp), None)
            if not d:
                continue
            calls = [c.strip() for c in (d.get('tobe_calls') or '').split(';') if c.strip()]
            okc = [c for c in calls if re.search(re.escape(c) + r'(?![A-Za-z0-9_])[^|]{0,40}HTTP 2\d\d', _ev_all)]
            if calls and len(okc) == len(calls):
                r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}")[:600]
                r['result'] = 'PASS'; r['tobe_ref'] = 'STATIC SP 통합 대체(sp_replaced.csv) + E2E 실호출'
                r['evidence'] = (f"{r['target']}: TO-BE 는 {', '.join(calls)} 로 통합 호출(이번 실행 HTTP 2xx 실측) — {(d.get('reason') or '')[:300]} · 원 판정: " + (r.get('evidence') or '')[:150])[:1500]
                stat['F4_REPLACED'] += 1

    stat.setdefault('F4_UNUSED', 0)
    try:
        eps = read_csv(XP('screens', asis_id, 'endpoints.csv'))
    except Exception:
        eps = []
    src_cache = {}
    for r in rows:
        if r['rule_id'] != 'F4' or r['source'] != 'TRACE' or not_target(r) or 'PROC_M 배선 없음' not in (r.get('evidence') or '') or r['result'] not in ('FAIL', '판정필요', 'ERROR'):
            continue
        sp = r['target'].split('.')[-1]
        ep = next((e for e in eps if sp.upper() in (e.get('sp_or_sql') or '').upper() and is_main(e, XP('screens', asis_id))), None)
        if not ep:
            continue
        fpath = P('GSCM', *re.split(r'[\\/]', ep.get('file') or ''))
        if fpath not in src_cache:
            try:
                src_cache[fpath] = open(fpath, encoding='utf-8', errors='replace').read()
            except Exception:
                src_cache[fpath] = ''
        src = src_cache[fpath]; meth = ep.get('member') or ''
        if not src or not meth:
            continue
        m = re.search(r'\b(\w+)\s*=\s*' + re.escape(meth) + r'\s*\(', src)
        if not m:
            continue
        var = m.group(1)
        uses = [x for x in re.finditer(r'\b' + re.escape(var) + r'\b', src)]
        others = [x for x in uses if not re.match(r'\s*(private|public|protected|internal)?\s*(static\s+)?[\w<>\[\]]+\s+' + re.escape(var) + r'\s*(=|;)', src[src.rfind('\n', 0, x.start()) + 1:src.find('\n', x.end())]) and x.start() != m.start(1)]
        if not others:
            r['result'] = 'NA'
            r['evidence'] = (f"AS-IS {ep.get('class')}.{meth}():{ep.get('line')} 가 {sp} 를 호출해 {var} 에 받기만 하고 어디서도 쓰지 않음(선언·대입 외 참조 0) — 실제 실행 동작 없음 → TO-BE 가 호출하지 않아도 결함 아님(2026-10-28 결과 미사용 SP 규칙)")[:1500]
            r['tobe_ref'] = 'STATIC AS-IS 원문(결과 미사용)'; stat['F4_UNUSED'] += 1

    # TO-BE UI 에 없는 항목 = 정합 대상 아님 → NA (2026-10-27 사용자: "정합검증 대상 UI 에 존재하지 않고 정합 대상도 아닌 항목을 표기하고 FAIL 로 분류할 필요 없다")
    #   검사기가 '칸/컬럼/버튼 없음' 을 FAIL 로 적은 요소 행을 NA 로 바꾼다. 단 대조표 상태 '미구현'(구현해야 할 항목 · X-NOTIMPL · '구현 후 검증') 과 사용자판정 행은 그대로 FAIL.
    #   집계(SCREEN_AGG·DEFECT/CONFIRMED 상속) 보다 앞에 두어 분모에서도 빠지게 한다.
    RX_ABSENT = re.compile(r'(없음\(표시 자체가 없어|칸을 찾지 못함|현재 그리드에 없음|\) 칸 없음|조회조건 [^ ]+\([^)]*\) 칸 없음|TO-BE (화면|UI|그리드|팝업)에 (해당 )?(입력칸|컬럼|버튼|요소)?\s*없음|표시 자체가 없|not found)')
    stat.setdefault('ABSENT_NA', 0)
    for r in rows:
        if r['result'] != 'FAIL' or r['source'] in ('DEFECT', 'CONFIRMED', 'GENERAL'):
            continue
        ev = r.get('evidence') or ''
        if re.match(r'^(대조표 상태 미구현|\[사용자판정\])', ev) or '미구현' in ev[:120] or '구현 후 검증' in ev or (r.get('tobe_ref') or '').startswith('W8'):
            continue
        if RX_ABSENT.search(ev):
            r['result'] = 'NA'; r['evidence'] = ('TO-BE UI 에 없는 항목(정합 대상 아님 · 대조표 미구현 아님) — ' + ev)[:1500]; r['tobe_ref'] = '대상 없음(TO-BE UI 미존재 · NA)'; stat['ABSENT_NA'] += 1
    # ── 2026-11-19 T346 TO-BE 룰 CR-113(사용자의견 SCP0111 v64 V-ce8459b6·V-c73d3323 'TO-BE RULE 로 오류에서 제외'): 월 범위 조회조건에서
    #   시작 > 끝(기간 역전)이어도 TO-BE 는 조회를 막지 않는다. AS-IS 기간 검사 안내가 없어도 오류 아님(PASS 로 근거 표시) · 전 화면
    stat.setdefault('CR113', 0)
    for r in rows:
        if r['result'] != 'FAIL' or r['rule_id'] not in ('E2', 'G1') or (r.get('evidence') or '').startswith('[사용자판정]'):
            continue
        ev = r.get('evidence') or ''
        if re.search(r'기간\s*역전', ev) and re.search(r'조회\s*요청\s*나감', ev):
            r['result'] = 'PASS'; r['evidence'] = ('[TO-BE 룰 CR-113] 기간 역전(시작 > 끝) 조회 허용 = TO-BE 룰, AS-IS 기간 검사 안내 없음은 오류 아님 · 실측: ' + ev)[:1500]
            r['tobe_ref'] = 'TO-BE 룰 CR-113(기간 역전 조회 허용)'; stat['CR113'] += 1
    # ── 2026-11-19 T347(사용자의견 SCP0111 v64 V-fd3610e5·EG-45ade04a '다른 화면의 오류가 왜 여기에 보이나요?'): 화면과 무관한 앱 공통 동작
    #   (로그인 첫 화면 Home · 무권한 첫 화면 EG380) 결함은 화면 CheckList 대상이 아니다 → NA(근거 표시) + 측정 결과는 앱 공통 목록
    #   Doc/verify/_app_level_results.csv 에 남긴다(결과를 버리지 않음). 범위 정의 = tools/Harness/rules/app_level_scope.csv(kind,pattern,why)
    stat.setdefault('APP_LEVEL', 0)
    _als = [x for x in read_csv(P('tools', 'Harness', 'rules', 'app_level_scope.csv')) if (x.get('pattern') or '').strip()]
    if _als:
        _keep = []
        for r in rows:
            if r['result'] == 'NA' or (r.get('evidence') or '').startswith('[사용자판정]'):
                continue
            hit = None
            for a in _als:
                k, pat = (a.get('kind') or '').strip(), a['pattern'].strip()
                if k == 'defect_ui' and r['source'] in ('DEFECT', 'GENERAL') and re.search(r'\(' + pat + r'\)\s*조치=', r.get('asis_ref') or ''):
                    hit = a; break
                if k == 'eg' and re.search(r'\b' + re.escape(pat) + r'\b', (r.get('target') or '') + ' ' + (r.get('condition') or '')):
                    hit = a; break
            if not hit:
                continue
            _keep.append({'menu_id': mid, 'row_id': r['row_id'], 'rule_id': r['rule_id'], 'target': r.get('target', ''), 'result': r['result'], 'evidence': (r.get('evidence') or '')[:600], 'at': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')})
            r['evidence'] = (f"[앱 공통 범위 T347] {hit.get('why') or hit['pattern']} — 화면 CheckList 대상 아님. 이번 측정 {r['result']} 는 Doc/verify/_app_level_results.csv 에 남김 · 실측: " + (r.get('evidence') or ''))[:1500]
            r['result'] = 'NA'; r['tobe_ref'] = '앱 공통 범위(화면 대상 아님 · T347)'; stat['APP_LEVEL'] += 1
        if _keep:
            _ap = P('Doc', 'verify', '_app_level_results.csv'); _cols = ['menu_id', 'row_id', 'rule_id', 'target', 'result', 'evidence', 'at']
            _old = [x for x in read_csv(_ap) if not (x.get('menu_id') == mid and x.get('row_id') in {k['row_id'] for k in _keep})] if os.path.exists(_ap) else []
            with open(_ap, 'w', encoding='utf-8-sig', newline='') as _f:
                _w = csv.DictWriter(_f, fieldnames=_cols); _w.writeheader(); _w.writerows([{c: x.get(c, '') for c in _cols} for x in _old + _keep])
    order_rule(rows, stat, mid, asis_id)  # 2026-11-07 T159: smoke 반입으로 들어온 RULE_SCREEN SC1(FAIL)도 Excel 기준으로 다시 판정(1회차 judge 에서 바로)
    # 화면 단위 규칙(RULE_SCREEN) 이 아직 NOT_RUN 이면 같은 규칙의 요소 실측(TRACE·COLUMN·SEARCH·ASIS, 이번 실행 판정)을 집계해 이어받는다 — 2026-10-26
    #   FAIL 1건이라도 → FAIL · 판정필요 있으면 → 판정필요 · 전부 PASS/NA → PASS(NA 만이면 NA). 증거에 분포와 대표 행을 적는다.
    stat.setdefault('SCREEN_AGG', 0)
    for r in rows:
        stale = ((r.get('tobe_ref') or '') in ('W7 시나리오', 'W4 검사기 구현 대상', '요소 판정 집계(검증엔진)'))  # 이전 실행의 스윕·집계 결과 — 매 실행 요소 실측으로 다시 집계(2026-10-27: A5 집계 FAIL 이 분모 보정 뒤에도 남던 결함)
        if r['source'] != 'RULE_SCREEN' or (r['result'] != 'NOT_RUN' and not stale) or (r.get('tobe_ref') or '').startswith('수동') or (r.get('note') or '') == '전용' or '스냅샷' in (r.get('target') or ''):  # 전용 검사 행·스냅샷 행(W8-C · 2026-11-06)은 규칙 집계로 덮지 않는다(2026-11-01 키 중복 행 사고)
            continue
        # 화면 규칙 집계의 분모 = 요소 실측(COL/COND/SP 등)만 — 행·진입점 집계·'대조표 미구현(BLOCKED)' 종속 FAIL 은 제 행에서 세고 화면 규칙에는 올리지 않는다(2026-10-27: A5 가 무관한 미구현 행 1건으로 FAIL)
        same = [j for j in rows if j['source'] in ('TRACE', 'COLUMN', 'SEARCH', 'ASIS') and j['rule_id'] == r['rule_id'] and j['result'] not in ('NOT_RUN', '')
                and not re.search(r'"et": "(ROW|ENTRY|LEDGER)"', (j.get('condition') or '')[:40]) and not re.match(r'^(대조표 상태 미구현|행 집계|진입점 집계)', j.get('evidence') or '')]
        if not same:
            continue
        cnt = collections.Counter(j['result'] for j in same)
        res = 'FAIL' if cnt.get('FAIL') else '판정필요' if (cnt.get('판정필요') or cnt.get('ERROR')) else 'PASS' if cnt.get('PASS') else 'NA'
        pick = [j for j in same if j['result'] == res][:3]
        r['result'] = res; r['tobe_ref'] = '요소 판정 집계(검증엔진)'
        r['evidence'] = f"규칙 {r['rule_id']} 요소 {len(same)}행 집계 — " + ' · '.join(f'{k} {v}' for k, v in cnt.most_common()) + ' | ' + ' | '.join(f"[{j['row_id']}] {j['target'][:40]}: {(j['evidence'] or '')[:120]}" for j in pick)
        stat['SCREEN_AGG'] += 1
    # 대조표가 '제외/해당없음' 으로 결정한 AS-IS 메서드의 ASIS 문장 행 → NA(대조표 사유 인용) — 2026-10-26 (EditButton 토글 어포던스 미이식 등)
    excl = [x for x in read_csv(P('Doc', 'verify', mid, 'mapping_trace.csv')) if x.get('source') == 'FE 대조표' and re.match(r'^(제외|해당없음|N/A)', x.get('status', ''))]
    for r in rows:
        if r['source'] != 'ASIS' or r['result'] != 'NOT_RUN':
            continue
        meth = (re.search(r'\.(\w+)\s*$', r.get('asis_ref', '').split('·')[0].strip()) or [None, ''])[1]
        if not meth:
            continue
        hit = next((x for x in excl if re.search(r'(?<![A-Za-z0-9_])' + re.escape(meth) + r'(?![A-Za-z0-9_])', x.get('summary', ''))), None)
        if hit:
            r['result'], r['evidence'], r['tobe_ref'] = 'NA', f"검사 대상 아님 — 대조표 {hit['row_id']} 가 {meth} 를 '{hit['status']}' 로 결정: {hit['summary'][:160]}", '대조표 제외 결정'
    # ASIS 예외 처리 메시지(GMessageBoxForException — catch 블록) = 프레임워크 공통 오류 표시, 화면 고유 동작 아님 → NA(검사 대상 아님) 2026-10-26
    for r in rows:
        if r['source'] == 'ASIS' and r['result'] == 'NOT_RUN' and r['target'] == '(동적 메시지)' and re.search(r'catch\s*\(', r.get('condition', '')):
            r['result'], r['evidence'], r['tobe_ref'] = 'NA', '검사 대상 아님 — catch 블록의 예외 메시지(프레임워크 공통 오류 표시). 화면 고유 검증 메시지가 아니다', 'STATIC judge'
    # ── 2026-11-06 사용자 지시(SCP0037 '오류 아닌데 오류') — 상속 전에 적용해야 ASIS 상속이 다시 FAIL 로 덮지 않는다
    stat.setdefault('POPUP_CELL', 0); stat.setdefault('LOCKED_BOTH', 0); stat.setdefault('CR093', 0)
    colof = lambda t: (re.findall(r'(?<![A-Za-z0-9_])([A-Z][A-Z0-9_]{2,})(?![A-Za-z0-9_])', re.sub(r'\s*\(.*?\)\s*$', '', t or '')) or [''])[-1]
    meta = [x for x in read_csv(P('Doc', 'tobefacts', 'db', 'sheet_columns.csv')) if (x.get('program_id') or '').upper() == mid]
    # T76: TO-BE 팝업 입력 칸(셀 타입 *Modal · 입력 가능 INPUT_TP_CD I/M) — 셀 직접 편집은 막고 더블클릭 팝업으로 값을 넣는다(TO-BE 룰 CR-072).
    #   AS-IS '편집 가능' 기대에 대해 편집기 미열림(편집=false)·노랑 표시는 정상(SCP0037 ITEM_ID V-e136a86d·V-27fc9cfe·T-560425d5)
    popcols = {(x.get('column_name') or '').upper() for x in meta if re.search(r'(?i)Modal', x.get('cell_control_object_type_code') or '') and re.search(r'[IM]', x.get('input_tp_cd') or '')}
    for r in rows:
        if r['result'] != 'FAIL' or r['rule_id'] not in ('D1', 'H2') or r['source'] not in ('COLUMN', 'TRACE'):
            continue
        c = colof(r['target']); ev = r.get('evidence') or ''
        if c not in popcols:
            continue
        bad_other = re.search(r'편집=true \(AS-IS 잠금\)', ev)
        if r['rule_id'] == 'D1' and re.search(r'편집=false \(AS-IS 편집 가능\)', ev) and not bad_other:
            r['result'], r['evidence'] = 'PASS', f"[CR-072 팝업 입력 칸] {c} 는 셀 직접 편집을 막고 더블클릭 팝업으로 입력(TO-BE 메타 {next((x.get('cell_control_object_type_code') for x in meta if (x.get('column_name') or '').upper() == c), '')}) — {ev}"[:1500]; stat['POPUP_CELL'] += 1
        elif r['rule_id'] == 'H2' and re.search(r'편집 불가인데 노랑', ev) and not re.search(r'편집 가능인데 (흰|회)', ev):
            r['result'], r['evidence'] = 'PASS', f"[CR-072 팝업 입력 칸] {c} 노랑 = 팝업으로 값을 바꿀 수 있는 칸(정상) — {ev}"[:1500]; stat['POPUP_CELL'] += 1
    # T77: AS-IS·TO-BE 모두 편집 불가로 실측된 칸(기존행·신규행 D1 '편집=false (AS-IS 잠금)')은 셀 입력 방식(D5)·연쇄 후보(C2) 대상이 아니다
    #   (SCP0037 DIVISION_ID T-3d38ef12 D5 · T-3a8a92f4 C2 — AS-IS InsertRow 도 신규행 Division 잠금)
    alltxt = ' '.join(r.get('evidence') or '' for r in rows if r['rule_id'] == 'D1')
    for r in rows:
        if r['result'] != 'FAIL' or r['rule_id'] not in ('D5', 'C2'):
            continue
        c = colof(r['target'])
        if c and re.search(r'기존행 r\d+ ' + c + r' 편집=false \(AS-IS 잠금\)', alltxt) and re.search(r'신규행 r\d+ ' + c + r' 편집=false \(AS-IS 잠금\)', alltxt):
            r['result'], r['evidence'], r['tobe_ref'] = 'NA', f"검사 대상 아님 — {c} 는 AS-IS·TO-BE 모두 편집 불가(기존행·신규행 D1 실측) · 셀 입력 방식·CASCADE 후보는 편집 칸에만 해당 — 원 판정: {(r.get('evidence') or '')[:300]}", 'STATIC judge T77'; stat['LOCKED_BOTH'] += 1
    # T78 TO-BE 룰 CR-093(사용자 결정 2026-10-30, 2026-11-06 재확인 SCP0037): EditButton(SwitchLock) 화면도 TO-BE 는 진입 즉시 편집 모드 —
    #   AS-IS 조회 직후 '전 컬럼 잠금' 문장(LockColumn(0, GetMaxColumnIndex(), true))은 편집 모드 이전 상태라 비교 대상이 아니다. 편집 기대 = EditButton 뒤 상태(D1 컬럼 행)
    asis_sd = XP('screens', mid)
    toggle = any((l.get('locked') or '').upper() == 'TOGGLE' and l.get('variant') != 'Y' for l in read_csv(os.path.join(asis_sd, 'lock_rules.csv')))  # T688
    if toggle:
        for r in rows:
            if r['source'] == 'ASIS' and r['rule_id'] == 'D1' and r['result'] in ('FAIL', 'NOT_RUN', '판정필요', 'ERROR') and re.search(r'LockColumn\(\s*0\s*,\s*\w+\.GetMaxColumnIndex\(\)\s*,\s*true\s*\)', r.get('expected') or ''):
                r['result'], r['evidence'], r['tobe_ref'] = 'NA', f"TO-BE 룰 CR-093 — TO-BE 는 진입 즉시 편집 모드. AS-IS 조회 직후 전 컬럼 잠금({r.get('asis_ref', '')[:80]})은 EditButton 이전 상태라 비교 대상 아님 · 편집 기대는 편집 모드 ON 상태의 D1 컬럼 행에서 판정", 'TO-BE 룰 CR-093'; stat['CR093'] += 1
        # 2026-11-20 T448(SCP0028 V-b1aa0c11 ASIS D1 'siMain.SwitchLock' 미검증): EditButton 의 SwitchLock 문장 자체(편집 모드 켜기·끄기)는 TO-BE 에 대응 동작이 없다
        #   (CR-084 편집 버튼 없음 · CR-093 진입 즉시 편집). 편집 기대는 SwitchLock 뒤 LockColumn 결과를 D1 컬럼 행이 판정한다 → 이 문장 행은 NA(근거 = 룰 + AS-IS 원문 위치)
        for r in rows:
            if r['source'] == 'ASIS' and r['rule_id'] == 'D1' and r['result'] in ('NOT_RUN', '판정필요', 'ERROR', '') and re.search(r'\.SwitchLock$', (r.get('target') or '').strip()) \
                    and re.search(r'EditButton', r.get('asis_ref') or '') and not (r.get('evidence') or '').startswith('[사용자판정]'):
                r['result'], r['tobe_ref'] = 'NA', 'TO-BE 룰 CR-084·CR-093'
                r['evidence'] = (f"TO-BE 룰 CR-084·CR-093 — AS-IS EditButton 의 편집 모드 켜기·끄기({(r.get('asis_ref') or '')[:80]})는 TO-BE 에 없음(편집 버튼 없이 진입 즉시 편집) · "
                                 f"편집 가능 칸 기대(SwitchLock 뒤 LockColumn 결과)는 D1 컬럼 행에서 판정 · 원 판정: {(r.get('evidence') or '')[:300]}")[:1500]
                stat['CR093'] = stat.get('CR093', 0) + 1
        # 2026-11-06(SCP0084 조치 필요 14번 허위 FAIL · 사용자 '항상 편집 가능 모드 이므로 오류 아님'): 대조표 D3(행 조건부 잠금) 행도 같은 규칙 —
        #   실측 NG 가 전부 'AS-IS 잠금 EditButton:NNN'(편집 모드 OFF 쪽 잠금 문장)이고 EditButton 해제 쪽은 OK 이면 편집 모드 ON 상태와 일치 = NA(CR-093)
        for r in rows:
            if r['source'] != 'TRACE' or r['rule_id'] != 'D3' or r['result'] not in ('FAIL', '판정필요'):
                continue
            ev = r.get('evidence') or ''
            ng = re.findall(r'\(AS-IS (잠금|해제) ([A-Za-z_]\w*):\d+\) NG', ev)
            if ng and all(k == '잠금' and re.search(r'Edit', fn, re.I) for k, fn in ng) and re.search(r'\(AS-IS 해제 [A-Za-z_]*Edit\w*:\d+\) OK', ev, re.I):
                r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}")[:600]
                r['result'], r['tobe_ref'] = 'NA', 'TO-BE 룰 CR-093'
                r['evidence'] = (f"TO-BE 룰 CR-093 — TO-BE 는 진입 즉시 편집 모드. NG 는 모두 AS-IS 편집 모드 OFF 쪽 잠금 문장(EditButton 잠금)이고 편집 모드 ON 쪽(EditButton 해제)은 일치 · 원 실측: {ev[:600]}")[:1500]
                stat['CR093'] += 1
    # ASIS 행(문장 단위) 상속 — 같은 규칙·같은 컬럼의 COLUMN/TRACE 실측이 있으면 이어받는다(2026-10-26: EditButton LockColumn D1 7행·InsertButton SetValue D4 19행이 영원히 NOT_RUN).
    #   AS-IS 문장과 TO-BE 컬럼 검사는 같은 사실(그 컬럼의 편집 가능·기본값·색·셀타입)을 두 각도로 본 것 — 가장 나쁜 결과를 취한다
    stat.setdefault('INHERIT', 0)
    worst = lambda rs: 'FAIL' if 'FAIL' in rs else 'ERROR' if 'ERROR' in rs else '판정필요' if '판정필요' in rs else 'PASS' if 'PASS' in rs else 'NA' if rs and all(x == 'NA' for x in rs) else ''
    for r in rows:
        stale_inh = (r.get('tobe_ref') or '') == '상속(COLUMN/TRACE 실측)'  # 이전 실행의 상속 결과 — 원천(COLUMN/TRACE)이 바뀌면 다시 상속(2026-10-26: INCOTERMS COLUMN PASS 인데 ASIS 행이 옛 판정필요로 남던 구멍)
        if r['source'] != 'ASIS' or (r['result'] != 'NOT_RUN' and not stale_inh) or r['rule_id'] not in ('D1', 'D4', 'H2', 'D5', 'E1', 'E2', 'E5', 'B1', 'B2'):
            continue
        cols = [c for c in re.split(r'[,\s]+', r['target']) if re.fullmatch(r'[A-Z][A-Z0-9_]+', c)]
        if not cols:
            # 대상에 컬럼이 없는 잠금 문장(siMain.LockColumn 범위형) — lock_rules.csv 의 같은 줄(line) 컬럼 목록을 쓴다
            m = re.search(r'\.cs:(\d+)', r.get('asis_ref', ''))
            if m:
                lr = next((l for l in read_csv(XP('screens', asis_id, 'lock_rules.csv')) if l.get('line') == m.group(1) and l.get('columns')
                           and lock_rule_file_ok(l, r.get('asis_ref', ''))), None)
                if lr: cols = [c for c in lr['columns'].split(';') if c]
        if not cols and r['rule_id'] == 'H2' and re.search(r'SetFGColor', r['target'] + r['expected']) and 'Set_ValidTextColor' in (r.get('asis_ref') or ''):
            cols = ['ROUTE_ID', 'TRANSPORT_MODE', 'DIS_TOTAL_LEAD_TIME']  # Set_ValidTextColor: ROUTE_VALID='N' 행의 Trans Mode~Distribution Total 글자색 · ROUTE_CHK 에 따른 Route Id 글자색
        if not cols:
            continue
        got = []
        for c in cols:
            same = [j for j in rows if j['rule_id'] == r['rule_id'] and j['source'] in ('COLUMN', 'TRACE') and j['result'] not in ('NOT_RUN', '')
                    and (re.match(r'^[^.]+\.' + re.escape(c) + r'\b', j['target']) or re.match(r'^' + re.escape(c) + r'(\s|/|$)', j['target']))]
            # D1: 조건에 '기존행/신규행' 이 있으면 AS-IS 문장 위치로 고른다(EditButton·FindData = 기존행, InsertButton = 신규행)
            if r['rule_id'] == 'D1':
                want = '신규행' if 'InsertButton' in r['asis_ref'] else '기존행'
                same = [j for j in same if j['source'] != 'COLUMN' or j['condition'] in ('', want)]
            got += [(c, j) for j in same]
        if not got:
            continue
        res = worst([j['result'] for _, j in got])
        if not res:
            continue
        r['result'] = res
        meaning = {'D1': '컬럼 잠금/편집 가능', 'D4': '신규행 기본값·자동세팅', 'H2': '셀 색(편집 가능 노랑 · 글자색)', 'D5': '셀 에디터 유형', 'E1': '숫자 입력 규칙', 'E2': '날짜 입력 규칙', 'E5': '입력 규칙', 'B1': '콤보 후보', 'B2': '콤보 후보 중복'}.get(r['rule_id'], r['rule_id'])
        r['evidence'] = (f"AS-IS 문장 '{r['target'][:40]}' 의 {meaning} 기대를 TO-BE 컬럼 실측으로 판정 — " + ' | '.join(f"{c}: {j['result']} — {j['evidence'][:110]}" for c, j in got[:4]))[:1500]
        r['tobe_ref'] = '상속(COLUMN/TRACE 실측)'
        stat['INHERIT'] += 1

    # 2026-11-12 T269(Y09): AS-IS 팝업 문장 행 → 그 팝업 클래스의 실측 행(같은 규칙) 상속
    stat.setdefault('INHERIT_POPUP', 0)
    _pop_acts = read_csv(XP('screens', asis_id, 'actions.csv'))
    # 2026-11-25 T576: 실측된 팝업 클래스(원장 EG 행 '… 팝업 <클래스> <트리거> <항목>') — 이름에 'Pop' 이 없는 팝업도 변수 → 클래스를 푼다
    _known_pop = {m_.group(1) for j in rows if j.get('source') == 'RULE_SCREEN' and (j.get('row_id') or '').startswith('EG-')
                  for m_ in [re.match(r'^\S+ 팝업 (\S+) ', j.get('target') or '')] if m_}
    _pop_vars = popup_var_classes(_pop_acts, ROOT, _known_pop)
    # 2026-11-25 T576: 같은 팝업 클래스를 여러 곳(조회조건 버튼 · 셀 더블클릭)에서 열면 클래스 전체 실측의 최악값을 받았다 →
    #   팝업 사실(E02 facts)의 (클래스, 클릭 처리 메서드) → 트리거('BTN:btnFromSrch' · 'CELL:TO_CITY')로 그 문장이 여는 경로의 실측만 고른다. 고른 결과가 없으면 종전(클래스 전체)
    _trig_of = {}
    try:
        _fj = json.load(open(P('Doc', 'verify', '_parallel', 'E02', 'facts', f'{asis_id}.json'), encoding='utf-8'))
        for _c in (_fj.get('calls') or []):
            _t = (_c or {}).get('trigger') or {}
            if _c and _t.get('kind'):
                _trig_of.setdefault((_c.get('cls') or '', _c.get('method') or ''), set()).add(f"{_t.get('kind')}:{_t.get('column') or _t.get('cond_label') or _t.get('button_text') or _t.get('control')}")
    except (OSError, ValueError):
        pass
    for r in rows:
        stale_pi = (r.get('tobe_ref') or '') == '상속(팝업 실측)'
        if r['source'] != 'ASIS' or r['rule_id'] not in ('H6', 'M3', 'G5', 'M4', 'H5') or (r['result'] not in ('NOT_RUN', 'ERROR') and not stale_pi):
            continue
        if r['result'] == 'ERROR' and not stale_pi and '실행하지 못함' not in (r.get('evidence') or '') and '검사기 없음' not in (r.get('evidence') or ''):
            continue  # 실제로 재 본 ERROR(측정 경로 실패 등)는 덮지 않는다
        _meth = (r.get('asis_ref') or '').split('.')[-1].strip()
        cls = popup_class_of(r['target'] + ' ' + (r.get('expected') or ''), _pop_vars, _meth, _known_pop)
        if not cls:
            continue
        same = [j for j in rows if j is not r and j['rule_id'] == r['rule_id'] and j['source'] == 'RULE_SCREEN' and j['result'] not in ('NOT_RUN', '')
                and re.search(r'팝업 ' + re.escape(cls) + r'(?![A-Za-z0-9_])', j['target'])]
        _tg = _trig_of.get((cls, _meth)) or set()
        _same_t = [j for j in same if (j['target'].split(cls, 1)[-1].strip().split(' ') or [''])[0] in _tg] if _tg else []
        if _same_t:
            same = _same_t  # T576 트리거 일치
        if not same:
            continue
        res = worst([j['result'] for j in same])
        if not res:
            continue
        r['result'] = res
        r['evidence'] = (f"AS-IS 팝업 문장 '{r['target'][:50]}' → 팝업 {cls}{(' · 트리거 ' + ','.join(sorted(_tg))) if _same_t else ''} 의 규칙 {r['rule_id']} 실측 {len(same)}행을 이어받음 — "
                         + ' | '.join(f"[{j['row_id']}] {j['target'].split(cls, 1)[-1].strip()[:40]}: {j['result']}" for j in same[:5]))[:1500]
        r['tobe_ref'] = '상속(팝업 실측)'
        stat['INHERIT_POPUP'] += 1

    rule_defs = {d['check']: d for d in read_csv(os.path.join(HERE, 'mapping_checkdefs.csv'))}  # 검사기 구현 여부(impl) — 허위 PASS 차단용
    # DEFECT·CONFIRMED 행 — 같은 규칙의 실측 판정 이어받기(대상 일치 우선). CONFIRMED(확정 규칙)도 같은 방식(2026-10-26: 67행이 영원히 NOT_RUN)
    # 결함원장·확정규칙의 상속 분모 = 요소 실측만 — 행·진입점 집계와 '대조표 미구현' 종속 FAIL 은 제외(2026-10-27 사용자: 무관한 미구현 행 때문에 A5/G4/G1 결함이 FAIL 로 보임)
    judged = [r for r in rows if r['source'] not in ('DEFECT', 'CONFIRMED', 'GENERAL') and r['result'] not in ('NOT_RUN', '')
              and not re.search(r'"et": "(ROW|ENTRY|LEDGER)"', (r.get('condition') or '')[:40]) and not re.match(r'^(대조표 상태 미구현|행 집계|진입점 집계)', r.get('evidence') or '')]
    # 2026-11-18: 이 화면 그리드 컬럼(원장 COLUMN 행 'Sheet.BINDING (라벨)') — 다른 화면 결함 유형의 '<이름>·<이름> 컬럼' 대상이 이 화면에 없는지 가르는 데 쓴다
    _n = lambda s: re.sub(r'[^a-z0-9가-힣]', '', (s or '').lower())
    _scr_cols = []
    for _c in rows:
        if _c.get('source') == 'COLUMN':
            _m = re.match(r'^[^.]*\.([A-Za-z0-9_<>:]+)\s*(?:\(([^)]*)\))?', _c.get('target') or '')
            if _m: _scr_cols.append((_n(_m.group(1)), _n(_m.group(2) or '')))

    def _absent_cols(r):
        t = re.sub(r'^\[[^\]]*\]\s*', '', r.get('target') or '')
        # 2026-11-18 미검증 해소(SCP0096): 필수 검증(E3)도 특정 컬럼 대상 · '셀' 표기 · 괄호 안 '컬럼'('Team(팝업 컬럼)')을 먼저 지우고 자른다
        if not re.search(r'컬럼|셀', t) or not _scr_cols or r.get('rule_id') not in ('C2', 'C3', 'C6', 'E3'):  # 특정 컬럼 대상 규칙만 — 그 밖 규칙은 '그리드'·감사 칸 등 화면 표시와 다른 대상이 섞인다
            return []
        t = re.split(r'컬럼|셀', re.sub(r'\([^)]*\)', '', t))[0]
        names = [x.strip() for x in re.split(r'[·/,]', t) if x.strip()]
        names = [x for x in names if len(_n(x)) >= 3]
        if not names or not all(re.fullmatch(r'[A-Za-z][A-Za-z .]{1,30}', x) and len(x.split()) <= 3 and not re.search(r'(?i)grid|popup|filter|sort|upload|setting|button|그리드', x) for x in names):
            return []
        hit = [x for x in names if any(_n(x) == lb or (lb and _n(x) in lb) or _n(x) in bd.replace('_', '') for bd, lb in _scr_cols)]
        return [] if hit else names
    _scr_conds = sorted({_n(re.sub(r'^조회조건\s+', '', j.get('target') or '')) for j in rows if j.get('source') == 'SEARCH'} - {''})

    def _absent_ents(r):
        ents = cascade_entities(r.get('target') or '')
        if not ents or not _scr_cols:
            return []
        known = [x for bd, lb in _scr_cols for x in (bd, lb) if x] + _scr_conds
        hit = [e for e in ents if any(_n(e) == k or _n(e) in k or (len(k) >= 4 and k in _n(e)) for k in known)]
        return [] if hit else ents
    # 2026-11-18: 이 화면에 Insert(신규행)가 없다는 원장 근거(화면 실측·AS-IS 행) — 신규행 결함 유형의 적용 여부를 가른다
    _no_insert = [j for j in rows if j.get('source') in ('RULE_SCREEN', 'ASIS') and re.search(r'Insert (버튼 )?없음|Insert 없음\(수정 저장형\)|Insert 버튼 비노출', j.get('evidence') or '')]
    # 2026-11-20 T439(SCP0028 C2·C3 결함 유형 3행 '자동 실측 없음'): Insert 단추는 있지만 AS-IS Insert 본문이 비어 신규 행이 생기지 않는 화면(T362 insert_noop_na ·
    #   _trace 'Insert 무동작 = AS-IS 파리티')도 신규 행 결함 유형의 적용 대상이 없다. 근거 = 같은 원장의 AS-IS 원문 판정 행(NA)
    if not _no_insert and _asis_insert_noop(asis_id):
        _no_insert = [j for j in rows if j.get('result') == 'NA' and re.search(r'Insert 무동작 = AS-IS 파리티|\[AS-IS 신규 행 없음\]', j.get('evidence') or '')][:3]
    for r in rows:
        if r['source'] not in ('DEFECT', 'CONFIRMED', 'GENERAL') or (r.get('tobe_ref') or '').startswith(('수동', '정적 판정')):
            continue  # 2026-11-17 SCP0104 V-6a37ba39(CR-109): 이번 실행 정적 판정(static_verdicts.csv)을 받은 행은 규칙 상속으로 덮지 않는다
        if r.get('applicable') == 'N':  # W8-A 적용성(플랜 1-4): 이 화면에 그 기능이 없음(ledger applicability.py 근거) — 상속·미검증 집계에서 뺀다
            r['result'] = 'NA'; r['evidence'] = (f"대상 없음 — {r.get('applicable_why') or ''}")[:1500]; r['tobe_ref'] = '적용 불가(applicability)'; stat.setdefault('APPLICABLE_N', 0); stat['APPLICABLE_N'] += 1
            continue
        if r['row_id'] in e2e_ids:
            continue  # 검증 엔진이 이 행을 직접 판정(예: H9 컬럼 폭·M1 업로드 유무) — 규칙 상속으로 덮지 않는다
        r['result'], r['evidence'], r['tobe_ref'] = 'NOT_RUN', '', ''  # 매 실행 다시 상속(낡은 상속 판정 방지)
        # 상속 별칭(2026-10-30 신설 검사기 연결): D2(Measure×기간 편집 구간) 의 실측 = D1 동적 컬럼(<DYNAMIC:…>) 조건부 잠금 행 · B5(허용 목록) 의 실측 = B4(콤보 후보 = AS-IS 원천+필터)
        alias_ok = (lambda j: j['rule_id'] == 'D1' and '<DYNAMIC' in j['target']) if r['rule_id'] == 'D2' else (lambda j: j['rule_id'] == 'B4') if r['rule_id'] == 'B5' else (lambda j: False)
        # 2026-11-25 T644(SCP0005 V-fe802ac0·V-9b7f9fbb H6 '버튼 끝(테두리) 클릭' FAIL): 조건이 테두리 클릭인 결함 유형이 같은 규칙 H6 의 팝업 버튼 순서 FAIL 12행을
        #   'City' 낱말 일치로 물려받았다. 테두리 클릭은 규칙과 무관하게 버튼 전 영역 실측(eg_popup CORNERS 행)만 근거로 본다 — TO-BE 칸·버튼 이름이 대상 문구에 든 실측만 · 없으면 미검증
        if re.search(r'테두리', r.get('condition') or ''):
            _cj = [j for j in judged if re.search(r'\sCORNERS$', j.get('target') or '')]
            _lab = [j for j in _cj if (lambda m_: bool(m_) and bool(_n(m_.group(1))) and _n(m_.group(1)) in _n(r['target']))(re.search(r"TO-BE (?:칸|버튼) '([^']+)'", j.get('evidence') or ''))]
            if _lab:
                _rs = [j['result'] for j in _lab]
                r['result'] = 'FAIL' if 'FAIL' in _rs else 'ERROR' if 'ERROR' in _rs else '판정필요' if '판정필요' in _rs else 'PASS' if 'PASS' in _rs else 'NA'
                r['evidence'] = (f"버튼 전 영역(네 모서리·중앙) 클릭 실측 {len(_lab)}행 — " + ' | '.join(f"[{j['row_id']}] {j['result']} {j['evidence'][:180]}" for j in _lab[:3]))[:1500]
                r['tobe_ref'] = '규칙 판정 상속(버튼 전 영역 실측 · T644)'
            else:
                _bl = _n(re.sub(r'(검색\s*)?버튼|button|search', '', re.sub(r'^\[[^\]]*\]\s*', '', r['target']), flags=re.I))
                _has = bool(_bl) and (_bl in _scr_conds or any(_bl in (a, b) for a, b in _scr_cols))
                if _has:  # 이 화면에 같은 이름 조회조건·칸이 있는데 전 영역 실측이 없다 = 미검증
                    r['result'] = 'ERROR'
                    r['evidence'] = (f"[측정 경로 없음] 버튼 테두리 클릭 실측 없음 — 버튼 전 영역 실측 {len(_cj)}행 중 TO-BE 칸·버튼 이름이 '{r['target'][:60]}' 에 든 행 없음"
                                     + (' · 실측 ' + ' | '.join(f"[{j['row_id']}] {j['target'][-60:]}" for j in _cj[:4]) if _cj else ''))[:1500]
                    r['tobe_ref'] = 'W5 검사기 연결'
                else:  # 대상 버튼 이름이 이 화면 조회조건·그리드 칸에 없음(원장 SEARCH·COLUMN 행 근거) — 종전 '대상 불일치 NA' 와 같은 판정
                    r['result'] = 'NA'
                    r['evidence'] = f"대상 '{r['target'][:60]}' 이 이 화면 조회조건 {len(_scr_conds)}개·그리드 칸 {len(_scr_cols)}개(원장 SEARCH·COLUMN 행)에 없음 — 버튼 테두리 클릭 결함 유형 적용 대상 아님"
                    r['tobe_ref'] = '규칙 판정 상속(대상 없음)'
            stat['DEFECT'] += 1
            continue
        same = [j for j in judged if j['rule_id'] == r['rule_id'] or alias_ok(j)]
        if not same:
            continue
        # 일반 UI 단어(Form·Popup·Search…)는 대상 식별 토큰이 아니다 — 'Excel Form 팝업 Search' 가 'TitleSet[Form]_Popup' 에 부분 일치해
        #   Measure 팝업 M3 FAIL 을 물려받아 조치 항목이 중복됐다(2026-10-30 SCP0100 V-c9b3e1fa · 같은 구조 DMF0003 V-e415dce9 G5, 결함 유형 T6)
        toks = {t for t in re.findall(r'[A-Za-z][A-Za-z_]{2,}', r['target'] + ' ' + r['expected']) if len(t) > 3 and t.upper() not in GENERIC_TOKENS}
        matched = [j for j in same if any(t.upper() in j['target'].upper() for t in toks)]
        focus = matched or same
        fails = [j for j in focus if j['result'] == 'FAIL']
        undecided = [j for j in focus if j['result'] in ('판정필요', 'ERROR')]
        measured = [j for j in focus if j['result'] in ('PASS', 'FAIL', '판정필요', 'ERROR')]
        impl_y = (rule_defs.get(r['rule_id'], {}).get('impl') == 'Y')
        # 허위 PASS 차단(2026-10-27 사용자: 사람이 찾은 오류를 같은 형태로 찾을 수 있는가)
        #   ① 같은 규칙 판정이 전부 NA 인데 대상이 직접 일치하지 않으면(예: K3 'Ctrl+클릭 다중선택' ← 'Manual(F1) 버튼 없음' NA) 실측 근거가 없다
        #   ② 검사기 미구현 규칙은 다른 대상의 PASS 를 빌려 PASS 로 두지 않는다(대상 직접 일치 실측이 있을 때만 상속)
        # 화면 단위 규칙(RULE_SCREEN 이 그 규칙의 화면 실측 1건)이 '대상 기능 없음' NA 면 결함 행도 그 근거로 NA(2026-10-28: K2 'Columns 버튼 없음'인데 '자동 실측 없음'으로 남음).
        #   측정 실패·미실행·검사기 없음 NA 는 근거가 아니므로 제외
        scr_na = [j for j in focus if j['source'] == 'RULE_SCREEN' and j['result'] == 'NA'
                  and not re.search(r'측정 실패|실행 예외|검사기 없음|실측 없음|미실행|권한 없음', j.get('evidence') or '')]
        if not fails and not undecided and (not measured or (not impl_y and not matched)):
            if impl_y and not measured and scr_na and len(scr_na) == len(focus):
                r['result'] = 'NA'
                r['evidence'] = (f"규칙 {r['rule_id']} 화면 실측 {len(scr_na)}행이 '대상 기능 없음' NA — " + ' | '.join(f"[{j['row_id']}] {j['evidence'][:160]}" for j in scr_na[:3]))[:1500]
                r['tobe_ref'] = '규칙 판정 상속(화면 실측 · 대상 없음)'
            elif measured == [] and matched:
                r['result'] = 'NA'
                r['evidence'] = f"규칙 {r['rule_id']} 대상 일치 {len(matched)}행이 모두 NA — " + ' | '.join(f"[{j['row_id']}] {j['target']}: {j['evidence'][:140]}" for j in matched[:3])
                r['tobe_ref'] = '규칙 판정 상속(대상 없음)'
            elif impl_y and not matched and _no_insert and r['rule_id'] in ('C2', 'C3', 'C6', 'E3', 'E4') and re.search(r'신규|Insert|INSERT|행 추가', r['target']) and not re.search(r'Delete|DELETE|삭제', r['target']):
                # 2026-11-18 미검증 해소(SCP0096): 신규행·Insert 결함 유형인데 이 화면은 Insert 가 없다(원장 화면 실측·AS-IS 행 근거) → 적용 대상 아님
                r['result'] = 'NA'
                r['evidence'] = (f"이 화면 Insert(신규행) 없음 — 신규행·Insert 결함 유형 적용 대상 아님 · 근거 " + ' | '.join(f"[{j['row_id']}] {j['evidence'][:100]}" for j in _no_insert[:2]))[:1500]
                r['tobe_ref'] = '규칙 판정 상속(Insert 없음)'
            elif impl_y and not matched and r['rule_id'] == 'G8' and _no_text_cond():
                # 2026-11-18 미검증 해소(SCP0096 G8 결함 유형 4행): 텍스트 조회조건 결함 유형인데 이 화면 조회조건이 모두 텍스트 입력칸이 아니다(콤보 후보 행 B4 또는 G8 '텍스트 입력칸 아님' 판정)
                r['result'] = 'NA'; r['evidence'] = f"이 화면 텍스트 조회조건 없음 — {_no_text_cond()} · 텍스트 조회조건 결함 유형 적용 대상 아님"; r['tobe_ref'] = '규칙 판정 상속(텍스트 조회조건 없음)'
            elif impl_y and not matched and r['rule_id'] in ('C2', 'C3', 'C6', 'E3', 'E4', 'K3', 'B3', 'B4', 'B5', 'D1', 'D3', 'F1') and _k3_scope_na(r):
                # 2026-11-18 미검증 해소: 결함 유형 대상(신규행·Insert · 'X·Y 컬럼')이 이 화면에 없음 — 조건 문구('신규행 필수 컬럼 비운 채 Save')·'ETC 입력 Team' 같은 표기까지 본다
                r['result'] = 'NA'; r['evidence'] = _k3_scope_na(r)[:1500]; r['tobe_ref'] = '규칙 판정 상속(결함 유형 대상 없음)'
            elif impl_y and not matched and r['rule_id'] == 'E3' and re.search(r'USER_SELECTABLE_FLAG|Div 별 META|필수 컬럼 Setting', r['target'] + ' ' + (r.get('expected') or '')) and _meta_req_none():
                # 2026-11-19 미검증 해소(SCP0096 V-24927c17): 필수 컬럼 정의(메타 USER_SELECTABLE_FLAG=N)가 이 화면에 없음, 메타 근거 NA
                r['result'] = 'NA'; r['evidence'] = _meta_req_none()[:1500]; r['tobe_ref'] = '규칙 판정 상속(메타 필수 칸 없음)'
            elif impl_y and not matched and _absent_cols(r):
                # 2026-11-18 SCP0111 V-c0dd9dff 등: 다른 화면 결함 유형('Team·Owner 컬럼')의 대상 컬럼이 이 화면 그리드(원장 COLUMN 행 binding·라벨)에 하나도 없으면 대상 없음
                r['result'] = 'NA'
                r['evidence'] = f"대상 컬럼 {', '.join(_absent_cols(r))} 이 이 화면 그리드 컬럼 {len(_scr_cols)}개(원장 COLUMN 행 binding·라벨)에 없음 — 이 화면 적용 대상 아님"
                r['tobe_ref'] = '규칙 판정 상속(대상 컬럼 없음)'
            elif impl_y and not matched and r['rule_id'] == 'C2' and (_kv := keep_value_scope(r.get('target'), r.get('expected'), _scr_cols, _scr_conds, [j for j in rows if j.get('source') == 'RULE_SCREEN' and '컬럼별 저장 왕복' in (j.get('target') or '') and j.get('result') in ('PASS', 'FAIL')]))[0]:
                r['result'], r['evidence'], r['tobe_ref'] = _kv[0], _kv[1][:1500], '컬럼별 저장 왕복 실측(T787)'
            elif impl_y and not matched and r['rule_id'] == 'C2' and _absent_ents(r):
                # 2026-11-19 미검증 해소(SCP0028 C2 10행): 연쇄(→)·'/' 표기 결함 대상의 칸 이름이 이 화면 그리드 컬럼·조회조건에 하나도 없으면 대상 없음
                r['result'] = 'NA'
                r['evidence'] = f"대상 칸 {', '.join(_absent_ents(r))} 이 이 화면 그리드 컬럼 {len(_scr_cols)}개(원장 COLUMN 행 binding·라벨)·조회조건 {len(_scr_conds)}개(원장 SEARCH 행)에 없음, 이 화면 적용 대상 아님"
                r['tobe_ref'] = '규칙 판정 상속(대상 칸 없음)'
            else:
                r['result'] = 'ERROR'  # 기계 실측이 없는 결함원장·확정규칙 항목 = 수동 검수 대상(사용자 지시: 판정필요는 A1 건수 차이 외 남기지 않음, 2026-10-27)  # 2026-11-11 T248: 재지 못한 것 = 미검증(사용자 결정) — 종전 NA
                r['evidence'] = (f"자동 검사기 없음 — 수동 검수 대상(작업 원장 W4): {rule_defs.get(r['rule_id'], {}).get('how', '')}" if not impl_y else
                                 f"자동 실측 없음 — 수동 검수 대상(작업 원장 W5): 규칙 {r['rule_id']} 판정 {len(focus)}행이 모두 NA · 이 결함 대상과 직접 일치하는 실측 없음")
                r['tobe_ref'] = 'W4 검사기 구현 대상' if not impl_y else 'W5 검사기 연결'
            stat['DEFECT'] += 1
            continue
        pending = [x for x in undecided if x['result'] == '판정필요']; errs = [x for x in undecided if x['result'] == 'ERROR']
        if not matched and (fails or pending or errs):
            # 2026-10-29 사용자(5화면 허위 FAIL): 결함원장·일반화·확정규칙 행이 '대상 직접 일치 없음' 인데 같은 규칙의 다른 요소 FAIL 을 물려받아 FAIL 수가 3~4배로 불었다
            #   → 직접 일치 없는 행은 부정 판정(FAIL·판정필요·ERROR)을 만들지 않는다(NA · 원천 행 참조). PASS 만 상속(같은 규칙 요소가 전부 PASS = 그 결함 유형이 이 화면에서 재발하지 않음)
            #   2026-11-26 15:53 사용자 결정(VMO 개선안 20261126153055_SELF 반려): 이 NA 와 아래 '직접 실측 없음' NA 는 11-11 '재지 못한 행 = 미검증' 의 예외로 유지한다(원장 약 4천 행) — ERROR 로 바꾸지 않는다
            src_ = fails or pending or errs
            r['result'] = 'NA'
            r['evidence'] = (f"규칙 {r['rule_id']} 요소 판정에 FAIL {len(fails)} · 판정필요 {len(pending)} · 미검증 {len(errs)} 있으나 이 결함 대상과 직접 일치하는 요소 없음 — 규칙 전반 상속으로 FAIL 을 만들지 않음(원천 행 참조: "
                             + ' | '.join(f"[{x['row_id']}] {x['target'][:40]}" for x in src_[:3]) + ')')[:1500]
            r['tobe_ref'] = '규칙 판정 상속 생략(대상 불일치)'
            stat['DEFECT'] += 1
            continue
        if not matched and not fails and not pending and not errs:  # 다른 대상의 PASS 를 물려받지 않는다 — 이 결함을 잰 적이 없다(2026-10-31 엔진 갭 대조: 대상이 달라도 전부 PASS 면 PASS 로 보이던 결함)
            r['result'] = 'NA'; r['evidence'] = (f"직접 실측 없음 — 같은 규칙 {r['rule_id']} 의 다른 대상 {len(focus)}행 PASS 는 이 결함의 근거가 아님 · 참고 " + ' | '.join(f"[{x['row_id']}] {x['target'][:40]}" for x in focus[:3]))[:1500]; r['tobe_ref'] = '직접 실측 없음(상속 안 함)'; stat['DEFECT'] += 1; continue
        r['result'] = 'FAIL' if fails else ('판정필요' if pending else ('ERROR' if errs else 'PASS'))  # 요소 ERROR(검사기 미검증)는 판정필요가 아니라 미검증으로(2026-10-28)
        pick = fails or pending or errs or focus
        r['evidence'] = f"규칙 {r['rule_id']} 판정 {len(focus)}행 중 FAIL {len(fails)} · 판정필요 {len(pending)} · 미검증 {len(errs)}{'' if matched else ' (대상 직접 일치 없음 · 규칙 전반 상속)'} — " + ' | '.join(f"[{j['row_id']}] {j['target']}: {j['evidence'][:140]}" for j in pick[:4])
        r['tobe_ref'] = '규칙 판정 상속'
        r['_inh'] = (r['rule_id'], [j['row_id'] for j in focus], bool(matched))  # 연결 판정(LINK) 뒤 재계산용(2026-11-17 SCP0104 V-09495773)
        stat['DEFECT'] += 1

    sort_review(rows, stat)  # 상속·집계 단계가 다시 만든 A6 정렬 차이 FAIL 도 판정필요로(사용자 2026-10-30)

    # 최종 스윕(2026-10-26 사용자: PASS/FAIL 아닌 항목이 '사유 없이' 남지 않게) — 여기까지 NOT_RUN 인 행은 이유를 적어 분류한다
    #   검사기 미구현 규칙 → 판정필요(검증 엔진 확장 대상) · 확정규칙/결함원장 행인데 같은 규칙 판정 행이 없음 → NA(이 화면에 대상 기능 없음) · 그 외 → 판정필요(시나리오 필요)
    try:
        slow_pending = bool(json.load(open(P('Doc', 'verify', mid, 'tier.json'), encoding='utf-8')).get('slow_pending'))
    except (OSError, ValueError):
        slow_pending = False
    defs = {d['check']: d for d in read_csv(os.path.join(HERE, 'mapping_checkdefs.csv'))}
    RX_W7_SUFFIX = re.compile(r'\s*\|?\s*\[미검증\] 검사기\(.*?\)가 이 대상을 실행하지 못함 — 검증 엔진 확장 대상\(작업 원장 W7\)')  # T657
    for r in rows:
        if r['result'] in ('판정필요', 'ERROR', 'NA') and (r.get('tobe_ref') or '') in ('W7 시나리오', 'W4 검사기 구현 대상(수동 검수)') and not (r.get('evidence') or '').startswith('[사용자판정]'):
            r['result'] = 'NOT_RUN'  # 이전 실행의 스윕 결과(시나리오 수동)는 매번 다시 분류한다 — 분류 규칙이 바뀌면 따라가게(2026-10-27)
            if r.get('applicable') != 'N' and (r.get('applicable_why') or '') in G8_KIND_WHY:
                r['applicable_why'] = ''  # G8 분류도 다시 적는다(개선안 20261210002411_SELF)
        if r['result'] != 'NOT_RUN':
            continue
        d = defs.get(r['rule_id'], {})
        if r.get('applicable') == 'N':  # W8-A 적용성 — 대상 기능 없는 행은 미검증이 아니라 NA(근거 명기)
            r['result'] = 'NA'; r['evidence'] = (f"대상 없음 — {r.get('applicable_why') or ''}")[:1500]; r['tobe_ref'] = '적용 불가(applicability)'; stat.setdefault('APPLICABLE_N', 0); stat['APPLICABLE_N'] += 1; continue
        if not_target(r):
            r['result'] = 'NA'; r['tobe_ref'] = r.get('tobe_ref') or 'STATIC asis_live(실행되지 않는 AS-IS 코드)'; continue  # (본 줄 뒤 tier 처리)
        if slow_pending and r['source'] not in ('GENERAL', 'DEFECT', 'CONFIRMED'):  # 오래 걸리는 W4c 를 따로 돌리는 중 — 측정 전 행을 NA 로 묻지 않는다(2026-10-31)
            r['result'] = 'ERROR'; r['evidence'] = '[분리 실행 대기] 정밀 판정(W4c) 미실행 — run_verify --tier slow 뒤 판정'; r['tobe_ref'] = 'W4c 대기'; continue  # 검사 대상 아님 행은 '검사기가 실행하지 못함' 으로 분류하지 않는다(2026-10-30)
        if r['source'] == 'TRACE' and '구현 후 검증' in (r.get('evidence') or ''):
            r['result'] = 'FAIL'; r['tobe_ref'] = r.get('tobe_ref') or 'W8 선행 미구현(FAIL)'
        elif d.get('impl') not in ('Y',):
            # 자동 검사기가 없는 규칙 = 기계 판정 불가 → 사람 검수 항목(작업 원장 W4). 사용자 지시(2026-10-26/27): 판정필요는 A1 건수 차이 외 남기지 않음 → NA 로 분류하고 사유를 적는다
            # 2026-11-11 T248(사용자 결정 21:2x '미검증으로 표시'): 재지 못한 행을 해당없음(NA)에 섞지 않는다 — 미검증(ERROR)으로 드러낸다. 해당없음은 원문·메타 근거가 있는 것만
            r['result'] = 'ERROR'; r['evidence'] = f"[미검증] 자동 검사기 없음 — 검사기 구현 대상(작업 원장 W4): {d.get('how', rules_how(r['rule_id']))}"; r['tobe_ref'] = 'W4 검사기 구현 대상(수동 검수)'
            g8_kind_tag(r, 'manual')
        elif r['source'] in ('CONFIRMED', 'DEFECT', 'GENERAL'):
            r['result'] = 'NA'; r['evidence'] = f"이 화면에 규칙 {r['rule_id']} 의 대상 요소·기능이 없음(같은 규칙의 판정 행 0) — 확정규칙·결함원장 공통 항목"; r['tobe_ref'] = '규칙 판정 상속(대상 없음)'
        elif r['rule_id'] == 'E2' and r['source'] == 'TRACE' and not re.search(r'DATE|YYYYMMDD|_DT|_YMD', (r.get('target') or '').upper()) and not re.search(r'"cell_control_object_type_code": "[^"]*(Date|Calendar)', r.get('condition') or ''):
            r['result'] = 'NA'; r['evidence'] = f"{(r.get('target') or '').split(' / ')[0]} 는 날짜 컬럼이 아님(AS-IS 문장의 컬럼 범위에 끼어 들어온 대상) — 날짜 입력 규칙 E2 대상 아님"; r['tobe_ref'] = '대상 없음(비날짜 컬럼 · NA)'
        else:
            # 검사기는 있지만 이번 실행에서 이 대상을 못 돌림(잠긴 셀·데이터 부재 등) = 수동 검수 항목(작업 원장 W7). 사용자 지시: 판정필요는 A1 건수 차이 외 남기지 않음(2026-10-28)
            # 2026-11-26 T657: 이전 판정에서 붙인 같은 문구를 걷어낸 뒤 붙인다(종전엔 판정마다 하나씩 쌓임 · 11-14~15 원장 19화면에서 2~4번 반복)
            _ev0 = RX_W7_SUFFIX.sub('', r.get('evidence') or '').strip()
            r['result'] = 'ERROR'; r['evidence'] = (f"{_ev0} | " if _ev0 else '') + f"[미검증] 검사기({d.get('checker', '')[:60]})가 이 대상을 실행하지 못함 — 검증 엔진 확장 대상(작업 원장 W7)"; r['tobe_ref'] = 'W7 시나리오'  # 2026-11-11 T248: NA → ERROR(미검증)
            g8_kind_tag(r, g8_w7_kind(d.get('checker', ''), _ev0))

    # ── P7(a) 2026-11-06: 콤보 후보 대조(B4)에서 AS-IS 에만 있는 후보가 1건 이상인데 '설명 불가(자동 대조 불가)' 로 NA 가 되면 실결함이 묻힌다
    #   (SCP0016 Div 81 Operation group 'ele' 누락 — 사용자 신고 · 원장 V-72ef7746 NA). AS-IS 전용 후보가 있으면 판정필요로 남겨 사람이 Division 별로 본다.
    stat.setdefault('B4_ASIS_ONLY', 0)
    for r in rows:
        if r['rule_id'] != 'B4' or r['result'] != 'NA' or (r.get('evidence') or '').startswith('[사용자판정]'): continue
        m = re.search(r'AS-IS만 (\d+) (\[[^\]]*\])', r.get('evidence') or '')
        if not m or int(m.group(1)) <= 0: continue
        r['note'] = ((r.get('note') or '') + ' | 원판정:NA(B4 AS-IS 전용 후보)')[:600]
        r['result'] = '판정필요'
        r['evidence'] = (f"[AS-IS 에만 있는 후보 {m.group(1)}건 {m.group(2)} — Division 별 실측 확인 필요(자동 대조 불가로 묻지 않음)] " + (r.get('evidence') or ''))[:1500]
        stat['B4_ASIS_ONLY'] += 1
    # ── T111(2026-11-06 SCP0127 2번): 저장 결과(F1/F2) 시나리오가 '저장 요청 없음' 으로 끝났는데 앞 단계에 입력 실패가 있으면 저장은 측정되지 않은 것 — ERROR(선행 입력 실패 칸 명시)
    stat.setdefault('SAVE_PRECOND_ERROR', 0)
    for r in rows:
        if r['rule_id'] not in ('F1', 'F2', 'F4', 'F6') or r['result'] != 'FAIL': continue
        ev = r.get('evidence') or ''
        if ev.startswith('[사용자판정]') or '저장 요청 없음' not in ev: continue
        bad = re.findall(r'([A-Z][A-Z0-9_]+)@\d+=(\S+) 입력 뒤 값이 다른 값으로 바뀜\(([^)]{0,60})', ev)
        if not bad: continue
        r['note'] = ((r.get('note') or '') + ' | 원판정:FAIL(선행 입력 실패)')[:600]
        r['result'] = 'ERROR'
        r['evidence'] = (f"[측정 전제 미충족] 저장 요청이 나가기 전 입력 단계 실패 {len(bad)}건: " + ' · '.join(f"{c}='{v}'({w})" for c, v, w in bad[:4]) + " — 저장 결과는 측정되지 않음(입력 실패 원인은 해당 컬럼 D1/E1 행) · 원 실측: " + ev[:500])[:1500]
        stat['SAVE_PRECOND_ERROR'] += 1
    # ── CR-096(2026-11-06 사용자 결정): 검색 팝업 호출 인자 연동 차이(G5 '연동 누락 … 고정값 전달'·'요청에 없음'·'더블클릭 후 팝업 조회 호출 없음')는 TO-BE 공용 모달 룰 — 오류 아님
    stat.setdefault('CR096', 0)
    for r in rows:
        if r['rule_id'] != 'G5' or r['result'] not in ('FAIL', '판정필요') or r['source'] not in ('ASIS', 'SEARCH', 'RULE_SCREEN'): continue
        ev = r.get('evidence') or ''
        if ev.startswith('[사용자판정]') or not re.search(r'연동 누락|요청에 없음|팝업 조회 호출 없음', ev): continue
        r['note'] = ((r.get('note') or '') + f" | 원판정:{r['result']}")[:600]
        r['result'] = 'NA'; r['tobe_ref'] = 'TO-BE 룰 CR-096(공용 검색 모달 인자)'
        r['evidence'] = ("TO-BE 룰 CR-096 — 공용 검색 모달은 모달이 받는 인자(Division·입력값)만 연동, AS-IS 의 그 밖 인자·자동 조회는 TO-BE 룰로 변경(사용자 결정 2026-11-06) · 원 실측: " + ev[:600])[:1500]
        stat['CR096'] += 1
    # ── 재실행 전 백스톱(2026-11-06 T106·T107·T108): 이전 실행 원장의 판정을 새 검사기 규칙에 맞춘다(다음 CheckList 부터는 검사기가 직접 낸다)
    stat.setdefault('BACKSTOP', 0)
    try:  # T114: AS-IS 셀 타입(cell_rules) — 일반 텍스트 셀(CELL=-)이면 더블클릭 팝업이 있어도 직접 입력이 된다
        # 2026-11-26 VMO 개선안 20261126142231_SELF_2(R238): 시트 구분 없이 칸 이름만 모아 다른 시트의 같은 이름 텍스트 셀 때문에 D1 FAIL 이 PASS 로 바뀌었다 — (정규화 시트, 칸) 키
        _nzs = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
        _cr_all = read_csv(XP('screens', asis_id, 'cell_rules.csv'))
        _cr_plain = {(_nzs(x.get('sheet')), (x.get('column') or '').upper()) for x in _cr_all if (x.get('cell_type') or 'TEXT').upper() in ('TEXT', '') and 'CELL=-' in (x.get('ref') or 'CELL=-')}
        _cr_sheets = {_nzs(x.get('sheet')) for x in _cr_all}
        def _cr_sheet_of(tgt):  # D1 대상 '<시트>.<칸>' 의 시트 → cell_rules 시트(같은 이름 · '<시트>_<Division>' · 한 시트뿐이면 그 시트 — ledger.asis_sheet 와 같은 기준)
            s0 = (tgt or '').split('.')[0]; n0 = _nzs(s0)
            if n0 in _cr_sheets: return n0
            m0 = re.fullmatch(r'(.+?)_(\d{2}(?:_[A-Za-z]{2})?|ee(?:_[A-Za-z]{2})?)', s0.strip(), re.I)
            if m0 and _nzs(m0.group(1)) in _cr_sheets: return _nzs(m0.group(1))
            return next(iter(_cr_sheets)) if len(_cr_sheets) == 1 else None
    except Exception:
        _cr_plain = set(); _cr_sheet_of = lambda tgt: None
    try:
        _acts = read_csv(XP('screens', asis_id, 'actions.csv'))
        _asis_toggle = any(re.search(r'delete', ' '.join(str(v) for v in list(a.values())[:3]), re.I) and re.search(r'VALID_YN|USE_YN|ACTIVE_YN|DEL_YN', ' '.join(str(v) for v in a.values())) for a in _acts)
    except Exception:
        _asis_toggle = None
    for r in rows:
        ev = r.get('evidence') or ''
        if ev.startswith('[사용자판정]'): continue
        if r['rule_id'] == 'G1' and r['result'] == 'FAIL' and re.search(r'^조회조건 .+ 칸 없음$', ev.strip()):
            r['note'] = ((r.get('note') or '') + ' | 원판정:FAIL(T106)')[:600]; r['result'] = 'ERROR'
            r['evidence'] = ('[측정 경로 없음] ' + ev.strip() + ' — 칸을 찾지 못한 것(라벨·구조)이지 없다는 근거가 아님 · 존재 여부는 smoke 조회조건 검사(T106)')[:1500]; stat['BACKSTOP'] += 1
        elif r['rule_id'] == 'F5' and r['result'] == 'FAIL' and 'D Flag 표시됨(결함)' in ev and _asis_toggle is False:
            r['note'] = ((r.get('note') or '') + ' | 원판정:FAIL(T107)')[:600]; r['result'] = 'PASS'
            r['evidence'] = ("AS-IS Delete 는 Active 토글이 아니라 D Flag(siMain.Delete) — CR-057(Active 토글형) 대상 아님 · 기존행 Delete 에 D 표시는 AS-IS 와 같음(T107) · 원 실측: " + ev[:600])[:1500]; stat['BACKSTOP'] += 1
        elif r['rule_id'] == 'D1' and r['result'] == 'FAIL' and '직접 편집=true (AS-IS 직접 입력 차단·더블클릭 팝업으로만 입력' in ev \
                and (_cr_sheet_of(r.get('target')), (re.findall(r'(?<![A-Za-z0-9_])([A-Z][A-Z0-9_]{2,})(?![A-Za-z0-9_])', re.sub(r'\s*\(.*?\)\s*$', '', r.get('target') or '')) or [''])[-1]) in _cr_plain:
            r['note'] = ((r.get('note') or '') + ' | 원판정:FAIL(T114)')[:600]; r['result'] = 'PASS'
            r['evidence'] = ("AS-IS 셀이 일반 텍스트 셀(cell_rules TEXT · CELL=-)이라 AS-IS 도 직접 입력이 되고 더블클릭 팝업은 보조 입력 — TO-BE 직접 입력 + 팝업 정상(CR-072 · 잘못된 값 처리는 E7 · T114) · 원 실측: " + ev[:500])[:1500]; stat['BACKSTOP'] += 1
        elif r['rule_id'] == 'D1' and r['result'] == 'FAIL' and '[화면 오류]' in ev and 'Date expected' in ev:
            r['note'] = ((r.get('note') or '') + ' | 원판정:FAIL(T108)')[:600]; r['result'] = '판정필요'
            r['evidence'] = ("[날짜 편집기 재확인 필요] 'Date expected' 는 프로브(빈 셀 startEditing) 경로에서 나는 것일 수 있음 — 다음 실행에서 실제 더블클릭·입력으로 재판정(T108) · 원 실측: " + ev[:600])[:1500]; stat['BACKSTOP'] += 1
    # 2026-11-18 SCP0111 사용자 의견(T-40ab485f '중복 제거'): Insert 위치 FAIL 이 대조표 추적(D6 TRACE)·문서 시나리오(D6 '선택 행 위로 Insert')·EG126(D4) 세 행으로 따로 조치 항목이 됐다 —
    #   같은 화면의 'Insert 위치' FAIL 을 하나로 묶는다(대표 = 문서 시나리오 행 · 나머지 근거에 '같은 결함 <대표>' → make_verify_docs 조치 필요 묶음)
    _ins_rx = re.compile(r'선택 행 \d+ 위가 아니라|Insert → 신규행 맨 아래|위치 다름|선택 행 아래·끝에 삽입|EG126 선택 행 위 Insert')
    _ins = [r for r in rows if r['result'] == 'FAIL' and r['rule_id'] in ('D6', 'D4') and _ins_rx.search((r.get('evidence') or '') + ' ' + (r.get('target') or ''))
            and not (r.get('evidence') or '').startswith(('규칙 ', '행 집계', '진입점 집계'))]
    if len(_ins) > 1:
        _pri = next((r for r in _ins if r['source'] == 'RULE_SCREEN'), _ins[0])
        for r in _ins:
            if r is _pri or f"같은 결함 {_pri['row_id']}" in (r.get('evidence') or ''):
                continue
            r['evidence'] = ((r.get('evidence') or '') + f" · 같은 결함 {_pri['row_id']}(Insert 위치 — 선택 행 위 AS-IS ↔ TO-BE 아래·끝)")[:1500]
            stat.setdefault('SAME_DEFECT_INSERT', 0); stat['SAME_DEFECT_INSERT'] += 1
    evidence_gate(rows, stat, mid)  # W8-A 최종 게이트(플랜 1-3): 3-증거 없는 FAIL → ERROR/판정필요 · HOLD 규칙 FAIL → 판정필요 · expect_src/evidence_ref/precond 채움
    # 2026-11-16(SCP0104 AS-IS 잠금 문장 행 · 대조표 요약 행 약 40행): 연결 판정 — static_verdicts.csv 의 result = LINK 행은 스스로 재지 않고
    #   link(정규식 · '출처|규칙|대상|조건' 문자열에 댄다)에 맞는 다른 원장 행들의 최종 판정을 이어받는다. 근거(basis)에는 왜 그 행들이 이 행을 대신하는지(원문 파일:행)를 적는다.
    #   이어받기: 연결 행에 FAIL 이 있으면 FAIL · 미검증(ERROR·판정필요·NOT_RUN)이 남아 있으면 그대로 둠(미검증 유지) · 전부 PASS/NA 면 PASS(PASS 0건이면 NA). 최종 게이트 뒤에 계산한다(연결 행의 확정 판정을 쓴다)
    stat.setdefault('STATIC_LINK', 0)
    try:
        _svl = [x for x in read_csv(P('Doc', 'verify', mid, 'static_verdicts.csv')) if (x.get('result') or '') == 'LINK' and (x.get('link') or '').strip() and (x.get('basis') or '').strip()]
        _svl_id = {x['row_id']: x for x in _svl if not x['row_id'].startswith('re:')}
        _svl_re = [(re.compile(x['row_id'][3:]), x) for x in _svl if x['row_id'].startswith('re:')]
        _keyl = lambda z: f"{z.get('source', '')}|{z.get('rule_id', '')}|{z.get('target', '')}|{z.get('condition', '')}"
        for r in rows:
            v_ = _svl_id.get(r['row_id']) or next((v for rx_, v in _svl_re if rx_.search(_keyl(r))), None)
            if not v_: continue
            if r['result'] in ('PASS', 'NA') or (r.get('evidence') or '').startswith(('[사용자판정]', '[정적 판정]')): continue
            _rx = re.compile(v_['link'])
            _hit = [z for z in rows if z is not r and _rx.search(_keyl(z))]
            if not _hit: continue
            _c = {}
            for z in _hit: _c[z['result']] = _c.get(z['result'], 0) + 1
            _dist = ' · '.join(f'{k} {n}' for k, n in sorted(_c.items()))
            if _c.get('FAIL'): _res = 'FAIL'; _ids = ' · FAIL 행 ' + ','.join(z['row_id'] for z in _hit if z['result'] == 'FAIL')[:160]
            elif any(k not in ('PASS', 'NA') for k in _c):
                r['note'] = ((r.get('note') or '') + f" | 연결 판정 대기(연결 행 {len(_hit)}건: {_dist})")[:600]; continue
            else: _res = 'PASS' if _c.get('PASS') else 'NA'; _ids = ''
            r['evidence'] = (f"[정적 판정] {v_['basis']} · 연결 행 {len(_hit)}건({_dist}){_ids} · 판정 {v_.get('by', '')} {v_.get('at', '')} · 원 판정({r['result']}): " + (r.get('evidence') or '')[:300])[:1500]
            r['result'] = _res; r['tobe_ref'] = '정적 판정(연결)'; stat['STATIC_LINK'] += 1
            if 'expect_src' in r and not r.get('expect_src'): r['expect_src'] = 'ASIS:정적 판정(연결)'
    except Exception as _e:
        print(f'[judge] 연결 판정 반영 실패: {_e}')
    # 2026-11-17 SCP0104 V-09495773: 규칙 판정 상속은 연결 판정(LINK)보다 먼저 계산돼 원천 행이 연결 판정으로 PASS 가 된 뒤에도 '미검증 3' 이 남았다
    #   → 연결 판정 뒤에 상속 행의 결과를 원천 행의 최종 결과로 다시 계산한다(원천 행 목록은 상속 때 기록한 것 그대로)
    stat.setdefault('INHERIT_RECALC', 0)
    _byid = {z['row_id']: z for z in rows}
    for r in rows:
        inh = r.pop('_inh', None)
        if not inh or r.get('tobe_ref') != '규칙 판정 상속': continue
        rid_, ids_, matched_ = inh
        foc = [_byid[i] for i in ids_ if i in _byid]
        f_ = [j for j in foc if j['result'] == 'FAIL']; p_ = [j for j in foc if j['result'] == '판정필요']; e_ = [j for j in foc if j['result'] in ('ERROR', 'NOT_RUN')]
        new_ = 'FAIL' if f_ else ('판정필요' if p_ else ('ERROR' if e_ else 'PASS'))
        if new_ == r['result']: continue
        pick = f_ or p_ or e_ or foc
        r['evidence'] = (f"규칙 {rid_} 판정 {len(foc)}행 중 FAIL {len(f_)} · 판정필요 {len(p_)} · 미검증 {len(e_)}{'' if matched_ else ' (대상 직접 일치 없음 · 규칙 전반 상속)'} — 연결 판정 반영 후 재계산(원 판정 {r['result']}) — "
                         + ' | '.join(f"[{j['row_id']}] {j['target']}: {j['result']} {(j.get('evidence') or '')[:120]}" for j in pick[:4]))[:1500]
        r['result'] = new_; stat['INHERIT_RECALC'] += 1
    for r in rows: r.pop('_mctx', None); r.pop('_inh', None)  # P1 내부 필드 — 원장에 쓰지 않는다
    # 2026-11-20 중복 정리 G2(dedup_screen.py · AI 판단 목록 Doc/verify/<ID>/dedup_screen.csv): 미측정 구성원은 대표 결과를 받는다(직접 측정한 구성원은 그대로). 매 판정 끝에 다시 적용
    try:
        import dedup_screen as _dd; _dn, _dd_diff = _dd.apply(mid, rows)
        # 2026-11-25 측정 전 중복 정리(dedup_pre.py · dup_groups.csv): 같은 확인 구성원 행은 재지 않고 대표 측정 결과로 판정
        import dedup_pre as _dp; _pn = _dp.apply(mid, rows)
        if _pn: stat['DUP_REP'] = _pn
        if _dn or _dd_diff: stat['DEDUP_INHERIT'] = _dn; stat['DEDUP_DIFF'] = _dd_diff
    except Exception as _e:
        print(f'  [WARN] 중복 정리 상속 적용 실패: {type(_e).__name__} {_e}')
    # 2026-11-20 구간 B 기준 원장(criteria_build.py · Doc/verify/<ID>/criteria/): 대상 아님(검색 0건 또는 TO-BE 룰 인용 확인) = NA · 같은 확인 구성원 = 대표 결과 상속(미측정 행만)
    try:
        import criteria_build as _cb; _cn = _cb.apply(mid, rows)
        if _cn['na'] or _cn['inherit']: stat['CRITERIA_NA'] = _cn['na']; stat['CRITERIA_INHERIT'] = _cn['inherit']
    except Exception as _e:
        print(f'  [WARN] 기준 원장 반영 실패: {type(_e).__name__} {_e}')
    # 2026-11-26 사용자 '그리드에 없음 해당없음 확인 → 넣어줘'(Doc/verify/_na_grid_audit.csv 22화면 2,418행 중 오판 376): '현재 그리드에 없음' 해당없음인데
    #   같은 실행의 A5(TO-BE 표시=Y)·다른 E2E 실측이 그 컬럼을 그리드에서 잰 행 = 재지 못한 것 → 미검증(ERROR) · grid_absent_guard.py
    try:
        import grid_absent_guard as _ga; _gn = _ga.apply(rows)
        if _gn: stat['GRID_ABSENT_CONTRADICT'] = _gn
    except Exception as _e:
        print(f'  [WARN] 그리드에 없음 모순 확인 실패: {type(_e).__name__} {_e}')
    # 2026-11-26 T667(checker_defect_scan K2 '같은 문구 반복' 1,058행 · 24화면): 증거를 ' | ' 로 이어 붙이는 곳(T657 W7 접미 · smoke 공통 · AS-IS 여러 문장 합치기)이
    #   같은 조각을 두 번 넣는다. 쓰기 직전에 같은 조각(앞뒤 공백 제거 뒤 완전 일치)만 걷어낸다 · 순서 유지 · 내용이 다른 조각은 그대로
    _dupn = 0
    for r in rows:
        _ev = r.get('evidence') or ''
        if ' | ' not in _ev: continue
        _seen = set(); _keep = []
        for _p in _ev.split(' | '):
            _k = _p.strip()
            if not _k or _k in _seen: continue
            _seen.add(_k); _keep.append(_k)
        _ev2 = ' | '.join(_keep)
        if _ev2 != _ev.strip(): r['evidence'] = _ev2; _dupn += 1
    if _dupn: stat['EVIDENCE_DUP_TRIM'] = _dupn
    # 신규 프로젝트 AS-IS 실측, 차등 검증 행 = 대상 아님(개선안 20261205161950_SELF, 플랜 3.8.2). 모든 판정 단계 뒤라 뒤 단계가 미검증으로 되돌리지 않음. 전환 = 변경 없음
    new_project_na(rows, stat)
    _nosrc = spec_no_source(rows)
    with open(led_p, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    # 2026-12-01 VMO 20261201014606_SELF: 판정 시각 기록(checker_defect_scan.py measured_at 이 원장 수정 시각 대신 씀). 쓰기 실패는 경고만, 판정 결과에 영향 없음
    #   이 함수 안 datetime 은 e2e_results.json 이 있을 때만 들어오는 지역 이름이라 time 을 씀
    try:
        import time as _jt
        with open(P('Doc', 'verify', mid, 'judge_at.json'), 'w', encoding='utf-8', newline='\n') as f:
            json.dump(dict({'at': _jt.strftime('%Y-%m-%d %H:%M:%S')}, **({} if _nosrc is None else {'specNoSource': _nosrc, 'projectKind': _judge_ctx()['kind']})), f)
    except Exception as _e:
        print(f'  [WARN] judge_at.json 쓰기 실패: {type(_e).__name__} {_e}')
    cnt = {}
    for r in rows:
        cnt[r['result']] = cnt.get(r['result'], 0) + 1
    print(f'{mid}: 판정 반영 ' + ' · '.join(f'{k} {v}' for k, v in stat.items()))
    print('  결과 분포: ' + ' · '.join(f'{k} {v}' for k, v in sorted(cnt.items())))
    if _nosrc is not None:
        print(f'  요구 원천 없는 행 {_nosrc}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
