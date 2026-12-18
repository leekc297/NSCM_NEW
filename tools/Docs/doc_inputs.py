# -*- coding: utf-8 -*-
"""doc_inputs: 화면설계서, 운영자 매뉴얼, 사용자 매뉴얼을 만들 원천이 화면마다 있는지 대조한다(2026-12-15 사용자 요청: SCP, SSP 문서 생성 자료 취합).

  python tools/Docs/doc_inputs.py SCP SSP        → Doc/_doc_inputs/<모듈>/inputs_coverage.csv, README.md

  화면 범위 = 사내 메뉴(SCM_ADM_MNU_M) 사용 화면. user_manual.menu_tree 와 같은 규칙(Supply = SCP, Shipping = SSP, Report 메뉴는 화면ID 앞글자)
  운영 범위 = menu_tree(active=True): 권한 그룹이 1개 이상 연결된 화면(운영자 매뉴얼 대상)
  판정 원천(생성기가 읽는 파일)
    화면설계서 make_docs.py: Doc/asisfacts/agent/<AS-IS ID>/*.md 8종, Doc/asisfacts/screens/<AS-IS ID>/ Fact Pack, Doc/tobefacts/db/*.csv, Doc/tobefacts/screens/_index.csv
    운영자 매뉴얼 ops_manual.py prep: 사내 DB(메뉴, 버튼, 프로시저 본문, 스케줄러 잡) → 화면 행은 화면별 버튼 배선(proc_meta) 유무로 봄
    사용자 매뉴얼 user_manual.py prep: 캡처 파일의 화면 장표, Doc/UserManual/<모듈>/content/<ID>.json
"""
import os, sys, csv, re, json, glob, datetime, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import user_manual as um
import ui_design

ROOT = um.ROOT
AGENT_MD = ['analysis', 'screen_design', 'tobe_design', 'business_analysis', 'oracle_migration', 'unit_test', 'web_components', 'source_links']
PACK_FILES = ['controls.csv', 'events.csv', 'endpoints.csv', 'flow.csv', 'files.csv', 'grid_effective.csv']


def rcsv(p):
    try:
        with open(p, encoding='utf-8-sig', newline='') as f: return list(csv.DictReader(f))
    except Exception: return []


