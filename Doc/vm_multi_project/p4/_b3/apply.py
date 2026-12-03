# -*- coding: utf-8 -*-
"""묶음3 AsisLive 반영(개선안 20261202234727_SELF_2). 결정 E3: 머리 3줄(경로 추가, import, ROOT) 넣고 종전 ROOT 계산 줄 삭제.
harness.json 경로 = vibe_ctx.harness_file(). 형제 import(sys.path 자기 폴더)는 그대로. 줄 끝(CRLF/LF) 유지.
사용: python -u apply.py [--dry]
"""
import os, sys
sys.stdout.reconfigure(encoding='utf-8')
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
AL = os.path.join(REPO, 'tools', 'AsisLive')
TAG = '# 2026-12-03 VMO 20261202234727_SELF_2: 프로젝트 루트 = tools/Harness/vibe_ctx.py(NSCM = 종전 tools/AsisLive/../.. 값)'


def head(base):
    return [
        'sys.path.append(os.path.join(%s, "..", "Harness"))  %s' % (base, TAG),
        'import vibe_ctx  # noqa: E402',
        'ROOT = vibe_ctx.project_root()',
    ]


DF = 'os.path.dirname(os.path.abspath(__file__))'
H1 = 'HERE = os.path.dirname(os.path.abspath(__file__))'
R_HERE_D = 'ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))'
R_HERE_S = "ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))"
R_FILE_D = 'ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))'
H1_R = H1 + '; ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))'

# 파일: [(종전 한 줄, 새 줄 목록)]
PLAN = {
    'asis_live_cell_facts.py': [(H1_R, [H1] + head('HERE'))],
    'asis_live_cond.py': [(R_FILE_D, head(DF))],
    'asis_live_datafind.py': [(R_HERE_S, head('HERE'))],
    'asis_live_excel.py': [('LDIR = os.path.abspath(os.path.join(HERE, "..", "..", "GSCM", "02.Launcher", "GSCM.Launcher", "bin", "Debug"))',
                            head('HERE') + ['LDIR = os.path.join(ROOT, "GSCM", "02.Launcher", "GSCM.Launcher", "bin", "Debug")'])],
    'asis_live_msg_cover.py': [('ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))', head(DF))],
    'asis_live_overlap.py': [(R_FILE_D, head(DF))],
    'asis_live_proof_answers.py': [(H1_R, [H1] + head('HERE'))],
    'asis_live_proof_join.py': [(H1_R, [H1] + head('HERE'))],
    'asis_live_proof_targets.py': [(H1_R, [H1] + head('HERE'))],
    'asis_live_rule_map.py': [(R_HERE_D, head('HERE'))],
    'asis_live_run.py': [
        ('ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))', head(DF)),
        ('        h = json.load(open(os.path.join(ROOT, "tools", "Harness", "harness.json"), encoding="utf-8-sig"))',
         ['        h = json.load(open(vibe_ctx.harness_file(), encoding="utf-8-sig"))']),
    ],
    'asis_live_save.py': [('ROOT = os.path.abspath(os.path.join(HERE, "..", "..")); sys.path.insert(0, os.path.join(ROOT, "tools", "DbConn"))',
                           head('HERE') + ['sys.path.insert(0, os.path.join(ROOT, "tools", "DbConn"))'])],
    'asis_live_save_cmp.py': [(R_HERE_D, head('HERE'))],
    'asis_live_save_draft.py': [(R_HERE_D, head('HERE'))],
    'asis_live_scen.py': [(R_FILE_D, head(DF))],
    'asis_live_scen_cmp.py': [(R_HERE_D, head('HERE'))],
    'asis_live_scen_cov.py': [(R_FILE_D, head(DF))],
    'asis_live_scen_event.py': [(R_HERE_D, head('HERE'))],
    'asis_live_scen_input.py': [(R_HERE_D, head('HERE'))],
    'asis_live_scen_loop.py': [(R_FILE_D, head(DF))],
    'asis_live_scen_matrix.py': [(R_HERE_D, head('HERE'))],
    'asis_live_scen_spec.py': [(R_HERE_D, head('HERE'))],
    'asis_live_scen_src.py': [(R_FILE_D, head(DF))],
    'asis_live_scen_unreached.py': [(R_HERE_D, head('HERE'))],
    'asis_live_scen_values.py': [(R_HERE_D, head('HERE'))],
    'asis_live_screen.py': [(R_HERE_D, head('HERE'))],
    'asis_live_sheet_nav.py': [(R_HERE_S, head('HERE'))],
    'asis_view.py': [
        ("ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))", head(DF)),
        ("            v = str(json.load(open(cfg_path or os.path.join(ROOT, 'tools', 'Harness', 'harness.json'), encoding='utf-8-sig')).get('asisLiveView') or DEFAULT).strip().lower()",
         ["            v = str(json.load(open(cfg_path or vibe_ctx.harness_file(), encoding='utf-8-sig')).get('asisLiveView') or DEFAULT).strip().lower()"]),
        ("        v = int(json.load(open(os.path.join(ROOT, 'tools', 'Harness', 'harness.json'), encoding='utf-8-sig')).get('recordKeepRuns') or 5)",
         ["        v = int(json.load(open(vibe_ctx.harness_file(), encoding='utf-8-sig')).get('recordKeepRuns') or 5)"]),
    ],
}

dry = '--dry' in sys.argv
bad = 0
for fn, reps in PLAN.items():
    p = os.path.join(AL, fn)
    raw = open(p, 'rb').read()
    eol = '\r\n' if b'\r\n' in raw else '\n'
    cr0 = raw.count(b'\r')
    lines = raw.decode('utf-8').split(eol)
    if 'import vibe_ctx' in raw.decode('utf-8'):
        print('[이미 반영] %s' % fn)
        continue
    for old, new in reps:
        idx = [i for i, l in enumerate(lines) if l == old]
        if len(idx) != 1:
            print('[불일치] %s 일치 %d줄: %s' % (fn, len(idx), old[:90]))
            bad += 1
            continue
        i = idx[0]
        lines[i:i + 1] = new
    data = eol.join(lines).encode('utf-8')
    if eol == '\n' and b'\r' in data:
        print('[CR 섞임] %s' % fn); bad += 1; continue
    if not dry:
        open(p, 'wb').write(data)
    print('%s %s 바꿈 %d곳 · 줄 끝 %s · CR %d → %d' % ('[시험]' if dry else '[반영]', fn, len(reps), 'CRLF' if eol == '\r\n' else 'LF', cr0, data.count(b'\r')))
print('불일치 %d' % bad)
sys.exit(1 if bad else 0)