def nonempty(p):
    return os.path.exists(p) and os.path.getsize(p) > 0


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('modules', nargs='+'); a = ap.parse_args()
    db = os.path.join(ROOT, 'Doc', 'tobefacts', 'db')
    pm = {}; [pm.setdefault(r['menu_id'].upper(), []).append(r) for r in rcsv(os.path.join(db, 'proc_meta.csv')) if r.get('menu_id') and r.get('proc')]
    sc = {}; [sc.setdefault((r.get('program_id') or '').upper(), []).append(r) for r in rcsv(os.path.join(db, 'sheet_columns.csv'))]
    ba = {}; [ba.setdefault((r.get('mnu_id') or '').upper(), []).append(r) for r in rcsv(os.path.join(db, 'btn_auth.csv')) if r.get('use_yn', 'Y') != 'N']
    tix = {(r.get('menu_id') or '').upper(): r for r in rcsv(os.path.join(ROOT, 'Doc', 'tobefacts', 'screens', '_index.csv'))}
    recon = {(r.get('tobe_id') or '').upper() for r in rcsv(os.path.join(ROOT, 'Doc', 'recon', '대사표_화면.csv'))}
    designs = {os.path.basename(f).split('_')[0].upper(): os.path.basename(f) for f in glob.glob(os.path.join(ROOT, 'Doc', '화면설계서', '*.xlsx'))}
    checklists = {}
    for f in glob.glob(os.path.join(ROOT, 'Doc', 'UI_CHECKLIST', '**', '*.xlsx'), recursive=True):
        m = re.search(r'([A-Z]{3}\d{4})', os.path.basename(f))
        if m: checklists.setdefault(m.group(1), os.path.relpath(f, ROOT).replace('\\', '/'))
    t_gen = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    for mod in a.modules:
        mod = mod.upper()
        allg = um.menu_tree(mod, active=False); act = {s['id'] for g in um.menu_tree(mod, active=True) for s in g['screens']}
        outd = os.path.join(ROOT, 'Doc', '_doc_inputs', mod); os.makedirs(outd, exist_ok=True)
        flow_inv = {}
        fp = os.path.join(ROOT, 'Doc', '화면분석서', f'{mod}_FLOW', f'{mod.lower()}_screen_inventory.csv')
        for r in rcsv(fp): flow_inv[r['screen_id'].upper()] = r
        # R607: 모듈 취합 = UI 화면, BATCH JOB, 엔진(SP 패키지) 흐름
        flow_dir = os.path.join(ROOT, 'Doc', '화면분석서', f'{mod}_FLOW')
        bp = os.path.join(flow_dir, f'{mod.lower()}_batch_inventory.csv'); ep = os.path.join(flow_dir, f'{mod.lower()}_engine_steps.csv')
        batch_rows = rcsv(bp) if os.path.exists(bp) else None
        eng_rows = rcsv(ep) if os.path.exists(ep) else None
        um_dir = os.path.join(ROOT, 'Doc', 'UserManual', mod)
        rows = []
        for g in allg:
            for s in g['screens']:
                sid = s['id'].upper()
                sp = ui_design.split_rule(sid) or {}; mid = (sp.get('meta_id') or sid).upper()
                aid, basis = ui_design.asis_id_of(sid)
                pack = os.path.join(ROOT, 'Doc', 'asisfacts', 'screens', aid) if aid else ''
                agent = os.path.join(ROOT, 'Doc', 'asisfacts', 'agent', aid) if aid else ''
                md_have = [k for k in AGENT_MD if agent and nonempty(os.path.join(agent, k + '.md'))]
                pk_have = [k for k in PACK_FILES if pack and os.path.exists(os.path.join(pack, k))]
                ti = tix.get(mid, {})
                page_dir = f"nscm-fe/features/{ti.get('feature')}/src/pages/{ti.get('page_dir')}" if ti.get('feature') else ''
                cap = sorted(os.path.basename(x) for x in glob.glob(os.path.join(um_dir, 'captures', f'{sid}*.*')))
                srccap = sorted(os.path.basename(x) for x in glob.glob(os.path.join(um_dir, '_capture_src', f'{sid}*.png')))
                content = os.path.join(um_dir, 'content', f'{sid}.json')
                need = []
                if aid and len(pk_have) < len(PACK_FILES): need.append('AS-IS Fact Pack 빠진 파일 ' + ','.join(k for k in PACK_FILES if k not in pk_have))
                if aid and not ({'analysis', 'screen_design'} & set(md_have)): need.append('AS-IS 분석 md 없음(agent.ps1)')
                if not ti: need.append('TO-BE 화면 소스 색인 없음')
                if not pm.get(mid): need.append('TO-BE 버튼 배선(proc_meta) 없음')
                if not sc.get(mid): need.append('TO-BE 컬럼 메타(sheet_columns) 없음')
                rows.append({'module': mod, 'top': g['top'], 'group': g['group'], 'screen_id': sid, 'meta_id': mid, 'name': s['name'], 'ko': s.get('ko', ''),
                             'ops_scope': 'Y' if sid in act else 'N', 'asis_id': aid, 'asis_basis': basis,
                             'asis_pack_files': f'{len(pk_have)}/{len(PACK_FILES)}', 'asis_flow_rows': len(rcsv(os.path.join(pack, 'flow.csv'))) if pack else 0,
                             'agent_md': f'{len(md_have)}/{len(AGENT_MD)}', 'agent_md_missing': ' '.join(k for k in AGENT_MD if k not in md_have) if aid else '-',
                             'tobe_index': 'Y' if ti else 'N', 'page_dir': page_dir, 'tobe_endpoints': ti.get('endpoints') or ti.get('endpoint_calls') or '',
                             'proc_meta': len(pm.get(mid, [])), 'sheet_columns': len(sc.get(mid, [])), 'btn_auth': len(ba.get(mid, [])),
                             'register_json': 'Y' if os.path.exists(os.path.join(ROOT, 'Doc', 'gen', sid, 'register.json')) else 'N',
                             'recon': 'Y' if sid in recon else 'N', 'asislive': 'Y' if aid and os.path.isdir(os.path.join(ROOT, 'Doc', 'asislive', aid)) else 'N',
                             'checklist': checklists.get(sid, ''), 'design_doc': designs.get(sid, ''), 'flow_doc': 'Y' if sid in flow_inv else 'N',
                             'um_capture_src': ' '.join(srccap), 'um_capture': ' '.join(cap), 'um_content': 'Y' if os.path.exists(content) else 'N',
                             'design_ready': 'Y' if not need else 'N', 'need': '; '.join(need)})
        cols = list(rows[0].keys()) if rows else ['screen_id']
        with open(os.path.join(outd, 'inputs_coverage.csv'), 'w', encoding='utf-8-sig', newline='') as f:
            w = csv.DictWriter(f, cols); w.writeheader(); w.writerows(rows)
        n = len(rows); cnt = lambda fn: sum(1 for r in rows if fn(r))
        L = [f'# {mod} 문서 원천 현황 ({t_gen} 생성, tools/Docs/doc_inputs.py)', '',
             f'- 화면 {n}(사내 메뉴 사용 화면), 운영 범위(권한 그룹 연결) {cnt(lambda r: r["ops_scope"] == "Y")}',
             f'- AS-IS 대응 있음 {cnt(lambda r: r["asis_id"])}, AS-IS Fact Pack 6종 있음 {cnt(lambda r: r["asis_pack_files"] == "6/6")}',
             f'- AS-IS 분석 md(analysis 또는 screen_design) 있음 {cnt(lambda r: r["asis_id"] and r["agent_md"] != "0/8" and ("analysis" not in r["agent_md_missing"].split() or "screen_design" not in r["agent_md_missing"].split()))}, AS-IS 대응 있는데 없음 {cnt(lambda r: "AS-IS 분석 md 없음(agent.ps1)" in r["need"])}',
             f'- TO-BE 화면 소스 색인 있음 {cnt(lambda r: r["tobe_index"] == "Y")}, 버튼 배선 있음 {cnt(lambda r: r["proc_meta"])}, 컬럼 메타 있음 {cnt(lambda r: r["sheet_columns"])}',
             f'- CheckList 있음 {cnt(lambda r: r["checklist"])}, 기존 화면설계서 있음 {cnt(lambda r: r["design_doc"])}, 흐름 문서({mod}_FLOW) 화면 {cnt(lambda r: r["flow_doc"] == "Y")}',
             f'- 사용자 매뉴얼 캡처 원본 있음 {cnt(lambda r: r["um_capture_src"])}, 매뉴얼 내용 파일(본문 작성 전) 있음 {cnt(lambda r: r["um_content"] == "Y")}',
             f'- 설계서 원천 다 있음 {cnt(lambda r: r["design_ready"] == "Y")}, 빠진 것 있음 {cnt(lambda r: r["design_ready"] == "N")}',
             f'- BATCH JOB 흐름({mod.lower()}_batch_inventory.csv) ' + (f'잡 {len(batch_rows)}' if batch_rows is not None else '없음')
             + f', 엔진 흐름({mod.lower()}_engine_steps.csv) ' + (f'엔진 {len({(r.get("engine") or "") for r in eng_rows})}, 단계 {len(eng_rows)}' if eng_rows is not None else '없음'), '',
             '## 빠진 원천', '', '| 화면 | 이름 | 묶음 | AS-IS | 빠진 것 |', '|---|---|---|---|---|']
        if batch_rows is None: L.append(f'| - | - | BATCH JOB | - | {mod} BATCH 흐름 없음 |')
        if eng_rows is None: L.append(f'| - | - | 엔진 | - | {mod} 엔진 흐름 없음 |')
        for r in rows:
            if r['need']: L.append(f"| {r['screen_id']} | {r['name']} | {r['group']} | {r['asis_id'] or '없음'} | {r['need']} |")
        L += ['', '## 배치 잡', '']
        if batch_rows is None: L.append(f'{mod} BATCH 흐름 없음')
        else:
            bg = {}
            for r in batch_rows: bg[r.get('group') or '(묶음 없음)'] = bg.get(r.get('group') or '(묶음 없음)', 0) + 1
            L += ['| 묶음 | 잡 |', '|---|---|'] + [f'| {k} | {v} |' for k, v in bg.items()] + [f'| 합계 | {len(batch_rows)} |']
        L += ['', '## 엔진 단계', '']
        if eng_rows is None: L.append(f'{mod} 엔진 흐름 없음')
        else:
            eg = {}
            for r in eng_rows: eg[r.get('engine') or '(엔진 없음)'] = eg.get(r.get('engine') or '(엔진 없음)', 0) + 1
            L += ['| 엔진 | 단계 |', '|---|---|'] + [f'| {k} | {v} |' for k, v in eg.items()] + [f'| 합계 | {len(eng_rows)} |']
        L += ['', '## 화면 목록', '', '| 화면 | 이름 | 묶음 | 운영 범위 | AS-IS | 분석 md | TO-BE 색인 | 버튼 배선 | 컬럼 메타 | CheckList | 캡처 |', '|---|---|---|---|---|---|---|---|---|---|---|']
        for r in rows:
            L.append(f"| {r['screen_id']} | {r['name']} | {r['group']} | {r['ops_scope']} | {r['asis_id'] or '없음'} | {r['agent_md']} | {r['tobe_index']} | {r['proc_meta']} | {r['sheet_columns']} | {'Y' if r['checklist'] else 'N'} | {'Y' if r['um_capture_src'] else 'N'} |")
        with open(os.path.join(outd, 'README.md'), 'w', encoding='utf-8', newline='\n') as f: f.write('\n'.join(L) + '\n')
        print(json.dumps({'module': mod, 'screens': n, 'ops_scope': cnt(lambda r: r['ops_scope'] == 'Y'), 'design_ready': cnt(lambda r: r['design_ready'] == 'Y'),
                          'no_agent_md': cnt(lambda r: 'AS-IS 분석 md 없음(agent.ps1)' in r['need']), 'no_asis': cnt(lambda r: not r['asis_id']),
                          'capture_src': cnt(lambda r: r['um_capture_src']),
                          'batch_jobs': len(batch_rows) if batch_rows is not None else None,
                          'engine_steps': len(eng_rows) if eng_rows is not None else None}, ensure_ascii=False))


if __name__ == '__main__':
    main()
